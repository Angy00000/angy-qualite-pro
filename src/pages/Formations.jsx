import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useApi, Spinner, ErrorBox, Empty, Badge, FormModal, Input, useToast } from "../ui";
import { useSession } from "../session";
import { Feuille } from "../feuille";
import { champsFormation } from "../champs";
import { STATUTS_FORMATION, date, dateLongue, aujourdhui } from "../format";

export default function Formations() {
  const { data, loading, error } = useApi("/t/formations");
  const clients = useApi("/t/clients");
  const s = useSession();
  const nav = useNavigate();
  const [form, setForm] = useState(false);
  return (
    <>
      <div className="entete-page"><div><h1>Formations</h1><p className="muted">Sessions, participants, feuilles de présence, évaluations et attestations.</p></div>
        <button className="btn primaire" onClick={() => setForm(true)}>+ Formation</button></div>
      {loading ? <Spinner /> : error ? <ErrorBox error={error} /> : !data.length ? <Empty titre="Aucune formation" /> : (
        <div className="tableau"><table><thead><tr><th>Date</th><th>Thème</th><th>Client</th><th>Durée</th><th>Participants</th><th>Statut</th></tr></thead>
          <tbody>{data.map((f) => <tr key={f.id} className="cliquable" onClick={() => nav(`/formations/${f.id}`)}><td>{date(f.date_debut)}</td><td><b>{f.theme}</b></td><td>{f.client_nom || "Inter-entreprises"}</td><td>{f.duree_heures} h</td><td>{f.nb_participants}</td><td><Badge v={f.statut} map={STATUTS_FORMATION} /></td></tr>)}</tbody></table></div>)}
      {form && <FormModal titre="Nouvelle formation" champs={champsFormation(clients.data)} initial={{ statut: "prevue", duree_heures: 7, date_debut: aujourdhui(), formateur: s.user.nom, visible_client: true }} onClose={() => setForm(false)}
        onSave={async (v) => { const r = await api.post("/t/formations", v); nav(`/formations/${r.id}`); }} />}
    </>
  );
}

export function FormationPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const s = useSession();
  const f = useApi(`/t/formations/${id}`);
  const p = useApi("/t/participants", { formation_id: id });
  const clients = useApi("/t/clients");
  const client = useApi(f.data?.client_id ? `/t/clients/${f.data.client_id}` : null);
  const [edit, setEdit] = useState(false);
  const [nv, setNv] = useState({ nom: "", poste: "" });
  const [impr, setImpr] = useState(null);
  if (f.loading && !f.data) return <Spinner />;
  if (f.error) return <ErrorBox error={f.error} />;
  const fo = f.data;
  const parts = p.data || [];
  const notes = parts.filter((x) => x.note_eval != null);
  const moy = notes.length ? notes.reduce((t, x) => t + Number(x.note_eval), 0) / notes.length : null;
  const ajouter = async () => {
    const noms = nv.nom.split(/\n|;/).map((x) => x.trim()).filter(Boolean);
    for (const nom of noms) await api.post("/t/participants", { formation_id: fo.id, nom, poste: noms.length === 1 ? nv.poste : "" });
    setNv({ nom: "", poste: "" }); p.reload();
  };
  const maj = async (x, patch) => { const r = await api.put(`/t/participants/${x.id}`, patch); p.setData((l) => l.map((y) => (y.id === x.id ? r : y))); };
  const imprimer = (k) => { setImpr(k); setTimeout(() => window.print(), 150); };
  const ent = client.data?.nom || "";
  return (
    <>
      <div className="fil no-print"><Link to="/formations">Formations</Link> › {fo.theme}</div>
      <div className="entete-page no-print">
        <div><h1>{fo.theme} <Badge v={fo.statut} map={STATUTS_FORMATION} /></h1><p className="muted">{dateLongue(fo.date_debut)} · {fo.duree_heures} h · {fo.lieu || "lieu à préciser"} · {fo.formateur} · {fo.client_nom || "Inter-entreprises"}</p></div>
        <div className="actions-entete">
          <button className="btn" onClick={() => imprimer("presence")}>🖨 Feuille de présence</button>
          <button className="btn" onClick={() => imprimer("attestations")} disabled={!parts.some((x) => x.present)}>🖨 Attestations</button>
          <button className="btn" onClick={() => setEdit(true)}>Modifier</button>
          {fo.statut === "prevue" && <button className="btn primaire" onClick={async () => { await api.put(`/t/formations/${fo.id}`, { statut: "realisee" }); f.reload(); toast("Formation réalisée"); }}>Marquer réalisée</button>}
        </div>
      </div>
      <div className="deux-col no-print">
        <div className="carte"><h2>Objectifs</h2><p style={{ whiteSpace: "pre-wrap" }}>{fo.objectifs || "—"}</p><h2>Programme</h2><p style={{ whiteSpace: "pre-wrap" }}>{fo.programme || "—"}</p></div>
        <div className="carte"><h2>Évaluation</h2><p className="gros">{moy == null ? "—" : `${moy.toFixed(1).replace(".", ",")} / 5`}</p><p className="muted">{notes.length} réponse{notes.length > 1 ? "s" : ""} sur {parts.length} participant{parts.length > 1 ? "s" : ""} · {parts.filter((x) => x.present).length} présent{parts.filter((x) => x.present).length > 1 ? "s" : ""}</p></div>
      </div>
      <div className="carte no-print">
        <h2>Participants ({parts.length})</h2>
        {parts.length > 0 && <div className="tableau"><table><thead><tr><th>Nom</th><th>Poste</th><th>Présent</th><th>Note /5</th><th>Avis</th><th /></tr></thead>
          <tbody>{parts.map((x) => <tr key={x.id}>
            <td><input className="input nu" defaultValue={x.nom} onBlur={(e) => e.target.value !== x.nom && maj(x, { nom: e.target.value })} /></td>
            <td><input className="input nu" defaultValue={x.poste} onBlur={(e) => e.target.value !== (x.poste || "") && maj(x, { poste: e.target.value })} /></td>
            <td><input type="checkbox" checked={x.present} onChange={(e) => maj(x, { present: e.target.checked })} /></td>
            <td><input className="input nu court" type="number" min="0" max="5" step="0.5" defaultValue={x.note_eval ?? ""} onBlur={(e) => maj(x, { note_eval: e.target.value })} /></td>
            <td><input className="input nu" defaultValue={x.avis} onBlur={(e) => e.target.value !== (x.avis || "") && maj(x, { avis: e.target.value })} /></td>
            <td><button className="btn-icone" onClick={async () => { await api.del(`/t/participants/${x.id}`); p.reload(); }}>✕</button></td>
          </tr>)}</tbody></table></div>}
        <div className="ajout-ligne"><textarea className="input" rows={2} placeholder="Nom du participant (ou plusieurs noms, un par ligne)" value={nv.nom} onChange={(e) => setNv({ ...nv, nom: e.target.value })} /><Input placeholder="Poste" value={nv.poste} onChange={(e) => setNv({ ...nv, poste: e.target.value })} /><button className="btn" onClick={ajouter}>Ajouter</button></div>
      </div>
      <div className="zone-impression">
        {impr === "presence" && <Feuille titre="Feuille de présence" sousTitre={fo.theme} reference={`${dateLongue(fo.date_debut)} · ${fo.duree_heures} h · ${fo.lieu || ""} · formateur : ${fo.formateur || ""}`} client={client.data}>
          <table className="presence"><thead><tr><th>N°</th><th>Nom et prénom</th><th>Poste</th><th>Signature matin</th><th>Signature après-midi</th></tr></thead>
            <tbody>{[...parts, ...Array(Math.max(0, 15 - parts.length)).fill(null)].map((x, i) => <tr key={i}><td>{i + 1}</td><td>{x?.nom}</td><td>{x?.poste}</td><td /><td /></tr>)}</tbody></table>
          <p style={{ marginTop: 20 }}>Signature du formateur : ……………………</p>
        </Feuille>}
        {impr === "attestations" && parts.filter((x) => x.present).map((x) => (
          <div key={x.id} className="attestation">
            <Feuille titre="Attestation de formation">
              <div className="att-corps">
                <p>{s.cabinet?.nom}, organisme de conseil et de formation en qualité, hygiène, sécurité et environnement, atteste que</p>
                <p className="att-nom">{x.nom}</p>
                {(x.poste || ent) && <p>{[x.poste, ent].filter(Boolean).join(" — ")}</p>}
                <p>a suivi la formation</p>
                <p className="att-theme">« {fo.theme} »</p>
                <p>le {dateLongue(fo.date_debut)}, d'une durée de {String(fo.duree_heures).replace(".", ",")} heures{fo.lieu ? `, à ${fo.lieu}` : ""}.</p>
                <p className="att-sign">Fait à {String(s.cabinet?.adresse || "Dakar").split(",").slice(-2, -1)[0]?.trim() || "Dakar"}, le {dateLongue(aujourdhui())}<br /><br /><b>{fo.formateur}</b><br />Formateur</p>
              </div>
            </Feuille>
          </div>
        ))}
      </div>
      {edit && <FormModal titre="Modifier la formation" champs={champsFormation(clients.data)} initial={{ ...fo, client_id: fo.client_id ? String(fo.client_id) : "" }} onClose={() => setEdit(false)}
        onSave={async (v) => { await api.put(`/t/formations/${fo.id}`, v); f.reload(); }}
        onDelete={async () => { await api.del(`/t/formations/${fo.id}`); nav("/formations"); }} />}
    </>
  );
}
