-- Angy Qualité Pro — structure de la base (schéma « aq »). Peut être rejouée : ne recrée que ce qui manque.
create extension if not exists pgcrypto;
create schema if not exists aq;

create table if not exists aq.secret (key text primary key, value text not null);
insert into aq.secret (key, value) values ('auth', encode(gen_random_bytes(32), 'hex')) on conflict (key) do nothing;

-- Le cabinet (une seule ligne) : apparaît sur les documents, devis, factures et attestations.
create table if not exists aq.cabinet (
  id int primary key default 1 check (id = 1),
  nom text not null default 'Angy Qualité',
  slogan text default 'Qualité · Hygiène · Sécurité · Environnement',
  societe text default 'Angy Company SARL',
  adresse text default 'Parcelles Assainies, Dakar, Sénégal',
  telephone text default '+221 71 053 89 17',
  email text default 'angycompany25@gmail.com',
  site_web text,
  ninea text, rccm text,
  logo text,
  conditions_devis text default 'Devis valable 30 jours. Paiement en trois fois : 40 % à la commande, 30 % à mi-parcours, 30 % à la fin de la mission.',
  mentions_facture text default 'Paiement par Wave, Orange Money, virement ou espèces. Merci de votre confiance.',
  updated_at timestamptz default now()
);
insert into aq.cabinet (id) values (1) on conflict do nothing;

create table if not exists aq.clients (
  id serial primary key,
  nom text not null,
  secteur text, ville text, adresse text,
  contact text, fonction text, telephone text, email text,
  ninea text, rccm text, effectif int,
  statut text not null default 'prospect' check (statut in ('prospect', 'actif', 'termine')),
  notes text,
  created_at timestamptz default now()
);

create table if not exists aq.utilisateurs (
  id serial primary key,
  nom text not null,
  email text not null,
  mot_de_passe text not null,
  role text not null check (role in ('admin', 'consultant', 'client')),
  client_id int references aq.clients(id) on delete cascade,
  actif boolean not null default true,
  doit_changer_mdp boolean not null default true,
  dernier_login timestamptz,
  created_at timestamptz default now(),
  check (role <> 'client' or client_id is not null)
);
create unique index if not exists utilisateurs_email on aq.utilisateurs (lower(email));

create table if not exists aq.echecs (email text, ip text, created_at timestamptz default now());
create index if not exists echecs_recent on aq.echecs (created_at);

create table if not exists aq.journal (
  id serial primary key, utilisateur_id int, action text not null, objet text, objet_id int, details jsonb, created_at timestamptz default now()
);

create table if not exists aq.missions (
  id serial primary key,
  client_id int not null references aq.clients(id) on delete cascade,
  type text not null default 'accompagnement' check (type in ('diagnostic', 'certification', 'accompagnement', 'formation', 'audit')),
  referentiel text,
  titre text not null,
  debut date default current_date,
  fin_prevue date,
  statut text not null default 'en_cours' check (statut in ('a_venir', 'en_cours', 'terminee', 'annulee')),
  montant int not null default 0,
  notes text,
  created_at timestamptz default now()
);

create table if not exists aq.etapes (
  id serial primary key,
  mission_id int not null references aq.missions(id) on delete cascade,
  ordre int not null default 0,
  titre text not null,
  statut text not null default 'a_faire' check (statut in ('a_faire', 'en_cours', 'fait')),
  echeance date,
  fait_le date,
  visible_client boolean not null default true
);

-- Bibliothèque : les modèles du cabinet, réutilisés pour chaque client.
create table if not exists aq.modeles (
  id serial primary key,
  code text, titre text not null,
  categorie text not null default 'procedure',
  referentiel text,
  contenu text not null default '',
  version int not null default 1,
  updated_at timestamptz default now()
);

-- Documents d'un client (copiés d'un modèle puis adaptés).
create table if not exists aq.documents (
  id serial primary key,
  client_id int not null references aq.clients(id) on delete cascade,
  mission_id int references aq.missions(id) on delete set null,
  modele_id int references aq.modeles(id) on delete set null,
  code text, titre text not null, categorie text,
  version int not null default 1,
  contenu text not null default '',
  statut text not null default 'brouillon' check (statut in ('brouillon', 'a_valider', 'valide')),
  visible_client boolean not null default false,
  valide_le date,
  updated_at timestamptz default now()
);

create table if not exists aq.audits (
  id serial primary key,
  client_id int not null references aq.clients(id) on delete cascade,
  mission_id int references aq.missions(id) on delete set null,
  type text not null default 'diagnostic',
  referentiel text,
  date_audit date default current_date,
  auditeur text, perimetre text, personnes text, conclusion text,
  visible_client boolean not null default false,
  created_at timestamptz default now()
);

create table if not exists aq.constats (
  id serial primary key,
  audit_id int not null references aq.audits(id) on delete cascade,
  ordre int not null default 0,
  ref text, exigence text,
  type text not null default 'nc' check (type in ('nc', 'obs', 'pf', 'c', 'na')),
  constat text
);

create table if not exists aq.actions (
  id serial primary key,
  client_id int not null references aq.clients(id) on delete cascade,
  audit_id int references aq.audits(id) on delete set null,
  constat_id int references aq.constats(id) on delete set null,
  origine text,
  description text not null,
  cause text,
  type text not null default 'corrective' check (type in ('corrective', 'preventive', 'amelioration')),
  responsable text,
  echeance date,
  statut text not null default 'a_faire' check (statut in ('a_faire', 'en_cours', 'realisee', 'verifiee')),
  efficace boolean,
  commentaire_client text,
  cloture_le date,
  visible_client boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists aq.offres (
  id serial primary key,
  nom text not null, description text,
  prix int not null default 0, unite text not null default 'forfait',
  actif boolean not null default true, ordre int not null default 0
);

create table if not exists aq.devis (
  id serial primary key,
  numero text not null unique,
  client_id int not null references aq.clients(id) on delete cascade,
  mission_id int references aq.missions(id) on delete set null,
  date_devis date not null default current_date,
  validite_jours int not null default 30,
  objet text,
  lignes jsonb not null default '[]',
  remise int not null default 0,
  statut text not null default 'brouillon' check (statut in ('brouillon', 'envoye', 'accepte', 'refuse')),
  notes text,
  created_at timestamptz default now()
);

create table if not exists aq.factures (
  id serial primary key,
  numero text not null unique,
  client_id int not null references aq.clients(id) on delete cascade,
  devis_id int references aq.devis(id) on delete set null,
  mission_id int references aq.missions(id) on delete set null,
  date_facture date not null default current_date,
  echeance date,
  objet text,
  lignes jsonb not null default '[]',
  remise int not null default 0,
  statut text not null default 'emise' check (statut in ('emise', 'annulee')),
  notes text,
  visible_client boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists aq.paiements (
  id serial primary key,
  facture_id int not null references aq.factures(id) on delete cascade,
  date_paiement date not null default current_date,
  montant int not null check (montant > 0),
  mode text not null default 'especes',
  reference text,
  created_at timestamptz default now()
);

create table if not exists aq.formations (
  id serial primary key,
  client_id int references aq.clients(id) on delete set null,
  mission_id int references aq.missions(id) on delete set null,
  theme text not null,
  date_debut date default current_date,
  duree_heures numeric(5,1) default 7,
  lieu text, formateur text, objectifs text, programme text,
  statut text not null default 'prevue' check (statut in ('prevue', 'realisee', 'annulee')),
  visible_client boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists aq.participants (
  id serial primary key,
  formation_id int not null references aq.formations(id) on delete cascade,
  nom text not null, poste text,
  present boolean not null default true,
  note_eval numeric(4,1),
  avis text
);
