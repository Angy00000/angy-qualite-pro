import { useState } from "react";
import { api } from "../api";
import { useApi, Spinner, ErrorBox, Empty, FormModal } from "../ui";
import { fcfa } from "../format";

const CHAMPS = [["nom", "Nom de l'offre", "text", null, { requis: true, plein: true }], ["description", "Description (reprise sur les devis)", "textarea"], ["prix", "Prix (F CFA)", "number"], ["unite", "Unité", "select", [["forfait", "forfait"], ["jour", "jour"], ["session", "session"], ["personne", "personne"], ["mois", "mois"]]], ["ordre", "Ordre d'affichage", "number"], ["actif", "Proposée sur les devis", "checkbox"]];
export default function Offres() {
  const { data, loading, error, reload } = useApi("/t/offres");
  const [m, setM] = useState(null);
  return (
    <>
      <div className="entete-page"><div><h1>Offres et prix</h1><p className="muted">Votre catalogue : il s'ajoute en un clic sur les devis et les factures.</p></div><button className="btn primaire" onClick={() => setM({ unite: "forfait", actif: true })}>+ Offre</button></div>
      {loading ? <Spinner /> : error ? <ErrorBox error={error} /> : !data.length ? <Empty titre="Aucune offre" /> : (
        <div className="grille-cartes">{data.map((o) => (
          <button key={o.id} className={`carte-offre${o.actif ? "" : " inactive"}`} onClick={() => setM(o)}>
            <b>{o.nom}</b><p>{o.description}</p><span className="prix">{o.prix ? fcfa(o.prix) : "Prix à définir"} <small>/ {o.unite}</small></span>
          </button>))}</div>)}
      {m && <FormModal titre={m.id ? "Modifier l'offre" : "Nouvelle offre"} champs={CHAMPS} initial={m} onClose={() => setM(null)}
        onSave={async (v) => { m.id ? await api.put(`/t/offres/${m.id}`, v) : await api.post("/t/offres", v); reload(); }}
        onDelete={m.id ? async () => { await api.del(`/t/offres/${m.id}`); reload(); } : null} />}
    </>
  );
}
