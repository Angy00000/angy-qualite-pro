# Angy Qualité Pro

Logiciel interne d'**Angy Qualité** (Angy Company SARL) pour accompagner les entreprises en qualité, hygiène, sécurité et environnement, avec un **espace client**.

## Ce qu'il fait
- **Clients** : prospects, clients actifs, fiche complète (missions, documents, audits, plan d'action, formations, devis et factures, accès client).
- **Missions** : diagnostic, certification (ISO 9001, HACCP, ISO 22000, ISO 45001, ISO 14001), accompagnement, formation, audit — avec des **étapes types** ajoutées selon le référentiel, des échéances et l'avancement.
- **Bibliothèque** : modèles du cabinet (manuel, politique, procédures, formulaires, plan HACCP, document unique…) avec variables `{{entreprise}}`, `{{ville}}`, `{{responsable}}`… remplacées à la copie chez un client. Kits ISO 9001, HACCP et santé-sécurité fournis au départ (`db/modeles.mjs`).
- **Documents client** : édition, aperçu, validation avec numéro de version, partage au client, impression A4 / PDF.
- **Audits** : grille « Diagnostic QHSE de PME » (33 questions, score par thème) ou constats libres, rapport imprimable, écarts transformés en actions en un clic.
- **Plans d'action** : actions correctives, préventives, d'amélioration ; le client peut les marquer réalisées, le cabinet vérifie l'efficacité.
- **Formations** : participants, feuille de présence, évaluation, attestations.
- **Devis et factures** : catalogue d'offres, numérotation DV-AAAA-001 / FA-AAAA-001, devis → facture, paiements (Wave, Orange Money…), reste à encaisser.
- **Espace client** : avancement des missions, documents et rapports partagés, plan d'action, formations, factures.

## Technique
- Application React (Vite) + une fonction Vercel (`api/index.mjs`) sans dépendance : SQL par l'endpoint HTTP de Neon (`DATABASE_URL`).
- Base : `db/schema.sql` (schéma `aq`), puis `db/seed.sql` (généré par `node scripts/seed-sql.mjs`).
- Comptes : admin, consultant, client. Mots de passe chiffrés (pgcrypto), provisoires à changer à la première connexion, blocage après 5 essais.

## Tests
Postgres local avec `db/schema.sql` et `db/seed.sql` exécutés : `PGHOST=/tmp PGPORT=5434 npm test`.
En développement : `node scripts/serveur-local.mjs` (API sur :3000) et `npm run dev`.
