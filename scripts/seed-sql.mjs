// Produit db/seed.sql : bibliothèque et offres de départ (n'ajoute que ce qui manque).
import fs from "node:fs";
import { MODELES, OFFRES } from "../db/modeles.mjs";
const s = (x) => (x == null ? "null" : `'${String(x).replace(/'/g, "''")}'`);
const lignes = ["-- Généré par scripts/seed-sql.mjs — ne pas modifier à la main."];
for (const m of MODELES) lignes.push(`insert into aq.modeles (code, titre, categorie, referentiel, contenu) select ${s(m.code)}, ${s(m.titre)}, ${s(m.categorie)}, ${s(m.referentiel)}, ${s(m.contenu)} where not exists (select 1 from aq.modeles where code = ${s(m.code)});`);
for (const o of OFFRES) lignes.push(`insert into aq.offres (nom, description, prix, unite, ordre) select ${s(o.nom)}, ${s(o.description)}, ${o.prix}, ${s(o.unite)}, ${o.ordre} where not exists (select 1 from aq.offres where nom = ${s(o.nom)});`);
fs.writeFileSync(new URL("../db/seed.sql", import.meta.url), lignes.join("\n") + "\n");
console.log(`${MODELES.length} modèles, ${OFFRES.length} offres`);
