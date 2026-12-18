# Reprise — site-majestic

Site et billetterie du **Majestic Cinéma au Cameroun**, deux salles d'environ 300 places (anciennes salles CanalOlympia), prix en FCFA :
- **Yaoundé I University**, campus de Ngoa-Ekélé (`yaounde-1`) ;
- **Bessengue**, près de la gare CAMRAIL à Douala (`bessengue`), ouverte le 23 décembre 2025.
Stack : Next.js 16.5 (App Router, `cacheComponents`), React 19.3, TypeScript, PostgreSQL (`postgres`), `qrcode`.
Design : maquette « Séance » (`src/app/cine.css`), images dans `public/img/`.

## Données réelles (relevées le 17 décembre 2026)
- Sources : majesticcinema.cm (programme, grille tarifaire, confiserie, logo) et icicine.com (fiche de la salle, synopsis).
- `src/data/programme.json` : films et séances de la semaine du 18 au 24 décembre 2026 pour les deux salles (heure du Cameroun). Chaque séance a `cinema`, `film`, `debut`, `version` (VF ou VOSTFR) et `relief` (3D). Sert de secours quand il n'y a pas de base.
- Programme de Douala : affiche officielle de Majestic Bessengue publiée sur IciCiné. Affiche du film Léo : version allemande (seule disponible en grand format).
- `src/data/tarifs.ts` : Standard 3 000, moins de 18 ans 2 500, étudiants 1 500 (UY1 à Yaoundé), AFRIKFILM 2 000 (Yaoundé seulement), lunettes 3D 1 000 par place (ajoutées automatiquement aux séances 3D), confiserie de Yaoundé (pas de carte publiée pour Douala : pas de snacks en ligne là-bas).
- `src/data/cinema.ts` : `CINEMA` (le réseau) et `SALLES` (adresse, horaires, libellés des tarifs réduits de chaque salle). Douala : pas de téléphone ni d'horaires publiés.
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
- `GET /api/reservations/[ref]` : état du billet (détails complets pour le personnel).
- `POST /api/reservations/[ref]/valider` (personnel) : valide l'entrée ; `{ "paye": true }` pour un billet encaissé à l'entrée.
- `POST /api/personnel/connexion | deconnexion`, `GET /api/personnel/session`, `GET /api/personnel/reservations?jour=&cinema=`, `POST /api/personnel/reservations/[ref]` (`encaisser` ou `annuler`).

## Sécurité
- Accès personnel : `/personnel`, code dans la variable Vercel `PERSONNEL_CODE` (8 caractères minimum ; le changer déconnecte tout le monde). Session de 12 h dans un cookie signé (httpOnly, SameSite=strict).
- Le personnel connecté voit nom, téléphone et montant au scan du QR code (`/controle?b=REF`), encaisse, valide l'entrée (talon détaché, définitif) et annule. Les autres ne voient que le film, la séance et les places.
- Anti-abus (compteurs dans la table `limites`) : 10 réservations par IP en 10 min et 40 par jour, 60 lectures de billet par minute, 5 essais de code par quart d'heure ; 8 places au plus par numéro de téléphone et par séance.
- Réservations non réglées au début de la séance : annulées, places libérées. Réservations supprimées 12 mois après la séance.
- En-têtes : CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy (`next.config.ts`). Connexion à la base avec vérification du certificat (`verify-full`).
- Le téléphone du client ne garde ni e-mail ni numéro.

## À faire
- Paiement Mobile Money (Orange / MTN) : désactivé, « Bientôt ».
- Administration : saisie du programme depuis le site (la liste des réservations, l'encaissement et l'annulation sont dans `/personnel`).
- À confirmer avec le cinéma : plan réel de la salle (12 rangs × 24 sièges indicatif), classifications d'âge, règles AFRIKFILM, autorisation d'utiliser le logo et les affiches.

## Vérifié
- `npm run build` et `eslint` sans erreur.
- Postgres 16 local : création automatique des tables sur une base vide, réservation via l'API et via le navigateur, siège pris affiché, 4 requêtes simultanées sur le même siège → une seule enregistrée, mode sans base → 503.
