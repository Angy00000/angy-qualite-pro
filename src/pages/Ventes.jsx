import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useApi, Spinner, ErrorBox, Empty, Badge, Onglets, Select, Input, Field, Modal, useToast } from "../ui";
import { useSession } from "../session";
import { Feuille, BoutonImprimer } from "../feuille";
import { STATUTS_DEVIS, MODES_PAIEMENT, date, fcfa, nombre, totalLignes, aujourdhui, enRetard } from "../format";

export default function Ventes() {
  const [params, setParams] = useSearchParams();
  const onglet = params.get("onglet") || "factures";
  const devis = useApi("/t/devis");
  const factures = useApi("/t/factures");
  const clients = useApi("/t/clients");
  const nav = useNavigate();
  const [choix, setChoix] = useState(null);
  const nouveau = async (type, client_id) => {
    const r = await api.post(`/t/${type}`, { client_id, ...(type === "factures" ? { echeance: new Date(Date.now() + 15 * 86400e3).toISOString().slice(0, 10) } : {}) });
    nav(`/${type}/${r.id}`);
  };
  const fa = factures.data || [];
  const reste = fa.filter((f) => f.statut === "emise").reduce((t, f) => t + f.total - f.paye, 0);
  return (
    <>
      <div className="entete-page"><div><h1>Devis et factures</h1><p className="muted">Reste à encaisser : <b>{fcfa(reste)}</b></p></div>
        <div className="actions-entete"><button className="btn" onClick={() => setChoix("devis")}>+ Devis</button><button className="btn primaire" onClick={() => setChoix("factures")}>+ Facture</button></div></div>
      <Onglets actif={onglet} onChange={(k) => setParams({ onglet: k })} onglets={[["factures", "Factures", fa.length], ["devis", "Devis", devis.data?.length]]} />
      <div className="carte">
        {onglet === "devis" ? (devis.loading ? <Spinner /> : !devis.data?.length ? <Empty titre="Aucun devis" /> : (
          <div className="tableau"><table><thead><tr><th>N°</th><th>Date</th><th>Client</th><th>Objet</th><th className="d">Montant</th><th>Statut</th></tr></thead>
            <tbody>{devis.data.map((x) => <tr key={x.id} className="cliquable" onClick={() => nav(`/devis/${x.id}`)}><td><b>{x.numero}</b></td><td>{date(x.date_devis)}</td><td>{x.client_nom}</td><td>{x.objet}</td><td className="d">{fcfa(x.total)}</td><td><Badge v={x.statut} map={STATUTS_DEVIS} /></td></tr>)}</tbody></table></div>))
          : (factures.loading ? <Spinner /> : !fa.length ? <Empty titre="Aucune facture" /> : (
            <div className="tableau"><table><thead><tr><th>N°</th><th>Date</th><th>Client</th><th>Objet</th><th className="d">Montant</th><th className="d">Payé</th><th className="d">Reste</th><th>Échéance</th></tr></thead>
              <tbody>{fa.map((x) => <tr key={x.id} className="cliquable" onClick={() => nav(`/factures/${x.id}`)}><td><b>{x.numero}</b>{x.statut === "annulee" && <small> annulée</small>}</td><td>{date(x.date_facture)}</td><td>{x.client_nom}</td><td>{x.objet}</td><td className="d">{fcfa(x.total)}</td><td className="d">{fcfa(x.paye)}</td><td className="d"><b>{x.statut === "annulee" ? "—" : fcfa(x.total - x.paye)}</b></td><td className={x.statut === "emise" && x.total > x.paye && enRetard(x.echeance) ? "retard" : ""}>{date(x.echeance)}</td></tr>)}</tbody></table></div>))}
      </div>
      {choix && <Modal titre={choix === "devis" ? "Nouveau devis" : "Nouvelle facture"} onClose={() => setChoix(null)}>
        <Field label="Client"><Select options={(clients.data || []).map((c) => [String(c.id), c.nom])} vide="Choisir…" value="" onChange={(e) => e.target.value && nouveau(choix, e.target.value)} /></Field>
        <p className="muted petit">Le client n'existe pas encore ? <Link to="/clients?nouveau=1">Créez-le d'abord</Link>.</p>
      </Modal>}
    </>
  );
}

export function PiecePage({ type }) {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const s = useSession();
  const { data, loading, error, setData, reload } = useApi(`/t/${type}/${id}`);
  const offres = useApi("/t/offres", { actif: "true" });
  const client = useApi(data ? `/t/clients/${data.client_id}` : null);
  const missions = useApi(data ? "/t/missions" : null, { client_id: data?.client_id });
  const paiements = useApi(type === "factures" ? "/t/paiements" : null, { facture_id: id });
  const [modifie, setModifie] = useState(false);
  const [paie, setPaie] = useState(null);
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  const v = data;
  const devis = type === "devis";
  const set = (patch) => { setData({ ...v, ...patch }); setModifie(true); };
  const lignes = v.lignes || [];
  const setLigne = (i, patch) => set({ lignes: lignes.map((l, j) => (j === i ? { ...l, ...patch } : l)) });
  const total = totalLignes(lignes, v.remise);
  const paye = (paiements.data || []).reduce((t, p) => t + p.montant, 0);
  const save = async () => { const r = await api.put(`/t/${type}/${v.id}`, v); setData({ ...v, ...r }); setModifie(false); toast("Enregistré"); };
  const tel = String(client.data?.telephone || "").replace(/\D/g, "").replace(/^(?=\d{9}$)/, "221");
  const msg = `Bonjour ${client.data?.contact || ""}, veuillez trouver ${devis ? "notre devis" : "notre facture"} ${v.numero} (${v.objet || ""}) d'un montant de ${fcfa(total)}.${devis ? "" : ` Échéance : ${date(v.echeance)}.`} ${s.cabinet?.nom} — ${s.cabinet?.telephone}`;
  return (
    <>
      <div className="fil no-print"><Link to={`/ventes?onglet=${type}`}>Devis et factures</Link> › {v.numero}</div>
      <div className="entete-page no-print">
        <div><h1>{devis ? "Devis" : "Facture"} {v.numero} {devis ? <Badge v={v.statut} map={STATUTS_DEVIS} /> : v.statut === "annulee" ? <span className="badge rouge">Annulée</span> : total > 0 && paye >= total ? <span className="badge vert">Payée</span> : null}</h1>
          <p className="muted"><Link to={`/clients/${v.client_id}?onglet=ventes`}>{v.client_nom}</Link> · {fcfa(total)}{!devis && ` · payé ${fcfa(paye)} · reste ${fcfa(Math.max(0, total - paye))}`}</p></div>
        <div className="actions-entete">
          <BoutonImprimer />
          {tel && <a className="btn wa" href={`https://wa.me/${tel}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener">WhatsApp</a>}
          {devis && v.statut !== "refuse" && <button className="btn" onClick={async () => { if (modifie) await save(); const f = await api.post(`/devis/${v.id}/facturer`); toast(`Facture ${f.numero} créée`); nav(`/factures/${f.id}`); }}>Facturer</button>}
          {!devis && v.statut === "emise" && <button className="btn primaire" onClick={() => setPaie({ montant: Math.max(0, total - paye), mode: "wave", date_paiement: aujourdhui() })}>+ Paiement</button>}
          <button className={`btn${modifie ? " primaire" : ""}`} onClick={save}>Enregistrer{modifie ? " •" : ""}</button>
        </div>
      </div>
      <div className="carte no-print">
        <div className="grille-form quatre">
          <Field label="Objet"><Input value={v.objet} onChange={(e) => set({ objet: e.target.value })} placeholder="Ex. Accompagnement HACCP" /></Field>
          <Field label="Date"><Input type="date" value={String((devis ? v.date_devis : v.date_facture) || "").slice(0, 10)} onChange={(e) => set(devis ? { date_devis: e.target.value } : { date_facture: e.target.value })} /></Field>
          {devis ? <Field label="Validité (jours)"><Input type="number" value={v.validite_jours} onChange={(e) => set({ validite_jours: e.target.value })} /></Field>
            : <Field label="Échéance"><Input type="date" value={String(v.echeance || "").slice(0, 10)} onChange={(e) => set({ echeance: e.target.value })} /></Field>}
          {devis ? <Field label="Statut"><Select options={STATUTS_DEVIS} value={v.statut} onChange={(e) => set({ statut: e.target.value })} /></Field>
            : <Field label="Mission"><Select options={(missions.data || []).map((m) => [String(m.id), m.titre])} vide="—" value={v.mission_id ? String(v.mission_id) : ""} onChange={(e) => set({ mission_id: e.target.value })} /></Field>}
        </div>
        <div className="tableau"><table className="lignes"><thead><tr><th>Désignation</th><th style={{ width: 80 }}>Qté</th><th style={{ width: 140 }}>Prix unitaire</th><th className="d" style={{ width: 130 }}>Total</th><th style={{ width: 40 }} /></tr></thead>
          <tbody>{lignes.map((l, i) => <tr key={i}>
            <td><Input value={l.designation} onChange={(e) => setLigne(i, { designation: e.target.value })} /><textarea className="input petit" rows={1} placeholder="Détail (facultatif)" value={l.detail || ""} onChange={(e) => setLigne(i, { detail: e.target.value })} /></td>
            <td><Input type="number" value={l.qte} onChange={(e) => setLigne(i, { qte: e.target.value })} /></td>
            <td><Input type="number" value={l.pu} onChange={(e) => setLigne(i, { pu: e.target.value })} /></td>
            <td className="d">{fcfa((Number(l.qte) || 0) * (Number(l.pu) || 0))}</td>
            <td><button className="btn-icone" onClick={() => set({ lignes: lignes.filter((_, j) => j !== i) })}>✕</button></td>
          </tr>)}</tbody></table></div>
        <div className="barre-outils">
          <Select options={(offres.data || []).map((o) => [String(o.id), `${o.nom} — ${o.prix ? fcfa(o.prix) : "prix à saisir"} / ${o.unite}`])} vide="+ Ajouter une offre du catalogue…" value="" onChange={(e) => { const o = offres.data.find((x) => String(x.id) === e.target.value); if (o) set({ lignes: [...lignes, { designation: o.nom, detail: o.description, qte: 1, pu: o.prix }] }); }} />
          <button className="btn" onClick={() => set({ lignes: [...lignes, { designation: "", qte: 1, pu: 0 }] })}>+ Ligne libre</button>
          <span className="pousse" /><Field label="Remise (F)"><Input type="number" value={v.remise} onChange={(e) => set({ remise: e.target.value })} /></Field>
          <div className="total-piece">Total : <b>{fcfa(total)}</b></div>
        </div>
        <Field label="Notes (imprimées sur le document)"><textarea className="input" rows={2} value={v.notes || ""} onChange={(e) => set({ notes: e.target.value })} /></Field>
        {!devis && <div className="barre-outils">
          <label className="case"><input type="checkbox" checked={!!v.visible_client} onChange={(e) => set({ visible_client: e.target.checked })} />Visible dans l'espace du client</label>
          <span className="pousse" />
          {v.statut === "emise" ? <button className="btn danger" onClick={async () => { if (confirm("Annuler cette facture ? Elle restera dans l'historique avec la mention « Annulée ».")) { await api.put(`/t/factures/${v.id}`, { statut: "annulee" }); reload(); } }}>Annuler la facture</button>
            : <button className="btn" onClick={async () => { await api.put(`/t/factures/${v.id}`, { statut: "emise" }); reload(); }}>Rétablir</button>}
        </div>}
        {devis && <div className="barre-outils fin"><button className="btn danger" onClick={async () => { if (confirm("Supprimer ce devis ?")) { await api.del(`/t/devis/${v.id}`); nav("/ventes?onglet=devis"); } }}>Supprimer</button></div>}
        {!devis && (paiements.data || []).length > 0 && <><h3>Paiements</h3><ul className="liste">{paiements.data.map((p) => <li key={p.id}><span className="date">{date(p.date_paiement)}</span><div><b>{fcfa(p.montant)}</b><small>{MODES_PAIEMENT[p.mode] || p.mode}{p.reference ? ` · ${p.reference}` : ""}</small></div><button className="btn-icone" onClick={async () => { if (confirm("Supprimer ce paiement ?")) { await api.del(`/t/paiements/${p.id}`); paiements.reload(); } }}>✕</button></li>)}</ul></>}
      </div>
      <div className="zone-impression visible-ecran">
        <Feuille titre={devis ? "DEVIS" : "FACTURE"} reference={`N° ${v.numero} · ${date(devis ? v.date_devis : v.date_facture)}${devis ? ` · valable ${v.validite_jours} jours` : v.echeance ? ` · échéance ${date(v.echeance)}` : ""}`} client={client.data}>
          {v.statut === "annulee" && <p className="annulee">FACTURE ANNULÉE</p>}
          {v.objet && <p><b>Objet :</b> {v.objet}</p>}
          <table className="table-piece"><thead><tr><th>Désignation</th><th className="d">Qté</th><th className="d">Prix unitaire</th><th className="d">Montant</th></tr></thead>
            <tbody>{lignes.map((l, i) => <tr key={i}><td><b>{l.designation}</b>{l.detail && <div className="petit">{l.detail}</div>}</td><td className="d">{String(l.qte).replace(".", ",")}</td><td className="d">{nombre(l.pu)}</td><td className="d">{nombre((Number(l.qte) || 0) * (Number(l.pu) || 0))}</td></tr>)}</tbody>
            <tfoot>
              {Number(v.remise) > 0 && <tr><td colSpan={3} className="d">Remise</td><td className="d">- {nombre(v.remise)}</td></tr>}
              <tr className="tot"><td colSpan={3} className="d">TOTAL (F CFA)</td><td className="d">{nombre(total)}</td></tr>
              {!devis && paye > 0 && <><tr><td colSpan={3} className="d">Déjà payé</td><td className="d">{nombre(paye)}</td></tr><tr className="tot"><td colSpan={3} className="d">RESTE À PAYER</td><td className="d">{nombre(Math.max(0, total - paye))}</td></tr></>}
            </tfoot></table>
          {v.notes && <p style={{ whiteSpace: "pre-wrap" }}>{v.notes}</p>}
          <p className="petit">{devis ? s.cabinet?.conditions_devis : s.cabinet?.mentions_facture}</p>
          {devis && <div className="bon-pour-accord"><div><b>Pour {s.cabinet?.nom}</b></div><div><b>Bon pour accord</b><br />(date, nom et signature du client)</div></div>}
        </Feuille>
      </div>
      {paie && <Modal titre="Enregistrer un paiement" onClose={() => setPaie(null)} pied={<><button className="btn" onClick={() => setPaie(null)}>Annuler</button><button className="btn primaire" onClick={async () => { try { await api.post("/t/paiements", { ...paie, facture_id: v.id }); setPaie(null); paiements.reload(); toast("Paiement enregistré"); } catch (e) { toast(e.message, "erreur"); } }}>Enregistrer</button></>}>
        <div className="grille-form">
          <Field label="Montant (F)"><Input type="number" value={paie.montant} onChange={(e) => setPaie({ ...paie, montant: e.target.value })} /></Field>
          <Field label="Date"><Input type="date" value={paie.date_paiement} onChange={(e) => setPaie({ ...paie, date_paiement: e.target.value })} /></Field>
          <Field label="Mode"><Select options={MODES_PAIEMENT} value={paie.mode} onChange={(e) => setPaie({ ...paie, mode: e.target.value })} /></Field>
          <Field label="Référence"><Input value={paie.reference} onChange={(e) => setPaie({ ...paie, reference: e.target.value })} placeholder="N° de transaction" /></Field>
        </div>
      </Modal>}
    </>
  );
}
