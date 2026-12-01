import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useSession } from "../session";
import { ErrorBox, Field, Input, useToast, Angy } from "../ui";
import { VitrineFonds } from "../Fonds";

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
    <div className="accueil-public">
      <VitrineFonds />
      <header className="ap-nav">
        <a className="ap-marque" href="#haut" aria-label="Angy Qualité, haut de page"><img src="/icone-angy-qualite.png" alt="" /><span className="nom-login"><Angy /> <b>Qualité</b></span></a>
        <nav className="ap-liens"><a href="#offres">Offres</a><a href="#demarche">Démarche</a><a href="#formations">Formations</a><a href="#connexion" className="btn clair petit">Se connecter</a></nav>
      </header>
      <section className="ecran-login partage vitrine ap-hero" id="haut">
        <aside className="login-cote">
          <div className="login-message">
            <span className="sur-titre">Pôle qualité d'Angy Company · Dakar</span>
            <h1>Votre certification ISO, <em>accompagnée de A à Z.</em></h1>
            <p>ISO 9001, HACCP ou ISO 22000 : diagnostic, documents, formation de l'équipe, audit blanc et présence le jour de l'audit. Un prix fixe, payé en trois fois.</p>
            <div className="ap-cta"><a className="btn wa grand" href={WA_DIAG} target="_blank" rel="noopener">Demander mon diagnostic gratuit</a><a className="btn clair grand" href="#offres">Voir les offres</a></div>
            <ul><li>Plan · Do · Check · Act</li><li>ISO 9001 · HACCP · ISO 22000</li><li>Un espace en ligne pour chaque client</li></ul>
          </div>
        </aside>
        <div className="ap-connexion" id="connexion">
        <form className="carte-login" onSubmit={go}>
          <img className="logo-login" src="/icone-angy-qualite.png" alt="Angy Qualité" />
          <p className="nom-login"><Angy /> <b>Qualité</b></p>
          <p className="sous-logo">Qualité · Hygiène · Sécurité · Environnement</p>
          <p className="muted">Espace client et cabinet : suivez votre projet, vos documents et votre plan d'action.</p>
          <ErrorBox error={err} />
          <Field label="E-mail"><Input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
          <Field label="Mot de passe"><Input type="password" autoComplete="current-password" value={mdp} onChange={(e) => setMdp(e.target.value)} required /></Field>
          <button className="btn primaire large" disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</button>
          <p className="muted petit">Mot de passe oublié ? Contactez Angy Qualité au +221 71 053 89 17.</p>
        </form>
        </div>
      </section>

      <section className="ap-bloc" id="pourquoi">
        <div className="ap-in">
          <span className="sur-titre">Pourquoi maintenant</span>
          <h2>La certification ouvre les marchés</h2>
          <p className="ap-intro">Clients exigeants, export, appels d'offres, Zone de libre-échange continentale africaine : un certificat devient un passeport. Pourtant, très peu d'entreprises sénégalaises en ont un.</p>
          <div className="ap-grille trois">
            <div className="ap-carte chiffre"><strong>≈ 88</strong><p>organismes certifiés au Sénégal sur la liste publiée par l'ASN (édition 2022).</p></div>
            <div className="ap-carte chiffre"><strong>5</strong><p>certifiés ISO 22000 sur cette même liste, alors que l'agroalimentaire est l'un des premiers secteurs du pays.</p></div>
            <div className="ap-carte chiffre"><strong>99,8 %</strong><p>des entreprises sénégalaises sont des PME et PMI : c'est pour elles que nous avons conçu nos offres.</p></div>
          </div>
          <p className="ap-source">Sources : <a href="https://www.asn.sn/sites/default/files/LISTE%20DES%20ENTREPRISES%20CERTIFIEES%20AU%20SENEGAL.pdf" target="_blank" rel="noopener">liste des entreprises certifiées au Sénégal (ASN)</a> · <a href="https://fr.allafrica.com/stories/202505070236.html" target="_blank" rel="noopener">atelier sur les normes africaines harmonisées, mai 2025</a>.</p>
        </div>
      </section>

      <section className="ap-bloc" id="offres">
        <div className="ap-in">
          <span className="sur-titre">Nos offres</span>
          <h2>Trois packs, un seul objectif : le certificat</h2>
          <p className="ap-intro">Chaque pack commence par un diagnostic gratuit et se termine le jour où l'organisme certificateur valide votre système.</p>
          <div className="ap-grille trois">
            {OFFRES.map((o) => (
              <div key={o.titre} className={`ap-carte offre${o.phare ? " phare" : ""}`}>
                <span className="duree">{o.duree}</span>
                <h3>{o.titre}</h3>
                <p>{o.texte}</p>
                <ul>{o.points.map((x) => <li key={x}>{x}</li>)}</ul>
                <a className={`btn ${o.phare ? "primaire" : "clair"}`} href={waMsg(`je souhaite des informations sur le ${o.titre}`)} target="_blank" rel="noopener">Demander un devis</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ap-bloc" id="demarche">
        <div className="ap-in">
          <span className="sur-titre">Notre démarche</span>
          <h2>Six étapes, un livrable à chaque fois</h2>
          <div className="ap-grille trois">
            {ETAPES.map(([t, x], i) => <div key={t} className="ap-etape"><small>Étape {i + 1}</small><h3>{t}</h3><p>{x}</p></div>)}
          </div>
          <div className="ap-bande">
            <div><b>Premier diagnostic gratuit</b><span>Une demi-journée dans votre entreprise et un rapport d'une page sous 5 jours, sans engagement.</span></div>
            <div><b>Prix fixe, payé en 3 fois</b><span>30 % à la signature, 40 % à mi-parcours, 30 % à l'audit blanc. Devis selon la taille de l'entreprise.</span></div>
            <div><b>Un seul interlocuteur</b><span>Un consultant diplômé en QHSE du début à la fin, et un suivi par WhatsApp entre les visites.</span></div>
          </div>
        </div>
      </section>

      <section className="ap-bloc" id="formations">
        <div className="ap-in">
          <span className="sur-titre">Formations et outils</span>
          <h2>Former vos équipes, outiller vos qualiticiens</h2>
          <div className="ap-grille deux">
            <div className="ap-carte">
              <h3>Formations courtes</h3>
              <p>En entreprise ou en session ouverte à Dakar, avec attestation. Pour les équipes, les responsables qualité et les étudiants QHSE.</p>
              <div className="ap-puces"><span>Auditeur interne ISO 9001</span><span>HACCP simplifié</span><span>5S</span><span>Évaluation des risques professionnels</span></div>
              <a className="btn clair" href={waMsg("je souhaite des informations sur vos formations")} target="_blank" rel="noopener">Demander le programme</a>
            </div>
            <div className="ap-carte">
              <h3>QualiBox <span className="ap-gratuit">Gratuit</span></h3>
              <p>40 outils qualité en ligne créés par Angy Company : Ishikawa, 8D, AMDEC, HACCP, check-lists ISO, document unique, revue de direction… Remplis sur téléphone, téléchargés en PDF au logo de votre entreprise.</p>
              <a className="btn primaire" href="https://qualibox-sn.vercel.app" target="_blank" rel="noopener">Ouvrir QualiBox →</a>
            </div>
          </div>
        </div>
      </section>

      <section className="ap-bloc ap-fin" id="contact">
        <div className="ap-in">
          <span className="sur-titre">Parlons de votre projet</span>
          <h2>Commencez par un diagnostic gratuit</h2>
          <p className="ap-intro">Écrivez-nous sur WhatsApp : nous fixons une demi-journée dans votre entreprise et vous recevez un rapport clair sur votre niveau et les étapes jusqu'au certificat.</p>
          <div className="ap-cta centre-cta"><a className="btn wa grand" href={WA_DIAG} target="_blank" rel="noopener">Écrire sur WhatsApp</a><a className="btn clair grand" href="#connexion">Espace client</a></div>
          <p className="ap-coord">WhatsApp : <b>+221 71 053 89 17</b> · E-mail : <b>angycompany25@gmail.com</b> · Parcelles Assainies, Dakar</p>
        </div>
      </section>
      <footer className="ap-pied"><span>© Angy Company SARL · Angy Qualité · Dakar, Sénégal</span><span><a href="https://angycompany.com">Angy Company</a> · <a href="https://angycompany.com/tech.html">Angy Tech</a> · <a href="https://qualibox-sn.vercel.app" target="_blank" rel="noopener">QualiBox</a></span></footer>
      <a className="ap-wa-flottant" href={WA_DIAG} target="_blank" rel="noopener" aria-label="Écrire à Angy Qualité sur WhatsApp">WhatsApp</a>
    </div>
  );
}

const WA = "https://wa.me/221710538917?text=";
const waMsg = (m) => WA + encodeURIComponent(`Bonjour Angy Qualité, ${m}.`);
const WA_DIAG = waMsg("je souhaite un diagnostic qualité gratuit pour mon entreprise");
const OFFRES = [
  { duree: "3 à 4 mois", titre: "Pack HACCP", texte: "Pour les entreprises qui fabriquent, transforment, stockent ou servent des aliments : jus, céréales, boulangeries, produits de la mer, restauration.", points: ["Analyse des dangers et plan HACCP", "Plan de nettoyage, contrôle à réception, traçabilité", "Formation hygiène du personnel"] },
  { duree: "6 à 9 mois", titre: "Pack ISO 9001", phare: true, texte: "Pour toute PME qui veut prouver la qualité de ses produits ou services : BTP, logistique, imprimerie, industrie, services.", points: ["Politique qualité, cartographie, processus", "Procédures et indicateurs simples", "2 auditeurs internes formés, audit blanc"] },
  { duree: "6 à 9 mois", titre: "Pack ISO 22000", texte: "Le système complet de sécurité des aliments, pour viser les grands clients et l'export.", points: ["Programmes prérequis et plan HACCP", "Système de management ISO 22000", "Préparation à l'audit de certification"] },
];
const ETAPES = [
  ["Diagnostic", "Visite, entretiens, écart entre ce que vous faites et ce que la norme demande. Rapport et plan de projet."],
  ["Organisation", "Politique qualité, cartographie des processus, pilotes et objectifs."],
  ["Documentation", "Procédures, modes opératoires, enregistrements, analyse des risques ou plan HACCP."],
  ["Mise en œuvre", "Application sur le terrain, indicateurs, traitement des non-conformités."],
  ["Formation et audit interne", "Formation du personnel et de deux auditeurs internes, audit interne, revue de direction."],
  ["Certification", "Audit blanc, présence lors de l'audit de certification, traitement des écarts jusqu'au certificat."],
];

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
