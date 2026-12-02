import { z } from '@/lib/zod';
import { MOTIFS, type Satisfaction } from '@/features/tournee/satisfaction';

/**
 * Les appels marqués et la réponse de fin de liste d'un sujet, gardés dans
 * l'onglet (sessionStorage) : un rechargement ne les efface plus, fermer
 * l'onglet si. Rien ne quitte le navigateur, rien n'est écrit dans Pegasus.
 */
export interface Memoire {
  passes: string[];
  satisfaction: Satisfaction;
}

/** Une clé par sujet : chaque sujet garde ses propres appels. */
export const cleMemoire = (evenementId: string) =>
  `note-de-tete:appels:${evenementId.toUpperCase()}`;

const zMotif = z.enum(MOTIFS.map((m) => m.id) as [string, ...string[]]);

const zSatisfaction = z.union([
  z.object({ etape: z.literal('question') }),
  z.object({ etape: z.literal('motif') }),
  z.object({ etape: z.literal('merci'), reponse: z.literal('oui') }),
  z.object({
    etape: z.literal('merci'),
    reponse: z.literal('pas-vraiment'),
    motif: zMotif.nullable(),
  }),
]);

const zMemoire = z.object({
  passes: z.array(z.string().min(1).max(40)).max(200),
  satisfaction: zSatisfaction,
});

/**
 * Relit ce que l'onglet a gardé. `null` si rien, ou si la valeur est illisible
 * (modifiée à la main, version précédente) : on repart de zéro.
 */
export function lireMemoire(brut: string | null): Memoire | null {
  if (brut === null) return null;
  try {
    const memoire = zMemoire.safeParse(JSON.parse(brut));
    return memoire.success ? (memoire.data as Memoire) : null;
  } catch {
    return null;
  }
}

export function ecrireMemoire(memoire: Memoire): string {
  return JSON.stringify(memoire);
}

// L'onglet comme petit magasin : sessionStorage quand il est permis, sinon
// une copie en mémoire (navigation privée stricte), pour que l'écran marche
const copie = new Map<string, string>();
const abonnes = new Set<() => void>();

/** La valeur brute gardée pour cette clé ; `null` si rien. */
export function lireOnglet(cle: string): string | null {
  try {
    return sessionStorage.getItem(cle) ?? copie.get(cle) ?? null;
  } catch {
    return copie.get(cle) ?? null;
  }
}

export function ecrireOnglet(cle: string, valeur: string) {
  copie.set(cle, valeur);
  try {
    sessionStorage.setItem(cle, valeur);
  } catch {
    // Stockage bloqué : la copie en mémoire suffit jusqu'au rechargement
  }
  for (const prevenir of abonnes) prevenir();
}

export function abonnerOnglet(prevenir: () => void) {
  abonnes.add(prevenir);
  return () => abonnes.delete(prevenir);
}
