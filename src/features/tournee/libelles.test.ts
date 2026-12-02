import { describe, expect, it } from 'vitest';
import {
  libelleMode,
  libelleReference,
  libelleReformulation,
  libelleSource,
  libelleStatut,
  libelleType,
  resumeAVerifier,
} from '@/features/tournee/libelles';

describe('libelleType', () => {
  it.each([
    ['reglementation', 'Réglementation'],
    ['matiere_premiere', 'Matière première'],
    ['concurrence', 'Concurrence'],
    ['nouveau_type', 'Nouveau type'],
  ])('%s → %s', (type, texte) => {
    expect(libelleType(type)).toBe(texte);
  });
});

describe('libelleStatut', () => {
  it("dit qu'un événement d'essai est fictif", () => {
    expect(libelleStatut.test.texte).toBe('Événement fictif');
    expect(libelleStatut.valide.texte).toBe('Fait réel');
  });
});

describe('libelleMode', () => {
  it("distingue la démo de l'API", () => {
    expect(libelleMode.demo.texte).toBe('Données de démo');
    expect(libelleMode.api.texte).toBe('API data');
  });
});

describe('libelleSource', () => {
  it("dit qui a écrit le texte, l'IA seulement si une personne l'a relu", () => {
    expect(libelleSource({ origine: 'preparee' })).toBe(
      "Texte préparé par l'équipe, pas par l'IA",
    );
    expect(libelleSource({ origine: 'gabarit' })).toBe(
      'Texte écrit par le code à partir des chiffres',
    );
    expect(libelleSource({ origine: 'llm_valide' })).toBe(
      "Rédigé par l'IA et relu par une personne",
    );
  });

  it("dit le modèle et le jour d'une réponse de l'IA", () => {
    expect(
      libelleSource({
        origine: 'llm_valide',
        modele: 'llama3.2:3b',
        date: '2026-11-12',
      }),
    ).toBe(
      'Réponse pré-calculée · llama3.2:3b · 12 nov. 2026 · relue par une personne',
    );
  });

  it("se contente de ce qu'on sait : le modèle ou le jour", () => {
    expect(
      libelleSource({ origine: 'llm_valide', modele: 'llama3.2:3b' }),
    ).toBe('Réponse pré-calculée · llama3.2:3b · relue par une personne');
    expect(
      libelleSource({ origine: 'llm_valide', modele: ' ', date: '2026-11-12' }),
    ).toBe('Réponse pré-calculée · 12 nov. 2026 · relue par une personne');
    expect(
      libelleSource({ origine: 'llm_valide', modele: null, date: null }),
    ).toBe("Rédigé par l'IA et relu par une personne");
  });

  it("n'attribue pas à un modèle un texte écrit par le code ou l'équipe", () => {
    for (const origine of ['gabarit', 'preparee'] as const) {
      expect(
        libelleSource({ origine, modele: 'llama3.2:3b', date: '2026-11-12' }),
      ).not.toMatch(/llama|pré-calculée|nov\./);
    }
  });
});

describe('libelleReformulation', () => {
  it("dit qu'un texte préparé par l'équipe ne vient pas de l'IA", () => {
    expect(
      libelleReformulation({ origine: 'preparee', modele: null, date: null }),
    ).toBe(
      "Préparé par l'équipe, pas par l'IA : à relire avant de lancer la recherche",
    );
  });

  it("nomme le modèle et le jour d'un texte de l'IA, relu", () => {
    expect(
      libelleReformulation({
        origine: 'llm',
        modele: 'qwen2.5:7b',
        date: '2026-12-01',
      }),
    ).toBe(
      'Réponse pré-calculée · qwen2.5:7b · 1 déc. 2026 · relue par une personne · à relire avant de lancer la recherche',
    );
  });

  it("sans modèle ni jour, dit seulement que l'IA l'a écrit et qu'il est relu", () => {
    expect(
      libelleReformulation({ origine: 'llm', modele: null, date: null }),
    ).toBe(
      "Rédigé par l'IA et relu par une personne · à relire avant de lancer la recherche",
    );
  });
});

describe('resumeAVerifier', () => {
  it('garde la première phrase', () => {
    expect(
      resumeAVerifier(
        "L'étiquette ne dit pas l'origine. Le lavandin est compté à part.",
      ),
    ).toBe("L'étiquette ne dit pas l'origine.");
    expect(resumeAVerifier('  Tout :  à vérifier  ')).toBe('Tout : à vérifier');
    expect(resumeAVerifier('')).toBe('');
  });

  it('coupe une phrase trop longue', () => {
    const resume = resumeAVerifier(`${'a'.repeat(200)}.`);
    expect(resume).toHaveLength(140);
    expect(resume.endsWith('…')).toBe(true);
  });
});

describe('libelleReference', () => {
  it('dit qui a publié la source et quand', () => {
    expect(
      libelleReference({
        source_nom: 'Règlement (UE) 2023/1545',
        date_publication: '2023-07-27',
        statut_validation: 'valide',
      }),
    ).toBe('Règlement (UE) 2023/1545, publié le 27/07/2023');
  });

  it('signale une source simulée, et se passe de date absente', () => {
    expect(
      libelleReference({
        source_nom: 'Veille matières',
        date_publication: '',
        statut_validation: 'test',
      }),
    ).toBe('Source simulée, événement inventé pour la démo : Veille matières');
  });
});
