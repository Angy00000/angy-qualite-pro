import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "./api";

// ── Chargement de données ──
export function useApi(path, params) {
  const cle = path ? path + JSON.stringify(params || {}) : null;
  const [s, setS] = useState({ data: null, loading: !!path, error: null });
  const charger = useCallback(() => {
    if (!path) return;
    setS((x) => ({ ...x, loading: true }));
    api.get(path, params).then((data) => setS({ data, loading: false, error: null })).catch((error) => setS({ data: null, loading: false, error }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle]);
  useEffect(charger, [charger]);
  return { ...s, reload: charger, setData: (d) => setS((x) => ({ ...x, data: typeof d === "function" ? d(x.data) : d })) };
}

// ── Messages ──
const ToastCtx = createContext(() => {});
export function ToastProvider({ children }) {
  const [t, setT] = useState(null);
  const toast = useCallback((message, genre = "ok") => { setT({ message, genre, id: Date.now() }); }, []);
  useEffect(() => { if (!t) return undefined; const h = setTimeout(() => setT(null), 3500); return () => clearTimeout(h); }, [t]);
  return <ToastCtx.Provider value={toast}>{children}{t && <div className={`toast ${t.genre}`} role="status">{t.message}</div>}</ToastCtx.Provider>;
}
export const useToast = () => useContext(ToastCtx);

// ── Éléments ──
export const Spinner = () => <div className="spinner" aria-label="Chargement" />;
export const ErrorBox = ({ error }) => (error ? <div className="erreur">{error.message || String(error)}</div> : null);
export const Badge = ({ v, map }) => { const [l, c] = map?.[v] || [v, "gris"]; return <span className={`badge ${c}`}>{l}</span>; };
export const Empty = ({ titre, texte, action }) => (
  <div className="vide"><b>{titre}</b>{texte && <p>{texte}</p>}{action}</div>
);
export function Field({ label, hint, children, required }) {
  return <label className="champ"><span>{label}{required && <i>*</i>}</span>{children}{hint && <small>{hint}</small>}</label>;
}
// Champ contrôlé (value) ou libre (defaultValue) : on ne force la valeur que si elle est fournie.
const ctl = (p) => ("value" in p ? { ...p, value: p.value ?? "" } : p);
export const Input = (p) => <input className="input" {...ctl(p)} />;
export const Textarea = (p) => <textarea className="input" rows={3} {...ctl(p)} />;
export function Select({ options, vide, ...p }) {
  return (
    <select className="input" {...p} value={p.value ?? ""}>
      {vide !== undefined && <option value="">{vide}</option>}
      {(Array.isArray(options) ? options.map((o) => (Array.isArray(o) ? o : [o, o])) : Object.entries(options).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]))
        .map(([k, l]) => <option key={k} value={k}>{l}</option>)}
    </select>
  );
}
export function Modal({ titre, onClose, children, pied, large }) {
  useEffect(() => { const f = (e) => e.key === "Escape" && onClose(); window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, [onClose]);
  return (
    <div className="fond-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal${large ? " large" : ""}`} role="dialog" aria-label={titre}>
        <div className="modal-tete"><h3>{titre}</h3><button className="btn-icone" onClick={onClose} aria-label="Fermer">✕</button></div>
        <div className="modal-corps">{children}</div>
        {pied && <div className="modal-pied">{pied}</div>}
      </div>
    </div>
  );
}
export function Onglets({ onglets, actif, onChange }) {
  return <div className="onglets">{onglets.map(([k, l, n]) => <button key={k} className={actif === k ? "actif" : ""} onClick={() => onChange(k)}>{l}{n != null && <span className="n">{n}</span>}</button>)}</div>;
}
export function Barre({ valeur, total }) {
  const p = total ? Math.round((valeur / total) * 100) : 0;
  return <div className="barre" title={`${p} %`}><div style={{ width: `${p}%` }} /><span>{p} %</span></div>;
}

/** Formulaire générique : champs [cle, label, type, options] → enregistrement via onSave(valeurs). */
export function FormModal({ titre, champs, initial, onSave, onClose, onDelete }) {
  const [v, setV] = useState(initial || {});
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true); setErr(null);
    try { await onSave(v); onClose(); } catch (e) { setErr(e); }
    setBusy(false);
  };
  return (
    <Modal titre={titre} onClose={onClose} pied={<>
      {onDelete && <button className="btn danger" style={{ marginRight: "auto" }} onClick={async () => { if (confirm("Supprimer définitivement ?")) { try { await onDelete(); onClose(); } catch (e) { setErr(e); } } }}>Supprimer</button>}
      <button className="btn" onClick={onClose}>Annuler</button>
      <button className="btn primaire" onClick={save} disabled={busy}>{busy ? "…" : "Enregistrer"}</button>
    </>}>
      <ErrorBox error={err} />
      <div className="grille-form">
        {champs.map(([k, label, type = "text", opt, extra = {}]) => (
          <div key={k} className={extra.plein || type === "textarea" ? "plein" : ""}>
            {type === "checkbox"
              ? <label className="case"><input type="checkbox" checked={!!v[k]} onChange={(e) => setV({ ...v, [k]: e.target.checked })} />{label}</label>
              : <Field label={label} required={extra.requis} hint={extra.aide}>
                {type === "select" ? <Select options={opt} vide={extra.vide} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
                  : type === "textarea" ? <Textarea rows={extra.rows || 3} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
                  : <Input type={type} value={type === "date" && v[k] ? String(v[k]).slice(0, 10) : v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}
              </Field>}
          </div>
        ))}
      </div>
    </Modal>
  );
}

// ── Mise en forme simple et sûre (titres, listes, gras, italique, tableaux) ──
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const enLigne = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<i>$2</i>").replace(/\{\{\s*(\w+)\s*\}\}/g, '<mark title="À compléter">{{$1}}</mark>');
export function markdownHtml(md) {
  const L = String(md || "").replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (/^\s*\|/.test(l)) {
      const rows = [];
      while (i < L.length && /^\s*\|/.test(L[i])) { rows.push(L[i]); i++; }
      const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const sep = rows[1] && /^[\s|:-]+$/.test(rows[1]);
      const head = sep ? cells(rows[0]) : null;
      const body = (sep ? rows.slice(2) : rows).map(cells);
      out.push(`<table>${head ? `<thead><tr>${head.map((c) => `<th>${enLigne(c)}</th>`).join("")}</tr></thead>` : ""}<tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${enLigne(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
      continue;
    }
    if (/^\s*[-•]\s+/.test(l)) {
      const it = [];
      while (i < L.length && /^\s*[-•]\s+/.test(L[i])) { it.push(L[i].replace(/^\s*[-•]\s+/, "")); i++; }
      out.push(`<ul>${it.map((x) => `<li>${enLigne(x)}</li>`).join("")}</ul>`);
      continue;
    }
    if (/^\s*\d+\.\s+/.test(l)) {
      const it = [];
      while (i < L.length && /^\s*\d+\.\s+/.test(L[i])) { it.push(L[i].replace(/^\s*\d+\.\s+/, "")); i++; }
      out.push(`<ol>${it.map((x) => `<li>${enLigne(x)}</li>`).join("")}</ol>`);
      continue;
    }
    const h = l.match(/^(#{1,3})\s+(.*)$/);
    if (h) { out.push(`<h${h[1].length}>${enLigne(h[2])}</h${h[1].length}>`); i++; continue; }
    if (!l.trim()) { i++; continue; }
    const p = [];
    while (i < L.length && L[i].trim() && !/^(#{1,3}\s|\s*\||\s*[-•]\s|\s*\d+\.\s)/.test(L[i])) { p.push(enLigne(L[i])); i++; }
    out.push(`<p>${p.join("<br/>")}</p>`);
  }
  return out.join("");
}
export const Markdown = ({ texte }) => <div className="md" dangerouslySetInnerHTML={{ __html: markdownHtml(texte) }} />;

// « ANGY » écrit comme dans le logo : chaque lettre dans un cercle.
export function Angy({ className = "" }) {
  return <span className={`angy ${className}`} role="img" aria-label="Angy">{["A", "N", "G", "Y"].map((l) => <span key={l} aria-hidden="true">{l}</span>)}</span>;
}
// Nom du cabinet : si le nom commence par « Angy », le mot est écrit comme dans le logo.
export function NomMarque({ nom }) {
  const m = /^angy\s+(.*)$/i.exec(String(nom || "").trim());
  if (!m) return <>{nom}</>;
  return <><Angy /> <b className="angy-suite">{m[1]}</b></>;
}
