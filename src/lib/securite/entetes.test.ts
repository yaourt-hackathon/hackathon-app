import { describe, expect, it } from 'vitest';
import {
  CSP_STATIQUE,
  construireCsp,
  ENTETES_SECURITE,
  genererNonce,
} from '@/lib/securite/entetes';

const directives = (csp: string) =>
  new Map(
    csp.split('; ').map((d) => {
      const [nom = '', ...valeurs] = d.split(' ');
      return [nom, valeurs];
    }),
  );

describe('genererNonce', () => {
  it('rend 128 bits en base64, différents à chaque appel', () => {
    const nonces = new Set(Array.from({ length: 50 }, genererNonce));
    expect(nonces.size).toBe(50);
    for (const nonce of nonces) {
      expect(nonce).toMatch(/^[A-Za-z0-9+/]{22}==$/);
    }
  });
});

describe('construireCsp', () => {
  const csp = directives(construireCsp('abc123=='));

  it('autorise scripts et styles inline par nonce seulement', () => {
    expect(csp.get('script-src')).toEqual(["'self'", "'nonce-abc123=='"]);
    expect(csp.get('style-src')).toEqual(["'self'", "'nonce-abc123=='"]);
    expect([...csp.values()].flat()).not.toContain("'unsafe-eval'");
    // Seuls les attributs style="…" du SSR (React Aria, HeroUI)
    expect(csp.get('style-src-attr')).toEqual(["'unsafe-inline'"]);
  });

  it('ferme plugins, base, formulaires et cadres', () => {
    expect(csp.get('object-src')).toEqual(["'none'"]);
    expect(csp.get('base-uri')).toEqual(["'self'"]);
    expect(csp.get('form-action')).toEqual(["'self'"]);
    expect(csp.get('frame-ancestors')).toEqual(["'none'"]);
  });

  it("ne charge rien d'une autre origine (police servie par l'app)", () => {
    const sources = [...csp.values()].flat();
    expect(sources.filter((s) => /^https?:|\*/.test(s))).toEqual([]);
  });

  it("refuse un nonce qui sortirait de l'en-tête", () => {
    expect(() => construireCsp("x'; script-src *")).toThrow(/Nonce CSP/);
    expect(() => construireCsp('')).toThrow(/Nonce CSP/);
  });
});

describe('en-têtes fixes', () => {
  it('couvrent HSTS, nosniff, referrer, cadres et permissions', () => {
    expect(ENTETES_SECURITE).toMatchObject({
      'Strict-Transport-Security': 'max-age=31536000',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY',
    });
    for (const api of ['camera', 'microphone', 'geolocation']) {
      expect(ENTETES_SECURITE['Permissions-Policy']).toContain(`${api}=()`);
    }
  });

  it('interdisent aussi les cadres aux fichiers statiques', () => {
    expect(directives(CSP_STATIQUE).get('frame-ancestors')).toEqual(["'none'"]);
  });
});
