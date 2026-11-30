// Appels à l'API : le jeton de session est gardé sur l'appareil.
const CLE = "aqp:jeton";
export const getToken = () => { try { return localStorage.getItem(CLE); } catch { return null; } };
export const setToken = (t) => { try { t ? localStorage.setItem(CLE, t) : localStorage.removeItem(CLE); } catch { /* stockage indisponible */ } };
let surExpiration = () => {};
export const setOnExpire = (f) => { surExpiration = f; };
async function appel(method, path, body) {
  const t = getToken();
  let r;
  try {
    r = await fetch(`/api${path}`, { method, headers: { "Content-Type": "application/json", ...(t ? { Authorization: `Bearer ${t}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  } catch { throw new Error("Pas de connexion internet. Réessayez."); }
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== "/auth/login") surExpiration();
  if (!r.ok) throw Object.assign(new Error(d.error || `Erreur ${r.status}`), { status: r.status });
  return d;
}
const qs = (p) => { const e = Object.entries(p || {}).filter(([, v]) => v != null && v !== ""); return e.length ? "?" + new URLSearchParams(e).toString() : ""; };
export const api = {
  get: (path, params) => appel("GET", path + qs(params)),
  post: (path, body) => appel("POST", path, body || {}),
  put: (path, body) => appel("PUT", path, body || {}),
  del: (path) => appel("DELETE", path),
};
