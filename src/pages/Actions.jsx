import { useState } from "react";
import { api } from "../api";
import { useApi, Spinner, ErrorBox, FormModal, Select } from "../ui";
import { champsAction } from "../champs";
import { STATUTS_ACTION } from "../format";
import { ListeActions } from "./Clients";

export default function Actions() {
  const [statut, setStatut] = useState("ouvertes");
  const [client, setClient] = useState("");
  const { data, loading, error, reload } = useApi("/t/actions", { client_id: client, statut: statut === "ouvertes" ? "" : statut });
  const clients = useApi("/t/clients");
  const [modal, setModal] = useState(null);
  const liste = (data || []).filter((a) => statut !== "ouvertes" || ["a_faire", "en_cours", "realisee"].includes(a.statut));
  return (
    <>
      <div className="entete-page"><div><h1>Plans d'action</h1><p className="muted">Toutes les actions correctives et d'amélioration de vos clients. « Réalisée » = faite par le client, à vérifier par vous.</p></div></div>
      <div className="filtres">
        <Select options={[["ouvertes", "À suivre (à faire, en cours, réalisées)"], ...Object.entries(STATUTS_ACTION).map(([k, v]) => [k, v[0]])]} vide="Toutes" value={statut} onChange={(e) => setStatut(e.target.value)} />
        <Select options={(clients.data || []).map((c) => [String(c.id), c.nom])} vide="Tous les clients" value={client} onChange={(e) => setClient(e.target.value)} />
      </div>
      <div className="carte">{loading ? <Spinner /> : error ? <ErrorBox error={error} /> : (
        <ListeActions avecClient actions={liste} onEdit={(a) => setModal(a)} onNew={() => setModal({ statut: "a_faire", type: "corrective", visible_client: true })} />)}</div>
      {modal && <FormModal titre={modal.id ? "Modifier l'action" : "Nouvelle action"} champs={champsAction(modal.id ? null : clients.data)} initial={modal} onClose={() => setModal(null)}
        onSave={async (v) => { modal.id ? await api.put(`/t/actions/${modal.id}`, v) : await api.post("/t/actions", v); reload(); }}
        onDelete={modal.id ? async () => { await api.del(`/t/actions/${modal.id}`); reload(); } : null} />}
    </>
  );
}
