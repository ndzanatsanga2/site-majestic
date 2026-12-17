# Reprise — site-majestic

Site vitrine et billetterie pour la salle de cinéma **Majestics** (Yaoundé, prix en FCFA).
Stack : Next.js 16.5 (App Router, `cacheComponents` activé), React 19.3, TypeScript, `qrcode`.
Le design reprend la maquette « Séance » (page Cinéma du canevas Nestive) : `src/app/cine.css`, images dans `public/img/`.

## Pages
- `/` : façade jour/nuit cliquable, bandeau défilant (pause), films filtrables par genre, coup de projecteur (carrousel 6 s, pause au survol), seau de pop-corn, FAQ, appel à réserver.
- `/films` et `/films/[id]` : programme, fiche du film avec les séances des 7 prochains jours (séances passées barrées).
- `/reservation` : tunnel en 5 étapes. Accepte `?film=…&jour=AAAA-MM-JJ&heure=HH:MM`.
  1. Film, jour (7 jours), horaire (les séances commencées depuis plus de 15 min sont désactivées, heure de Yaoundé).
  2. Plan de salle 6 × 8, rangs E-F en VIP (+5 000 FCFA), « Meilleures places » pour 1 à 8 personnes, tarifs réduits par personne.
  3. Pop-corn, boisson, lunettes 3D.
  4. Nom, e-mail, téléphone camerounais, Orange Money / MTN MoMo / guichet.
  5. Billet avec QR code, impression/PDF, ajout à l'agenda (.ics), téléchargement du QR.
- `/mes-billets` : billets gardés sur l'appareil (localStorage), à venir / déjà vus, retrait.
- `/tarifs`, `/contact` (formulaire qui ouvre la messagerie avec le message prêt).
- `POST /api/reservations` : vérifie la commande et recalcule le prix côté serveur, renvoie une référence `MJ-XXXXXX`.
- Thème jour/nuit gardé dans localStorage, sans flash au chargement ; respect de « réduire les animations ».

## À faire avant la mise en ligne
- Paiement : le Mobile Money est **simulé** (aucun débit). Brancher Orange Money / MTN MoMo dans `src/app/api/reservations/route.ts`.
- Pas de base de données : les sièges « pris » sont simulés (`siegesPris` dans `src/lib/reservation.ts`) et les billets ne sont gardés que sur l'appareil. Il faut une base pour que deux clients ne réservent pas le même siège, et pour envoyer le billet par e-mail.
- Contenus : films et affiches de démonstration (`src/data/films.ts`), adresse, téléphone, réseaux sociaux et conditions d'annulation entre crochets (`src/data/cinema.ts`), prix des snacks à confirmer (`src/data/tarifs.ts`).

## Vérifié
- `npm run build` et `eslint` sans erreur.
- Parcours complet testé dans Chromium (bureau et iPhone 13) : réservation, erreurs de formulaire, billet, « Mes billets », thème nuit.
