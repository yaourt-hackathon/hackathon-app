/**
 * Les comptes de produits, calculés ici seulement (#20) : l'accueil, le sujet,
 * la liste et la fiche disent les mêmes chiffres. L'API donne deux comptes par
 * client : produits en exposition probable (l'ingrédient est sur l'étiquette)
 * et possible (un indice seulement).
 */
export interface ComptesProduits {
  nb_probable: number;
  nb_possible: number;
}

/** Produits touchés : probables et possibles. */
export const produitsTouches = (c: ComptesProduits) =>
  c.nb_probable + c.nb_possible;

/** Les produits touchés et, parmi eux, les probables, sur plusieurs clients. */
export function totalProduits(clients: readonly ComptesProduits[]) {
  return {
    touches: clients.reduce((n, c) => n + produitsTouches(c), 0),
    probables: clients.reduce((n, c) => n + c.nb_probable, 0),
  };
}

/**
 * Ce que compte un nombre de produits touchés, quand il diffère des
 * probables que citent les phrases : « , dont 285 probables ». Vide si tous
 * sont probables.
 */
export function dontProbables(touches: number, probables: number): string {
  if (probables >= touches) return '';
  if (probables === 0) return ', aucun probable';
  return `, dont ${probables} probable${probables > 1 ? 's' : ''}`;
}
