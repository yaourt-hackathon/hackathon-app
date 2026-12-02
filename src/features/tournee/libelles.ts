import type { Libelle } from '@/components/Pastille';
import type { ModeDonnees } from '@/features/tournee/donnees/source';
import {
  formaterDateAbregee,
  formaterDateCourte,
} from '@/features/tournee/format';
import type { Reformulation } from '@/features/tournee/reformulation/preparees';
import type { OrigineTexte } from '@/features/tournee/tournee';
import type { Evenement } from '@/lib/data-api/generated';

const types: Record<string, string> = {
  reglementation: 'Réglementation',
  matiere_premiere: 'Matière première',
  concurrence: 'Concurrence',
};

/** Type d'événement de l'API ; un type inconnu s'affiche lisiblement. */
export function libelleType(type: string): string {
  const texte = types[type] ?? type.replaceAll('_', ' ');
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

// Ce qui est simulé se dit à l'écran (docs/produit.md)
export const libelleStatut: Record<Evenement['statut_validation'], Libelle> = {
  valide: { texte: 'Fait réel', couleur: 'success' },
  test: { texte: 'Événement fictif', couleur: 'accent' },
};

export const libelleMode: Record<ModeDonnees, Libelle> = {
  demo: { texte: 'Données de démo', couleur: 'accent' },
  api: { texte: 'API data', couleur: 'success' },
};

/** Qui a écrit un texte montré au commercial : il valide chaque sortie. */
const libelleOrigine: Record<OrigineTexte, string> = {
  gabarit: 'Texte écrit par le code à partir des chiffres',
  llm_valide: "Rédigé par l'IA et relu par une personne",
  preparee: "Texte préparé par l'équipe, pas par l'IA",
};

/** Ce qu'on sait d'un texte montré au commercial. */
export interface SourceTexte {
  origine: OrigineTexte;
  /** Modèle qui a rédigé le texte (« llama3.2:3b »), si la source le dit. */
  modele?: string | null;
  /** Jour où le modèle l'a rédigé (AAAA-MM-JJ), si la source le dit. */
  date?: string | null;
}

/**
 * La source d'un texte, sous le texte : « Réponse pré-calculée · llama3.2:3b ·
 * 12 nov. 2026 · relue par une personne ». Le modèle et la date ne se disent
 * que d'un texte de l'IA ; sans eux, le libellé de son origine suffit.
 */
export function libelleSource({ origine, modele, date }: SourceTexte): string {
  const nom = modele?.trim();
  const jour = date?.trim();
  if (origine !== 'llm_valide' || (!nom && !jour)) {
    return libelleOrigine[origine];
  }
  return [
    'Réponse pré-calculée',
    nom,
    jour && formaterDateAbregee(jour),
    'relue par une personne',
  ]
    .filter(Boolean)
    .join(' · ');
}

/**
 * Sous la reformulation : qui l'a écrite, puis ce que le commercial en fait.
 * « Réponse pré-calculée · qwen2.5:7b · 1 déc. 2026 · relue par une personne.
 * À relire avant de lancer la recherche »
 */
export function libelleReformulation(
  reformulation: Pick<Reformulation, 'origine' | 'modele' | 'date'>,
): string {
  if (reformulation.origine === 'preparee') {
    return "Préparé par l'équipe, pas par l'IA : à relire avant de lancer la recherche";
  }
  const source = libelleSource({
    origine: 'llm_valide',
    modele: reformulation.modele,
    date: reformulation.date,
  });
  return `${source} · à relire avant de lancer la recherche`;
}

/**
 * Le résumé de « À vérifier », au-dessus du bouton de recherche (Product#24) :
 * sa première phrase, coupée à 140 caractères. Vide s'il n'y a rien.
 */
export function resumeAVerifier(texte: string): string {
  const propre = texte.trim().replace(/\s+/g, ' ');
  const phrase = /^.*?[.!?](?=\s|$)/.exec(propre)?.[0] ?? propre;
  return phrase.length > 140 ? `${phrase.slice(0, 139).trimEnd()}…` : phrase;
}

/**
 * Qui a publié la source et quand, à côté de « Ouvrir la source »
 * (Product#18). La source d'un événement inventé pour la démo le dit.
 */
export function libelleReference(
  evenement: Pick<
    Evenement,
    'source_nom' | 'date_publication' | 'statut_validation'
  >,
): string {
  const nom = evenement.source_nom.trim() || 'Source sans nom';
  const date = evenement.date_publication
    ? `, publié le ${formaterDateCourte(evenement.date_publication)}`
    : '';
  return evenement.statut_validation === 'test'
    ? `Source simulée, événement inventé pour la démo : ${nom}${date}`
    : `${nom}${date}`;
}
