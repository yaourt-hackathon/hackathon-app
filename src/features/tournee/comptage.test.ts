import { describe, expect, it } from 'vitest';
import {
  dontProbables,
  produitsTouches,
  totalProduits,
} from '@/features/tournee/comptage';

describe('comptage des produits', () => {
  it('compte les touchés comme probables plus possibles', () => {
    expect(produitsTouches({ nb_probable: 6, nb_possible: 4 })).toBe(10);
    expect(
      totalProduits([
        { nb_probable: 162, nb_possible: 7 },
        { nb_probable: 56, nb_possible: 116 },
      ]),
    ).toEqual({ touches: 341, probables: 218 });
    expect(totalProduits([])).toEqual({ touches: 0, probables: 0 });
  });

  it('dit combien sont probables quand ce n’est pas tous', () => {
    expect(dontProbables(527, 285)).toBe(', dont 285 probables');
    expect(dontProbables(10, 1)).toBe(', dont 1 probable');
    expect(dontProbables(3, 0)).toBe(', aucun probable');
    expect(dontProbables(98, 98)).toBe('');
    expect(dontProbables(0, 0)).toBe('');
  });
});
