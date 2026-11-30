import { STATUTS_CLIENT, TYPES_MISSION, STATUTS_MISSION, REFERENTIELS, TYPES_AUDIT, TYPES_ACTION, STATUTS_ACTION, STATUTS_FORMATION } from "./format";

const clientsOptions = (clients) => (clients || []).map((c) => [String(c.id), c.nom]);
export const CHAMPS_CLIENT = [
  ["nom", "Nom de l'entreprise", "text", null, { requis: true, plein: true }],
  ["secteur", "Secteur d'activité"], ["ville", "Ville"],
  ["adresse", "Adresse", "text", null, { plein: true }],
  ["contact", "Personne à contacter"], ["fonction", "Fonction"],
  ["telephone", "Téléphone / WhatsApp", "tel"], ["email", "E-mail", "email"],
  ["ninea", "NINEA"], ["rccm", "RCCM"],
  ["effectif", "Effectif", "number"], ["statut", "Statut", "select", STATUTS_CLIENT],
  ["notes", "Notes", "textarea"],
];
export const champsMission = (clients) => [
  ...(clients ? [["client_id", "Client", "select", clientsOptions(clients), { vide: "Choisir…", requis: true, plein: true }]] : []),
  ["titre", "Titre de la mission", "text", null, { requis: true, plein: true }],
  ["type", "Type", "select", TYPES_MISSION], ["referentiel", "Référentiel", "select", REFERENTIELS, { vide: "—" }],
  ["debut", "Début", "date"], ["fin_prevue", "Fin prévue", "date"],
  ["statut", "Statut", "select", STATUTS_MISSION], ["montant", "Montant (F CFA)", "number"],
  ["notes", "Notes", "textarea"],
];
export const champsAudit = (clients) => [
  ...(clients ? [["client_id", "Client", "select", clientsOptions(clients), { vide: "Choisir…", requis: true, plein: true }]] : []),
  ["type", "Type", "select", TYPES_AUDIT], ["referentiel", "Référentiel", "select", REFERENTIELS, { vide: "—" }],
  ["date_audit", "Date", "date"], ["auditeur", "Auditeur"],
  ["perimetre", "Périmètre audité", "textarea"], ["personnes", "Personnes rencontrées", "text", null, { plein: true }],
  ["visible_client", "Partager le rapport avec le client", "checkbox"],
];
export const champsAction = (clients) => [
  ...(clients ? [["client_id", "Client", "select", clientsOptions(clients), { vide: "Choisir…", requis: true, plein: true }]] : []),
  ["description", "Action à mener", "textarea", null, { requis: true }],
  ["origine", "Origine", "text", null, { aide: "Audit, réclamation, revue de direction…" }], ["type", "Type", "select", TYPES_ACTION],
  ["cause", "Cause identifiée", "textarea", null, { rows: 2 }],
  ["responsable", "Responsable"], ["echeance", "Échéance", "date"],
  ["statut", "Statut", "select", STATUTS_ACTION], ["efficace", "Efficacité vérifiée (action efficace)", "checkbox"],
  ["visible_client", "Visible par le client", "checkbox"],
];
export const champsFormation = (clients) => [
  ["theme", "Thème", "text", null, { requis: true, plein: true }],
  ["client_id", "Client (vide = formation inter-entreprises)", "select", clientsOptions(clients), { vide: "—", plein: true }],
  ["date_debut", "Date", "date"], ["duree_heures", "Durée (heures)", "number"],
  ["lieu", "Lieu"], ["formateur", "Formateur"],
  ["objectifs", "Objectifs", "textarea"], ["programme", "Programme", "textarea", null, { rows: 5 }],
  ["statut", "Statut", "select", STATUTS_FORMATION], ["visible_client", "Visible par le client", "checkbox"],
];
