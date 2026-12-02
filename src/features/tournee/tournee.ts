import type { ModeDonnees } from '@/features/tournee/donnees/source';
import {
  sansComptes,
  type EvenementAffiche,
} from '@/features/tournee/evenements';
import type {
  Appel,
  Compte,
  ListeAppels,
  ProduitTouche,
} from '@/lib/data-api/generated';
import { produitsTouches, totalProduits } from '@/features/tournee/comptage';

/** gabarit et llm_valide viennent de l'API ; preparee : texte du scénario. */
export type OrigineTexte = Appel['origine_textes'] | 'preparee';

/** Un appel de la tournée : un client, jamais un prospect. */
export interface AppelClient {
  rang: number;
  compte_id: string;
  nom_compte: string;
  /** Code du commercial (KAM-01), `null` si le compte manque. */
  commercial: string | null;
  /** Dernier échange avec le client (AAAA-MM-JJ) et son objet, si connus. */
  dernier_contact: string | null;
  objet_dernier_contact: string | null;
  raison_classement: string;
  fait: string;
  question: string;
  origine_textes: OrigineTexte;
  /** Modèle qui a rédigé le fait et la question, `null` si inconnu. */
  modele_textes: string | null;
  /** Jour de leur rédaction (AAAA-MM-JJ), `null` si inconnu. */
  date_textes: string | null;
  /** Questions pour relancer l'échange, écrites pour ce client ; vide sinon. */
  relances: string[];
  /** Pourquoi appeler ce client aujourd'hui, `null` si rien n'est relu. */
  pourquoi_client: string | null;
  nb_produits_analyses: number;
  nb_probable: number;
  nb_possible: number;
  /** Produits touchés par cet événement, `null` si le compte manque. */
  produits: ProduitTouche[] | null;
  /** Liste d'ingrédients du premier produit, si la source la connaît. */
  etiquette: string | null;
}

export interface Tournee {
  mode: ModeDonnees;
  date_maj: string;
  crm_fictif: boolean;
  evenement: EvenementAffiche;
  appels: AppelClient[];
}

const ordreNiveau: Record<ProduitTouche['niveau'], number> = {
  probable: 0,
  possible: 1,
};

/**
 * Assemble la tournée d'un événement : ses clients par rang, chacun avec son
 * commercial et les produits touchés par **cet** événement. `comptes[i]` est
 * la fiche de `liste.clients[i]`, `null` si l'API ne la connaît pas. Les
 * prospects sont écartés : l'app ne montre que les clients (docs/produit.md).
 */
export function construireTournee(
  mode: ModeDonnees,
  liste: ListeAppels,
  comptes: readonly (Compte | null)[],
): Tournee {
  const { evenement_id } = liste.evenement;
  const appels = liste.clients
    .map((appel, i): AppelClient => {
      const compte = comptes[i] ?? null;
      const produits =
        compte?.evenements.find((e) => e.evenement_id === evenement_id)
          ?.produits ?? null;
      const tries =
        produits &&
        citeEnTete(
          [...produits].sort(
            (a, b) => ordreNiveau[a.niveau] - ordreNiveau[b.niveau],
          ),
          appel.fait,
        );
      return {
        rang: appel.rang,
        compte_id: appel.compte_id,
        nom_compte: appel.nom_compte,
        commercial: compte?.commercial ?? null,
        dernier_contact: compte?.dernier_contact?.trim() || null,
        objet_dernier_contact: compte?.objet_dernier_contact?.trim() || null,
        raison_classement: appel.raison_classement,
        fait: appel.fait,
        question: appel.question,
        // En démo, tout texte vient du scénario écrit par l'équipe
        origine_textes: mode === 'demo' ? 'preparee' : appel.origine_textes,
        // Vides pour un gabarit : l'écran garde le libellé de l'origine
        modele_textes: appel.modele_textes?.trim() || null,
        date_textes: appel.date_textes?.trim() || null,
        relances: appel.relances ?? [],
        pourquoi_client: appel.pourquoi_client?.trim() || null,
        nb_produits_analyses: appel.nb_produits_analyses,
        nb_probable: appel.nb_probable,
        nb_possible: appel.nb_possible,
        produits: tries,
        // L'API data donne l'étiquette avec chaque produit ; le scénario de
        // démo la donne à part (avecEtiquettes)
        etiquette: tries?.[0]?.ingredients?.trim() || null,
      };
    })
    .sort((a, b) => a.rang - b.rang);

  return {
    mode,
    date_maj: liste.date_maj,
    crm_fictif: liste.crm_fictif,
    evenement: sansComptes(liste.evenement),
    appels,
  };
}

const sansAccents = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Met en tête le produit que cite la phrase d'appel, pour que l'étiquette
 * montrée soit la sienne : l'IA choisit le produit à citer avec sa propre
 * règle, l'API classe les produits avec une autre. Le nom le plus long trouvé
 * dans la phrase gagne (« Savon » ne passe pas devant « Savon Extra Doux ») ;
 * sans produit cité, l'ordre ne change pas.
 */
export function citeEnTete<T extends { nom: string }>(
  produits: readonly T[],
  phrase: string,
): T[] {
  const texte = sansAccents(phrase);
  // Les noms d'Open Beauty Facts finissent souvent par « - 75 ML - Marque »
  const nom = (p: T) => sansAccents(p.nom.split(' - ')[0] ?? '');
  let cite = -1;
  produits.forEach((p, i) => {
    const n = nom(p);
    const meilleur = cite === -1 ? '' : nom(produits[cite] as T);
    if (n.length >= 6 && texte.includes(n) && n.length > meilleur.length) {
      cite = i;
    }
  });
  if (cite <= 0) return [...produits];
  return [produits[cite] as T, ...produits.filter((_, i) => i !== cite)];
}

/** Le premier produit de chaque appel : celui dont on montre l'étiquette. */
export function produitsEnTete(tournee: Tournee): string[] {
  return tournee.appels.flatMap((a) => a.produits?.[0]?.code_barre ?? []);
}

/**
 * Ajoute à chaque appel l'étiquette de son premier produit, si la source la
 * donne à part ; sinon garde celle venue avec le produit.
 */
export function avecEtiquettes(
  tournee: Tournee,
  etiquettes: Readonly<Record<string, string>>,
): Tournee {
  return {
    ...tournee,
    appels: tournee.appels.map((a) => {
      const code = a.produits?.[0]?.code_barre;
      return { ...a, etiquette: (code && etiquettes[code]) || a.etiquette };
    }),
  };
}

/** Les chiffres d'un sujet pour « Chez vos clients » : le plus touché d'abord. */
export function chiffresTournee(appels: readonly AppelClient[]) {
  const plusTouche = [...appels].sort(
    (a, b) => produitsTouches(b) - produitsTouches(a),
  )[0];
  const produits = totalProduits(appels);
  return {
    nb_clients: appels.length,
    nb_produits_touches: produits.touches,
    nb_produits_probables: produits.probables,
    nb_produits_analyses: appels.reduce(
      (n, a) => n + a.nb_produits_analyses,
      0,
    ),
    plus_touche: plusTouche
      ? { nom: plusTouche.nom_compte, nb_produits: produitsTouches(plusTouche) }
      : null,
  };
}
