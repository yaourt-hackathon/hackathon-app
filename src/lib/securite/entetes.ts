// En-têtes de sécurité HTTP de l'app. Sans import : vite.config.ts les lit
// (fichiers statiques, via les routeRules de Nitro) comme src/start.ts (pages,
// server functions, /api/health).

/**
 * En-têtes fixes, posés sur toutes les réponses, fichiers statiques compris.
 * HSTS sans `preload` ; ignoré par le navigateur en HTTP (localhost, compose).
 */
export const ENTETES_SECURITE: Readonly<Record<string, string>> = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': [
    'accelerometer=()',
    'autoplay=()',
    'camera=()',
    'display-capture=()',
    'geolocation=()',
    'gyroscope=()',
    'magnetometer=()',
    'microphone=()',
    'payment=()',
    'usb=()',
  ].join(', '),
};

/**
 * CSP des fichiers statiques (JS, CSS, polices) : ils ne chargent rien, et
 * aucun ne doit s'afficher dans un cadre.
 */
export const CSP_STATIQUE = "default-src 'none'; frame-ancestors 'none'";

/** Nonce aléatoire (128 bits, base64), un par réponse. */
export function genererNonce(): string {
  const octets = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...octets));
}

/**
 * CSP des pages, au nonce de la requête. Les scripts inline de TanStack Start
 * (hydratation, flux SSR) et de React portent ce nonce : pas d'`unsafe-inline`
 * pour les scripts. Seuls les attributs `style="…"` restent permis : React les
 * écrit dans le HTML du SSR (HeroUI, React Aria), et un nonce ne s'applique
 * pas à un attribut.
 */
export function construireCsp(nonce: string): string {
  if (!/^[A-Za-z0-9+/_-]+={0,2}$/.test(nonce)) {
    throw new Error(`Nonce CSP invalide : ${nonce}`);
  }
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': ["'self'", `'nonce-${nonce}'`],
    'style-src': ["'self'", `'nonce-${nonce}'`],
    'style-src-attr': ["'unsafe-inline'"],
    'img-src': ["'self'"],
    'font-src': ["'self'"],
    'connect-src': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  };
  return Object.entries(directives)
    .map(([nom, valeurs]) => `${nom} ${valeurs.join(' ')}`)
    .join('; ');
}
