import { createRouter } from '@tanstack/react-router';
import { getGlobalStartContext } from '@tanstack/react-start';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';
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
    defaultPreload: 'intent',
    // Le cache de TanStack Query fait foi, pas celui du router
    defaultPreloadStaleTime: 0,
    defaultErrorComponent: ErreurPage,
    defaultNotFoundComponent: PageIntrouvable,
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
