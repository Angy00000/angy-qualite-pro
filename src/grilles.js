// Grilles d'audit utilisables dans un audit (une réponse par question). Reprise du diagnostic QHSE de QualiBox.
const DIAGNOSTIC_PME = [
  ['1', 'Direction et organisation', [
    ['1.1', 'Le dirigeant a-t-il fixé des objectifs qualité, sécurité ou hygiène (même simples) et les a-t-il communiqués au personnel ?'],
    ['1.2', 'Chaque employé connaît-il son rôle et ses responsabilités (fiche de poste ou consigne écrite) ?'],
    ['1.3', 'Une personne est-elle chargée de la qualité, de l’hygiène ou de la sécurité, avec du temps pour le faire ?'],
    ['1.4', 'Des réunions régulières permettent-elles de faire le point sur les problèmes et les actions ?'],
  ]],
  ['2', 'Documents et enregistrements', [
    ['2.1', 'Les façons de travailler importantes sont-elles écrites (modes opératoires, recettes, consignes) ?'],
    ['2.2', 'Les documents utilisés sont-ils à jour et faciles à trouver au poste de travail ?'],
    ['2.3', 'Les contrôles et activités clés sont-ils enregistrés (fiches remplies, cahiers, registres) ?'],
    ['2.4', 'Les enregistrements sont-ils gardés, classés et retrouvables en cas de contrôle ou de réclamation ?'],
  ]],
  ['3', 'Clients et satisfaction', [
    ['3.1', 'Les exigences des clients (commande, cahier des charges, délais) sont-elles notées et vérifiées avant d’accepter ?'],
    ['3.2', 'Les réclamations clients sont-elles enregistrées et traitées, avec une réponse au client ?'],
    ['3.3', 'L’entreprise mesure-t-elle la satisfaction de ses clients (avis, enquête, retours) ?'],
  ]],
  ['4', 'Fournisseurs et achats', [
    ['4.1', 'Les fournisseurs importants sont-ils choisis selon des critères (qualité, prix, délai, fiabilité) ?'],
    ['4.2', 'Les produits ou services achetés sont-ils contrôlés à la réception ?'],
    ['4.3', 'Les problèmes avec les fournisseurs sont-ils notés et suivis ?'],
  ]],
  ['5', 'Production ou prestation', [
    ['5.1', 'Les étapes de production ou de service sont-elles maîtrisées (méthode, contrôles, responsables) ?'],
    ['5.2', 'Les produits ou prestations non conformes sont-ils identifiés, isolés et traités ?'],
    ['5.3', 'Les équipements sont-ils entretenus et les appareils de mesure vérifiés (balances, thermomètres) ?'],
    ['5.4', 'Les problèmes répétitifs sont-ils analysés pour trouver la cause et éviter qu’ils reviennent ?'],
  ]],
  ['6', 'Hygiène et sécurité des aliments', [
    ['6.1', 'Les locaux, le matériel et les mains sont-ils nettoyés selon un plan de nettoyage suivi ?'],
    ['6.2', 'Le personnel en contact avec les aliments est-il formé à l’hygiène et suit-il les bonnes pratiques (tenue, lavage des mains) ?'],
    ['6.3', 'Les températures (froid, cuisson) et les dates de péremption sont-elles surveillées et notées ?'],
    ['6.4', 'Les dangers (biologiques, chimiques, physiques) ont-ils été analysés (démarche HACCP ou bonnes pratiques d’hygiène) ?'],
    ['6.5', 'Les produits sont-ils traçables (lots, dates, fournisseurs) pour pouvoir retirer un lot en cas de problème ?'],
  ]],
  ['7', 'Santé et sécurité au travail', [
    ['7.1', 'Les risques des postes de travail ont-ils été identifiés et évalués (document unique) ?'],
    ['7.2', 'Le personnel dispose-t-il des équipements de protection adaptés et les porte-t-il ?'],
    ['7.3', 'Extincteurs, trousse de secours et issues de secours sont-ils présents, accessibles et vérifiés ?'],
    ['7.4', 'Les accidents et presque-accidents sont-ils enregistrés et analysés ?'],
  ]],
  ['8', 'Environnement et déchets', [
    ['8.1', 'Les déchets sont-ils triés, stockés proprement et évacués régulièrement ?'],
    ['8.2', 'Les consommations d’eau et d’énergie sont-elles suivies ?'],
    ['8.3', 'Les produits dangereux (chimiques, carburants) sont-ils stockés en sécurité et étiquetés ?'],
  ]],
  ['9', 'Formalisation de l’entreprise', [
    ['9.1', 'L’entreprise est-elle immatriculée (NINEA, RCCM) et ses autorisations d’exercer sont-elles à jour ?'],
    ['9.2', 'Le personnel a-t-il un contrat de travail et est-il déclaré (IPRES, Caisse de sécurité sociale) ?'],
    ['9.3', 'Les produits respectent-ils l’étiquetage et les autorisations obligatoires (ex. FRA pour les produits alimentaires) ?'],
  ]],
];

export const GRILLES = {
  diagnostic_pme: { nom: "Diagnostic QHSE de PME (33 questions)", chapitres: DIAGNOSTIC_PME },
};
