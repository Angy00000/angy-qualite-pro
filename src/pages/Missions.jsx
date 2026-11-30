import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useApi, Spinner, ErrorBox, Empty, Badge, FormModal, Barre, Select, useToast, Input } from "../ui";
import { champsMission } from "../champs";
import { TYPES_MISSION, STATUTS_MISSION, STATUTS_ETAPE, STATUTS_DOC, date, enRetard, fcfa, aujourdhui } from "../format";

export default function Missions() {
  const [params, setParams] = useSearchParams();
  const [statut, setStatut] = useState("en_cours");
  const { data, loading, error } = useApi("/t/missions", { statut });
  const clients = useApi("/t/clients");
  const nav = useNavigate();
  const [form, setForm] = useState(!!params.get("nouvelle"));
  return (
    <>
      <div className="entete-page"><div><h1>Missions</h1><p className="muted">Diagnostics, certifications, accompagnements, formations et audits.</p></div>
        <button className="btn primaire" onClick={() => setForm(true)}>+ Mission</button></div>
      <div className="filtres"><Select options={STATUTS_MISSION} vide="Toutes" value={statut} onChange={(e) => setStatut(e.target.value)} /></div>
      {loading ? <Spinner /> : error ? <ErrorBox error={error} /> : !data.length ? <Empty titre="Aucune mission" /> : (
        <div className="tableau"><table><thead><tr><th>Mission</th><th>Client</th><th>Type</th><th>Avancement</th><th>Fin prévue</th><th className="d">Montant</th><th>Statut</th></tr></thead>
          <tbody>{data.map((m) => <tr key={m.id} className="cliquable" onClick={() => nav(`/missions/${m.id}`)}><td><b>{m.titre}</b>{m.referentiel && <small> · {m.referentiel}</small>}</td><td>{m.client_nom}</td><td>{TYPES_MISSION[m.type]}</td><td style={{ minWidth: 140 }}><Barre valeur={m.etapes_faites} total={m.nb_etapes} /></td><td className={enRetard(m.fin_prevue) && m.statut === "en_cours" ? "retard" : ""}>{date(m.fin_prevue)}</td><td className="d">{fcfa(m.montant)}</td><td><Badge v={m.statut} map={STATUTS_MISSION} /></td></tr>)}</tbody></table></div>)}
      {form && <FormModal titre="Nouvelle mission" champs={champsMission(clients.data)} initial={{ type: "certification", statut: "en_cours", debut: aujourdhui() }} onClose={() => { setForm(false); setParams({}); }}
        onSave={async (v) => { const r = await api.post("/t/missions", v); nav(`/missions/${r.id}`); }} />}
    </>
  );
}

export function MissionPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const m = useApi(`/t/missions/${id}`);
  const etapes = useApi("/t/etapes", { mission_id: id });
  const docs = useApi("/t/documents", { mission_id: id });
  const audits = useApi("/t/audits", { mission_id: id });
  const [edit, setEdit] = useState(false);
  const [nouvelle, setNouvelle] = useState("");
  if (m.loading && !m.data) return <Spinner />;
  if (m.error) return <ErrorBox error={m.error} />;
  const mi = m.data;
  const liste = etapes.data || [];
  const majEtape = async (e, patch) => { const r = await api.put(`/t/etapes/${e.id}`, patch); etapes.setData((l) => l.map((x) => (x.id === e.id ? r : x))); m.reload(); };
  const ajouter = async () => { if (!nouvelle.trim()) return; await api.post("/t/etapes", { mission_id: mi.id, titre: nouvelle.trim(), ordre: (liste.at(-1)?.ordre || 0) + 1 }); setNouvelle(""); etapes.reload(); m.reload(); };
  const bouger = async (i, d) => {
    const a = liste[i], b = liste[i + d]; if (!b) return;
    await Promise.all([api.put(`/t/etapes/${a.id}`, { ordre: b.ordre }), api.put(`/t/etapes/${b.id}`, { ordre: a.ordre })]);
    etapes.reload();
  };
  return (
    <>
      <div className="fil"><Link to="/missions">Missions</Link> › <Link to={`/clients/${mi.client_id}`}>{mi.client_nom}</Link> › {mi.titre}</div>
      <div className="entete-page">
        <div><h1>{mi.titre} <Badge v={mi.statut} map={STATUTS_MISSION} /></h1>
          <p className="muted">{TYPES_MISSION[mi.type]}{mi.referentiel ? ` · ${mi.referentiel}` : ""} · du {date(mi.debut)} au {date(mi.fin_prevue)} · {fcfa(mi.montant)}</p></div>
        <div className="actions-entete"><button className="btn" onClick={() => setEdit(true)}>Modifier</button></div>
      </div>
      <div className="carte">
        <h2>Étapes <span className="muted petit">({mi.etapes_faites}/{mi.nb_etapes})</span></h2>
        <Barre valeur={mi.etapes_faites} total={mi.nb_etapes} />
        <ul className="etapes">
          {liste.map((e, i) => (
            <li key={e.id} className={e.statut}>
              <button className={`coche ${e.statut}`} title="Changer le statut" onClick={() => majEtape(e, { statut: e.statut === "a_faire" ? "en_cours" : e.statut === "en_cours" ? "fait" : "a_faire" })}>{e.statut === "fait" ? "✓" : e.statut === "en_cours" ? "◐" : ""}</button>
              <div className="titre-etape"><input className="input nu" defaultValue={e.titre} onBlur={(x) => x.target.value !== e.titre && majEtape(e, { titre: x.target.value })} />
                <small><Badge v={e.statut} map={STATUTS_ETAPE} />{e.fait_le ? ` le ${date(e.fait_le)}` : ""}{!e.visible_client && " · masquée au client"}</small></div>
              <input type="date" className={`input date-etape${enRetard(e.echeance) && e.statut !== "fait" ? " retard" : ""}`} value={e.echeance ? String(e.echeance).slice(0, 10) : ""} onChange={(x) => majEtape(e, { echeance: x.target.value || null })} title="Échéance" />
              <div className="mini-actions">
                <button className="btn-icone" title="Monter" onClick={() => bouger(i, -1)}>↑</button><button className="btn-icone" title="Descendre" onClick={() => bouger(i, 1)}>↓</button>
                <button className="btn-icone" title={e.visible_client ? "Masquer au client" : "Montrer au client"} onClick={() => majEtape(e, { visible_client: !e.visible_client })}>{e.visible_client ? "👁" : "🚫"}</button>
                <button className="btn-icone" title="Supprimer" onClick={async () => { if (confirm("Supprimer cette étape ?")) { await api.del(`/t/etapes/${e.id}`); etapes.reload(); m.reload(); } }}>✕</button>
              </div>
            </li>
          ))}
        </ul>
        <div className="ajout-ligne"><Input placeholder="Ajouter une étape…" value={nouvelle} onChange={(e) => setNouvelle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ajouter()} /><button className="btn" onClick={ajouter}>Ajouter</button></div>
      </div>
      <div className="deux-col">
        <div className="carte"><h2>Documents de la mission</h2>
          {!docs.data?.length ? <p className="muted">Aucun. <Link to={`/clients/${mi.client_id}?onglet=documents`}>Ajouter depuis la bibliothèque</Link></p> :
            <ul className="liste">{docs.data.map((x) => <li key={x.id}><Badge v={x.statut} map={STATUTS_DOC} /><div><Link to={`/documents/${x.id}`}>{x.code} {x.titre}</Link><small>v{x.version}</small></div></li>)}</ul>}</div>
        <div className="carte"><h2>Audits de la mission</h2>
          {!audits.data?.length ? <p className="muted">Aucun. <Link to={`/clients/${mi.client_id}?onglet=audits`}>Créer un audit</Link></p> :
            <ul className="liste">{audits.data.map((a) => <li key={a.id}><span className="date">{date(a.date_audit)}</span><div><Link to={`/audits/${a.id}`}>{a.type} {a.referentiel}</Link><small>{a.nb_nc} NC · {a.nb_obs} obs.</small></div></li>)}</ul>}</div>
      </div>
      {mi.notes && <div className="carte"><h2>Notes</h2><p style={{ whiteSpace: "pre-wrap" }}>{mi.notes}</p></div>}
      {edit && <FormModal titre="Modifier la mission" champs={champsMission()} initial={mi} onClose={() => setEdit(false)}
        onSave={async (v) => { await api.put(`/t/missions/${mi.id}`, v); m.reload(); }}
        onDelete={async () => { await api.del(`/t/missions/${mi.id}`); toast("Mission supprimée"); nav(`/clients/${mi.client_id}`); }} />}
    </>
  );
}
