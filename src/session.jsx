import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getToken, setToken, setOnExpire } from "./api";

const Ctx = createContext(null);
export function SessionProvider({ children }) {
  const [s, setS] = useState({ pret: !getToken(), user: null, cabinet: null });
  const charger = useCallback(async () => {
    if (!getToken()) { setS({ pret: true, user: null, cabinet: null }); return; }
    try { const d = await api.get("/auth/moi"); setS({ pret: true, user: d.user, cabinet: d.cabinet }); }
    catch { setToken(null); setS({ pret: true, user: null, cabinet: null }); }
  }, []);
  useEffect(() => { charger(); setOnExpire(() => { setToken(null); setS({ pret: true, user: null, cabinet: null }); }); }, [charger]);
  const value = {
    ...s,
    cabinetUser: s.user && (s.user.role === "admin" || s.user.role === "consultant"),
    admin: s.user?.role === "admin",
    connecter: async (email, mot_de_passe) => { const d = await api.post("/auth/login", { email, mot_de_passe }); setToken(d.token); await charger(); },
    deconnecter: () => { setToken(null); setS({ pret: true, user: null, cabinet: null }); },
    refresh: charger,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useSession = () => useContext(Ctx);
