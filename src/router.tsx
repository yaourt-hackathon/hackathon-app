import { createRouter } from '@tanstack/react-router';
import { getGlobalStartContext } from '@tanstack/react-start';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';
import { Chargement } from '@/components/Chargement';
import { ErreurPage } from '@/components/ErreurPage';
import { PageIntrouvable } from '@/components/PageIntrouvable';
import { createQueryClient } from '@/lib/query-client';
import { routeTree } from '@/routeTree.gen';

export function getRouter() {
  const queryClient = createQueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Le volet ne fait pas défiler la page, mais son contenu : une nouvelle
    // adresse (le client suivant) le remet en haut, au lieu d'y reporter le
    // défilement de l'écran précédent
    scrollToTopSelectors: ['[data-contenu-volet]'],
    defaultPreload: 'intent',
    // Le cache de TanStack Query fait foi, pas celui du router
    defaultPreloadStaleTime: 0,
    // Écrans d'état en français, à la forme du volet. Le chargement ne
    // s'affiche qu'au-delà d'une seconde (défaut du router) : une navigation
    // rapide ne clignote pas
    defaultPendingComponent: Chargement,
    defaultErrorComponent: ErreurPage,
    defaultNotFoundComponent: () => <PageIntrouvable />,
    // Nonce CSP de la requête (src/start.ts), posé sur les scripts inline du
    // SSR. Côté navigateur, le router le relit dans la page.
    ssr: { nonce: getGlobalStartContext()?.nonce },
  });

  setupRouterSsrQueryIntegration({ router, queryClient });

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
