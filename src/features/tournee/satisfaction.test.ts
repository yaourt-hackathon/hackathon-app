import { describe, expect, it } from 'vitest';
import {
  MOTIFS,
  repondre,
  SANS_REPONSE,
  type Reponse,
  type Satisfaction,
} from '@/features/tournee/satisfaction';

const suite = (...reponses: Reponse[]): Satisfaction =>
  reponses.reduce(repondre, SANS_REPONSE);

describe('repondre', () => {
  it('part de la question', () => {
    expect(SANS_REPONSE).toEqual({ etape: 'question' });
  });

  it('« Oui » remercie tout de suite', () => {
    expect(suite({ type: 'oui' })).toEqual({ etape: 'merci', reponse: 'oui' });
  });

  it('« Pas vraiment » demande le motif, puis remercie', () => {
    expect(suite({ type: 'pas-vraiment' })).toEqual({ etape: 'motif' });
    expect(
      suite({ type: 'pas-vraiment' }, { type: 'motif', motif: 'trop-tot' }),
    ).toEqual({ etape: 'merci', reponse: 'pas-vraiment', motif: 'trop-tot' });
  });

  it('« Passer » remercie sans motif', () => {
    expect(suite({ type: 'pas-vraiment' }, { type: 'passer' })).toEqual({
      etape: 'merci',
      reponse: 'pas-vraiment',
      motif: null,
    });
  });

  it("ignore une réponse qui ne vaut pas à l'étape", () => {
    expect(suite({ type: 'motif', motif: 'trop-tot' })).toEqual(SANS_REPONSE);
    expect(suite({ type: 'passer' })).toEqual(SANS_REPONSE);
    expect(suite({ type: 'pas-vraiment' }, { type: 'oui' })).toEqual({
      etape: 'motif',
    });
  });

  it('une fois remercié, la réponse ne change plus', () => {
    const merci = suite({ type: 'oui' });
    expect(repondre(merci, { type: 'pas-vraiment' })).toBe(merci);
    expect(
      suite(
        { type: 'pas-vraiment' },
        { type: 'passer' },
        { type: 'motif', motif: 'peu-concernes' },
      ),
    ).toEqual({ etape: 'merci', reponse: 'pas-vraiment', motif: null });
  });
});

describe('MOTIFS', () => {
  it("garde les trois motifs de l'issue #62, dans l'ordre", () => {
    expect(MOTIFS.map((m) => m.libelle)).toEqual([
      'Clients déjà au courant',
      'Trop tôt pour appeler',
      'Clients peu concernés',
    ]);
  });
});
