import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { useApi, Spinner, ErrorBox, Empty, Badge, Barre, Markdown, Modal, Select, Textarea, Field, useToast } from "../ui";
import { useSession } from "../session";
import { Feuille, BoutonImprimer } from "../feuille";
import Fonds from "../Fonds";
import { TYPES_MISSION, STATUTS_MISSION, STATUTS_ETAPE, CATEGORIES_DOC, TYPES_AUDIT, TYPES_CONSTAT, STATUTS_ACTION, STATUTS_FORMATION, date, dateLongue, fcfa, nombre, enRetard, totalLignes } from "../format";

export default function Portail() {
  const s = useSession();
  const { data: d, loading, error, reload } = useApi("/portail");
  const [action, setAction] = useState(null);
  const toast = useToast();
  if (loading && !d) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  const ouvertes = d.actions.filter((a) => a.statut === "a_faire" || a.statut === "en_cours");
  return (
    <>
      <section className="banniere">
        <Fonds />
        <div className="banniere-contenu">
          <span className="sur-titre">Votre espace qualité · {s.cabinet?.nom}</span>
          <h1>{d.client.nom}</h1>
          <p>Bienvenue {s.user.nom}. Suivez ici l'avancement de votre projet, vos documents et votre plan d'action.</p>
          <div className="actions-entete">{s.cabinet?.telephone && <a className="btn wa" href={`https://wa.me/${String(s.cabinet.telephone).replace(/\D/g, "")}`} target="_blank" rel="noopener">Écrire à votre consultant</a>}<Link className="btn clair" to="/mot-de-passe">Mon mot de passe</Link></div>
        </div>
      </section>
      {d.missions.map((m) => { const faites = m.etapes.filter((e) => e.statut === "fait").length; return (
        <section key={m.id} className="carte">
          <div className="entete-carte"><h2>{m.titre}</h2><Badge v={m.statut} map={STATUTS_MISSION} /></div>
          <p className="muted">{TYPES_MISSION[m.type]}{m.referentiel ? ` · ${m.referentiel}` : ""} · début {date(m.debut)}{m.fin_prevue ? ` · fin prévue ${date(m.fin_prevue)}` : ""}</p>
          <Barre valeur={faites} total={m.etapes.length} />
          <ul className="etapes lecture">{m.etapes.map((e) => <li key={e.id} className={e.statut}><span className={`coche ${e.statut}`}>{e.statut === "fait" ? "✓" : e.statut === "en_cours" ? "◐" : ""}</span><div className="titre-etape"><b>{e.titre}</b><small><Badge v={e.statut} map={STATUTS_ETAPE} />{e.fait_le ? ` le ${date(e.fait_le)}` : e.echeance ? ` · prévue le ${date(e.echeance)}` : ""}</small></div></li>)}</ul>
        </section>); })}
      {!d.missions.length && <div className="carte"><Empty titre="Votre projet démarre bientôt" texte="Les étapes de votre accompagnement apparaîtront ici." /></div>}
      <section className="carte">
        <h2>Votre plan d'action <span className="muted petit">({ouvertes.length} à mener)</span></h2>
        {!d.actions.length ? <p className="muted">Aucune action pour le moment.</p> : (
          <div className="tableau"><table><thead><tr><th>Action</th><th>Responsable</th><th>Échéance</th><th>Statut</th><th /></tr></thead>
            <tbody>{d.actions.map((a) => <tr key={a.id}><td><b>{a.description}</b>{a.origine && <small className="bloc">{a.origine}</small>}{a.commentaire_client && <small className="bloc">Votre commentaire : {a.commentaire_client}</small>}</td><td>{a.responsable}</td><td className={enRetard(a.echeance) && ["a_faire", "en_cours"].includes(a.statut) ? "retard" : ""}>{date(a.echeance)}</td><td><Badge v={a.statut} map={STATUTS_ACTION} /></td>
              <td>{a.statut !== "verifiee" && <button className="btn petit" onClick={() => setAction({ ...a })}>Mettre à jour</button>}</td></tr>)}</tbody></table></div>)}
      </section>
      <div className="deux-col">
        <section className="carte"><h2>Vos documents</h2>
          {!d.documents.length ? <p className="muted">Votre consultant partagera ici vos documents validés.</p> :
            <ul className="liste">{d.documents.map((x) => <li key={x.id}><span className="code">{x.code}</span><div><Link to={`/documents/${x.id}`}>{x.titre}</Link><small>{CATEGORIES_DOC[x.categorie] || ""} · version {x.version}</small></div></li>)}</ul>}
          {d.audits.length > 0 && <><h2 style={{ marginTop: 18 }}>Rapports d'audit</h2><ul className="liste">{d.audits.map((a) => <li key={a.id}><span className="date">{date(a.date_audit)}</span><div><Link to={`/audits/${a.id}`}>{TYPES_AUDIT[a.type] || a.type} {a.referentiel}</Link><small>{a.nb_nc} non-conformité{a.nb_nc > 1 ? "s" : ""}</small></div></li>)}</ul></>}
        </section>
        <section className="carte"><h2>Formations</h2>
          {!d.formations.length ? <p className="muted">Aucune formation.</p> : <ul className="liste">{d.formations.map((f) => <li key={f.id}><span className="date">{date(f.date_debut)}</span><div><Link to={`/formations/${f.id}`}>{f.theme}</Link><small><Badge v={f.statut} map={STATUTS_FORMATION} /> · {f.nb_participants} participant{f.nb_participants > 1 ? "s" : ""}</small></div></li>)}</ul>}
          <h2 style={{ marginTop: 18 }}>Factures</h2>
          {!d.factures.length ? <p className="muted">Aucune facture.</p> : <ul className="liste">{d.factures.map((f) => <li key={f.id}><span className="date">{date(f.date_facture)}</span><div><Link to={`/factures/${f.id}`}>{f.numero} — {fcfa(f.total)}</Link><small>{f.paye >= f.total ? "Payée" : `Reste ${fcfa(f.total - f.paye)}`}</small></div></li>)}</ul>}
        </section>
      </div>
      {action && <Modal titre="Mettre à jour l'action" onClose={() => setAction(null)} pied={<><button className="btn" onClick={() => setAction(null)}>Annuler</button><button className="btn primaire" onClick={async () => { try { await api.put(`/portail/actions/${action.id}`, { statut: action.statut, commentaire_client: action.commentaire_client }); toast("Merci, votre consultant est informé"); setAction(null); reload(); } catch (e) { toast(e.message, "erreur"); } }}>Enregistrer</button></>}>
        <p><b>{action.description}</b></p>
        <Field label="Où en êtes-vous ?"><Select options={[["a_faire", "Pas encore commencée"], ["en_cours", "En cours"], ["realisee", "Réalisée"]]} value={action.statut} onChange={(e) => setAction({ ...action, statut: e.target.value })} /></Field>
        <Field label="Commentaire pour votre consultant"><Textarea value={action.commentaire_client} onChange={(e) => setAction({ ...action, commentaire_client: e.target.value })} placeholder="Ex. thermomètre acheté et installé le 5 décembre" /></Field>
        <p className="muted petit">Votre consultant vérifiera ensuite l'efficacité de l'action.</p>
      </Modal>}
    </>
  );
}

const Retour = () => <div className="fil no-print"><Link to="/">← Mon espace</Link></div>;

export function PortailDocument() {
  const { id } = useParams();
  const s = useSession();
  const { data: v, loading, error } = useApi(`/portail/documents/${id}`);
  if (loading) return <Spinner />;
  if (error) return <><Retour /><ErrorBox error={error} /></>;
  return <><Retour /><div className="barre-outils no-print"><BoutonImprimer /></div>
    <Feuille titre={v.titre} sousTitre={CATEGORIES_DOC[v.categorie]} reference={`${v.code || ""} · version ${v.version}${v.valide_le ? ` · validé le ${date(v.valide_le)}` : ""}`} client={{ nom: s.user.client_nom }}><Markdown texte={v.contenu} /></Feuille></>;
}

export function PortailAudit() {
  const { id } = useParams();
  const s = useSession();
  const { data: a, loading, error } = useApi(`/portail/audits/${id}`);
  if (loading) return <Spinner />;
  if (error) return <><Retour /><ErrorBox error={error} /></>;
  const ecarts = a.constats.filter((x) => x.type === "nc" || x.type === "obs");
  const forts = a.constats.filter((x) => x.type === "pf");
  return <><Retour /><div className="barre-outils no-print"><BoutonImprimer /></div>
    <Feuille titre={`Rapport — ${TYPES_AUDIT[a.type] || a.type}`} sousTitre={a.referentiel} reference={`Audit du ${date(a.date_audit)} · auditeur : ${a.auditeur || ""}`} client={{ nom: s.user.client_nom }}>
      <h2>Périmètre</h2><p style={{ whiteSpace: "pre-wrap" }}>{a.perimetre || "—"}</p>
      <h2>Écarts relevés ({ecarts.length})</h2>
      {!ecarts.length ? <p>Aucun écart.</p> : <table><thead><tr><th>Réf.</th><th>Type</th><th>Exigence</th><th>Constat</th></tr></thead><tbody>{ecarts.map((x) => <tr key={x.id}><td>{x.ref}</td><td><Badge v={x.type} map={TYPES_CONSTAT} /></td><td>{x.exigence}</td><td>{x.constat}</td></tr>)}</tbody></table>}
      {forts.length > 0 && <><h2>Points forts</h2><ul>{forts.map((x) => <li key={x.id}>{x.constat || x.exigence}</li>)}</ul></>}
      <h2>Conclusion</h2><p style={{ whiteSpace: "pre-wrap" }}>{a.conclusion || "—"}</p>
    </Feuille></>;
}

export function PortailFacture() {
  const { id } = useParams();
  const s = useSession();
  const { data: f, loading, error } = useApi(`/portail/factures/${id}`);
  if (loading) return <Spinner />;
  if (error) return <><Retour /><ErrorBox error={error} /></>;
  return <><Retour /><div className="barre-outils no-print"><BoutonImprimer /></div>
    <Feuille titre="FACTURE" reference={`N° ${f.numero} · ${date(f.date_facture)}${f.echeance ? ` · échéance ${date(f.echeance)}` : ""}`} client={{ nom: s.user.client_nom }}>
      {f.objet && <p><b>Objet :</b> {f.objet}</p>}
      <table className="table-piece"><thead><tr><th>Désignation</th><th className="d">Qté</th><th className="d">Prix unitaire</th><th className="d">Montant</th></tr></thead>
        <tbody>{f.lignes.map((l, i) => <tr key={i}><td><b>{l.designation}</b>{l.detail && <div className="petit">{l.detail}</div>}</td><td className="d">{l.qte}</td><td className="d">{nombre(l.pu)}</td><td className="d">{nombre(l.qte * l.pu)}</td></tr>)}</tbody>
        <tfoot>{f.remise > 0 && <tr><td colSpan={3} className="d">Remise</td><td className="d">- {nombre(f.remise)}</td></tr>}<tr className="tot"><td colSpan={3} className="d">TOTAL (F CFA)</td><td className="d">{nombre(totalLignes(f.lignes, f.remise))}</td></tr>
          {f.paye > 0 && <><tr><td colSpan={3} className="d">Déjà payé</td><td className="d">{nombre(f.paye)}</td></tr><tr className="tot"><td colSpan={3} className="d">RESTE À PAYER</td><td className="d">{nombre(Math.max(0, f.total - f.paye))}</td></tr></>}</tfoot></table>
      <p className="petit">{s.cabinet?.mentions_facture}</p>
    </Feuille></>;
}

export function PortailFormation() {
  const { id } = useParams();
  const { data: f, loading, error } = useApi(`/portail/formations/${id}`);
  if (loading) return <Spinner />;
  if (error) return <><Retour /><ErrorBox error={error} /></>;
  return <><Retour /><div className="carte"><h1>{f.theme}</h1><p className="muted">{dateLongue(f.date_debut)} · {f.duree_heures} h · {f.lieu || ""} · {f.formateur}</p>
    <h2>Objectifs</h2><p style={{ whiteSpace: "pre-wrap" }}>{f.objectifs || "—"}</p><h2>Programme</h2><p style={{ whiteSpace: "pre-wrap" }}>{f.programme || "—"}</p>
    <h2>Participants ({f.participants.length})</h2><ul>{f.participants.map((p, i) => <li key={i}>{p.nom}{p.poste ? ` — ${p.poste}` : ""}{!p.present ? " (absent)" : ""}</li>)}</ul></div></>;
}
