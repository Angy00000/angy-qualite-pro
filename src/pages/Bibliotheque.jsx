import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useApi, Spinner, ErrorBox, Empty, Modal, Select, Input, Field, Markdown, useToast } from "../ui";
import { CATEGORIES_DOC, REFERENTIELS, date } from "../format";
import { useSession } from "../session";

const sansAccent = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export const AIDE_VARIABLES = "Variables remplacées à la copie : {{entreprise}} {{ville}} {{adresse}} {{secteur}} {{responsable}} {{fonction}} {{telephone}} {{effectif}} {{date}} {{annee}} {{cabinet}}. Mise en forme : # Titre, ## Sous-titre, - liste, **gras**, tableaux | a | b |.";

export default function Bibliotheque() {
  const { data, loading, error, reload } = useApi("/t/modeles");
  const s = useSession();
  const toast = useToast();
  const [ref, setRef] = useState("");
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const groupes = useMemo(() => {
    const l = (data || []).filter((m) => (!ref || m.referentiel === ref) && (!q || sansAccent(`${m.code} ${m.titre} ${m.contenu}`).includes(sansAccent(q))));
    const g = {};
    l.forEach((m) => { (g[m.referentiel || "Général"] ||= []).push(m); });
    return Object.entries(g);
  }, [data, ref, q]);
  const nouveau = async () => { const r = await api.post("/t/modeles", { titre: "Nouveau modèle", categorie: "procedure", contenu: "# Titre\n\n## 1. Objet\n\n## 2. Domaine d'application\n\n## 3. Déroulement\n" }); nav(`/bibliotheque/${r.id}`); };
  return (
    <>
      <div className="entete-page"><div><h1>Bibliothèque</h1><p className="muted">Vos modèles : manuels, procédures, formulaires, plans HACCP… À copier pour chaque client puis adapter.</p></div>
        <div className="actions-entete">{s.admin && <button className="btn" onClick={async () => { const r = await api.post("/kits-depart"); toast(r.modeles ? `${r.modeles} modèle${r.modeles > 1 ? "s" : ""} ajouté${r.modeles > 1 ? "s" : ""}` : "Tous les modèles de départ sont déjà là"); reload(); }}>Ajouter les kits de départ manquants</button>}
          <button className="btn primaire" onClick={nouveau}>+ Modèle</button></div></div>
      <div className="filtres"><Input placeholder="Rechercher dans les modèles…" value={q} onChange={(e) => setQ(e.target.value)} /><Select options={REFERENTIELS} vide="Tous les référentiels" value={ref} onChange={(e) => setRef(e.target.value)} /></div>
      {loading ? <Spinner /> : error ? <ErrorBox error={error} /> : !groupes.length ? <Empty titre="Aucun modèle" /> : groupes.map(([g, l]) => (
        <section key={g} className="carte"><h2>{g} <span className="muted petit">({l.length})</span></h2>
          <div className="grille-cartes">{l.map((m) => (
            <Link key={m.id} to={`/bibliotheque/${m.id}`} className="carte-modele"><span className="code">{m.code || "—"}</span><b>{m.titre}</b><small>{CATEGORIES_DOC[m.categorie] || m.categorie} · v{m.version} · {date(m.updated_at)}</small></Link>
          ))}</div></section>
      ))}
    </>
  );
}

export function ModelePage() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { data, loading, error, setData } = useApi(`/t/modeles/${id}`);
  const [vue, setVue] = useState("modifier");
  const [utiliser, setUtiliser] = useState(false);
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  const v = data;
  const set = (k) => (e) => setData({ ...v, [k]: e.target.value });
  const save = async () => { const r = await api.put(`/t/modeles/${v.id}`, { ...v, version: v.version }); setData(r); toast("Modèle enregistré"); };
  return (
    <>
      <div className="fil"><Link to="/bibliotheque">Bibliothèque</Link> › {v.code} {v.titre}</div>
      <div className="entete-page"><h1>{v.titre}</h1>
        <div className="actions-entete">
          <button className="btn" onClick={() => setUtiliser(true)}>Utiliser pour un client</button>
          <button className="btn primaire" onClick={save}>Enregistrer</button>
        </div></div>
      <div className="carte">
        <div className="grille-form quatre">
          <Field label="Code"><Input value={v.code} onChange={set("code")} placeholder="PR-01" /></Field>
          <Field label="Titre"><Input value={v.titre} onChange={set("titre")} /></Field>
          <Field label="Catégorie"><Select options={CATEGORIES_DOC} value={v.categorie} onChange={set("categorie")} /></Field>
          <Field label="Référentiel"><Select options={REFERENTIELS} vide="Général" value={v.referentiel} onChange={set("referentiel")} /></Field>
        </div>
        <EditeurTexte valeur={v.contenu} onChange={(t) => setData({ ...v, contenu: t })} vue={vue} setVue={setVue} />
        <div className="barre-outils fin">
          <button className="btn danger" onClick={async () => { if (confirm("Supprimer ce modèle ? Les documents déjà copiés chez les clients sont gardés.")) { await api.del(`/t/modeles/${v.id}`); nav("/bibliotheque"); } }}>Supprimer</button>
          <button className="btn" onClick={async () => { const r = await api.put(`/t/modeles/${v.id}`, { ...v, version: (v.version || 1) + 1 }); setData(r); toast(`Version ${r.version} enregistrée`); }}>Enregistrer comme nouvelle version</button>
          <button className="btn primaire" onClick={save}>Enregistrer</button>
        </div>
      </div>
      {utiliser && <ChoixClient modeleId={v.id} onClose={() => setUtiliser(false)} />}
    </>
  );
}

export function EditeurTexte({ valeur, onChange, vue, setVue }) {
  return (
    <>
      <div className="onglets petits"><button className={vue === "modifier" ? "actif" : ""} onClick={() => setVue("modifier")}>Modifier</button><button className={vue === "apercu" ? "actif" : ""} onClick={() => setVue("apercu")}>Aperçu</button><button className={vue === "cote" ? "actif" : ""} onClick={() => setVue("cote")}>Côte à côte</button></div>
      <div className={`editeur ${vue}`}>
        {vue !== "apercu" && <textarea className="input code" value={valeur || ""} onChange={(e) => onChange(e.target.value)} spellCheck />}
        {vue !== "modifier" && <div className="apercu-doc"><Markdown texte={valeur} /></div>}
      </div>
      <p className="muted petit">{AIDE_VARIABLES}</p>
    </>
  );
}

function ChoixClient({ modeleId, onClose }) {
  const clients = useApi("/t/clients");
  const [cid, setCid] = useState("");
  const missions = useApi(cid ? "/t/missions" : null, { client_id: cid });
  const [mid, setMid] = useState("");
  const nav = useNavigate();
  const [err, setErr] = useState(null);
  const go = async () => {
    try { const r = await api.post("/documents/depuis-modeles", { client_id: cid, mission_id: mid || null, modele_ids: [modeleId] }); nav(`/documents/${r[0].id}`); }
    catch (e) { setErr(e); }
  };
  return (
    <Modal titre="Utiliser ce modèle pour un client" onClose={onClose} pied={<><button className="btn" onClick={onClose}>Annuler</button><button className="btn primaire" disabled={!cid} onClick={go}>Créer le document</button></>}>
      <ErrorBox error={err} />
      <Field label="Client"><Select options={(clients.data || []).map((c) => [String(c.id), c.nom])} vide="Choisir…" value={cid} onChange={(e) => { setCid(e.target.value); setMid(""); }} /></Field>
      {cid && <Field label="Mission (facultatif)"><Select options={(missions.data || []).map((m) => [String(m.id), m.titre])} vide="—" value={mid} onChange={(e) => setMid(e.target.value)} /></Field>}
    </Modal>
  );
}

/** Copie plusieurs modèles chez un client (kit complet en une fois). */
export function AjoutDocuments({ client, missions, onClose, onDone }) {
  const { data } = useApi("/t/modeles");
  const toast = useToast();
  const [choix, setChoix] = useState([]);
  const [mid, setMid] = useState(missions?.[0]?.id ? String(missions[0].id) : "");
  const [err, setErr] = useState(null);
  const groupes = useMemo(() => { const g = {}; (data || []).forEach((m) => { (g[m.referentiel || "Général"] ||= []).push(m); }); return Object.entries(g); }, [data]);
  const basculer = (id) => setChoix(choix.includes(id) ? choix.filter((x) => x !== id) : [...choix, id]);
  const go = async () => {
    try { const r = await api.post("/documents/depuis-modeles", { client_id: client.id, mission_id: mid || null, modele_ids: choix }); toast(`${r.length} document${r.length > 1 ? "s" : ""} créé${r.length > 1 ? "s" : ""}`); onDone(); }
    catch (e) { setErr(e); }
  };
  return (
    <Modal large titre={`Documents pour ${client.nom}`} onClose={onClose} pied={<><span className="muted" style={{ marginRight: "auto" }}>{choix.length} choisi{choix.length > 1 ? "s" : ""}</span><button className="btn" onClick={onClose}>Annuler</button><button className="btn primaire" disabled={!choix.length} onClick={go}>Copier chez le client</button></>}>
      <ErrorBox error={err} />
      {missions?.length > 0 && <Field label="Rattacher à la mission"><Select options={missions.map((m) => [String(m.id), m.titre])} vide="—" value={mid} onChange={(e) => setMid(e.target.value)} /></Field>}
      {!data ? <Spinner /> : groupes.map(([g, l]) => (
        <div key={g} className="groupe-choix">
          <div className="groupe-tete"><b>{g}</b><button className="btn lien" onClick={() => { const ids = l.map((m) => m.id); const tous = ids.every((x) => choix.includes(x)); setChoix(tous ? choix.filter((x) => !ids.includes(x)) : [...new Set([...choix, ...ids])]); }}>Tout le kit</button></div>
          {l.map((m) => <label key={m.id} className="case"><input type="checkbox" checked={choix.includes(m.id)} onChange={() => basculer(m.id)} /><b>{m.code}</b> {m.titre}</label>)}
        </div>
      ))}
    </Modal>
  );
}
