-- Généré par scripts/seed-sql.mjs — ne pas modifier à la main.
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'MQ-01', 'Manuel qualité', 'manuel', 'ISO 9001', '# Manuel qualité — {{entreprise}}

## 1. Présentation de l''entreprise
**{{entreprise}}** est implantée à {{ville}} ({{adresse}}). Secteur : {{secteur}}. Effectif : {{effectif}} personnes.
Activités : *(décrire les produits ou services, les clients principaux et les sites).*

## 2. Domaine d''application du système qualité
Le système de management de la qualité couvre : *(activités, sites, produits concernés)*.
Exigences de la norme ISO 9001 non applicables et justification : *(ex. 8.3 Conception, si l''entreprise ne conçoit pas ses produits)*.

## 3. Politique et objectifs qualité
La politique qualité est décrite dans le document POL-01. Les objectifs sont suivis dans le tableau des indicateurs et revus en revue de direction (PR-06).

## 4. Organisation et responsabilités
| Fonction | Responsabilités qualité |
| --- | --- |
| Direction ({{responsable}}) | Fixe la politique et les objectifs, fournit les ressources, préside la revue de direction |
| Responsable qualité | Pilote le système, suit les actions, organise les audits internes |
| Responsables de service | Appliquent les procédures, enregistrent, remontent les problèmes |
| Tout le personnel | Respecte les consignes, signale les non-conformités |

## 5. Les processus
- **Pilotage** : direction, revue de direction, amélioration.
- **Réalisation** : relation client et commande, production ou prestation, livraison.
- **Support** : achats, ressources humaines et compétences, infrastructures et maintenance, documentation.
La cartographie et les fiches processus détaillent les entrées, sorties, responsables et indicateurs.

## 6. Documents du système
| Code | Document |
| --- | --- |
| POL-01 | Politique qualité |
| PR-01 | Maîtrise des documents et des enregistrements |
| PR-02 | Non-conformités et actions correctives |
| PR-03 | Audit interne |
| PR-04 | Réclamations clients |
| PR-05 | Achats et évaluation des fournisseurs |
| PR-06 | Revue de direction |

## 7. Amélioration continue
L''entreprise s''améliore grâce aux audits internes, au traitement des non-conformités et réclamations, au suivi des indicateurs et à la revue de direction.

*Approuvé par : {{responsable}} — le {{date}}*
' where not exists (select 1 from aq.modeles where code = 'MQ-01');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'POL-01', 'Politique qualité', 'politique', 'ISO 9001', '# Politique qualité — {{entreprise}}

Notre ambition : *(une phrase sur la mission de l''entreprise et ce qu''elle veut apporter à ses clients)*.

Pour y parvenir, la direction de {{entreprise}} s''engage à :
- **Satisfaire nos clients** en comprenant leurs besoins et en respectant nos engagements de qualité et de délai ;
- **Respecter les exigences légales et réglementaires** applicables à nos produits et services ;
- **Maîtriser nos activités** grâce à des méthodes de travail claires et à des contrôles adaptés ;
- **Développer les compétences** et l''implication de notre personnel ;
- **Améliorer en continu** notre système de management de la qualité.

## Nos objectifs pour {{annee}}
| Axe | Objectif | Indicateur | Cible |
| --- | --- | --- | --- |
| Clients | Réduire les réclamations | Nombre de réclamations par mois | ≤ 2 |
| Délais | Livrer à l''heure | Taux de livraisons à temps | ≥ 95 % |
| Personnel | Former l''équipe | Personnes formées dans l''année | 100 % |

Cette politique est communiquée à tout le personnel, affichée dans nos locaux et revue chaque année en revue de direction.

Fait à {{ville}}, le {{date}}
**{{responsable}}**, {{fonction}}
' where not exists (select 1 from aq.modeles where code = 'POL-01');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'PR-01', 'Maîtrise des documents et des enregistrements', 'procedure', 'ISO 9001', '# PR-01 — Maîtrise des documents et des enregistrements

## 1. Objet
Garantir que les documents utilisés chez {{entreprise}} sont à jour, approuvés et disponibles, et que les enregistrements sont conservés et retrouvables.

## 2. Domaine
Tous les documents du système qualité (manuel, procédures, modes opératoires, formulaires) et tous les enregistrements.

## 3. Règles
- Chaque document porte un **code**, un **titre**, un **numéro de version** et une **date**.
- Codes : MQ (manuel), POL (politique), PR (procédure), MO (mode opératoire), FO (formulaire).
- Un document est **rédigé** par la personne qui connaît l''activité, **vérifié** par le responsable qualité et **approuvé** par la direction.
- La **liste des documents** (FO-02) indique la version en vigueur de chaque document.
- Les anciennes versions sont retirées des postes ; une copie est archivée avec la mention « Périmé ».

## 4. Enregistrements
| Enregistrement | Responsable | Lieu de classement | Durée de conservation |
| --- | --- | --- | --- |
| Fiches de non-conformité | Responsable qualité | Classeur qualité | 3 ans |
| Rapports d''audit | Responsable qualité | Classeur qualité | 3 ans |
| Enregistrements de production | Chef d''équipe | Atelier puis archives | 2 ans |
| Dossiers de formation | Ressources humaines | Dossier du personnel | Durée du contrat + 5 ans |

## 5. Responsabilités
Le responsable qualité tient à jour la liste des documents et vérifie lors des audits que les bonnes versions sont utilisées.
' where not exists (select 1 from aq.modeles where code = 'PR-01');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'PR-02', 'Non-conformités et actions correctives', 'procedure', 'ISO 9001', '# PR-02 — Non-conformités et actions correctives

## 1. Objet
Traiter tout produit, service ou fonctionnement non conforme et éviter qu''il ne se reproduise.

## 2. Déroulement
| Étape | Qui | Comment |
| --- | --- | --- |
| 1. Détecter et signaler | Toute personne | Remplir une fiche de non-conformité (FO-01) le jour même |
| 2. Isoler | Chef d''équipe | Identifier et mettre de côté le produit ou arrêter l''activité concernée |
| 3. Décider du traitement | Responsable qualité | Retouche, déclassement, destruction, retour fournisseur, accord du client |
| 4. Chercher la cause | Responsable qualité + équipe | 5 pourquoi ou Ishikawa |
| 5. Action corrective | Responsable désigné | Action sur la cause, avec responsable et échéance |
| 6. Vérifier l''efficacité | Responsable qualité | Après le délai prévu : le problème est-il revenu ? |

## 3. Suivi
Toutes les actions sont suivies dans le plan d''action. Le bilan des non-conformités est présenté en revue de direction.
' where not exists (select 1 from aq.modeles where code = 'PR-02');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'PR-03', 'Audit interne', 'procedure', 'ISO 9001', '# PR-03 — Audit interne

## 1. Objet
Vérifier au moins une fois par an que le système qualité de {{entreprise}} est appliqué et efficace.

## 2. Programme
Le responsable qualité établit chaque année le programme d''audits : processus audités, dates, auditeurs. Un auditeur n''audite pas son propre travail.

## 3. Déroulement
- **Préparation** : relire les procédures et les résultats du dernier audit, préparer la check-list.
- **Réunion d''ouverture** : rappeler le périmètre et l''horaire.
- **Audit** : entretiens, observation, vérification des enregistrements. Chaque constat s''appuie sur une preuve.
- **Réunion de clôture** : présenter les points forts, les observations et les non-conformités.
- **Rapport** : remis sous 8 jours ; les non-conformités donnent lieu à des actions correctives (PR-02).

## 4. Qualification des auditeurs
Les auditeurs internes sont formés à l''audit (ISO 19011) et à la norme ISO 9001.
' where not exists (select 1 from aq.modeles where code = 'PR-03');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'PR-04', 'Réclamations clients', 'procedure', 'ISO 9001', '# PR-04 — Réclamations clients

## 1. Objet
Écouter, traiter et répondre à toute réclamation d''un client de {{entreprise}}, puis éviter qu''elle se reproduise.

## 2. Déroulement
- **Réception** : toute réclamation (téléphone, WhatsApp, visite, e-mail) est notée dans le registre des réclamations le jour même : date, client, produit, description.
- **Accusé de réception** : le client est rappelé sous 48 h.
- **Analyse** : le responsable qualité vérifie le bien-fondé et cherche la cause.
- **Réponse** : solution proposée au client (remplacement, avoir, explication) sous 8 jours.
- **Action corrective** si la cause vient de l''entreprise (PR-02).

## 3. Indicateurs
Nombre de réclamations par mois, délai moyen de réponse, réclamations répétées.
' where not exists (select 1 from aq.modeles where code = 'PR-04');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'PR-05', 'Achats et évaluation des fournisseurs', 'procedure', 'ISO 9001', '# PR-05 — Achats et évaluation des fournisseurs

## 1. Objet
Acheter auprès de fournisseurs fiables des produits et services conformes à nos besoins.

## 2. Sélection
Un nouveau fournisseur est retenu après comparaison de la qualité (échantillon, références), du prix, du délai et de la fiabilité.

## 3. Contrôle à réception
Chaque livraison est contrôlée : quantité, état, date de péremption, conformité à la commande. Les écarts sont notés sur le bon de livraison et signalés au fournisseur.

## 4. Évaluation annuelle
| Critère | Note de 1 à 4 |
| --- | --- |
| Qualité des produits | |
| Respect des délais | |
| Prix et conditions | |
| Réactivité en cas de problème | |
Classement : **A** (≥ 13) fournisseur fiable ; **B** (9 à 12) à surveiller ; **C** (≤ 8) à remplacer.
' where not exists (select 1 from aq.modeles where code = 'PR-05');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'PR-06', 'Revue de direction', 'procedure', 'ISO 9001', '# PR-06 — Revue de direction

## 1. Objet
Une fois par an au moins, la direction de {{entreprise}} fait le point sur le système qualité et décide des améliorations.

## 2. Participants
Direction ({{responsable}}), responsable qualité, responsables de service.

## 3. Ordre du jour
- Suivi des décisions de la revue précédente ;
- Résultats des objectifs et indicateurs ;
- Satisfaction et réclamations des clients ;
- Résultats des audits internes et externes ;
- Non-conformités et actions correctives ;
- Performance des fournisseurs ;
- Risques et opportunités, changements à venir ;
- Besoins en ressources (personnel, formation, matériel).

## 4. Compte rendu
Les décisions (actions, responsables, délais) sont notées dans un compte rendu signé par la direction et suivies dans le plan d''action.
' where not exists (select 1 from aq.modeles where code = 'PR-06');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'FO-01', 'Fiche de non-conformité', 'formulaire', 'ISO 9001', '# FO-01 — Fiche de non-conformité

| N° | Date | Détectée par | Service |
| --- | --- | --- | --- |
| | | | |

## Description du problème
*(Quoi ? Où ? Combien ? Comment a-t-il été découvert ?)*

## Traitement immédiat
☐ Retouche ☐ Déclassement ☐ Destruction ☐ Retour fournisseur ☐ Accord du client
Décidé par : ……………… Date : ………

## Cause (5 pourquoi)
1. Pourquoi ? ……………………
2. Pourquoi ? ……………………
3. Pourquoi ? ……………………

## Action corrective
| Action | Responsable | Échéance |
| --- | --- | --- |
| | | |

## Vérification de l''efficacité
Date : ……… Le problème est-il revenu ? ☐ Non (efficace) ☐ Oui (nouvelle action)
Visa du responsable qualité : ………
' where not exists (select 1 from aq.modeles where code = 'FO-01');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'FO-02', 'Liste des documents en vigueur', 'formulaire', 'ISO 9001', '# FO-02 — Liste des documents en vigueur — {{entreprise}}

| Code | Titre | Version | Date | Rédacteur | Approbateur | Lieux de diffusion |
| --- | --- | --- | --- | --- | --- | --- |
| MQ-01 | Manuel qualité | 1 | {{date}} | | {{responsable}} | Direction |
| POL-01 | Politique qualité | 1 | {{date}} | | {{responsable}} | Affichage |
| PR-01 | Maîtrise des documents | 1 | {{date}} | | {{responsable}} | Classeur qualité |
| | | | | | | |
' where not exists (select 1 from aq.modeles where code = 'FO-02');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'H-01', 'Équipe HACCP et description des produits', 'plan', 'HACCP', '# H-01 — Équipe HACCP et description des produits

## 1. Équipe HACCP
| Nom | Fonction | Rôle dans l''équipe |
| --- | --- | --- |
| {{responsable}} | {{fonction}} | Responsable de l''équipe |
| | Responsable de production | Connaissance des procédés |
| | Responsable hygiène / qualité | Bonnes pratiques et enregistrements |
| | Opérateur | Réalité du terrain |

## 2. Description du produit
| Rubrique | Description |
| --- | --- |
| Nom du produit | |
| Ingrédients | |
| Caractéristiques (pH, activité de l''eau, humidité…) | |
| Procédé (cuisson, séchage, pasteurisation…) | |
| Conditionnement | |
| Conditions de stockage | |
| Durée de vie (DLC / DDM) | |
| Mode de distribution | |

## 3. Utilisation prévue
Consommateurs visés : *(tout public, enfants, personnes fragiles…)*. Préparation avant consommation : *(prêt à consommer, à cuire…)*. Allergènes présents : *(gluten, arachide, lait…)*.

## 4. Diagramme de fabrication
Réception → stockage → préparation → *(étapes de transformation)* → conditionnement → étiquetage → stockage → expédition.
Le diagramme est vérifié sur le terrain par l''équipe HACCP le : ………
' where not exists (select 1 from aq.modeles where code = 'H-01');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'H-02', 'Analyse des dangers et détermination des CCP', 'plan', 'HACCP', '# H-02 — Analyse des dangers — {{entreprise}}

Dangers : **B** biologique (bactéries, moisissures), **C** chimique (produits de nettoyage, pesticides, allergènes), **P** physique (cailloux, verre, métal).
Gravité (G) et probabilité (P) notées de 1 à 3. Criticité = G × P.

| Étape | Danger | Type | Cause | G | P | Criticité | Mesure de maîtrise | CCP ? |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Réception des matières premières | Matières contaminées ou abîmées | B / P | Fournisseur non maîtrisé | 3 | 2 | 6 | Contrôle à réception (H-08), fournisseurs agréés | Non (PRP) |
| Stockage | Développement de moisissures | B | Humidité, durée | 2 | 2 | 4 | Stockage au sec, rotation FIFO | Non |
| Cuisson | Survie des bactéries | B | Température trop basse | 3 | 2 | 6 | Cuisson ≥ 75 °C à cœur | **Oui — CCP 1** |
| Refroidissement | Multiplication des bactéries | B | Refroidissement lent | 3 | 2 | 6 | Passer de 63 °C à 10 °C en moins de 2 h | **Oui — CCP 2** |
| Conditionnement | Corps étrangers | P | Emballages, matériel | 2 | 1 | 2 | Contrôle visuel, propreté | Non |

Un CCP est une étape où une mesure de maîtrise est **indispensable** pour éliminer ou réduire le danger à un niveau acceptable (arbre de décision du Codex Alimentarius).
' where not exists (select 1 from aq.modeles where code = 'H-02');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'H-03', 'Plan HACCP (maîtrise des CCP)', 'plan', 'HACCP', '# H-03 — Plan HACCP — {{entreprise}}

| CCP | Danger | Limite critique | Surveillance (quoi, comment, fréquence, qui) | Action corrective | Vérification | Enregistrement |
| --- | --- | --- | --- | --- | --- | --- |
| CCP 1 — Cuisson | Survie des bactéries | ≥ 75 °C à cœur | Thermomètre à sonde, chaque lot, opérateur | Prolonger la cuisson ; si impossible, isoler le lot | Contrôle du thermomètre chaque mois | Fiche de cuisson |
| CCP 2 — Refroidissement | Multiplication des bactéries | De 63 °C à 10 °C en moins de 2 h | Relevé de température et de l''heure, chaque lot | Lot détruit si délai dépassé | Revue des fiches chaque semaine | Fiche de refroidissement |

## Validation et revue
Le plan est validé par l''équipe HACCP le {{date}} et revu au moins une fois par an, ou à chaque changement de produit, de recette, de matériel ou de procédé.
' where not exists (select 1 from aq.modeles where code = 'H-03');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'H-04', 'Plan de nettoyage et de désinfection', 'procedure', 'HACCP', '# H-04 — Plan de nettoyage et de désinfection

| Zone / matériel | Fréquence | Produit et dose | Méthode | Responsable |
| --- | --- | --- | --- | --- |
| Plans de travail | Après chaque utilisation | Détergent-désinfectant | Racler, laver, rincer, désinfecter, laisser sécher | Opérateur |
| Sols de la zone de production | Chaque jour en fin de journée | Détergent | Balayer, laver, rincer, raclette | Agent d''entretien |
| Ustensiles et récipients | Après chaque utilisation | Liquide vaisselle + eau javellisée | Laver, rincer, tremper 5 min, sécher à l''air | Opérateur |
| Chambre froide, réfrigérateurs | Chaque semaine | Détergent-désinfectant | Vider, laver, désinfecter, ranger | Chef d''équipe |
| Murs, portes, poignées | Chaque semaine | Détergent | Laver, rincer | Agent d''entretien |
| Toilettes et lave-mains | Chaque jour | Détergent-désinfectant | Laver, désinfecter, réapprovisionner savon et essuie-mains | Agent d''entretien |

## Règles
- Ranger les produits de nettoyage **hors** de la zone de production, dans leur emballage d''origine.
- Respecter les doses indiquées sur l''étiquette.
- Chaque nettoyage est coché sur la fiche de suivi (date, heure, visa).
' where not exists (select 1 from aq.modeles where code = 'H-04');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'H-05', 'Fiche de relevé des températures', 'enregistrement', 'HACCP', '# H-05 — Relevé des températures — mois de ……… {{annee}}

Limites : réfrigérateur **0 à 4 °C** · congélateur **≤ -18 °C** · plats chauds **≥ 63 °C**.
En cas de dépassement : prévenir le responsable, vérifier l''appareil, évaluer les produits et noter l''action.

| Date | Appareil | Matin (°C) | Soir (°C) | Visa | Action si hors limite |
| --- | --- | --- | --- | --- | --- |
| | | | | | |
| | | | | | |
| | | | | | |
| | | | | | |
| | | | | | |
' where not exists (select 1 from aq.modeles where code = 'H-05');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'H-06', 'Traçabilité et procédure de retrait-rappel', 'procedure', 'HACCP', '# H-06 — Traçabilité et retrait-rappel

## 1. Traçabilité
- Chaque lot de produit fini porte un **numéro de lot** : date de fabrication (AAMMJJ) + lettre de l''équipe. Exemple : 261130A.
- La **fiche de fabrication** du lot indique les lots des matières premières utilisées.
- Les bons de livraison des clients indiquent les numéros de lot livrés.
Ainsi, on peut remonter d''un produit fini vers ses matières premières, et descendre d''une matière première vers les clients livrés.

## 2. Retrait-rappel
En cas de produit dangereux mis sur le marché :
- **Alerter** immédiatement {{responsable}} ;
- **Identifier** les lots concernés et les clients livrés grâce à la traçabilité ;
- **Bloquer** le stock restant ;
- **Informer** les clients (retrait) et, si le produit a été vendu aux consommateurs, les autorités et le public (rappel) ;
- **Récupérer** et détruire ou traiter les produits ;
- **Analyser** la cause et mettre en place une action corrective.

## 3. Exercice
Un exercice de traçabilité est réalisé chaque année : retrouver en moins de 4 heures les matières premières et les clients d''un lot pris au hasard.
' where not exists (select 1 from aq.modeles where code = 'H-06');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'H-07', 'Règles d''hygiène du personnel', 'procedure', 'HACCP', '# H-07 — Règles d''hygiène du personnel — {{entreprise}}

## Tenue
- Tenue propre et réservée au travail, charlotte couvrant tous les cheveux, chaussures fermées.
- Pas de bijoux (bagues, bracelets, montres), ongles courts sans vernis.

## Lavage des mains — obligatoire
- En arrivant au poste, après la pause, après les toilettes, après avoir touché les déchets, le téléphone, l''argent ou le visage.
- Eau + savon, frotter 30 secondes, rincer, sécher avec un essuie-main à usage unique.

## Interdits en zone de production
Manger, boire, fumer, cracher, utiliser le téléphone.

## État de santé
Toute personne malade (diarrhée, vomissements, fièvre, plaie infectée) prévient son responsable avant de travailler. Les plaies sont protégées par un pansement et un gant.

## Visiteurs
Les visiteurs portent une blouse et une charlotte et respectent les mêmes règles.
' where not exists (select 1 from aq.modeles where code = 'H-07');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'H-08', 'Fiche de contrôle à réception', 'enregistrement', 'HACCP', '# H-08 — Contrôle à réception des marchandises

Critères : emballage intact · étiquette lisible · date de péremption suffisante · température conforme (produits frais ≤ 4 °C) · absence d''insectes, de cailloux, de moisissures.

| Date | Fournisseur | Produit | Lot | Quantité | T °C | Emballage | Péremption | Accepté / refusé | Visa |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | | | |
| | | | | | | | | | |
| | | | | | | | | | |

Produit refusé : le noter sur le bon de livraison, le rendre au livreur et prévenir le responsable des achats.
' where not exists (select 1 from aq.modeles where code = 'H-08');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'S-01', 'Document unique d''évaluation des risques', 'plan', 'ISO 45001', '# S-01 — Évaluation des risques professionnels — {{entreprise}}

Gravité (G) et probabilité (P) notées de 1 à 4. Criticité = G × P : **≥ 9 prioritaire**, 4 à 8 à traiter, ≤ 3 à surveiller.

| Unité de travail | Danger | Situation dangereuse | G | P | Criticité | Mesures existantes | Mesures à prendre | Responsable | Échéance |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Atelier | Chute de plain-pied | Sol mouillé ou encombré | 2 | 3 | 6 | Nettoyage quotidien | Chaussures antidérapantes, rangement | | |
| Atelier | Brûlure | Manipulation de marmites chaudes | 3 | 2 | 6 | Gants | Gants anti-chaleur, poignées isolées | | |
| Stockage | Manutention | Port de sacs de 50 kg | 2 | 4 | 8 | — | Sacs de 25 kg, diable, formation gestes et postures | | |
| Électricité | Électrisation | Câbles abîmés, multiprises | 4 | 2 | 8 | — | Vérification par un électricien | | |
| Tous | Incendie | Gaz, produits inflammables | 4 | 1 | 4 | Un extincteur | Extincteurs vérifiés, consignes affichées, exercice | | |

Mis à jour au moins une fois par an et après chaque accident ou changement. Dernière mise à jour : {{date}}.
' where not exists (select 1 from aq.modeles where code = 'S-01');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'S-02', 'Consignes en cas d''incendie et d''urgence', 'procedure', 'ISO 45001', '# S-02 — Consignes d''urgence — {{entreprise}}

## En cas d''incendie
- **Donner l''alerte** : crier « Au feu ! » et prévenir le responsable.
- **Appeler les sapeurs-pompiers : 18**.
- Si le feu est petit et si vous êtes formé : utiliser l''extincteur le plus proche, en vous tenant dos à la sortie.
- **Évacuer** par la sortie la plus proche, sans courir et sans revenir chercher vos affaires.
- Se rendre au **point de rassemblement** : ……………… ; le responsable compte les présents.

## En cas d''accident
- Protéger (couper la machine ou le courant), alerter, secourir.
- **SAMU : 1515** · Sapeurs-pompiers : 18 · Police : 17.
- Trousse de secours : ……………… · Sauveteurs secouristes : ………………

## Numéros utiles
Responsable : {{responsable}} — {{telephone}}
' where not exists (select 1 from aq.modeles where code = 'S-02');
insert into aq.modeles (code, titre, categorie, referentiel, contenu) select 'F-01', 'Programme de formation — Bonnes pratiques d''hygiène (1 jour)', 'formation', 'HACCP', '# Programme de formation — Hygiène alimentaire et bonnes pratiques

**Public** : personnel de production et de service de {{entreprise}}. **Durée** : 1 jour (7 h). **Formateur** : {{cabinet}}.

## Objectifs
À la fin de la formation, les participants sauront :
- expliquer pourquoi l''hygiène protège le consommateur et l''entreprise ;
- appliquer les règles d''hygiène personnelle et de lavage des mains ;
- respecter la marche en avant, les températures et le plan de nettoyage ;
- remplir correctement les fiches d''enregistrement.

## Déroulé
| Horaire | Thème | Méthode |
| --- | --- | --- |
| 8 h 30 | Accueil, attentes, quiz de départ | Échanges |
| 9 h | Les microbes et les intoxications alimentaires | Exposé, exemples locaux |
| 10 h 30 | Hygiène du personnel et lavage des mains | Démonstration, mise en pratique |
| 11 h 30 | Les températures et la chaîne du froid | Exposé, cas pratiques |
| 13 h | Pause déjeuner | |
| 14 h | Nettoyage et désinfection | Visite des locaux |
| 15 h | Les enregistrements et la traçabilité | Exercice sur les fiches |
| 16 h | Les principes HACCP en bref | Exposé |
| 16 h 30 | Quiz final, évaluation, attestations | |
' where not exists (select 1 from aq.modeles where code = 'F-01');
insert into aq.offres (nom, description, prix, unite, ordre) select 'Diagnostic qualité', 'Visite sur site (2 h), rapport avec score par thème et priorités, restitution au dirigeant.', 0, 'forfait', 1 where not exists (select 1 from aq.offres where nom = 'Diagnostic qualité');
insert into aq.offres (nom, description, prix, unite, ordre) select 'Accompagnement certification ISO 9001', 'Diagnostic, documents du système, formation, audit interne, revue de direction et audit à blanc jusqu''à la certification.', 0, 'forfait', 2 where not exists (select 1 from aq.offres where nom = 'Accompagnement certification ISO 9001');
insert into aq.offres (nom, description, prix, unite, ordre) select 'Accompagnement HACCP', 'Bonnes pratiques d''hygiène, analyse des dangers, plan HACCP, traçabilité, enregistrements et audit à blanc.', 0, 'forfait', 3 where not exists (select 1 from aq.offres where nom = 'Accompagnement HACCP');
insert into aq.offres (nom, description, prix, unite, ordre) select 'Formation hygiène alimentaire (1 jour)', 'Session d''une journée pour le personnel, supports, quiz et attestations.', 0, 'session', 4 where not exists (select 1 from aq.offres where nom = 'Formation hygiène alimentaire (1 jour)');
insert into aq.offres (nom, description, prix, unite, ordre) select 'Audit interne', 'Audit selon le référentiel choisi, rapport et plan d''action.', 0, 'jour', 5 where not exists (select 1 from aq.offres where nom = 'Audit interne');
insert into aq.offres (nom, description, prix, unite, ordre) select 'Journée de conseil', 'Accompagnement sur site ou à distance.', 0, 'jour', 6 where not exists (select 1 from aq.offres where nom = 'Journée de conseil');
