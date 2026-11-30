# 0011. Poser les en-têtes de sécurité, avec une CSP à nonce

- Statut : acceptée
- Date : 2026-11-30
- Décideurs : Maxime

## Contexte

L'app est publique sur Railway (ADR [0009](0009-main-en-production-railway.md)). Une analyse du 30/11/2026 a relevé qu'aucune réponse ne portait d'en-tête de sécurité : ni HSTS, ni CSP, ni protection contre l'affichage dans un cadre. La page charge des scripts inline (hydratation et flux SSR de TanStack Start), des attributs `style="…"` écrits par React (React Aria, HeroUI), sa police Jost (servie par l'app, `@fontsource-variable/jost`) et appelle ses server functions sur la même origine. Rien ne vient d'une autre origine.

## Options

1. CSP à nonce : un nonce par requête, posé par TanStack Router sur ses scripts inline (`ssr.nonce`). Aucun `unsafe-inline` pour les scripts.
2. CSP `'self'` + `'unsafe-inline'` pour les scripts : rien à câbler. Une injection HTML redevient une injection de script.
3. En-têtes posés par un proxy devant l'app : un service de plus à déployer, et pas de nonce sans l'app.

## Décision

Nous choisissons l'option 1, câblée en deux endroits :

- `src/start.ts` : un middleware de requête tire le nonce, le passe au router (`src/router.tsx`) et pose la CSP sur les pages, les server functions et `/api/health`, en production seulement (Vite et les devtools injectent en dev des scripts sans nonce). Il redéclare le middleware CSRF de Start, que `createStart` remplace.
- `vite.config.ts` : les `routeRules` de Nitro posent HSTS (sans `preload`), `nosniff`, `Referrer-Policy`, `X-Frame-Options` et `Permissions-Policy` sur toutes les réponses, fichiers statiques compris, et une CSP `default-src 'none'` sur `/assets/`.

Les valeurs vivent dans `src/lib/securite/entetes.ts`. Une seule exception à une CSP stricte : `style-src-attr 'unsafe-inline'`. Un nonce ne s'applique pas à un attribut, et sans elle les éléments masqués par React Aria (la case derrière son libellé) redeviennent visibles. Un attribut `style` n'exécute pas de script. Zod tourne sans JIT (`src/lib/zod.ts`) : sa sonde `new Function` compterait comme une violation.

## Conséquences

- Positives : un script injecté sans le nonce ne s'exécute pas, et aucune page ne s'affiche dans un cadre. `e2e/securite.spec.ts` vérifie les en-têtes et l'absence de violation sur l'accueil.
- Négatives, à accepter : une ressource d'une autre origine (police, image, analytics) demande d'ouvrir la directive concernée. Zod est importé via `@/lib/zod` (règle ESLint). La CSP ne se voit pas en dev : la vérifier sur le build (`docker compose up`).
- À revoir si : TanStack Start pose lui-même la CSP, ou si un style inline sans nonce devient nécessaire.
