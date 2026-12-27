import type { CategoryId } from '../types.ts';

export interface OfficialSource {
  id:
    | 'voedingscentrum_start'
    | 'voedingscentrum_allergy'
    | 'voedingscentrum_nutrients'
    | 'nvk_early_intro'
    | 'thuisarts_allergy'
    | 'gesund_beikost'
    | 'gesund_allergy'
    | 'gesund_veg'
    | 'awmf_s3_allergy';
  country: 'NL' | 'DE';
  organization: string;
  title: string;
  url: string;
}

export interface CategoryResearch {
  summary: string;
  safetyNote?: string;
  sourceIds: OfficialSource['id'][];
}

/**
 * Verified official Dutch (NL) and German (DE) pediatric & nutrition authorities.
 * Provided strictly for educational reference—not medical or dietary advice.
 */
export const OFFICIAL_SOURCES: Record<OfficialSource['id'], OfficialSource> = {
  voedingscentrum_start: {
    id: 'voedingscentrum_start',
    country: 'NL',
    organization: 'Voedingscentrum (NL)',
    title: 'Eerste hapjes (Complementary Feeding Guide)',
    url: 'https://www.voedingscentrum.nl/eerstehapjes',
  },
  voedingscentrum_allergy: {
    id: 'voedingscentrum_allergy',
    country: 'NL',
    organization: 'Voedingscentrum (NL)',
    title: 'Voedselallergie bij mijn baby (Peanut & Egg)',
    url: 'https://www.voedingscentrum.nl/nl/zwanger-en-kind/eerste-hapjes/allergie-of-voedselintolerantie-bij-mijn-kindje.aspx',
  },
  voedingscentrum_nutrients: {
    id: 'voedingscentrum_nutrients',
    country: 'NL',
    organization: 'Voedingscentrum (NL)',
    title: 'Key Nutrients, Iron, Vitamin C, B12 & Fish for Children',
    url: 'https://www.voedingscentrum.nl/nl/service/vraag-en-antwoord/kinderen-en-jongeren/kan-mijn-kind-vegetarisch-eten-.aspx',
  },
  nvk_early_intro: {
    id: 'nvk_early_intro',
    country: 'NL',
    organization: 'NVK — Dutch Pediatric Society (NL)',
    title: 'Consensus on Early Introduction of High-Allergen Foods',
    url: 'https://www.nvk.nl/kennisdocument/vroege-introductie-van-hoog-allergene-voeding-bij-zuigelingen-ter-preventie-van-voedselallergie/',
  },
  thuisarts_allergy: {
    id: 'thuisarts_allergy',
    country: 'NL',
    organization: 'Thuisarts.nl / NHG (NL)',
    title: 'Childhood Food Allergies Overview',
    url: 'https://www.thuisarts.nl/voedsel-allergie/ik-denk-dat-mijn-kind-niet-tegen-bepaald-voedsel-kan',
  },
  gesund_beikost: {
    id: 'gesund_beikost',
    country: 'DE',
    organization: 'Netzwerk Gesund ins Leben / BZfE & DGKJ (DE)',
    title: 'Abfolge und Auswahl der Beikost (Infant Solid Foods)',
    url: 'https://www.gesund-ins-leben.de/fuer-fachkreise/bestens-unterstuetzt-durchs-1-lebensjahr/handlungsempfehlungen/beikost/abfolge-und-auswahl-der-beikost/',
  },
  gesund_allergy: {
    id: 'gesund_allergy',
    country: 'DE',
    organization: 'Netzwerk Gesund ins Leben / BZfE (DE)',
    title: 'Allergien und Unverträglichkeiten im Kleinkindalter',
    url: 'https://www.gesund-ins-leben.de/fuer-familien/fuer-sie-und-ihr-kleinkind/allergien-und-unvertraeglichkeiten/',
  },
  gesund_veg: {
    id: 'gesund_veg',
    country: 'DE',
    organization: 'Netzwerk Gesund ins Leben / DGKJ (DE)',
    title: 'Vegetarische und vegane Ernährung (Critical Nutrients)',
    url: 'https://www.gesund-ins-leben.de/fuer-fachkreise/ernaehrung-und-bewegung-fuer-kleinkinder/handlungsempfehlungen/ernaehrung/vegetarische-und-vegane-ernaehrung/',
  },
  awmf_s3_allergy: {
    id: 'awmf_s3_allergy',
    country: 'DE',
    organization: 'AWMF / DGAKI / DGKJ (DE)',
    title: 'S3-Leitlinie Allergieprävention (Reg. 061-016)',
    url: 'https://archiv.dgaki.de/wp-content/uploads/2023/08/Kopp-22-S3-Leitlinie-Allergiepraevention.pdf',
  },
};

export const OVERVIEW_AUTHORITIES: OfficialSource[] = [
  OFFICIAL_SOURCES.voedingscentrum_start,
  OFFICIAL_SOURCES.nvk_early_intro,
  OFFICIAL_SOURCES.thuisarts_allergy,
  OFFICIAL_SOURCES.gesund_beikost,
  OFFICIAL_SOURCES.awmf_s3_allergy,
];

/**
 * Neutral, verified per-category summaries anchored in Dutch & German guidelines.
 * Intervals in the app remain customizable parent journaling preferences—not prescriptions.
 */
export const CATEGORY_RESEARCH: Record<CategoryId, CategoryResearch> = {
  Protein: {
    summary:
      'Both Voedingscentrum (NL) and Netzwerk Gesund ins Leben / DGKJ (DE) emphasize varied daily protein sources—such as legumes, tofu, egg, dairy, fish, or meat—to support steady infant and toddler growth.',
    sourceIds: ['voedingscentrum_nutrients', 'gesund_veg'],
  },
  Iron: {
    summary:
      'From around 6 months onward, infant iron stores decline. Both Dutch (Voedingscentrum) and German (Gesund ins Leben / FKE) guidelines highlight iron-rich complementary foods daily—including meat, fish, legumes, whole grains, or leafy greens.',
    safetyNote:
      'Voedingscentrum notes avoiding liver spreads (leverworst/paté) in babies and toddlers due to high Vitamin A.',
    sourceIds: ['voedingscentrum_nutrients', 'gesund_beikost', 'gesund_veg'],
  },
  B12: {
    summary:
      'Vitamin B12 supports neurological development and is naturally present in animal foods (dairy, eggs, fish, meat). Both NL and DE pediatric guidelines flag B12 as critical to monitor in vegetarian or plant-forward diets (requiring medical guidance and supplementation if vegan).',
    sourceIds: ['voedingscentrum_nutrients', 'gesund_veg'],
  },
  'Vitamin C': {
    summary:
      'Both Voedingscentrum (NL) and Netzwerk Gesund ins Leben (DE) specifically highlight serving Vitamin C-rich vegetables or fruit alongside meals to help the body absorb plant-based (non-heme) iron more effectively.',
    sourceIds: ['voedingscentrum_nutrients', 'gesund_beikost'],
  },
  'Omega-3': {
    summary:
      'Voedingscentrum recommends fish once per week (preferably fatty fish like salmon, trout, or herring) and Gesund ins Leben / DGKJ recommends fish 1–2 times per week (plus plant oils like canola/rapeseed oil) for Omega-3 fatty acids.',
    sourceIds: ['voedingscentrum_nutrients', 'gesund_beikost'],
  },
  Peanut: {
    summary:
      'Dutch NVK and Voedingscentrum guidelines recommend early introduction of smooth 100% peanut butter (before 8 months, or 4–6 months with medical guidance in moderate/severe eczema) with regular weekly continuation. Germany’s AWMF S3 guideline similarly supports early, regular peanut introduction in appropriate/at-risk families.',
    safetyNote:
      'Whole peanuts are a serious choking hazard until at least age 4—only serve thinned smooth peanut butter or finely ground peanut flour.',
    sourceIds: ['voedingscentrum_allergy', 'nvk_early_intro', 'awmf_s3_allergy'],
  },
  'Tree Nuts': {
    summary:
      'Listed by Thuisarts.nl (NL) and Netzwerk Gesund ins Leben (DE) among common childhood food allergens. Both NL and DE authorities advise against delaying or avoiding common allergens without a medical diagnosis.',
    safetyNote:
      'Never give whole nuts to children under 4 due to choking risk; use smooth nut butters or finely ground nuts mixed into soft foods.',
    sourceIds: ['thuisarts_allergy', 'gesund_allergy', 'voedingscentrum_nutrients'],
  },
  Egg: {
    summary:
      'Dutch NVK and Voedingscentrum guidelines advise introducing well-cooked egg early (before 8 months) and continuing weekly. Germany’s AWMF S3 Allergy Prevention Guideline likewise recommends well-cooked hen’s egg during complementary feeding.',
    safetyNote:
      'Always serve egg thoroughly cooked (hard-boiled or well-cooked scrambled)—avoid raw or runny egg for infants and toddlers.',
    sourceIds: ['voedingscentrum_allergy', 'nvk_early_intro', 'awmf_s3_allergy'],
  },
  Shellfish: {
    summary:
      'Included by Thuisarts.nl (NL) among notable childhood food allergens. While clinical weekly-prevention protocols focus primarily on peanut and egg, NL and DE guidelines encourage varied complementary foods without unnecessary allergen avoidance.',
    safetyNote: 'Always serve shellfish fully cooked and finely chopped/age-appropriately textured.',
    sourceIds: ['thuisarts_allergy', 'gesund_beikost'],
  },
  Fish: {
    summary:
      'Both Gesund ins Leben / AWMF S3 (DE) and Voedingscentrum / NVK (NL) list fish both as a common childhood allergen and as a valued complementary food (1–2×/week in DE, 1×/week in NL) for Omega-3 fatty acids and iodine.',
    safetyNote: 'Ensure fish is thoroughly cooked and carefully checked for bones.',
    sourceIds: ['gesund_beikost', 'awmf_s3_allergy', 'nvk_early_intro'],
  },
  Soy: {
    summary:
      'Listed by NVK, Thuisarts.nl (NL), and Netzwerk Gesund ins Leben (DE) among common childhood allergens. Tofu, tempeh, and edamame are also noted by Voedingscentrum as everyday plant protein and iron sources.',
    sourceIds: ['nvk_early_intro', 'gesund_allergy', 'voedingscentrum_nutrients'],
  },
  Wheat: {
    summary:
      'Included by NVK, Thuisarts.nl (NL), and Gesund ins Leben (DE) among common childhood allergens/cereals. Both authorities recommend introducing gluten-containing grains during complementary feeding without unnecessary delay.',
    sourceIds: ['nvk_early_intro', 'thuisarts_allergy', 'gesund_allergy'],
  },
  Sesame: {
    summary:
      'Listed by Thuisarts.nl (NL) and Netzwerk Gesund ins Leben (DE) among the main food allergens seen in children (e.g., tahini, hummus, sesame seeds). Tracking exposure helps parents keep a clear personal log.',
    sourceIds: ['thuisarts_allergy', 'gesund_allergy'],
  },
  Dairy: {
    summary:
      'Cow’s milk is one of the most common early-childhood food allergens noted by NVK, Thuisarts.nl (NL), and Gesund ins Leben (DE). Both authorities advise including small amounts of dairy (e.g., yogurt) in complementary feeding while avoiding plain cow’s milk as a main drink before 12 months.',
    sourceIds: ['nvk_early_intro', 'gesund_allergy', 'voedingscentrum_start'],
  },
};

export function getCategorySources(categoryId: CategoryId): OfficialSource[] {
  const entry = CATEGORY_RESEARCH[categoryId];
  return entry.sourceIds.map((id) => OFFICIAL_SOURCES[id]);
}
