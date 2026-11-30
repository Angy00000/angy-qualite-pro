import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useApi, Spinner, ErrorBox, Field, Input, Textarea, Select, Modal, Onglets, useToast } from "../ui";
import { useSession } from "../session";
import { ROLES, date } from "../format";

const reduireImage = (f, max = 360) => new Promise((ok, ko) => {
  const r = new FileReader();
  r.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL("image/png")); }; img.onerror = ko; img.src = r.result; };
  r.onerror = ko; r.readAsDataURL(f);
});

export default function Parametres() {
  const s = useSession();
  const [onglet, setOnglet] = useState("cabinet");
  return (
    <>
      <div className="entete-page"><div><h1>Paramètres</h1><p className="muted">Le cabinet, l'équipe et l'historique.</p></div><Link className="btn" to="/mot-de-passe">Changer mon mot de passe</Link></div>
      <Onglets actif={onglet} onChange={setOnglet} onglets={[["cabinet", "Le cabinet"], ["equipe", "Équipe"], ...(s.admin ? [["journal", "Journal"]] : [])]} />
      <div className="carte">{onglet === "cabinet" ? <Cabinet /> : onglet === "equipe" ? <Equipe /> : <Journal />}</div>
    </>
  );
}

function Cabinet() {
  const s = useSession();
  const toast = useToast();
  const [v, setV] = useState({ ...s.cabinet });
  const [err, setErr] = useState(null);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const save = async () => { setErr(null); try { const { id, updated_at, ...d } = v; await api.put("/cabinet", d); toast("Informations du cabinet enregistrées"); s.refresh(); } catch (e) { setErr(e); } };
  const dis = !s.admin;
  return (
    <>
      <p className="muted">Ces informations apparaissent sur les documents, rapports, devis, factures et attestations.</p>
      <ErrorBox error={err} />
      <div className="logo-ligne">{v.logo ? <img src={v.logo} alt="" className="logo-apercu" /> : <span className="logo grand">AQ</span>}
        {!dis && <><label className="btn">Choisir un logo<input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setV({ ...v, logo: await reduireImage(f) }); }} /></label>{v.logo && <button className="btn lien" onClick={() => setV({ ...v, logo: "" })}>Retirer</button>}</>}</div>
      <div className="grille-form">
        <Field label="Nom du cabinet"><Input disabled={dis} value={v.nom} onChange={set("nom")} /></Field>
        <Field label="Slogan"><Input disabled={dis} value={v.slogan} onChange={set("slogan")} /></Field>
        <Field label="Société"><Input disabled={dis} value={v.societe} onChange={set("societe")} /></Field>
        <Field label="Adresse"><Input disabled={dis} value={v.adresse} onChange={set("adresse")} /></Field>
        <Field label="Téléphone"><Input disabled={dis} value={v.telephone} onChange={set("telephone")} /></Field>
        <Field label="E-mail"><Input disabled={dis} value={v.email} onChange={set("email")} /></Field>
        <Field label="Site web"><Input disabled={dis} value={v.site_web} onChange={set("site_web")} /></Field>
        <Field label="NINEA"><Input disabled={dis} value={v.ninea} onChange={set("ninea")} /></Field>
        <Field label="RCCM"><Input disabled={dis} value={v.rccm} onChange={set("rccm")} /></Field>
      </div>
      <Field label="Conditions imprimées sur les devis"><Textarea disabled={dis} value={v.conditions_devis} onChange={set("conditions_devis")} /></Field>
      <Field label="Mentions imprimées sur les factures"><Textarea disabled={dis} value={v.mentions_facture} onChange={set("mentions_facture")} /></Field>
      {!dis && <button className="btn primaire" onClick={save}>Enregistrer</button>}
    </>
  );
}

function Equipe() {
  const s = useSession();
  const { data, loading, error, reload } = useApi("/utilisateurs");
  const [nv, setNv] = useState(null);
  const [mdp, setMdp] = useState(null);
  const [err, setErr] = useState(null);
  if (loading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  return (
    <>
      <div className="barre-outils">{s.admin && <button className="btn primaire" onClick={() => setNv({ role: "consultant", nom: "", email: "" })}>+ Membre du cabinet</button>}<span className="muted petit">Les accès des clients se créent depuis la fiche du client, onglet « Accès client ».</span></div>
      <div className="tableau"><table><thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Dernière connexion</th><th /></tr></thead>
        <tbody>{data.map((u) => <tr key={u.id}><td><b>{u.nom}</b>{!u.actif && <small> (désactivé)</small>}</td><td>{u.email}</td><td>{ROLES[u.role]}{u.client_nom ? ` — ${u.client_nom}` : ""}</td><td>{u.dernier_login ? date(u.dernier_login) : "Jamais"}</td>
          <td className="d">{(s.admin || u.role === "client") && u.id !== s.user.id && <>
            <button className="btn petit" onClick={async () => { const r = await api.put(`/utilisateurs/${u.id}`, { reinitialiser: true }); setMdp({ u, mdp: r.mot_de_passe_provisoire }); }}>Nouveau mot de passe</button>{" "}
            <button className="btn petit" onClick={async () => { await api.put(`/utilisateurs/${u.id}`, { actif: !u.actif }); reload(); }}>{u.actif ? "Désactiver" : "Réactiver"}</button></>}</td></tr>)}</tbody></table></div>
      {nv && <Modal titre="Nouveau membre du cabinet" onClose={() => setNv(null)} pied={<><button className="btn" onClick={() => setNv(null)}>Annuler</button><button className="btn primaire" onClick={async () => { setErr(null); try { const r = await api.post("/utilisateurs", nv); setNv(null); setMdp({ u: r, mdp: r.mot_de_passe_provisoire }); reload(); } catch (e) { setErr(e); } }}>Créer</button></>}>
        <ErrorBox error={err} />
        <Field label="Nom"><Input value={nv.nom} onChange={(e) => setNv({ ...nv, nom: e.target.value })} /></Field>
        <Field label="E-mail"><Input type="email" value={nv.email} onChange={(e) => setNv({ ...nv, email: e.target.value })} /></Field>
        <Field label="Rôle"><Select options={[["consultant", "Consultant (tout sauf paramètres du cabinet et équipe)"], ["admin", "Administrateur"]]} value={nv.role} onChange={(e) => setNv({ ...nv, role: e.target.value })} /></Field>
      </Modal>}
      {mdp && <Modal titre="Mot de passe provisoire" onClose={() => setMdp(null)}><p>Pour <b>{mdp.u.nom}</b> ({mdp.u.email}) :</p><p className="mdp">{mdp.mdp}</p><p className="muted petit">Il ne sera plus affiché. La personne choisira son mot de passe à la première connexion.</p></Modal>}
    </>
  );
}

function Journal() {
  const { data, loading, error } = useApi("/journal");
  if (loading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  return <div className="tableau"><table><thead><tr><th>Date</th><th>Qui</th><th>Action</th><th>Objet</th></tr></thead>
    <tbody>{data.map((j) => <tr key={j.id}><td>{new Date(j.created_at).toLocaleString("fr-FR")}</td><td>{j.utilisateur}</td><td>{j.action}</td><td>{j.objet} {j.objet_id ? `#${j.objet_id}` : ""}</td></tr>)}</tbody></table></div>;
}
