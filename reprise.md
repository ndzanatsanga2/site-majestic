# Reprise — site-majestic

Site et billetterie du **Majestic Cinéma Yaoundé I University** (ancienne salle CanalOlympia du campus de Ngoa-Ekélé, environ 300 places, prix en FCFA).
Stack : Next.js 16.5 (App Router, `cacheComponents`), React 19.3, TypeScript, PostgreSQL (`postgres`), `qrcode`.
Design : maquette « Séance » (`src/app/cine.css`), images dans `public/img/`.

## Données réelles (relevées le 17 décembre 2026)
- Sources : majesticcinema.cm (programme, grille tarifaire, confiserie, logo) et icicine.com (fiche de la salle, synopsis).
- `src/data/programme.json` : films et séances de la semaine du 18 au 24 décembre 2026 (heure de Yaoundé). Sert de secours quand il n'y a pas de base.
- `src/data/tarifs.ts` : Standard 3 000, Enfant 2 500, AFRIKFILM 2 000, Étudiants UY1 1 500, lunettes 3D 1 000, confiserie.
- `src/data/cinema.ts` : adresse, GPS, téléphone, e-mail, horaires d'ouverture, réseaux sociaux.
- Images : affiches officielles des films, logo Majestic Cameroun, carte de la confiserie ; photos de salle génériques sous licence Freepik (attribution dans le pied de page), faute de photos publiques de la salle.

## Base de données
- Schéma et chargement du programme : `src/lib/serveur/amorcage.ts` (films, seances, reservations, sieges_reserves). La clé primaire (seance_id, siege) empêche deux réservations du même siège, même en simultané.
- Automatique : dès que `DATABASE_URL` (ou `POSTGRES_URL`) est définie, le site crée les tables au premier accès et ajoute les séances de `programme.json` qui manquent (verrou pour les démarrages simultanés). Rien à lancer à la main.
- `npm run db:init` fait la même chose depuis un poste (préparer ou vérifier une base).
- Sans `DATABASE_URL` : le programme vient du fichier, la réservation en ligne est fermée (503) et le site invite à appeler ou à venir au guichet.
- Programme mis en cache (tag `programme`, quelques minutes).

- Hébergement : base Neon (offre gratuite) à Francfort, branchée au projet Vercel ; les fonctions du site tournent aussi à Francfort (`vercel.json`). Chaque déploiement de prévisualisation reçoit sa propre copie de la base (branche Neon).

## Mise à jour hebdomadaire
Remplacer les séances dans `src/data/programme.json` (et les films si besoin, avec leur affiche dans `public/img/`), puis pousser sur `master` : le déploiement ajoute les nouvelles séances à la base.

## API
- `GET /api/seances/[id]/sieges` : sièges pris, et `ouvert` (base disponible ou non).
- `POST /api/reservations` : vérifie la commande, recalcule le prix, enregistre la réservation (statut « à régler » au guichet) et renvoie le billet `MJ-XXXXXX`.

## À faire
- Paiement Mobile Money (Orange / MTN) : désactivé, « Bientôt ».
- Interface d'administration (liste des réservations par séance, encaissement, annulation, saisie du programme).
- À confirmer avec le cinéma : plan réel de la salle (12 rangs × 24 sièges indicatif), classifications d'âge, règles AFRIKFILM, autorisation d'utiliser le logo et les affiches.

## Vérifié
- `npm run build` et `eslint` sans erreur.
- Postgres 16 local : création automatique des tables sur une base vide, réservation via l'API et via le navigateur, siège pris affiché, 4 requêtes simultanées sur le même siège → une seule enregistrée, mode sans base → 503.
