import {
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { construireCsp, genererNonce } from '@/lib/securite/entetes';

// Garde de Start par défaut, à redéclarer dès qu'on écrit createStart : les
// server functions refusent les requêtes d'une autre origine.
const csrf = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === 'serverFn',
});

// Un nonce par requête : getRouter (src/router.tsx) le passe à TanStack Router,
// qui le pose sur ses scripts inline. Les autres en-têtes de sécurité viennent
// des routeRules de Nitro (vite.config.ts), pour couvrir aussi les statiques.
// Pas de CSP en dev : Vite et les devtools injectent scripts et styles sans
// nonce.
const csp = createMiddleware().server(({ next }) => {
  const nonce = genererNonce();
  if (!import.meta.env.DEV) {
    setResponseHeader('Content-Security-Policy', construireCsp(nonce));
  }
  return next({ context: { nonce } });
});

export const startInstance = createStart(() => ({
  requestMiddleware: [csrf, csp],
}));
