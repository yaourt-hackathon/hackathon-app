import { describe, expect, it } from 'vitest';
import {
  badgeOrigine,
  badgeReponse,
  historiqueAEnvoyer,
  texteCompteRendu,
} from '@/features/assistant/assistant';

describe('badgeOrigine', () => {
  it('distingue le texte relu du texte écrit en direct', () => {
    expect(badgeOrigine('relu')).toEqual({
      texte: 'Relue',
      couleur: 'success',
    });
    expect(badgeOrigine('ia_non_relue')).toEqual({
      texte: 'IA, non relue',
      couleur: 'warning',
    });
  });

  it('ne marque pas une phrase écrite par le code', () => {
    expect(badgeOrigine('code')).toBeNull();
  });
});

describe('badgeReponse', () => {
  it('dit quand la réponse vient des données, sans modèle', () => {
    expect(badgeReponse('donnees')?.texte).toBe('Tiré de nos données');
  });

  it('signale une réponse du modèle non relue', () => {
    expect(badgeReponse('non_relue')?.couleur).toBe('warning');
  });

  it('ne marque ni un refus des contrôles ni un bonjour', () => {
    expect(badgeReponse('refusee')).toBeNull();
    expect(badgeReponse('code')).toBeNull();
  });
});

describe('historiqueAEnvoyer', () => {
  const tour = (n: number) => ({ question: `q${n}`, reponse: `r${n}` });

  it('garde les trois derniers échanges', () => {
    expect(historiqueAEnvoyer([1, 2, 3, 4, 5].map(tour))).toEqual(
      [3, 4, 5].map(tour),
    );
  });

  it("coupe ce qui dépasse les bornes de l'API", () => {
    const [envoye] = historiqueAEnvoyer([
      { question: 'q'.repeat(400), reponse: 'r'.repeat(900) },
    ]);
    expect(envoye?.question).toHaveLength(300);
    expect(envoye?.reponse).toHaveLength(800);
  });

  it('accepte une conversation vide', () => {
    expect(historiqueAEnvoyer([])).toEqual([]);
  });
});

describe('texteCompteRendu', () => {
  it('ajoute la prochaine action sous le compte rendu', () => {
    expect(
      texteCompteRendu({
        compte_rendu: 'Le client veut une proposition.',
        prochaine_action: 'Envoyer la proposition.',
      }),
    ).toBe(
      'Le client veut une proposition.\n\nProchaine action : Envoyer la proposition.',
    );
  });

  it("s'en passe quand l'IA n'a pas proposé d'action", () => {
    expect(
      texteCompteRendu({
        compte_rendu: 'Rien de neuf.',
        prochaine_action: ' ',
      }),
    ).toBe('Rien de neuf.');
  });
});
