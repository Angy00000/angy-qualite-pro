// ═══════════════════════════════════════════════════════════════════════════
//  Angy Qualité Pro — API (fonction Vercel, aucune dépendance : SQL via l'endpoint HTTP de Neon)
//  Rôles : admin et consultant (le cabinet), client (son espace : avancement, documents partagés, actions…).
// ═══════════════════════════════════════════════════════════════════════════
import crypto from "node:crypto";
import { ETAPES_TYPES } from "../lib/etapes.mjs";
import { MODELES, OFFRES } from "../db/modeles.mjs";

// ── SQL ────────────────────────────────────────────────────────────────────
const CONN = process.env.DATABASE_URL;
const HOST = CONN ? new URL(CONN).hostname : "";
const PARSE = { 16: (v) => v === "t", 20: Number, 21: Number, 23: Number, 700: Number, 701: Number, 1700: Number, 114: JSON.parse, 3802: JSON.parse };
const toParam = (p) => (p === undefined || p === null ? null : typeof p === "object" ? JSON.stringify(p) : String(p));
const mapRows = (b) => {
  const f = b.fields || [];
  return (b.rows || []).map((row) => {
    const o = {};
    for (const { name, dataTypeID } of f) { const v = row[name]; o[name] = v == null ? null : PARSE[dataTypeID] ? PARSE[dataTypeID](v) : v; }
    return o;
  });
};
const post = async (body) => {
  if (!CONN) throw new HttpError(500, "Base de données non configurée (DATABASE_URL).");
  const r = await fetch(`https://${HOST}/sql`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Neon-Connection-String": CONN, "Neon-Raw-Text-Output": "true" },
    body: JSON.stringify(body),
  });
  const b = await r.json();
  if (!r.ok) throw new HttpError(400, humanize(b.message || `Erreur base ${r.status}`));
  return b;
};
const q = async (query, params = []) => mapRows(await post({ query, params: params.map(toParam) }));
const one = async (query, params) => (await q(query, params))[0] || null;
const tx = async (list) => (await post({ queries: list.map(([query, params = []]) => ({ query, params: params.map(toParam) })) })).results.map(mapRows);
const humanize = (m) => {
  if (/utilisateurs_email|duplicate key.*email/i.test(m)) return "Cet e-mail est déjà utilisé.";
  if (/duplicate key.*numero/i.test(m)) return "Ce numéro existe déjà, réessayez.";
  if (/violates foreign key/i.test(m)) return "Impossible : cet élément est utilisé ailleurs.";
  if (/invalid input syntax for type date/i.test(m)) return "Date invalide.";
  if (/invalid input syntax for type (integer|numeric)/i.test(m)) return "Nombre invalide.";
  if (/violates check constraint/i.test(m)) return "Valeur non autorisée.";
  console.error("DB:", m);
  return "Erreur de base de données. Réessayez.";
};

// ── Erreurs, réponses, sessions ────────────────────────────────────────────
class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const fail = (status, message) => { throw new HttpError(status, message); };
const SECU = { "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...SECU } });

let SECRET;
const secret = async () => (SECRET ||= (await one("select value from aq.secret where key='auth'")).value);
const b64 = (s) => Buffer.from(s).toString("base64url");
const hmac = (p, k) => crypto.createHmac("sha256", k).update(p).digest("base64url");
const makeToken = async (u) => { const p = b64(JSON.stringify({ id: u.id, exp: Date.now() + 12 * 3600e3 })); return `${p}.${hmac(p, await secret())}`; };
const readToken = async (t) => {
  try {
    const [p, s] = (t || "").split(".");
    if (!p || !s) return null;
    const good = hmac(p, await secret());
    if (s.length !== good.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(good))) return null;
    const d = JSON.parse(Buffer.from(p, "base64url").toString());
    return d.exp > Date.now() ? d : null;
  } catch { return null; }
};
const USER_COLS = "u.id, u.nom, u.email, u.role, u.client_id, u.actif, u.doit_changer_mdp, u.dernier_login, u.created_at";
const utilisateurDe = async (ctx) => {
  const t = await readToken(ctx.token);
  if (!t) fail(401, "Session expirée : reconnectez-vous.");
  const u = await one(`select ${USER_COLS}, c.nom as client_nom from aq.utilisateurs u left join aq.clients c on c.id=u.client_id where u.id=$1 and u.actif`, [t.id]);
  if (!u) fail(401, "Compte désactivé.");
  return u;
};
const estCabinet = (u) => u.role === "admin" || u.role === "consultant";
const exigeCabinet = (ctx) => { if (!estCabinet(ctx.user)) fail(403, "Réservé au cabinet."); };
const exigeAdmin = (ctx) => { if (ctx.user.role !== "admin") fail(403, "Réservé à l'administrateur."); };
const journal = (ctx, action, objet, objet_id = null, details = null) =>
  q("insert into aq.journal (utilisateur_id, action, objet, objet_id, details) values ($1,$2,$3,$4,$5)", [ctx.user?.id || null, action, objet, objet_id, details]).catch(() => {});
const ipDe = (request) => (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
const texte = (x, n = 20000) => (x == null ? null : String(x).slice(0, n));

// ── Routes ─────────────────────────────────────────────────────────────────
const routes = [];
const route = (method, pattern, handler, { public: pub = false } = {}) => {
  const keys = [];
  const re = new RegExp("^" + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), "([^/]+)")) + "/?$");
  routes.push({ method, re, keys, handler, pub, pattern });
};

// ── Authentification ──────────────────────────────────────────────────────
const BLOCAGE_MIN = 15;
route("POST", "/auth/login", async ({ body, ip }) => {
  const email = String(body.email || "").trim().toLowerCase();
  const [[{ n }], [{ ni }]] = await tx([
    [`select count(*) as n from aq.echecs where email=$1 and created_at > now() - interval '${BLOCAGE_MIN} minutes'`, [email]],
    [`select count(*) as ni from aq.echecs where ip=$1 and created_at > now() - interval '${BLOCAGE_MIN} minutes'`, [ip]],
  ]);
  if (ni >= 30) fail(429, `Trop de tentatives depuis cette connexion. Réessayez dans ${BLOCAGE_MIN} minutes.`);
  if (n >= 5) fail(429, `Trop de tentatives échouées pour ce compte. Réessayez dans ${BLOCAGE_MIN} minutes.`);
  const u = await one(`update aq.utilisateurs u set dernier_login = now()
    where lower(email)=$1 and actif and mot_de_passe = crypt($2, mot_de_passe) returning ${USER_COLS}`, [email, String(body.mot_de_passe || "")]);
  if (!u) {
    await q("insert into aq.echecs (email, ip) values ($1,$2)", [email, ip]);
    fail(401, "E-mail ou mot de passe incorrect.");
  }
  await q("delete from aq.echecs where email=$1", [email]);
  if (u.role === "admin") await installerKits(false).catch(() => {});
  return { token: await makeToken(u), user: u };
}, { public: true });

route("GET", "/auth/moi", async (ctx) => {
  const cabinet = await one("select * from aq.cabinet where id=1");
  return { user: ctx.user, cabinet };
});

const mdpValide = (m) => {
  if (String(m || "").length < 10 || !/[a-zA-Z]/.test(m) || !/\d/.test(m)) fail(400, "Le mot de passe doit avoir au moins 10 caractères, avec des lettres et des chiffres.");
};
route("POST", "/auth/mot-de-passe", async (ctx) => {
  const { ancien, nouveau } = ctx.body;
  mdpValide(nouveau);
  const r = await one(`update aq.utilisateurs set mot_de_passe = crypt($1, gen_salt('bf')), doit_changer_mdp = false
    where id=$2 and mot_de_passe = crypt($3, mot_de_passe) returning id`, [nouveau, ctx.user.id, ancien || ""]);
  if (!r) fail(400, "Ancien mot de passe incorrect.");
  return { ok: true };
});

// ── Tables gérées par le cabinet (lecture, création, modification, suppression) ──
const TABLES = {
  clients: { cols: ["nom", "secteur", "ville", "adresse", "contact", "fonction", "telephone", "email", "ninea", "rccm", "effectif", "statut", "notes"], requis: ["nom"], ordre: "t.nom", filtres: ["statut"] },
  missions: { cols: ["client_id", "type", "referentiel", "titre", "debut", "fin_prevue", "statut", "montant", "notes"], requis: ["client_id", "titre"], ordre: "t.debut desc nulls last, t.id desc", filtres: ["client_id", "statut", "type"], client: true },
  etapes: { cols: ["mission_id", "ordre", "titre", "statut", "echeance", "fait_le", "visible_client"], requis: ["mission_id", "titre"], ordre: "t.ordre, t.id", filtres: ["mission_id"] },
  modeles: { cols: ["code", "titre", "categorie", "referentiel", "contenu", "version"], requis: ["titre"], ordre: "t.categorie, t.code nulls last, t.titre", filtres: ["categorie", "referentiel"] },
  documents: { cols: ["client_id", "mission_id", "modele_id", "code", "titre", "categorie", "version", "contenu", "statut", "visible_client"], requis: ["client_id", "titre"], ordre: "t.code nulls last, t.titre", filtres: ["client_id", "mission_id", "statut"], client: true, maj: true },
  audits: { cols: ["client_id", "mission_id", "type", "referentiel", "date_audit", "auditeur", "perimetre", "personnes", "conclusion", "visible_client"], requis: ["client_id"], ordre: "t.date_audit desc nulls last, t.id desc", filtres: ["client_id", "mission_id"], client: true },
  constats: { cols: ["audit_id", "ordre", "ref", "exigence", "type", "constat"], requis: ["audit_id"], ordre: "t.ordre, t.id", filtres: ["audit_id"] },
  actions: { cols: ["client_id", "audit_id", "constat_id", "origine", "description", "cause", "type", "responsable", "echeance", "statut", "efficace", "commentaire_client", "cloture_le", "visible_client"], requis: ["client_id", "description"], ordre: "case t.statut when 'a_faire' then 0 when 'en_cours' then 1 when 'realisee' then 2 else 3 end, t.echeance nulls last, t.id", filtres: ["client_id", "audit_id", "statut"], client: true },
  offres: { cols: ["nom", "description", "prix", "unite", "actif", "ordre"], requis: ["nom"], ordre: "t.ordre, t.id", filtres: ["actif"] },
  devis: { cols: ["client_id", "mission_id", "date_devis", "validite_jours", "objet", "lignes", "remise", "statut", "notes"], requis: ["client_id"], ordre: "t.date_devis desc, t.id desc", filtres: ["client_id", "statut"], client: true, numero: "DV" },
  factures: { cols: ["client_id", "devis_id", "mission_id", "date_facture", "echeance", "objet", "lignes", "remise", "statut", "notes", "visible_client"], requis: ["client_id"], ordre: "t.date_facture desc, t.id desc", filtres: ["client_id", "statut"], client: true, numero: "FA" },
  paiements: { cols: ["facture_id", "date_paiement", "montant", "mode", "reference"], requis: ["facture_id", "montant"], ordre: "t.date_paiement, t.id", filtres: ["facture_id"] },
  formations: { cols: ["client_id", "mission_id", "theme", "date_debut", "duree_heures", "lieu", "formateur", "objectifs", "programme", "statut", "visible_client"], requis: ["theme"], ordre: "t.date_debut desc nulls last, t.id desc", filtres: ["client_id", "statut"], client: true },
  participants: { cols: ["formation_id", "nom", "poste", "present", "note_eval", "avis"], requis: ["formation_id", "nom"], ordre: "t.nom", filtres: ["formation_id"] },
};
const DATES = new Set(["debut", "fin_prevue", "echeance", "fait_le", "date_audit", "cloture_le", "date_devis", "date_facture", "date_paiement", "date_debut"]);
const NOMBRES = new Set(["client_id", "mission_id", "modele_id", "audit_id", "constat_id", "devis_id", "facture_id", "formation_id", "effectif", "ordre", "montant", "version", "validite_jours", "remise", "prix", "duree_heures", "note_eval"]);
const BOOLEENS = new Set(["visible_client", "actif", "present", "efficace"]);
const nettoyer = (t, body, creation) => {
  const d = {};
  for (const c of TABLES[t].cols) {
    if (!(c in body)) continue;
    let v = body[c];
    if (v === "" || v === undefined) v = null;
    if (v != null && DATES.has(c) && !/^\d{4}-\d{2}-\d{2}/.test(String(v))) fail(400, "Date invalide.");
    if (v != null && NOMBRES.has(c)) { v = Number(String(v).replace(",", ".").replace(/\s/g, "")); if (!Number.isFinite(v)) fail(400, "Nombre invalide."); }
    if (BOOLEENS.has(c)) v = v == null ? (c === "efficace" ? null : false) : v === true || v === "true" || v === 1;
    if (c === "lignes") v = lignesValides(v);
    if (typeof v === "string") v = texte(v, c === "contenu" ? 200000 : 5000);
    d[c] = v;
  }
  if (creation) for (const r of TABLES[t].requis) if (d[r] == null || d[r] === "") fail(400, "Champ obligatoire manquant.");
  return d;
};
const lignesValides = (l) => (Array.isArray(l) ? l : []).slice(0, 60).map((x) => ({
  designation: texte(x?.designation, 500) || "", detail: texte(x?.detail, 2000) || "",
  qte: Number(x?.qte) || 0, pu: Math.round(Number(x?.pu) || 0),
}));
const totalLignes = (lignes, remise = 0) => Math.max(0, (lignes || []).reduce((t, l) => t + Math.round((Number(l.qte) || 0) * (Number(l.pu) || 0)), 0) - (Number(remise) || 0));
const nomTable = (ctx) => { const t = ctx.params.table; if (!TABLES[t]) fail(404, "Inconnu."); return t; };
const selectListe = (t) => {
  const c = TABLES[t].client ? ", c.nom as client_nom" : "";
  const j = TABLES[t].client ? " left join aq.clients c on c.id=t.client_id" : "";
  const extra = t === "factures" ? ", (select coalesce(sum(p.montant),0) from aq.paiements p where p.facture_id=t.id) as paye"
    : t === "missions" ? ", (select count(*) from aq.etapes e where e.mission_id=t.id) as nb_etapes, (select count(*) from aq.etapes e where e.mission_id=t.id and e.statut='fait') as etapes_faites"
    : t === "audits" ? ", (select count(*) from aq.constats k where k.audit_id=t.id and k.type='nc') as nb_nc, (select count(*) from aq.constats k where k.audit_id=t.id and k.type='obs') as nb_obs"
    : t === "formations" ? ", (select count(*) from aq.participants p where p.formation_id=t.id) as nb_participants" : "";
  return `select t.*${c}${extra} from aq.${t} t${j}`;
};
const avecTotal = (t, r) => (r && (t === "devis" || t === "factures") ? { ...r, total: totalLignes(r.lignes, r.remise) } : r);

route("GET", "/t/:table", async (ctx) => {
  exigeCabinet(ctx);
  const t = nomTable(ctx);
  const w = [], p = [];
  for (const f of TABLES[t].filtres) if (ctx.query[f] != null && ctx.query[f] !== "") { p.push(ctx.query[f]); w.push(`t.${f}=$${p.length}`); }
  const rows = await q(`${selectListe(t)}${w.length ? " where " + w.join(" and ") : ""} order by ${TABLES[t].ordre} limit 2000`, p);
  return rows.map((r) => avecTotal(t, r));
});
route("GET", "/t/:table/:id", async (ctx) => {
  exigeCabinet(ctx);
  const t = nomTable(ctx);
  const r = await one(`${selectListe(t)} where t.id=$1`, [ctx.params.id]);
  if (!r) fail(404, "Introuvable.");
  return avecTotal(t, r);
});
const numeroSuivant = async (prefixe, table) => {
  const an = new Date().getFullYear();
  const r = await one(`select coalesce(max(substring(numero from '\\d+$')::int), 0) + 1 as n from aq.${table} where numero like $1`, [`${prefixe}-${an}-%`]);
  return `${prefixe}-${an}-${String(r.n).padStart(3, "0")}`;
};
const inserer = async (t, d) => {
  const k = Object.keys(d);
  return one(`insert into aq.${t} (${k.join(",")}) values (${k.map((_, i) => `$${i + 1}`).join(",")}) returning *`, k.map((c) => d[c]));
};
const creer = async (ctx, t, body) => {
  const d = nettoyer(t, body, true);
  if (TABLES[t].numero) d.numero = await numeroSuivant(TABLES[t].numero, t);
  const r = await inserer(t, d);
  await journal(ctx, "creation", t, r.id);
  return avecTotal(t, r);
};
route("POST", "/t/:table", async (ctx) => {
  exigeCabinet(ctx);
  const t = nomTable(ctx);
  if (t === "missions") return creerMission(ctx, ctx.body);
  return creer(ctx, t, ctx.body);
});
route("PUT", "/t/:table/:id", async (ctx) => {
  exigeCabinet(ctx);
  const t = nomTable(ctx);
  const d = nettoyer(t, ctx.body, false);
  if (t === "etapes" && "statut" in d) d.fait_le = d.statut === "fait" ? (d.fait_le || new Date().toISOString().slice(0, 10)) : null;
  if (t === "actions" && "statut" in d && d.statut === "verifiee" && !("cloture_le" in d)) d.cloture_le = new Date().toISOString().slice(0, 10);
  const k = Object.keys(d);
  if (!k.length) fail(400, "Rien à modifier.");
  const set = k.map((c, i) => `${c}=$${i + 2}`).join(", ") + (TABLES[t].maj ? ", updated_at=now()" : "");
  const r = await one(`update aq.${t} set ${set} where id=$1 returning *`, [ctx.params.id, ...k.map((c) => d[c])]);
  if (!r) fail(404, "Introuvable.");
  await journal(ctx, "modification", t, r.id);
  return avecTotal(t, r);
});
route("DELETE", "/t/:table/:id", async (ctx) => {
  exigeCabinet(ctx);
  const t = nomTable(ctx);
  if (t === "clients") exigeAdmin(ctx);
  if (t === "factures") {
    const p = await one("select count(*) as n from aq.paiements where facture_id=$1", [ctx.params.id]);
    if (p.n > 0) fail(400, "Cette facture a des paiements : annulez-la plutôt que de la supprimer.");
  }
  await q(`delete from aq.${t} where id=$1`, [ctx.params.id]);
  await journal(ctx, "suppression", t, Number(ctx.params.id));
  return { ok: true };
});

// ── Missions : étapes types selon le type et le référentiel ──
const creerMission = async (ctx, body) => {
  const m = await creer(ctx, "missions", body);
  const etapes = ETAPES_TYPES[`${m.type}:${m.referentiel || ""}`] || ETAPES_TYPES[m.type] || [];
  if (etapes.length && body.etapes_types !== false) {
    const vals = [], p = [];
    etapes.forEach((titre, i) => { p.push(m.id, i + 1, titre); vals.push(`($${p.length - 2},$${p.length - 1},$${p.length})`); });
    await q(`insert into aq.etapes (mission_id, ordre, titre) values ${vals.join(",")}`, p);
  }
  return m;
};

// ── Documents : copie d'un modèle avec les informations du client ──
const remplir = (contenu, v) => String(contenu || "").replace(/\{\{\s*(\w+)\s*\}\}/g, (x, k) => (v[k] != null && v[k] !== "" ? String(v[k]) : x));
const variablesClient = (c, cab) => ({
  entreprise: c.nom, client: c.nom, ville: c.ville, adresse: c.adresse, secteur: c.secteur, responsable: c.contact, fonction: c.fonction,
  telephone: c.telephone, effectif: c.effectif, cabinet: cab.nom, date: new Date().toLocaleDateString("fr-FR"), annee: new Date().getFullYear(),
});
route("POST", "/documents/depuis-modeles", async (ctx) => {
  exigeCabinet(ctx);
  const ids = (Array.isArray(ctx.body.modele_ids) ? ctx.body.modele_ids : [ctx.body.modele_id]).map(Number).filter(Boolean).slice(0, 100);
  if (!ids.length) fail(400, "Choisissez au moins un modèle.");
  const [[c], [cab], mods] = await tx([
    ["select * from aq.clients where id=$1", [ctx.body.client_id]],
    ["select * from aq.cabinet where id=1"],
    ["select * from aq.modeles where id = any($1::int[]) order by categorie, code nulls last, titre", [`{${ids.join(",")}}`]],
  ]);
  if (!c) fail(404, "Client introuvable.");
  const v = variablesClient(c, cab);
  const crees = [];
  for (const m of mods) crees.push(await inserer("documents", { client_id: c.id, mission_id: Number(ctx.body.mission_id) || null, modele_id: m.id, code: m.code, titre: m.titre, categorie: m.categorie, contenu: remplir(m.contenu, v) }));
  await journal(ctx, "documents_depuis_modeles", "clients", c.id, { n: crees.length });
  return crees;
});
route("POST", "/documents/:id/valider", async (ctx) => {
  exigeCabinet(ctx);
  const r = await one(`update aq.documents set statut='valide', version = case when valide_le is null then version else version + 1 end, valide_le=current_date, updated_at=now()
    where id=$1 returning *`, [ctx.params.id]);
  if (!r) fail(404, "Introuvable.");
  await journal(ctx, "validation", "documents", r.id, { version: r.version });
  return r;
});

// ── Audits : les écarts deviennent des actions ──
route("POST", "/audits/:id/actions", async (ctx) => {
  exigeCabinet(ctx);
  const a = await one("select * from aq.audits where id=$1", [ctx.params.id]);
  if (!a) fail(404, "Audit introuvable.");
  const ks = await q(`select * from aq.constats k where k.audit_id=$1 and k.type in ('nc','obs')
    and not exists (select 1 from aq.actions x where x.constat_id=k.id) order by k.ordre, k.id`, [a.id]);
  for (const k of ks) await inserer("actions", {
    client_id: a.client_id, audit_id: a.id, constat_id: k.id, origine: `${a.type === "diagnostic" ? "Diagnostic" : "Audit"} du ${a.date_audit ? String(a.date_audit).slice(0, 10).split("-").reverse().join("/") : ""}${k.ref ? ` — ${k.ref}` : ""}`,
    description: `Traiter : ${k.constat || k.exigence || "écart relevé"}`, type: k.type === "nc" ? "corrective" : "amelioration",
  });
  return { crees: ks.length };
});

// ── Devis → facture ──
route("POST", "/devis/:id/facturer", async (ctx) => {
  exigeCabinet(ctx);
  const d = await one("select * from aq.devis where id=$1", [ctx.params.id]);
  if (!d) fail(404, "Devis introuvable.");
  const ech = new Date(Date.now() + 15 * 86400e3).toISOString().slice(0, 10);
  const f = await creer(ctx, "factures", { client_id: d.client_id, devis_id: d.id, mission_id: d.mission_id, objet: d.objet, lignes: d.lignes, remise: d.remise, echeance: ech });
  await q("update aq.devis set statut='accepte' where id=$1", [d.id]);
  return f;
});

// ── Kits de départ (bibliothèque et offres) : n'ajoute que ce qui manque ──
const installerKits = async (forcer) => {
  if (!forcer) { const { n } = await one("select count(*) as n from aq.modeles"); if (n > 0) return { modeles: 0, offres: 0 }; }
  const codes = new Set((await q("select code from aq.modeles where code is not null")).map((r) => r.code));
  const noms = new Set((await q("select nom from aq.offres")).map((r) => r.nom));
  const m = MODELES.filter((x) => !codes.has(x.code)), o = OFFRES.filter((x) => !noms.has(x.nom));
  if (m.length || o.length) await tx([
    ...m.map((x) => ["insert into aq.modeles (code, titre, categorie, referentiel, contenu) values ($1,$2,$3,$4,$5)", [x.code, x.titre, x.categorie, x.referentiel, x.contenu]]),
    ...o.map((x) => ["insert into aq.offres (nom, description, prix, unite, ordre) values ($1,$2,$3,$4,$5)", [x.nom, x.description, x.prix, x.unite, x.ordre]]),
  ]);
  return { modeles: m.length, offres: o.length };
};
route("POST", "/kits-depart", async (ctx) => { exigeAdmin(ctx); return installerKits(true); });

// ── Tableau de bord ──
route("GET", "/tableau-de-bord", async (ctx) => {
  exigeCabinet(ctx);
  const [[c], [m], [a], facts, [form], prochaines] = await tx([
    ["select count(*) filter (where statut='actif') as actifs, count(*) filter (where statut='prospect') as prospects, count(*) as total from aq.clients"],
    ["select count(*) filter (where statut='en_cours') as en_cours, count(*) filter (where statut='a_venir') as a_venir from aq.missions"],
    ["select count(*) filter (where statut in ('a_faire','en_cours')) as ouvertes, count(*) filter (where statut in ('a_faire','en_cours') and echeance < current_date) as en_retard from aq.actions"],
    [`select f.id, f.numero, f.date_facture, f.echeance, f.lignes, f.remise, c.nom as client_nom, (select coalesce(sum(p.montant),0) from aq.paiements p where p.facture_id=f.id) as paye
      from aq.factures f join aq.clients c on c.id=f.client_id where f.statut='emise'`],
    ["select count(*) filter (where statut='prevue' and date_debut >= current_date) as a_venir, coalesce(sum((select count(*) from aq.participants p where p.formation_id=f.id)) filter (where statut='realisee' and extract(year from date_debut)=extract(year from current_date)),0) as formes_annee from aq.formations f"],
    [`(select 'etape' as genre, e.id, e.titre, e.echeance, m.id as mission_id, m.titre as mission, c.id as client_id, c.nom as client_nom from aq.etapes e join aq.missions m on m.id=e.mission_id join aq.clients c on c.id=m.client_id
        where e.statut <> 'fait' and e.echeance is not null and m.statut='en_cours')
      union all
      (select 'action', x.id, x.description, x.echeance, null, null, c.id, c.nom from aq.actions x join aq.clients c on c.id=x.client_id where x.statut in ('a_faire','en_cours') and x.echeance is not null)
      order by echeance limit 12`],
  ]);
  const an = new Date().getFullYear();
  const lignes = facts.map((f) => ({ ...f, total: totalLignes(f.lignes, f.remise) }));
  const impayes = lignes.filter((f) => f.total > f.paye).map(({ lignes: _l, ...f }) => ({ ...f, reste: f.total - f.paye }));
  const { encaisse } = await one("select coalesce(sum(montant),0) as encaisse from aq.paiements where extract(year from date_paiement)=$1", [an]);
  return { clients: c, missions: m, actions: a, impayes, reste_a_encaisser: impayes.reduce((t, f) => t + f.reste, 0), encaisse_annee: encaisse, formations: form, prochaines };
});

// ── Fiche client complète ──
route("GET", "/clients/:id/tout", async (ctx) => {
  exigeCabinet(ctx);
  const id = ctx.params.id;
  const [[client], missions, documents, audits, actions, formations, devis, factures, acces] = await tx([
    ["select * from aq.clients where id=$1", [id]],
    [`${selectListe("missions")} where t.client_id=$1 order by ${TABLES.missions.ordre}`, [id]],
    ["select id, code, titre, categorie, version, statut, visible_client, mission_id, updated_at from aq.documents where client_id=$1 order by code nulls last, titre", [id]],
    [`${selectListe("audits")} where t.client_id=$1 order by ${TABLES.audits.ordre}`, [id]],
    [`${selectListe("actions")} where t.client_id=$1 order by ${TABLES.actions.ordre}`, [id]],
    [`${selectListe("formations")} where t.client_id=$1 order by ${TABLES.formations.ordre}`, [id]],
    [`${selectListe("devis")} where t.client_id=$1 order by ${TABLES.devis.ordre}`, [id]],
    [`${selectListe("factures")} where t.client_id=$1 order by ${TABLES.factures.ordre}`, [id]],
    [`select ${USER_COLS} from aq.utilisateurs u where u.client_id=$1 order by u.nom`, [id]],
  ]);
  if (!client) fail(404, "Client introuvable.");
  return { client, missions, documents, audits, actions, formations, devis: devis.map((r) => avecTotal("devis", r)), factures: factures.map((r) => avecTotal("factures", r)), acces };
});

// ── Cabinet et comptes ──
const COLS_CABINET = ["nom", "slogan", "societe", "adresse", "telephone", "email", "site_web", "ninea", "rccm", "logo", "conditions_devis", "mentions_facture"];
route("PUT", "/cabinet", async (ctx) => {
  exigeAdmin(ctx);
  const k = COLS_CABINET.filter((c) => c in ctx.body);
  if (!k.length) fail(400, "Rien à modifier.");
  if (ctx.body.logo && String(ctx.body.logo).length > 400000) fail(400, "Logo trop lourd.");
  const r = await one(`update aq.cabinet set ${k.map((c, i) => `${c}=$${i + 1}`).join(", ")}, updated_at=now() where id=1 returning *`, k.map((c) => texte(ctx.body[c], 400000) || null));
  await journal(ctx, "modification", "cabinet", 1);
  return r;
});
const mdpProvisoire = () => {
  const l = "abcdefghjkmnpqrstuvwxyz", c = "23456789";
  const pick = (s) => s[crypto.randomInt(s.length)];
  return Array.from({ length: 6 }, () => pick(l)).join("") + Array.from({ length: 4 }, () => pick(c)).join("");
};
route("GET", "/utilisateurs", async (ctx) => {
  exigeCabinet(ctx);
  return q(`select ${USER_COLS}, c.nom as client_nom from aq.utilisateurs u left join aq.clients c on c.id=u.client_id order by u.role, u.nom`);
});
route("POST", "/utilisateurs", async (ctx) => {
  exigeCabinet(ctx);
  const b = ctx.body;
  const role = ["admin", "consultant", "client"].includes(b.role) ? b.role : "client";
  if (role !== "client") exigeAdmin(ctx);
  if (!String(b.nom || "").trim() || !/^\S+@\S+\.\S+$/.test(String(b.email || "").trim())) fail(400, "Nom et e-mail valides obligatoires.");
  if (role === "client" && !b.client_id) fail(400, "Choisissez le client.");
  const mdp = mdpProvisoire();
  const u = await one(`insert into aq.utilisateurs (nom, email, mot_de_passe, role, client_id) values ($1, lower($2), crypt($3, gen_salt('bf')), $4, $5)
    returning id, nom, email, role, client_id`, [b.nom.trim(), b.email.trim(), mdp, role, role === "client" ? Number(b.client_id) : null]);
  await journal(ctx, "creation", "utilisateurs", u.id, { role });
  return { ...u, mot_de_passe_provisoire: mdp };
});
route("PUT", "/utilisateurs/:id", async (ctx) => {
  exigeCabinet(ctx);
  const cible = await one("select * from aq.utilisateurs where id=$1", [ctx.params.id]);
  if (!cible) fail(404, "Introuvable.");
  if (cible.role !== "client") exigeAdmin(ctx);
  if (Number(ctx.params.id) === ctx.user.id && ctx.body.actif === false) fail(400, "Vous ne pouvez pas désactiver votre propre compte.");
  if (ctx.body.reinitialiser) {
    const mdp = mdpProvisoire();
    await q("update aq.utilisateurs set mot_de_passe=crypt($1, gen_salt('bf')), doit_changer_mdp=true where id=$2", [mdp, cible.id]);
    await journal(ctx, "reinitialisation", "utilisateurs", cible.id);
    return { ok: true, mot_de_passe_provisoire: mdp };
  }
  const r = await one(`update aq.utilisateurs set nom=coalesce($2, nom), actif=coalesce($3, actif) where id=$1 returning id, nom, email, role, client_id, actif`,
    [cible.id, ctx.body.nom ? String(ctx.body.nom).trim() : null, typeof ctx.body.actif === "boolean" ? ctx.body.actif : null]);
  return r;
});
route("DELETE", "/utilisateurs/:id", async (ctx) => {
  exigeCabinet(ctx);
  const cible = await one("select * from aq.utilisateurs where id=$1", [ctx.params.id]);
  if (!cible) return { ok: true };
  if (cible.role !== "client") exigeAdmin(ctx);
  if (cible.id === ctx.user.id) fail(400, "Vous ne pouvez pas supprimer votre propre compte.");
  await q("delete from aq.utilisateurs where id=$1", [cible.id]);
  return { ok: true };
});
route("GET", "/journal", async (ctx) => {
  exigeAdmin(ctx);
  return q("select j.*, u.nom as utilisateur from aq.journal j left join aq.utilisateurs u on u.id=j.utilisateur_id order by j.id desc limit 200");
});

// ── Espace client : seulement ce que le cabinet a choisi de partager ──
const exigeClient = (ctx) => { if (ctx.user.role !== "client") fail(403, "Espace réservé aux clients."); return ctx.user.client_id; };
route("GET", "/portail", async (ctx) => {
  const cid = exigeClient(ctx);
  const [[client], missions, etapes, documents, audits, actions, formations, factures] = await tx([
    ["select id, nom, ville, secteur, contact from aq.clients where id=$1", [cid]],
    ["select id, type, referentiel, titre, debut, fin_prevue, statut from aq.missions where client_id=$1 and statut <> 'annulee' order by debut desc nulls last", [cid]],
    ["select e.id, e.mission_id, e.ordre, e.titre, e.statut, e.echeance, e.fait_le from aq.etapes e join aq.missions m on m.id=e.mission_id where m.client_id=$1 and e.visible_client order by e.ordre, e.id", [cid]],
    ["select id, code, titre, categorie, version, statut, updated_at from aq.documents where client_id=$1 and visible_client order by code nulls last, titre", [cid]],
    ["select id, type, referentiel, date_audit, auditeur, (select count(*) from aq.constats k where k.audit_id=a.id and k.type='nc') as nb_nc from aq.audits a where client_id=$1 and visible_client order by date_audit desc", [cid]],
    ["select id, origine, description, type, responsable, echeance, statut, commentaire_client, cloture_le from aq.actions where client_id=$1 and visible_client order by case statut when 'a_faire' then 0 when 'en_cours' then 1 when 'realisee' then 2 else 3 end, echeance nulls last", [cid]],
    ["select f.id, f.theme, f.date_debut, f.duree_heures, f.lieu, f.formateur, f.statut, (select count(*) from aq.participants p where p.formation_id=f.id) as nb_participants from aq.formations f where client_id=$1 and visible_client order by date_debut desc", [cid]],
    ["select f.*, (select coalesce(sum(p.montant),0) from aq.paiements p where p.facture_id=f.id) as paye from aq.factures f where client_id=$1 and visible_client and statut='emise' order by date_facture desc", [cid]],
  ]);
  return { client, missions: missions.map((m) => ({ ...m, etapes: etapes.filter((e) => e.mission_id === m.id) })), documents, audits, actions, formations,
    factures: factures.map((f) => ({ id: f.id, numero: f.numero, date_facture: f.date_facture, echeance: f.echeance, objet: f.objet, total: totalLignes(f.lignes, f.remise), paye: f.paye })) };
});
const partage = async (table, id, cid, extra = "") => {
  const r = await one(`select * from aq.${table} where id=$1 and client_id=$2 and visible_client${extra}`, [id, cid]);
  if (!r) fail(404, "Document non disponible.");
  return r;
};
route("GET", "/portail/documents/:id", async (ctx) => partage("documents", ctx.params.id, exigeClient(ctx)));
route("GET", "/portail/audits/:id", async (ctx) => {
  const a = await partage("audits", ctx.params.id, exigeClient(ctx));
  return { ...a, constats: await q("select * from aq.constats where audit_id=$1 order by ordre, id", [a.id]) };
});
route("GET", "/portail/factures/:id", async (ctx) => {
  const f = await partage("factures", ctx.params.id, exigeClient(ctx), " and statut='emise'");
  const paiements = await q("select date_paiement, montant, mode from aq.paiements where facture_id=$1 order by date_paiement", [f.id]);
  return { ...f, total: totalLignes(f.lignes, f.remise), paye: paiements.reduce((t, p) => t + p.montant, 0), paiements };
});
route("GET", "/portail/formations/:id", async (ctx) => {
  const f = await partage("formations", ctx.params.id, exigeClient(ctx));
  return { ...f, participants: await q("select nom, poste, present, note_eval from aq.participants where formation_id=$1 order by nom", [f.id]) };
});
route("PUT", "/portail/actions/:id", async (ctx) => {
  const cid = exigeClient(ctx);
  const statut = ["a_faire", "en_cours", "realisee"].includes(ctx.body.statut) ? ctx.body.statut : null;
  const r = await one(`update aq.actions set statut=coalesce($3, statut), commentaire_client=coalesce($4, commentaire_client)
    where id=$1 and client_id=$2 and visible_client and statut <> 'verifiee' returning id, statut, commentaire_client`, [ctx.params.id, cid, statut, ctx.body.commentaire_client != null ? texte(ctx.body.commentaire_client, 2000) : null]);
  if (!r) fail(400, "Action introuvable ou déjà vérifiée par le cabinet.");
  await journal(ctx, "client_action", "actions", r.id, { statut: r.statut });
  return r;
});

// ── Santé ──
route("GET", "/", async () => { const r = await one("select count(*) as n from aq.modeles"); return { ok: true, service: "angy-qualite-pro api", base: true, modeles: r.n }; }, { public: true });

// ═══════════════════════════════════════════════════════════════════════════
// Routes accessibles tant que le mot de passe provisoire n'a pas été changé.
const AVANT_MDP = new Set(["GET /auth/moi", "POST /auth/mot-de-passe"]);
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const rewritten = url.searchParams.get("__p");
    url.searchParams.delete("__p");
    const path = rewritten !== null ? "/" + rewritten.replace(/^\/+/, "") : url.pathname.replace(/^\/api/, "") || "/";
    try {
      if (Number(request.headers.get("content-length") || 0) > 3_000_000) fail(413, "Envoi trop volumineux.");
      for (const r of routes) {
        if (r.method !== request.method) continue;
        const m = path.match(r.re);
        if (!m) continue;
        const ctx = {
          ip: ipDe(request),
          params: Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])),
          query: Object.fromEntries(url.searchParams),
          body: ["POST", "PUT"].includes(request.method) ? await request.json().catch(() => ({})) : {},
          token: (request.headers.get("authorization") || "").replace(/^Bearer /, ""),
        };
        if (!r.pub) {
          ctx.user = await utilisateurDe(ctx);
          if (ctx.user.doit_changer_mdp && !AVANT_MDP.has(`${r.method} ${r.pattern}`)) fail(403, "Choisissez d'abord votre mot de passe personnel.");
        }
        return json(await r.handler(ctx));
      }
      return json({ error: "Route inconnue." }, 404);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: "Erreur interne. Réessayez." }, 500);
    }
  },
};
