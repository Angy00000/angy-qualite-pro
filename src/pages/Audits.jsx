import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useApi, Spinner, ErrorBox, Empty, Badge, FormModal, Select, Textarea, useToast, Field, Input, Modal } from "../ui";
import { useSession } from "../session";
import { Feuille, BoutonImprimer } from "../feuille";
import { champsAudit } from "../champs";
import { GRILLES } from "../grilles";
import { TYPES_AUDIT, TYPES_CONSTAT, date, aujourdhui } from "../format";

export default function Audits() {
  const { data, loading, error } = useApi("/t/audits");
  const clients = useApi("/t/clients");
  const s = useSession();
  const nav = useNavigate();
  const [form, setForm] = useState(false);
  return (
    <>
      <div className="entete-page"><div><h1>Audits et diagnostics</h1><p className="muted">Diagnostics, audits internes, audits à blanc et visites de suivi.</p></div>
        <button className="btn primaire" onClick={() => setForm(true)}>+ Audit ou diagnostic</button></div>
      {loading ? <Spinner /> : error ? <ErrorBox error={error} /> : !data.length ? <Empty titre="Aucun audit" /> : (
        <div className="tableau"><table><thead><tr><th>Date</th><th>Client</th><th>Type</th><th>Référentiel</th><th>Écarts</th></tr></thead>
          <tbody>{data.map((a) => <tr key={a.id} className="cliquable" onClick={() => nav(`/audits/${a.id}`)}><td>{date(a.date_audit)}</td><td><b>{a.client_nom}</b></td><td>{TYPES_AUDIT[a.type] || a.type}</td><td>{a.referentiel}</td><td>{a.nb_nc} NC · {a.nb_obs} obs.</td></tr>)}</tbody></table></div>)}
      {form && <FormModal titre="Nouvel audit" champs={champsAudit(clients.data)} initial={{ type: "diagnostic", date_audit: aujourdhui(), auditeur: s.user.nom }} onClose={() => setForm(false)}
        onSave={async (v) => { const r = await api.post("/t/audits", v); nav(`/audits/${r.id}`); }} />}
    </>
  );
}

const REPONSES = [["c", "Conforme"], ["obs", "Observation"], ["nc", "Non conforme"], ["na", "N/A"]];
const scoreDe = (ks) => {
  const ev = ks.filter((k) => k.type !== "na");
  if (!ev.length) return null;
  const pts = ev.reduce((t, k) => t + (k.type === "c" || k.type === "pf" ? 1 : k.type === "obs" ? 0.5 : 0), 0);
  return Math.round((pts / ev.length) * 100);
};
const couleur = (p) => (p == null ? "#8190a8" : p >= 85 ? "#15803d" : p >= 60 ? "#d97706" : "#dc2626");

export function AuditPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const a = useApi(`/t/audits/${id}`);
  const k = useApi("/t/constats", { audit_id: id });
  const client = useApi(a.data ? `/t/clients/${a.data.client_id}` : null);
  const actions = useApi(a.data ? "/t/actions" : null, { audit_id: id });
  const [edit, setEdit] = useState(false);
  const [grilleCle, setGrilleCle] = useState("");
  const [libre, setLibre] = useState(null);
  const [vue, setVue] = useState("saisie");
  const constats = k.data || [];
  const grilleDetectee = useMemo(() => Object.keys(GRILLES).find((g) => GRILLES[g].chapitres.some(([, , qs]) => qs.some(([n]) => constats.some((x) => x.ref === n)))), [constats]);
  const grille = GRILLES[grilleCle || grilleDetectee];
  if (a.loading && !a.data) return <Spinner />;
  if (a.error) return <ErrorBox error={a.error} />;
  const au = a.data;
  const refsGrille = new Set(grille ? grille.chapitres.flatMap(([, , qs]) => qs.map(([n]) => n)) : []);
  const parRef = Object.fromEntries(constats.map((x) => [x.ref, x]));
  const repondre = async (n, q, type, ordre) => {
    const ex = parRef[n];
    if (ex && ex.type === type) { await api.del(`/t/constats/${ex.id}`); }
    else if (ex) { const r = await api.put(`/t/constats/${ex.id}`, { type }); k.setData((l) => l.map((x) => (x.id === ex.id ? r : x))); return; }
    else { const r = await api.post("/t/constats", { audit_id: au.id, ref: n, exigence: q, type, ordre }); k.setData((l) => [...l, r]); return; }
    k.reload();
  };
  const majConstat = async (x, patch) => { const r = await api.put(`/t/constats/${x.id}`, patch); k.setData((l) => l.map((y) => (y.id === x.id ? r : y))); };
  const ecarts = constats.filter((x) => x.type === "nc" || x.type === "obs").sort((x, y) => (x.type === "nc" ? 0 : 1) - (y.type === "nc" ? 0 : 1));
  const forts = constats.filter((x) => x.type === "pf");
  const libres = constats.filter((x) => !refsGrille.has(x.ref));
  const score = grille ? scoreDe(constats.filter((x) => refsGrille.has(x.ref))) : null;
  const creerActions = async () => { const r = await api.post(`/audits/${au.id}/actions`); toast(`${r.crees} action${r.crees > 1 ? "s" : ""} créée${r.crees > 1 ? "s" : ""}`); actions.reload(); };
  const rapport = (
    <Feuille titre={`Rapport — ${TYPES_AUDIT[au.type] || au.type}`} sousTitre={au.referentiel} reference={`Audit du ${date(au.date_audit)} · auditeur : ${au.auditeur || "—"}`} client={client.data}>
      <h2>Périmètre et personnes rencontrées</h2>
      <p style={{ whiteSpace: "pre-wrap" }}>{au.perimetre || "—"}{au.personnes ? `\nPersonnes rencontrées : ${au.personnes}` : ""}</p>
      {grille && <>
        <h2>Résultat</h2>
        <div className="score-bloc">
          <div className="score" style={{ borderColor: couleur(score), color: couleur(score) }}><b>{score == null ? "—" : `${score} %`}</b><small>de conformité</small></div>
          <div className="chapitres">{grille.chapitres.map(([num, titre, qs]) => { const p = scoreDe(constats.filter((x) => qs.some(([n]) => n === x.ref))); return (
            <div key={num} className="chap"><span>{num}. {titre}</span><div className="jauge"><div style={{ width: `${p || 0}%`, background: couleur(p) }} /></div><b>{p == null ? "—" : `${p} %`}</b></div>); })}</div>
        </div>
      </>}
      <h2>Écarts relevés ({ecarts.length})</h2>
      {!ecarts.length ? <p>Aucun écart relevé.</p> : <table><thead><tr><th>Réf.</th><th>Type</th><th>Exigence</th><th>Constat</th></tr></thead>
        <tbody>{ecarts.map((x) => <tr key={x.id}><td><b>{x.ref}</b></td><td><Badge v={x.type} map={TYPES_CONSTAT} /></td><td>{x.exigence}</td><td>{x.constat}</td></tr>)}</tbody></table>}
      {forts.length > 0 && <><h2>Points forts</h2><ul>{forts.map((x) => <li key={x.id}>{x.constat || x.exigence}</li>)}</ul></>}
      <h2>Conclusion</h2>
      <p style={{ whiteSpace: "pre-wrap" }}>{au.conclusion || "—"}</p>
      {actions.data?.length > 0 && <><h2>Plan d'action</h2><table><thead><tr><th>Action</th><th>Responsable</th><th>Échéance</th></tr></thead><tbody>{actions.data.map((x) => <tr key={x.id}><td>{x.description}</td><td>{x.responsable}</td><td>{date(x.echeance)}</td></tr>)}</tbody></table></>}
    </Feuille>
  );
  return (
    <>
      <div className="fil no-print"><Link to={`/clients/${au.client_id}?onglet=audits`}>{au.client_nom}</Link> › {TYPES_AUDIT[au.type] || au.type} du {date(au.date_audit)}</div>
      <div className="entete-page no-print">
        <div><h1>{TYPES_AUDIT[au.type] || au.type} — {au.client_nom}</h1><p className="muted">{au.referentiel} · {date(au.date_audit)} · {au.auditeur} · {au.visible_client ? "rapport partagé avec le client" : "non partagé"}</p></div>
        <div className="actions-entete">
          <button className="btn" onClick={() => setVue(vue === "saisie" ? "rapport" : "saisie")}>{vue === "saisie" ? "Voir le rapport" : "Revenir à la saisie"}</button>
          <button className="btn" onClick={() => setEdit(true)}>Modifier</button>
          <button className="btn primaire" onClick={creerActions} disabled={!ecarts.length}>Écarts → plan d'action</button>
        </div>
      </div>
      {vue === "rapport" ? <><div className="barre-outils no-print"><BoutonImprimer label="Imprimer le rapport / PDF" /></div>{rapport}</> : <>
        <div className="carte">
          <div className="entete-carte"><h2>Grille d'audit</h2>{!grille && <Select options={Object.entries(GRILLES).map(([g, x]) => [g, x.nom])} vide="Charger une grille…" value={grilleCle} onChange={(e) => setGrilleCle(e.target.value)} />}{grille && <b style={{ color: couleur(score) }}>{score == null ? "" : `${score} %`}</b>}</div>
          {!grille ? <p className="muted">Chargez une grille pour répondre question par question, ou ajoutez vos constats librement ci-dessous.</p> : grille.chapitres.map(([num, titre, qs]) => (
            <div key={num} className="chapitre-grille"><h3>{num}. {titre}</h3>
              {qs.map(([n, q], i) => { const x = parRef[n]; return (
                <div key={n} className="question">
                  <p><b>{n}</b> {q}</p>
                  <div className="reponses">{REPONSES.map(([t, l]) => <button key={t} className={`rep ${t}${x?.type === t ? " choisie" : ""}`} onClick={() => repondre(n, q, t, Number(num) * 100 + i)}>{l}</button>)}</div>
                  {x && (x.type === "nc" || x.type === "obs") && <Textarea rows={2} placeholder="Constat / preuve" defaultValue={x.constat} onBlur={(e) => e.target.value !== (x.constat || "") && majConstat(x, { constat: e.target.value })} />}
                </div>); })}
            </div>
          ))}
        </div>
        <div className="carte">
          <div className="entete-carte"><h2>Constats libres</h2><button className="btn" onClick={() => setLibre({ type: "nc" })}>+ Constat</button></div>
          {!libres.length ? <p className="muted">Aucun.</p> : <div className="tableau"><table><thead><tr><th>Réf.</th><th>Type</th><th>Exigence</th><th>Constat</th></tr></thead>
            <tbody>{libres.map((x) => <tr key={x.id} className="cliquable" onClick={() => setLibre(x)}><td>{x.ref}</td><td><Badge v={x.type} map={TYPES_CONSTAT} /></td><td>{x.exigence}</td><td>{x.constat}</td></tr>)}</tbody></table></div>}
        </div>
        <div className="carte"><h2>Conclusion</h2><Textarea rows={4} defaultValue={au.conclusion} placeholder="Synthèse, points forts, priorités…" onBlur={async (e) => { if (e.target.value !== (au.conclusion || "")) { await api.put(`/t/audits/${au.id}`, { conclusion: e.target.value }); a.reload(); toast("Conclusion enregistrée"); } }} /></div>
        {actions.data?.length > 0 && <div className="carte"><h2>Actions issues de cet audit</h2><ul className="liste">{actions.data.map((x) => <li key={x.id}><span className="date">{date(x.echeance)}</span><div><Link to={`/clients/${au.client_id}?onglet=actions`}>{x.description}</Link><small>{x.responsable || "Responsable à désigner"}</small></div></li>)}</ul></div>}
        <div className="zone-impression">{rapport}</div>
      </>}
      {edit && <FormModal titre="Modifier l'audit" champs={[...champsAudit(), ["conclusion", "Conclusion", "textarea"]]} initial={au} onClose={() => setEdit(false)}
        onSave={async (v) => { await api.put(`/t/audits/${au.id}`, v); a.reload(); }}
        onDelete={async () => { await api.del(`/t/audits/${au.id}`); nav(`/clients/${au.client_id}?onglet=audits`); }} />}
      {libre && <FormModal titre={libre.id ? "Modifier le constat" : "Nouveau constat"} champs={[["ref", "Référence", "text", null, { aide: "Ex. § 7.5 ou 6.3" }], ["type", "Type", "select", TYPES_CONSTAT], ["exigence", "Exigence", "textarea", null, { rows: 2 }], ["constat", "Constat / preuve", "textarea"]]} initial={libre} onClose={() => setLibre(null)}
        onSave={async (v) => { libre.id ? await api.put(`/t/constats/${libre.id}`, v) : await api.post("/t/constats", { ...v, audit_id: au.id, ordre: 9000 + constats.length }); k.reload(); }}
        onDelete={libre.id ? async () => { await api.del(`/t/constats/${libre.id}`); k.reload(); } : null} />}
    </>
  );
}
