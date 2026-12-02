import { describe, expect, it } from 'vitest';
import { scenario } from '@/features/tournee/donnees/scenario.server';
import { reformuler } from '@/features/tournee/reformulation/reformulation.server';
import { estUneQuestion, motsInterdits } from '@/features/tournee/vocabulaire';
import type { TextesEvenement } from '@/lib/data-api/generated';

// Les événements du scénario, plus EVT-002 que seule l'API data connaît
const evenements = [
  ...scenario.evenements.map((e) => e.evenement_id),
  'EVT-002',
];

const sansTexte = (evenement_id: string): TextesEvenement => ({
  evenement_id,
  origine_textes: 'aucun',
  phrases_prevues: [],
});

const textesIa: TextesEvenement = {
  evenement_id: 'EVT-003',
  origine_textes: 'llm_valide',
  modele_textes: 'llama3.2:3b',
  date_textes: '2026-12-01',
  reformulation: {
    compris: 'Compris : on cherche les produits qui listent de la lavande.',
    accroche: '89 produits de vos clients listent de la lavande.',
    ce_qui_change: 'La filière française de la lavande est en crise.',
    pourquoi_maintenant: '',
    a_verifier: "L'étiquette ne dit pas l'origine.",
    ingredients: ['Lavandula Angustifolia Oil', 'Lavandula Hybrida Oil'],
  },
  phrases_prevues: [],
};

describe('reformuler', () => {
  it.each(evenements)(
    '%s en démo : un texte préparé, ses ingrédients et ses relances',
    (id) => {
      const reformulation = reformuler('demo', id, sansTexte(id));

      expect(reformulation?.origine).toBe('preparee');
      expect(reformulation?.texte).toMatch(/^Compris : /);
      expect(reformulation?.ingredients.length).toBeGreaterThan(0);
      expect(reformulation?.motifs.length).toBeGreaterThan(0);
      // Les motifs repèrent en minuscules les ingrédients cherchés
      for (const m of reformulation?.motifs ?? []) {
        expect(m).toBe(m.toLowerCase());
      }
      expect(reformulation?.pourRelancer.every(estUneQuestion)).toBe(true);
      expect(reformulation?.arguments.every((a) => a.repere !== '')).toBe(true);
      expect(motsInterdits(JSON.stringify(reformulation))).toEqual([]);
    },
  );

  it("retrouve l'événement sans tenir compte de la casse", () => {
    expect(reformuler('demo', 'evt-003', null)).not.toBeNull();
  });

  it("renvoie null quand aucun texte n'est prêt", () => {
    expect(reformuler('demo', 'EVT-999', null)).toBeNull();
    expect(reformuler('api', 'EVT-005', sansTexte('EVT-005'))).toBeNull();
  });

  it("préfère le texte de l'IA relu, avec son modèle et son jour", () => {
    const reformulation = reformuler('api', 'EVT-003', textesIa);

    expect(reformulation).toMatchObject({
      origine: 'llm',
      modele: 'llama3.2:3b',
      date: '2026-12-01',
      texte: 'Compris : on cherche les produits qui listent de la lavande.',
      accroche: '89 produits de vos clients listent de la lavande.',
      ingredients: ['Lavandula Angustifolia Oil', 'Lavandula Hybrida Oil'],
      motifs: ['lavandula angustifolia oil', 'lavandula hybrida oil'],
    });
  });

  it("en mode API, ne mêle jamais le texte de l'événement inventé du scénario", () => {
    // EVT-003 est inventé dans le scénario, réel dans l'API data
    const reformulation = reformuler('api', 'EVT-003', textesIa);
    expect(reformulation?.pourquoiMaintenant).toBe('');
    expect(reformulation?.arguments).toEqual([]);
    expect(JSON.stringify(reformulation)).not.toMatch(/invent|fictive/i);

    expect(reformuler('api', 'EVT-003', sansTexte('EVT-003'))).toBeNull();
  });

  it("en mode API, complète le texte de l'IA par les arguments de l'équipe sur un fait réel", () => {
    const reformulation = reformuler('api', 'EVT-001', {
      ...textesIa,
      evenement_id: 'EVT-001',
    });
    expect(reformulation?.origine).toBe('llm');
    expect(reformulation?.arguments[0]?.repere).toBe(
      'Règlement (UE) 2023/1545',
    );
  });
});
