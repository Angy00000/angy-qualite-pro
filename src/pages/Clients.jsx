import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useApi, Spinner, ErrorBox, Empty, Badge, FormModal, Onglets, Barre, Modal, Field, Input, Select, useToast } from "../ui";
import { useSession } from "../session";
import { CHAMPS_CLIENT, champsMission, champsAudit, champsAction, champsFormation } from "../champs";
import { STATUTS_CLIENT, TYPES_MISSION, STATUTS_MISSION, STATUTS_DOC, CATEGORIES_DOC, TYPES_AUDIT, STATUTS_ACTION, STATUTS_DEVIS, STATUTS_FORMATION, date, enRetard, fcfa, aujourdhui } from "../format";
import { AjoutDocuments } from "./Bibliotheque";

const sansAccent = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function Clients() {
  const { data, loading, error, reload } = useApi("/t/clients");
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState(params.get("nouveau") ? {} : null);
  const [q, setQ] = useState("");
  const [statut, setStatut] = useState("");
  const nav = useNavigate();
  const liste = useMemo(() => (data || []).filter((c) => (!statut || c.statut === statut) && (!q || sansAccent(`${c.nom} ${c.ville} ${c.secteur} ${c.contact}`).includes(sansAccent(q)))), [data, q, statut]);
  return (
    <>
      <div className="entete-page"><div><h1>Clients</h1><p className="muted">Prospects, clients accompagnés et anciens clients.</p></div>
        <button className="btn primaire" onClick={() => setForm({ statut: "prospect" })}>+ Nouveau client</button></div>
      <div className="filtres"><Input placeholder="Rechercher un client, une ville, un secteur…" value={q} onChange={(e) => setQ(e.target.value)} /><Select options={STATUTS_CLIENT} vide="Tous les statuts" value={statut} onChange={(e) => setStatut(e.target.value)} /></div>
      {loading ? <Spinner /> : error ? <ErrorBox error={error} /> : !liste.length ? <Empty titre="Aucun client" texte="Ajoutez votre premier prospect ou client." /> : (
        <div className="tableau"><table>
          <thead><tr><th>Entreprise</th><th>Secteur</th><th>Ville</th><th>Contact</th><th>Statut</th></tr></thead>
          <tbody>{liste.map((c) => (
            <tr key={c.id} className="cliquable" onClick={() => nav(`/clients/${c.id}`)}>
              <td><b>{c.nom}</b></td><td>{c.secteur}</td><td>{c.ville}</td><td>{c.contact}{c.telephone ? <small> · {c.telephone}</small> : null}</td><td><Badge v={c.statut} map={STATUTS_CLIENT} /></td>
            </tr>))}</tbody>
        </table></div>
      )}
      {form && <FormModal titre="Nouveau client" champs={CHAMPS_CLIENT} initial={form} onClose={() => { setForm(null); setParams({}); }}
        onSave={async (v) => { const r = await api.post("/t/clients", v); reload(); nav(`/clients/${r.id}`); }} />}
    </>
  );
}

export function ClientFiche() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const onglet = params.get("onglet") || "missions";
  const { data: d, loading, error, reload } = useApi(`/clients/${id}/tout`);
  const [modal, setModal] = useState(null);
  const s = useSession();
  const nav = useNavigate();
  const toast = useToast();
  if (loading && !d) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  const c = d.client;
  const ouvertes = d.actions.filter((a) => a.statut === "a_faire" || a.statut === "en_cours").length;
  const resteDu = d.factures.filter((f) => f.statut === "emise").reduce((t, f) => t + (f.total - f.paye), 0);
  const nouveauDevis = async () => { const r = await api.post("/t/devis", { client_id: c.id, objet: "" }); nav(`/devis/${r.id}`); };
  return (
    <>
      <div className="fil"><Link to="/clients">Clients</Link> › {c.nom}</div>
      <div className="entete-page">
        <div><h1>{c.nom} <Badge v={c.statut} map={STATUTS_CLIENT} /></h1>
          <p className="muted">{[c.secteur, c.ville, c.effectif ? `${c.effectif} personnes` : null].filter(Boolean).join(" · ")}</p>
          <p className="petit">{[c.contact && `${c.contact}${c.fonction ? ` (${c.fonction})` : ""}`, c.telephone, c.email].filter(Boolean).join(" · ")}{c.ninea ? ` · NINEA ${c.ninea}` : ""}</p></div>
        <div className="actions-entete">
          {c.telephone && <a className="btn wa" href={`https://wa.me/${String(c.telephone).replace(/\D/g, "").replace(/^(?=\d{9}$)/, "221")}`} target="_blank" rel="noopener">WhatsApp</a>}
          <button className="btn" onClick={() => setModal({ t: "client" })}>Modifier</button>
        </div>
      </div>
      <div className="tuiles petites">
        <div className="tuile"><span>Missions en cours</span><b>{d.missions.filter((m) => m.statut === "en_cours").length}</b></div>
        <div className="tuile"><span>Documents</span><b>{d.documents.length}</b><small>{d.documents.filter((x) => x.statut === "valide").length} validés</small></div>
        <div className={`tuile${ouvertes ? " alerte" : ""}`}><span>Actions ouvertes</span><b>{ouvertes}</b></div>
        <div className="tuile"><span>Reste à payer</span><b className="argent">{fcfa(resteDu)}</b></div>
      </div>
      <Onglets actif={onglet} onChange={(k) => setParams({ onglet: k })} onglets={[
        ["missions", "Missions", d.missions.length], ["documents", "Documents", d.documents.length], ["audits", "Audits", d.audits.length],
        ["actions", "Plan d'action", ouvertes], ["formations", "Formations", d.formations.length], ["ventes", "Devis et factures", d.devis.length + d.factures.length], ["acces", "Accès client", d.acces.length],
      ]} />
      <div className="carte">
        {onglet === "missions" && <>
          <div className="barre-outils"><button className="btn primaire" onClick={() => setModal({ t: "mission" })}>+ Mission</button></div>
          {!d.missions.length ? <Empty titre="Aucune mission" texte="Créez une mission : les étapes types sont ajoutées selon le référentiel." /> : (
            <div className="tableau"><table><thead><tr><th>Mission</th><th>Type</th><th>Avancement</th><th>Début</th><th>Statut</th></tr></thead>
              <tbody>{d.missions.map((m) => <tr key={m.id} className="cliquable" onClick={() => nav(`/missions/${m.id}`)}><td><b>{m.titre}</b>{m.referentiel && <small> · {m.referentiel}</small>}</td><td>{TYPES_MISSION[m.type]}</td><td style={{ minWidth: 140 }}><Barre valeur={m.etapes_faites} total={m.nb_etapes} /></td><td>{date(m.debut)}</td><td><Badge v={m.statut} map={STATUTS_MISSION} /></td></tr>)}</tbody></table></div>)}
        </>}
        {onglet === "documents" && <>
          <div className="barre-outils"><button className="btn primaire" onClick={() => setModal({ t: "docs" })}>+ Depuis la bibliothèque</button>
            <button className="btn" onClick={async () => { const r = await api.post("/t/documents", { client_id: c.id, titre: "Nouveau document", categorie: "procedure" }); nav(`/documents/${r.id}`); }}>+ Document vide</button></div>
          {!d.documents.length ? <Empty titre="Aucun document" texte="Copiez les modèles de votre bibliothèque : le nom du client est ajouté automatiquement." /> : (
            <div className="tableau"><table><thead><tr><th>Code</th><th>Titre</th><th>Catégorie</th><th>Version</th><th>Statut</th><th>Client</th></tr></thead>
              <tbody>{d.documents.map((x) => <tr key={x.id} className="cliquable" onClick={() => nav(`/documents/${x.id}`)}><td><b>{x.code}</b></td><td>{x.titre}</td><td>{CATEGORIES_DOC[x.categorie] || x.categorie}</td><td>v{x.version}</td><td><Badge v={x.statut} map={STATUTS_DOC} /></td><td>{x.visible_client ? "Partagé" : "—"}</td></tr>)}</tbody></table></div>)}
        </>}
        {onglet === "audits" && <>
          <div className="barre-outils"><button className="btn primaire" onClick={() => setModal({ t: "audit" })}>+ Audit ou diagnostic</button></div>
          {!d.audits.length ? <Empty titre="Aucun audit" /> : (
            <div className="tableau"><table><thead><tr><th>Date</th><th>Type</th><th>Référentiel</th><th>Écarts</th><th>Client</th></tr></thead>
              <tbody>{d.audits.map((a) => <tr key={a.id} className="cliquable" onClick={() => nav(`/audits/${a.id}`)}><td>{date(a.date_audit)}</td><td><b>{TYPES_AUDIT[a.type] || a.type}</b></td><td>{a.referentiel}</td><td>{a.nb_nc} NC · {a.nb_obs} obs.</td><td>{a.visible_client ? "Partagé" : "—"}</td></tr>)}</tbody></table></div>)}
        </>}
        {onglet === "actions" && <ListeActions actions={d.actions} onEdit={(a) => setModal({ t: "action", v: a })} onNew={() => setModal({ t: "action", v: { statut: "a_faire", type: "corrective", visible_client: true } })} />}
        {onglet === "formations" && <>
          <div className="barre-outils"><button className="btn primaire" onClick={() => setModal({ t: "formation" })}>+ Formation</button></div>
          {!d.formations.length ? <Empty titre="Aucune formation" /> : (
            <div className="tableau"><table><thead><tr><th>Date</th><th>Thème</th><th>Participants</th><th>Statut</th></tr></thead>
              <tbody>{d.formations.map((f) => <tr key={f.id} className="cliquable" onClick={() => nav(`/formations/${f.id}`)}><td>{date(f.date_debut)}</td><td><b>{f.theme}</b></td><td>{f.nb_participants}</td><td><Badge v={f.statut} map={STATUTS_FORMATION} /></td></tr>)}</tbody></table></div>)}
        </>}
        {onglet === "ventes" && <>
          <div className="barre-outils"><button className="btn primaire" onClick={nouveauDevis}>+ Devis</button></div>
          <h3>Devis</h3>
          {!d.devis.length ? <p className="muted">Aucun devis.</p> : <div className="tableau"><table><thead><tr><th>N°</th><th>Date</th><th>Objet</th><th className="d">Montant</th><th>Statut</th></tr></thead>
            <tbody>{d.devis.map((x) => <tr key={x.id} className="cliquable" onClick={() => nav(`/devis/${x.id}`)}><td><b>{x.numero}</b></td><td>{date(x.date_devis)}</td><td>{x.objet}</td><td className="d">{fcfa(x.total)}</td><td><Badge v={x.statut} map={STATUTS_DEVIS} /></td></tr>)}</tbody></table></div>}
          <h3 style={{ marginTop: 20 }}>Factures</h3>
          {!d.factures.length ? <p className="muted">Aucune facture.</p> : <div className="tableau"><table><thead><tr><th>N°</th><th>Date</th><th>Objet</th><th className="d">Montant</th><th className="d">Reste</th></tr></thead>
            <tbody>{d.factures.map((x) => <tr key={x.id} className="cliquable" onClick={() => nav(`/factures/${x.id}`)}><td><b>{x.numero}</b>{x.statut === "annulee" && <small> (annulée)</small>}</td><td>{date(x.date_facture)}</td><td>{x.objet}</td><td className="d">{fcfa(x.total)}</td><td className="d">{x.statut === "annulee" ? "—" : fcfa(x.total - x.paye)}</td></tr>)}</tbody></table></div>}
        </>}
        {onglet === "acces" && <AccesClient client={c} acces={d.acces} reload={reload} />}
      </div>
      {modal?.t === "client" && <FormModal titre="Modifier le client" champs={CHAMPS_CLIENT} initial={c} onClose={() => setModal(null)}
        onSave={async (v) => { await api.put(`/t/clients/${c.id}`, v); reload(); }}
        onDelete={s.admin ? async () => { await api.del(`/t/clients/${c.id}`); toast("Client supprimé"); nav("/clients"); } : null} />}
      {modal?.t === "mission" && <FormModal titre="Nouvelle mission" champs={champsMission()} initial={{ type: "certification", statut: "en_cours", debut: aujourdhui() }} onClose={() => setModal(null)}
        onSave={async (v) => { const r = await api.post("/t/missions", { ...v, client_id: c.id }); nav(`/missions/${r.id}`); }} />}
      {modal?.t === "audit" && <FormModal titre="Nouvel audit" champs={champsAudit()} initial={{ type: "diagnostic", date_audit: aujourdhui(), auditeur: s.user.nom }} onClose={() => setModal(null)}
        onSave={async (v) => { const r = await api.post("/t/audits", { ...v, client_id: c.id }); nav(`/audits/${r.id}`); }} />}
      {modal?.t === "action" && <FormModal titre={modal.v.id ? "Modifier l'action" : "Nouvelle action"} champs={champsAction()} initial={modal.v} onClose={() => setModal(null)}
        onSave={async (v) => { modal.v.id ? await api.put(`/t/actions/${modal.v.id}`, v) : await api.post("/t/actions", { ...v, client_id: c.id }); reload(); }}
        onDelete={modal.v.id ? async () => { await api.del(`/t/actions/${modal.v.id}`); reload(); } : null} />}
      {modal?.t === "formation" && <FormModal titre="Nouvelle formation" champs={champsFormation([c])} initial={{ client_id: String(c.id), statut: "prevue", duree_heures: 7, formateur: s.user.nom, visible_client: true }} onClose={() => setModal(null)}
        onSave={async (v) => { const r = await api.post("/t/formations", v); nav(`/formations/${r.id}`); }} />}
      {modal?.t === "docs" && <AjoutDocuments client={c} missions={d.missions} onClose={() => setModal(null)} onDone={() => { reload(); setModal(null); }} />}
    </>
  );
}

export function ListeActions({ actions, onEdit, onNew, avecClient }) {
  return (
    <>
      {onNew && <div className="barre-outils"><button className="btn primaire" onClick={onNew}>+ Action</button></div>}
      {!actions.length ? <Empty titre="Aucune action" texte="Les écarts d'un audit peuvent être transformés en actions en un clic." /> : (
        <div className="tableau"><table><thead><tr>{avecClient && <th>Client</th>}<th>Action</th><th>Origine</th><th>Responsable</th><th>Échéance</th><th>Statut</th></tr></thead>
          <tbody>{actions.map((a) => (
            <tr key={a.id} className="cliquable" onClick={() => onEdit(a)}>
              {avecClient && <td>{a.client_nom}</td>}
              <td><b>{a.description}</b>{a.commentaire_client && <small className="bloc">Client : {a.commentaire_client}</small>}</td>
              <td className="petit">{a.origine}</td><td>{a.responsable}</td>
              <td className={enRetard(a.echeance) && ["a_faire", "en_cours"].includes(a.statut) ? "retard" : ""}>{date(a.echeance)}</td>
              <td><Badge v={a.statut} map={STATUTS_ACTION} />{a.efficace === true && <small> efficace</small>}</td>
            </tr>))}</tbody></table></div>)}
    </>
  );
}

function AccesClient({ client, acces, reload }) {
  const toast = useToast();
  const [v, setV] = useState({ nom: client.contact || "", email: client.email || "" });
  const [cree, setCree] = useState(null);
  const [err, setErr] = useState(null);
  const lien = typeof location !== "undefined" ? location.origin : "";
  const message = (u, mdp) => `Bonjour ${u.nom}, voici votre accès à l'espace client Angy Qualité, pour suivre l'avancement de votre projet, vos documents et votre plan d'action :\n${lien}\nE-mail : ${u.email}\nMot de passe provisoire : ${mdp}\n(vous choisirez votre mot de passe à la première connexion)`;
  const creer = async () => {
    setErr(null);
    try { const r = await api.post("/utilisateurs", { ...v, role: "client", client_id: client.id }); setCree({ u: r, mdp: r.mot_de_passe_provisoire }); reload(); }
    catch (e) { setErr(e); }
  };
  const reinit = async (u) => { const r = await api.put(`/utilisateurs/${u.id}`, { reinitialiser: true }); setCree({ u, mdp: r.mot_de_passe_provisoire }); };
  const tel = String(client.telephone || "").replace(/\D/g, "").replace(/^(?=\d{9}$)/, "221");
  return (
    <>
      <p className="muted">Le client se connecte avec son e-mail et voit seulement ce que vous partagez : avancement des missions, documents et rapports partagés, plan d'action (il peut marquer une action réalisée), formations et factures.</p>
      {acces.length > 0 && <div className="tableau"><table><thead><tr><th>Nom</th><th>E-mail</th><th>Dernière connexion</th><th /></tr></thead>
        <tbody>{acces.map((u) => <tr key={u.id}><td><b>{u.nom}</b>{!u.actif && <small> (désactivé)</small>}</td><td>{u.email}</td><td>{u.dernier_login ? date(u.dernier_login) : "Jamais"}</td>
          <td className="d"><button className="btn petit" onClick={() => reinit(u)}>Nouveau mot de passe</button> <button className="btn petit" onClick={async () => { await api.put(`/utilisateurs/${u.id}`, { actif: !u.actif }); toast(u.actif ? "Accès désactivé" : "Accès réactivé"); reload(); }}>{u.actif ? "Désactiver" : "Réactiver"}</button></td></tr>)}</tbody></table></div>}
      <h3>Créer un accès</h3>
      <ErrorBox error={err} />
      <div className="grille-form"><Field label="Nom"><Input value={v.nom} onChange={(e) => setV({ ...v, nom: e.target.value })} /></Field><Field label="E-mail"><Input type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field></div>
      <button className="btn primaire" onClick={creer}>Créer l'accès</button>
      {cree && <Modal titre="Accès client prêt" onClose={() => setCree(null)} pied={<>
        <button className="btn" onClick={() => { navigator.clipboard?.writeText(message(cree.u, cree.mdp)); toast("Message copié"); }}>Copier le message</button>
        {tel && <a className="btn wa" href={`https://wa.me/${tel}?text=${encodeURIComponent(message(cree.u, cree.mdp))}`} target="_blank" rel="noopener">Envoyer par WhatsApp</a>}
      </>}>
        <p>Mot de passe provisoire de <b>{cree.u.nom}</b> :</p>
        <p className="mdp">{cree.mdp}</p>
        <p className="muted petit">Il ne sera plus affiché : envoyez-le maintenant. Le client choisira son propre mot de passe à la première connexion.</p>
      </Modal>}
    </>
  );
}
