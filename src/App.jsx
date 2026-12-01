import { NavLink, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useSession } from "./session";
import { Spinner, NomMarque } from "./ui";
import Login, { MotDePasse } from "./pages/Login";
import Tableau from "./pages/Tableau";
import Clients, { ClientFiche } from "./pages/Clients";
import Missions, { MissionPage } from "./pages/Missions";
import Bibliotheque, { ModelePage } from "./pages/Bibliotheque";
import DocumentPage from "./pages/Document";
import Audits, { AuditPage } from "./pages/Audits";
import Actions from "./pages/Actions";
import Formations, { FormationPage } from "./pages/Formations";
import Ventes, { PiecePage } from "./pages/Ventes";
import Offres from "./pages/Offres";
import Parametres from "./pages/Parametres";
import Portail, { PortailDocument, PortailAudit, PortailFacture, PortailFormation } from "./pages/Portail";
import { FondDefilant } from "./Fonds";

const MENU = [
  ["/", "Tableau de bord", "◧"],
  ["/clients", "Clients", "◉"],
  ["/missions", "Missions", "➜"],
  ["/bibliotheque", "Bibliothèque", "▤"],
  ["/audits", "Audits", "✓"],
  ["/actions", "Plans d'action", "⚑"],
  ["/formations", "Formations", "✎"],
  ["/ventes", "Devis et factures", "₣"],
  ["/offres", "Offres et prix", "◆"],
  ["/parametres", "Paramètres", "⚙"],
];

function Cadre({ children, menu }) {
  const s = useSession();
  const [ouvert, setOuvert] = useState(false);
  const loc = useLocation();
  useEffect(() => setOuvert(false), [loc.pathname]);
  return (
    <div className="appli">
      <aside className={`menu${ouvert ? " ouvert" : ""}`}>
        <div className="marque"><img src={s.cabinet?.logo || "/icone-angy-qualite.png"} alt="" /><div><b className="nom-marque"><NomMarque nom={s.cabinet?.nom || "Angy Qualité"} /></b><small>{s.user.role === "client" ? "Espace client" : "Espace cabinet"}</small></div></div>
        {menu && <nav>{menu.map(([to, l, i]) => <NavLink key={to} to={to} end={to === "/"}><span className="ico">{i}</span>{l}</NavLink>)}</nav>}
        <div className="moi"><b>{s.user.nom}</b><small>{s.user.client_nom || (s.user.role === "admin" ? "Administrateur" : "Consultant")}</small><button className="btn petit" onClick={s.deconnecter}>Se déconnecter</button></div>
      </aside>
      <div className="contenu">
        <FondDefilant />
        <header className="barre-haut"><button className="btn-icone burger" onClick={() => setOuvert(!ouvert)} aria-label="Menu">☰</button><b>{s.cabinet?.nom}</b></header>
        <main className="page">{children}</main>
      </div>
      {ouvert && <div className="voile" onClick={() => setOuvert(false)} />}
    </div>
  );
}

export default function App() {
  const s = useSession();
  if (!s.pret) return <div className="centre"><Spinner /></div>;
  if (!s.user) return <Login />;
  if (s.user.doit_changer_mdp) return <MotDePasse premiere />;
  if (s.user.role === "client") return (
    <Cadre menu={[["/", "Mon espace", "◧"], ["/mot-de-passe", "Mon mot de passe", "⚿"]]}>
      <Routes>
        <Route path="/" element={<Portail />} />
        <Route path="/documents/:id" element={<PortailDocument />} />
        <Route path="/audits/:id" element={<PortailAudit />} />
        <Route path="/factures/:id" element={<PortailFacture />} />
        <Route path="/formations/:id" element={<PortailFormation />} />
        <Route path="/mot-de-passe" element={<MotDePasse />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Cadre>
  );
  return (
    <Cadre menu={MENU}>
      <Routes>
        <Route path="/" element={<Tableau />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/clients/:id" element={<ClientFiche />} />
        <Route path="/missions" element={<Missions />} />
        <Route path="/missions/:id" element={<MissionPage />} />
        <Route path="/bibliotheque" element={<Bibliotheque />} />
        <Route path="/bibliotheque/:id" element={<ModelePage />} />
        <Route path="/documents/:id" element={<DocumentPage />} />
        <Route path="/audits" element={<Audits />} />
        <Route path="/audits/:id" element={<AuditPage />} />
        <Route path="/actions" element={<Actions />} />
        <Route path="/formations" element={<Formations />} />
        <Route path="/formations/:id" element={<FormationPage />} />
        <Route path="/ventes" element={<Ventes />} />
        <Route path="/devis/:id" element={<PiecePage type="devis" />} />
        <Route path="/factures/:id" element={<PiecePage type="factures" />} />
        <Route path="/offres" element={<Offres />} />
        <Route path="/parametres" element={<Parametres />} />
        <Route path="/mot-de-passe" element={<MotDePasse />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Cadre>
  );
}
