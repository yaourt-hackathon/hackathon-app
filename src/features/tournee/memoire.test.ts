import { describe, expect, it } from 'vitest';
import {
  abonnerOnglet,
  cleMemoire,
  ecrireMemoire,
  ecrireOnglet,
  lireMemoire,
  lireOnglet,
  type Memoire,
} from '@/features/tournee/memoire';

describe('mémoire des appels passés', () => {
  it('relit ce qui a été écrit, réponse de fin de liste comprise', () => {
    const memoires: Memoire[] = [
      { passes: [], satisfaction: { etape: 'question' } },
      { passes: ['CPT-001'], satisfaction: { etape: 'motif' } },
      {
        passes: ['CPT-001', 'CPT-005'],
        satisfaction: { etape: 'merci', reponse: 'oui' },
      },
      {
        passes: ['CPT-001'],
        satisfaction: {
          etape: 'merci',
          reponse: 'pas-vraiment',
          motif: 'trop-tot',
        },
      },
      {
        passes: ['CPT-001'],
        satisfaction: { etape: 'merci', reponse: 'pas-vraiment', motif: null },
      },
    ];
    for (const m of memoires) expect(lireMemoire(ecrireMemoire(m))).toEqual(m);
  });

  it('repart de zéro sur une valeur absente ou illisible', () => {
    expect(lireMemoire(null)).toBeNull();
    expect(lireMemoire('pas du json')).toBeNull();
    expect(lireMemoire('{"passes":"CPT-001"}')).toBeNull();
    expect(
      lireMemoire(
        '{"passes":[],"satisfaction":{"etape":"merci","reponse":"pas-vraiment","motif":"invente"}}',
      ),
    ).toBeNull();
  });

  it('a une clé par sujet, sans tenir compte de la casse', () => {
    expect(cleMemoire('evt-001')).toBe(cleMemoire('EVT-001'));
    expect(cleMemoire('EVT-001')).not.toBe(cleMemoire('EVT-003'));
  });
});

describe("l'onglet comme magasin", () => {
  // Sous Vitest, pas de sessionStorage : c'est le cas du stockage bloqué
  it('garde la valeur en mémoire et prévient les abonnés', () => {
    let prevenu = 0;
    const desabonner = abonnerOnglet(() => prevenu++);
    expect(lireOnglet('test:a')).toBeNull();
    ecrireOnglet('test:a', 'valeur');
    expect(lireOnglet('test:a')).toBe('valeur');
    expect(prevenu).toBe(1);
    desabonner();
    ecrireOnglet('test:a', 'autre');
    expect(prevenu).toBe(1);
  });
});
