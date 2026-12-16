# Reprise — site-majestic

Site vitrine et billetterie pour la salle de cinéma **Majestics** (Yaoundé, prix en FCFA).
Stack : Next.js 16.5 (App Router, `cacheComponents` activé), React 19, Tailwind 4, TypeScript.
Git : 1 seul commit (Create Next App) ; tout le reste n'est pas commité.

## Fait
- Données provisoires dans `src/data/` : salle, 6 films fictifs, 5 tarifs.
- `layout.tsx` : Navbar et Footer sur toutes les pages, `lang="fr"`, métadonnées Majestics, thème sombre (`globals.css`).
- `page.tsx` : bandeau d'accueil et tunnel `BilletterieFlow` (films → séances → places → paiement simulé → confirmation).
- Pages `/films`, `/tarifs` et `/contact`. Le lien « Connexion » a été retiré, puisqu'il n'existe aucun système de comptes.
- Bug corrigé : le tunnel se bloquait après le choix du film (aucune date n'était sélectionnée).
- La lecture de la date se fait au clic, pas pendant le rendu ; l'année du Footer passe par `"use cache"` (règles de Next 16.3+).
- `npm run build` réussit, `eslint` : 0 erreur (restent 4 avertissements : `<img>` et `CINEMA` importé sans être utilisé dans BilletterieFlow).

## Inachevé
- Le parcours de réservation n'a pas encore été cliqué de bout en bout dans un navigateur.
- « Retour à l'accueil » (écran de confirmation) pointe vers `/` alors qu'on y est déjà : le tunnel ne revient probablement pas au début.
- Le paiement est simulé : rien n'est envoyé, aucun e-mail, aucun enregistrement, aucun back-end.
- Les données (films, tarifs, contacts, liens vers les réseaux sociaux) sont fictives.

## Prochaines étapes
1. Tester le parcours complet dans un navigateur (`npm run build && npm start`).
2. Faire un premier commit.
3. Plus tard : vrais contenus, paiement (Mobile Money ?), enregistrement des réservations et envoi du billet par e-mail.
