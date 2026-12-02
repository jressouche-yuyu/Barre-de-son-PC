/**
 * Configuration centrale du site.
 * Modifie ces valeurs pour adapter la marque, l'URL et les métadonnées globales.
 */

export const SITE = {
  /** Nom de marque affiché dans l'en-tête, les titres et les données structurées. */
  name: 'BarreSon PC',
  /** Domaine de production (sans slash final). Utilisé pour les URL canoniques, le sitemap et les schémas. */
  url: 'https://barre-de-son-pc.fr',
  /** Slogan court — réutilisé dans la home et les balises meta. */
  tagline: 'Tests, comparatifs & guides audio PC',
  /** Description par défaut (meta description de repli, ~155 caractères). */
  description:
    'Classements, comparatifs et guides d\'achat des meilleures barres de son pour PC. Tests indépendants, critères clairs et recommandations à jour.',
  /** Langue principale du contenu. */
  lang: 'fr-FR',
  locale: 'fr_FR',
  /**
   * Interrupteur global de non-indexation. À `true`, TOUTES les pages portent
   * `noindex, nofollow` (site en préparation). Repasser à `false` le jour du
   * lancement pour autoriser l'indexation par les moteurs et crawlers IA.
   */
  noindex: false,
  /** Auteur / éditeur du site (entité E-E-A-T). */
  author: 'La rédaction BarreSon PC',
  /** Réseaux sociaux et profils (utilisés dans le schéma Organization → sameAs). */
  social: {
    twitter: 'https://twitter.com/barresonpc',
    youtube: 'https://www.youtube.com/@barresonpc',
  },
  /** Image Open Graph par défaut (chemin relatif à /public). */
  defaultOgImage: '/og-default.svg',
} as const;

/**
 * Configuration de l'affiliation Amazon.
 * - `partnerTag` : ton identifiant Partenaires Amazon (à créer sur
 *   partenaires.amazon.fr). Remplace la valeur placeholder ci-dessous.
 * - `marketplace` : domaine Amazon ciblé.
 * Les liens sont générés par `lib/affiliate.ts` : lien direct si l'ASIN du
 * produit est connu, sinon recherche Amazon par nom — toujours avec ton tag.
 */
export const AFFILIATE = {
  partnerTag: 'jrgrowth-21',
  marketplace: 'https://www.amazon.fr',
  /** Active/désactive globalement l'affichage des boutons d'achat. */
  enabled: true,
} as const;

/** Navigation principale (header). */
export const NAV: { label: string; href: string }[] = [
  { label: 'Classements', href: '/classements' },
  { label: 'Sélection du mois', href: '/selection-du-mois' },
  { label: 'Barres de son', href: '/barres-de-son' },
  { label: 'Comparateur', href: '/comparateur' },
  { label: 'Guides', href: '/guides' },
  { label: 'Blog', href: '/blog' },
  { label: 'À propos', href: '/a-propos' },
];

/**
 * Pages légales (mentions-legales, confidentialite) : tant que false, les champs
 * encore à renseigner (adresse, téléphone, TVA, coordonnées de l'hébergeur…)
 * sont masqués au lieu d'afficher « [À COMPLÉTER] ». Passer à true pour les
 * faire réapparaître et les remplir.
 */
export const AFFICHER_A_COMPLETER = false;
