import { useSession } from "./session";
import { date } from "./format";

/** Feuille A4 imprimable aux couleurs du cabinet. Le bouton « Imprimer / PDF » utilise l'impression du navigateur. */
export function Feuille({ titre, sousTitre, reference, client, children, pied }) {
  const { cabinet: c } = useSession();
  return (
    <article className="feuille">
      <header className="f-tete">
        <div className="f-cab">
          {c?.logo ? <img src={c.logo} alt="" /> : <div className="f-logo">AQ</div>}
          <div><b>{c?.nom}</b><span>{c?.slogan}</span><span>{[c?.adresse, c?.telephone, c?.email].filter(Boolean).join(" · ")}</span></div>
        </div>
        <div className="f-titre"><h1>{titre}</h1>{sousTitre && <span>{sousTitre}</span>}{reference && <span className="f-ref">{reference}</span>}</div>
      </header>
      {client && <div className="f-client"><span>Client</span><b>{client.nom || client.client_nom}</b>{client.ville && <small>{client.adresse ? `${client.adresse}, ` : ""}{client.ville}</small>}</div>}
      <div className="f-corps">{children}</div>
      <footer className="f-pied">{pied || <span>{c?.societe}{c?.ninea ? ` · NINEA ${c.ninea}` : ""}{c?.rccm ? ` · RCCM ${c.rccm}` : ""}</span>}<span>Édité le {date(new Date().toISOString())}</span></footer>
    </article>
  );
}
export const BoutonImprimer = ({ label = "Imprimer / PDF" }) => <button className="btn" onClick={() => window.print()}>🖨 {label}</button>;
