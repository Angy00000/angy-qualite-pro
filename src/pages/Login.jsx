import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useSession } from "../session";
import { ErrorBox, Field, Input, useToast } from "../ui";

export default function Login() {
  const s = useSession();
  const [email, setEmail] = useState("");
  const [mdp, setMdp] = useState("");
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { await s.connecter(email, mdp); } catch (x) { setErr(x); }
    setBusy(false);
  };
  return (
    <div className="ecran-login">
      <form className="carte-login" onSubmit={go}>
        <div className="marque grande"><span className="logo">AQ</span><div><b>Angy Qualité Pro</b><small>Qualité · Hygiène · Sécurité · Environnement</small></div></div>
        <p className="muted">Espace du cabinet et de ses clients.</p>
        <ErrorBox error={err} />
        <Field label="E-mail"><Input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></Field>
        <Field label="Mot de passe"><Input type="password" autoComplete="current-password" value={mdp} onChange={(e) => setMdp(e.target.value)} required /></Field>
        <button className="btn primaire large" disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</button>
        <p className="muted petit">Mot de passe oublié ? Contactez Angy Qualité au +221 71 053 89 17.</p>
      </form>
    </div>
  );
}

export function MotDePasse({ premiere }) {
  const s = useSession();
  const toast = useToast();
  const nav = useNavigate();
  const [v, setV] = useState({ ancien: "", nouveau: "", confirme: "" });
  const [err, setErr] = useState(null);
  const go = async (e) => {
    e.preventDefault(); setErr(null);
    if (v.nouveau !== v.confirme) { setErr(new Error("Les deux mots de passe ne sont pas identiques.")); return; }
    try { await api.post("/auth/mot-de-passe", { ancien: v.ancien, nouveau: v.nouveau }); toast("Mot de passe changé"); await s.refresh(); if (!premiere) nav("/"); }
    catch (x) { setErr(x); }
  };
  return (
    <div className={premiere ? "ecran-login" : ""}>
      <form className="carte-login" onSubmit={go}>
        <h2>{premiere ? "Choisissez votre mot de passe" : "Changer mon mot de passe"}</h2>
        {premiere && <p className="muted">Bienvenue {s.user.nom}. Pour votre sécurité, remplacez le mot de passe provisoire par le vôtre : au moins 10 caractères, avec des lettres et des chiffres.</p>}
        <ErrorBox error={err} />
        <Field label={premiere ? "Mot de passe provisoire" : "Mot de passe actuel"}><Input type="password" value={v.ancien} onChange={(e) => setV({ ...v, ancien: e.target.value })} required /></Field>
        <Field label="Nouveau mot de passe"><Input type="password" autoComplete="new-password" value={v.nouveau} onChange={(e) => setV({ ...v, nouveau: e.target.value })} required /></Field>
        <Field label="Confirmer"><Input type="password" autoComplete="new-password" value={v.confirme} onChange={(e) => setV({ ...v, confirme: e.target.value })} required /></Field>
        <button className="btn primaire large">Enregistrer</button>
        {premiere && <button type="button" className="btn lien" onClick={s.deconnecter}>Se déconnecter</button>}
      </form>
    </div>
  );
}
