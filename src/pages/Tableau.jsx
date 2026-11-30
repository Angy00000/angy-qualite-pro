import { Link } from "react-router-dom";
import { useApi, Spinner, ErrorBox, Empty } from "../ui";
import { useSession } from "../session";
import { date, enRetard, fcfa } from "../format";
import Fonds from "../Fonds";

export default function Tableau() {
  const s = useSession();
  const { data: d, loading, error } = useApi("/tableau-de-bord");
  if (loading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  return (
    <>
      <section className="banniere">
        <Fonds />
        <div className="banniere-contenu">
          <span className="sur-titre">{s.cabinet?.nom || "Angy Qualité"} · {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</span>
          <h1>Bonjour {s.user.nom.split(" ")[0]}</h1>
          <p>{d.missions.en_cours} mission{d.missions.en_cours > 1 ? "s" : ""} en cours · {d.actions.ouvertes} action{d.actions.ouvertes > 1 ? "s" : ""} à suivre · {fcfa(d.reste_a_encaisser)} à encaisser</p>
          <div className="actions-entete"><Link className="btn primaire" to="/clients?nouveau=1">+ Nouveau client</Link><Link className="btn clair" to="/missions?nouvelle=1">+ Mission</Link><Link className="btn clair" to="/audits">+ Diagnostic</Link></div>
        </div>
      </section>
      <div className="tuiles">
        <Link to="/clients" className="tuile"><span>Clients actifs</span><b>{d.clients.actifs}</b><small>{d.clients.prospects} prospect{d.clients.prospects > 1 ? "s" : ""}</small></Link>
        <Link to="/missions" className="tuile"><span>Missions en cours</span><b>{d.missions.en_cours}</b><small>{d.missions.a_venir} à venir</small></Link>
        <Link to="/actions" className={`tuile${d.actions.en_retard ? " alerte" : ""}`}><span>Actions ouvertes</span><b>{d.actions.ouvertes}</b><small>{d.actions.en_retard} en retard</small></Link>
        <Link to="/ventes" className="tuile"><span>Encaissé en {new Date().getFullYear()}</span><b className="argent">{fcfa(d.encaisse_annee)}</b><small>Reste à encaisser : {fcfa(d.reste_a_encaisser)}</small></Link>
        <Link to="/formations" className="tuile"><span>Formations</span><b>{d.formations.a_venir}</b><small>à venir · {d.formations.formes_annee} personnes formées cette année</small></Link>
      </div>
      <div className="deux-col">
        <section className="carte">
          <h2>Prochaines échéances</h2>
          {!d.prochaines.length ? <Empty titre="Rien de prévu" texte="Ajoutez des échéances aux étapes des missions et aux actions." /> : (
            <ul className="liste">
              {d.prochaines.map((p) => (
                <li key={`${p.genre}${p.id}`}>
                  <span className={`date${enRetard(p.echeance) ? " retard" : ""}`}>{date(p.echeance)}</span>
                  <div><Link to={p.genre === "etape" ? `/missions/${p.mission_id}` : `/clients/${p.client_id}?onglet=actions`}>{p.titre}</Link><small>{p.client_nom}{p.mission ? ` · ${p.mission}` : " · action"}</small></div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="carte">
          <h2>Factures à encaisser</h2>
          {!d.impayes.length ? <Empty titre="Tout est encaissé" /> : (
            <ul className="liste">
              {d.impayes.map((f) => (
                <li key={f.id}>
                  <span className={`date${enRetard(f.echeance) ? " retard" : ""}`}>{date(f.echeance)}</span>
                  <div><Link to={`/factures/${f.id}`}>{f.numero} — {f.client_nom}</Link><small>Reste {fcfa(f.reste)}</small></div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
