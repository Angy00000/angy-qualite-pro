import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

// Images de fond d'Angy Qualité (recolorées en vert), en fondu enchaîné — même principe que les autres sites Angy Company.
export const FONDS = ["pdca", "smq-iso9001", "equipe-qualite", "loupe-qualite", "strategie", "objectif", "cible"].map((n) => `/fonds/${n}.webp`);

export default function Fonds({ images = FONDS, duree = 6500, className = "" }) {
  const [i, setI] = useState(() => Math.floor(Math.random() * images.length));
  useEffect(() => {
    if (images.length < 2 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % images.length), duree);
    return () => clearInterval(t);
  }, [images.length, duree]);
  return (
    <div className={`fonds ${className}`} aria-hidden="true">
      {images.map((src, k) => <div key={src} className={`fond${k === i ? " on" : ""}`} style={{ backgroundImage: `url(${src})` }} />)}
      <div className="fonds-voile" />
    </div>
  );
}

// Fond plein écran qui change pendant le défilement (même principe qu'Angy Tech) :
// chaque bloc de la page a son image, celle du bloc le plus visible apparaît en fondu derrière les cartes.
export function FondDefilant({ images = FONDS }) {
  const { pathname } = useLocation();
  const [actif, setActif] = useState(0);
  useEffect(() => {
    const page = document.querySelector("main.page");
    const depart = [...pathname].reduce((n, c) => n + c.charCodeAt(0), 0) % images.length;
    setActif(depart);
    if (!page || !("IntersectionObserver" in window)) return undefined;
    let blocs = [];
    const vis = new Map();
    const io = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => vis.set(e.target, e.isIntersecting ? e.intersectionRect.height : 0));
      let meilleur = -1, max = 0;
      blocs.forEach((b, i) => { const v = vis.get(b) || 0; if (v > max) { max = v; meilleur = i; } });
      if (meilleur >= 0) setActif((depart + meilleur) % images.length);
    }, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] });
    const brancher = () => {
      io.disconnect(); vis.clear();
      blocs = [...page.querySelectorAll(":scope > *:not(.deux-col):not(.tuiles), :scope > .deux-col > *, :scope > .tuiles")];
      blocs.forEach((b) => io.observe(b));
    };
    brancher();
    const mo = new MutationObserver(brancher);
    mo.observe(page, { childList: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [pathname, images.length]);
  return (
    <div className="fond-defilant" aria-hidden="true">
      {images.map((src, k) => <div key={src} className={`fs${k === actif ? " on" : ""}`} style={{ backgroundImage: `url(${src})` }} />)}
    </div>
  );
}

// Vitrine plein écran (page de connexion) : toutes les photos, transition comme Angy Tech —
// la photo suivante s'ouvre en cercle depuis le centre avec un anneau lumineux, zoom lent et reflet.
export function VitrineFonds({ images = FONDS, duree = 5500 }) {
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState(null);
  useEffect(() => {
    if (images.length < 2 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setInterval(() => setCur((c) => { setPrev(c); return (c + 1) % images.length; }), duree);
    return () => clearInterval(t);
  }, [images.length, duree]);
  return (
    <div className="vitrine-fonds" aria-hidden="true">
      {images.map((src, k) => (
        <div key={k === cur ? `${src}-${cur}-${prev}` : src} className={`vf${k === cur ? " cur" : ""}${k === prev ? " prev" : ""}${k === cur && prev !== null ? " entre" : ""}`}>
          <div className="vf-img" style={{ backgroundImage: `url(${src})` }} />
          <div className="vf-reflet" />
        </div>
      ))}
      {prev !== null && <div key={`anneau-${cur}-${prev}`} className="vf-anneau" />}
      <div className="vf-voile" />
    </div>
  );
}
