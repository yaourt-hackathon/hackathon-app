import { describe, expect, it } from 'vitest';
import {
  evenementDeLaSaisie,
  normaliserEntree,
  phrasesDuType,
} from '@/features/tournee/echanges/echanges';
import type { TextesEvenement } from '@/lib/data-api/generated';

describe('normaliserEntree', () => {
  it("suit la règle de l'API : casse, espaces, apostrophe et point final", () => {
    expect(
      normaliserEntree(
        '  Regarde SEULEMENT la lavande fine,   pas le lavandin. ',
      ),
    ).toBe('regarde seulement la lavande fine, pas le lavandin');
    expect(normaliserEntree('C’est la rose !')).toBe("c'est la rose");
    expect(normaliserEntree('Et alors… ?!')).toBe('et alors');
  });

  it('garde la ponctuation au milieu de la phrase', () => {
    expect(normaliserEntree('Rose de Damas, en 2025.')).toBe(
      'rose de damas, en 2025',
    );
  });
});

const rose: TextesEvenement = {
  evenement_id: 'EVT-004',
  origine_textes: 'aucun',
  phrases_prevues: [
    {
      type_texte: 'evenement',
      entree: 'La récolte de rose de Damas a été divisée par deux.',
    },
    {
      type_texte: 'question_precision',
      entree: 'La récolte de rose de Damas a été divisée par deux.',
    },
  ],
};
const lavande: TextesEvenement = {
  evenement_id: 'EVT-003',
  origine_textes: 'aucun',
  phrases_prevues: [
    {
      type_texte: 'correction',
      entree: 'Regarde seulement la lavande fine, pas le lavandin.',
    },
  ],
};

describe('phrasesDuType', () => {
  it('garde les phrases du type voulu, sans doublon', () => {
    const phrases = [
      ...(rose.phrases_prevues ?? []),
      ...(rose.phrases_prevues ?? []),
      ...(lavande.phrases_prevues ?? []),
    ];
    expect(phrasesDuType(phrases, 'evenement')).toEqual([
      'La récolte de rose de Damas a été divisée par deux.',
    ]);
    expect(phrasesDuType(phrases, 'correction')).toEqual([
      'Regarde seulement la lavande fine, pas le lavandin.',
    ]);
  });
});

describe('evenementDeLaSaisie', () => {
  it("trouve l'événement qui prévoit la phrase, tapée à peu près pareil", () => {
    expect(
      evenementDeLaSaisie(
        [lavande, null, rose],
        'la récolte de rose de damas a été divisée par deux',
      ),
    ).toBe('EVT-004');
  });

  it('ne prend pas une phrase prévue pour un autre échange', () => {
    expect(
      evenementDeLaSaisie(
        [lavande],
        'Regarde seulement la lavande fine, pas le lavandin.',
      ),
    ).toBeNull();
  });

  it('renvoie null pour une phrase non prévue', () => {
    expect(
      evenementDeLaSaisie([lavande, rose], 'Le prix du jasmin monte'),
    ).toBeNull();
  });
});
