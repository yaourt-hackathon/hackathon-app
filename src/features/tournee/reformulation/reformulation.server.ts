import type { ModeDonnees } from '@/features/tournee/donnees/source';
import {
  preparees,
  type Reformulation,
} from '@/features/tournee/reformulation/preparees';
import type { TextesEvenement } from '@/lib/data-api/generated';

/** Le texte vide de l'API (« pas encore relu ») vaut `null` à l'écran. */
const ouNull = (texte: string | undefined) => texte?.trim() || null;

/**
 * Ce que l'outil a compris de l'événement ; `null` si aucun texte n'est prêt.
 *
 * Le texte de l'IA, relu et servi par l'API data, passe d'abord (ADR 0010).
 * Sinon, le texte préparé par l'équipe ; en mode API, seulement s'il a été
 * écrit pour l'événement réel, pas pour l'événement inventé du scénario qui
 * porte le même id. Les arguments et relances de l'équipe complètent le texte
 * de l'IA, qui n'en a pas encore.
 */
export function reformuler(
  mode: ModeDonnees,
  evenementId: string,
  textes: TextesEvenement | null,
): Reformulation | null {
  const trouvee = preparees[evenementId.toUpperCase()];
  const preparee =
    trouvee && (mode === 'demo' || !trouvee.fictif) ? trouvee : null;
  const ia =
    textes?.origine_textes === 'llm_valide' ? textes.reformulation : null;

  if (ia) {
    return {
      texte: ia.compris,
      ingredients: ia.ingredients ?? [],
      // Un ingrédient de l'IA se repère sur l'étiquette par tous ses mots
      motifs: (ia.ingredients ?? []).map((i) => i.toLowerCase()),
      accroche: ouNull(ia.accroche) ?? preparee?.accroche ?? '',
      ceQuiChange: ouNull(ia.ce_qui_change) ?? preparee?.ceQuiChange ?? '',
      pourquoiMaintenant:
        ouNull(ia.pourquoi_maintenant) ?? preparee?.pourquoiMaintenant ?? '',
      aVerifier: ouNull(ia.a_verifier) ?? preparee?.aVerifier ?? '',
      arguments: preparee?.arguments ?? [],
      pourRelancer: preparee?.pourRelancer ?? [],
      origine: 'llm',
      modele: ouNull(textes?.modele_textes),
      date: ouNull(textes?.date_textes),
    };
  }
  if (!preparee) return null;
  return {
    texte: preparee.texte,
    ingredients: preparee.ingredients,
    motifs: preparee.motifs,
    accroche: preparee.accroche,
    ceQuiChange: preparee.ceQuiChange,
    pourquoiMaintenant: preparee.pourquoiMaintenant,
    aVerifier: preparee.aVerifier,
    arguments: preparee.arguments,
    pourRelancer: preparee.pourRelancer,
    origine: 'preparee',
    modele: null,
    date: null,
  };
}
