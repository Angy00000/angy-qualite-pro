// Étapes proposées à la création d'une mission, selon « type:référentiel » ou le type seul. Modifiables ensuite mission par mission.
const CERTIF = (norme, docs) => [
  "Réunion de lancement avec la direction",
  "Diagnostic initial (état des lieux)",
  "Plan d'action et planning du projet",
  "Politique et objectifs validés par la direction",
  ...docs,
  "Formation et sensibilisation du personnel",
  "Mise en œuvre sur le terrain et enregistrements",
  "Audit interne",
  "Revue de direction",
  "Actions correctives après audit interne",
  "Audit à blanc",
  `Audit de certification ${norme}`,
  "Bilan de la mission et suite (suivi annuel)",
];
export const ETAPES_TYPES = {
  "certification:ISO 9001": CERTIF("ISO 9001", ["Cartographie des processus et fiches processus", "Rédaction des procédures et formulaires", "Analyse des risques et opportunités"]),
  "certification:HACCP": CERTIF("HACCP", ["Constitution de l'équipe HACCP", "Bonnes pratiques d'hygiène (PRP) : nettoyage, nuisibles, eau, personnel", "Analyse des dangers et détermination des CCP", "Plan HACCP : limites critiques, surveillance, actions correctives", "Traçabilité et procédure de retrait-rappel"]),
  "certification:ISO 22000": CERTIF("ISO 22000", ["Contexte, parties intéressées et domaine d'application", "Programmes prérequis (PRP)", "Analyse des dangers, PRPo et CCP", "Plan de maîtrise des dangers", "Traçabilité, urgences et retrait-rappel"]),
  "certification:ISO 45001": CERTIF("ISO 45001", ["Identification des dangers et évaluation des risques (document unique)", "Exigences légales santé-sécurité", "Plan d'urgence et exercices", "Procédures de consultation et participation des travailleurs"]),
  "certification:ISO 14001": CERTIF("ISO 14001", ["Analyse environnementale (aspects et impacts)", "Exigences légales environnementales", "Maîtrise opérationnelle (déchets, eau, énergie)", "Préparation aux situations d'urgence"]),
  certification: CERTIF("", ["Rédaction des documents du système", "Analyse des risques"]),
  diagnostic: ["Prise de rendez-vous et collecte d'informations", "Visite sur site et entretiens", "Rapport de diagnostic", "Restitution au dirigeant et proposition d'accompagnement"],
  accompagnement: ["Réunion de lancement", "Diagnostic", "Plan d'action", "Mise en place des actions", "Point d'avancement", "Bilan"],
  formation: ["Analyse du besoin de formation", "Programme et convocation des participants", "Session de formation", "Évaluation à chaud et attestations", "Bilan au client"],
  audit: ["Plan d'audit envoyé au client", "Réunion d'ouverture", "Audit sur site", "Réunion de clôture", "Rapport d'audit", "Suivi des actions correctives"],
};
