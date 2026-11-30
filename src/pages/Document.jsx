import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useApi, Spinner, ErrorBox, Badge, Field, Input, Select, Markdown, useToast } from "../ui";
import { Feuille, BoutonImprimer } from "../feuille";
import { EditeurTexte } from "./Bibliotheque";
import { CATEGORIES_DOC, STATUTS_DOC, date } from "../format";

export default function DocumentPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { data, loading, error, setData } = useApi(`/t/documents/${id}`);
  const client = useApi(data ? `/t/clients/${data.client_id}` : null);
  const [vue, setVue] = useState("apercu");
  const [modifie, setModifie] = useState(false);
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  const v = data;
  const set = (k, val) => { setData({ ...v, [k]: val }); setModifie(true); };
  const save = async (extra = {}) => { const r = await api.put(`/t/documents/${v.id}`, { ...v, ...extra }); setData({ ...v, ...r }); setModifie(false); toast("Document enregistré"); return r; };
  return (
    <>
      <div className="fil no-print"><Link to={`/clients/${v.client_id}?onglet=documents`}>{v.client_nom}</Link> › {v.code} {v.titre}</div>
      <div className="entete-page no-print">
        <div><h1>{v.code} {v.titre} <Badge v={v.statut} map={STATUTS_DOC} /></h1><p className="muted">Version {v.version}{v.valide_le ? ` · validée le ${date(v.valide_le)}` : ""} · {v.visible_client ? "partagé avec le client" : "non partagé"}</p></div>
        <div className="actions-entete">
          <BoutonImprimer />
          <button className="btn" onClick={() => save({ visible_client: !v.visible_client }).then((r) => toast(r.visible_client ? "Partagé avec le client" : "Retiré de l'espace client"))}>{v.visible_client ? "Ne plus partager" : "Partager au client"}</button>
          {v.statut !== "valide" && <button className="btn" onClick={async () => { if (modifie) await save(); const r = await api.post(`/documents/${v.id}/valider`); setData({ ...v, ...r }); toast(`Validé — version ${r.version}`); }}>Valider</button>}
          <button className="btn primaire" onClick={() => save(v.statut === "valide" ? { statut: "a_valider" } : {})}>Enregistrer{modifie ? " •" : ""}</button>
        </div>
      </div>
      <div className="carte no-print">
        <div className="grille-form quatre">
          <Field label="Code"><Input value={v.code} onChange={(e) => set("code", e.target.value)} /></Field>
          <Field label="Titre"><Input value={v.titre} onChange={(e) => set("titre", e.target.value)} /></Field>
          <Field label="Catégorie"><Select options={CATEGORIES_DOC} value={v.categorie} onChange={(e) => set("categorie", e.target.value)} /></Field>
          <Field label="Statut"><Select options={STATUTS_DOC} value={v.statut} onChange={(e) => set("statut", e.target.value)} /></Field>
        </div>
        {v.statut === "valide" && <p className="info">Ce document est validé. Si vous le modifiez, il repassera « À valider » et la prochaine validation créera la version {v.version + 1}.</p>}
        <EditeurTexte valeur={v.contenu} onChange={(t) => set("contenu", t)} vue={vue} setVue={setVue} />
        <div className="barre-outils fin"><button className="btn danger" onClick={async () => { if (confirm("Supprimer ce document ?")) { await api.del(`/t/documents/${v.id}`); nav(`/clients/${v.client_id}?onglet=documents`); } }}>Supprimer</button></div>
      </div>
      <div className="zone-impression">
        <Feuille titre={v.titre} sousTitre={`${CATEGORIES_DOC[v.categorie] || ""}`} reference={`${v.code || ""} · version ${v.version} · ${v.statut === "valide" ? `validé le ${date(v.valide_le)}` : STATUTS_DOC[v.statut][0]}`} client={client.data}>
          <Markdown texte={v.contenu} />
          <table className="visas"><tbody><tr><th>Rédigé par</th><th>Vérifié par</th><th>Approuvé par</th></tr><tr><td /><td /><td /></tr></tbody></table>
        </Feuille>
      </div>
    </>
  );
}
