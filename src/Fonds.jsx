import { useEffect, useState } from "react";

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
