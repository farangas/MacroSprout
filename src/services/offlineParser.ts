import type { CategoryId } from '../types.ts';

export interface OfflineParseResult {
  parsed_ingredients: string[];
  categories_hit: CategoryId[];
  ingredient_mappings: Record<string, CategoryId[]>;
  unmatched_terms: string[];
}

interface FoodEntry {
  /** Canonical display/library name */
  canonical: string;
  /** Keywords & phrases (lowercase) that trigger this entry */
  aliases: string[];
  categories: CategoryId[];
}

/**
 * Words ending in 's' that must NOT have their trailing 's' stripped.
 */
const INVARIANT_S_WORDS = new Set([
  'hummus',
  'couscous',
  'asparagus',
  'citrus',
  'octopus',
  'bass',
  'swiss',
  'oats',
  'grits',
  'molasses',
  'watercress',
  'lemongrass',
  'hibiscus',
  'bulgur',
  'quinoa',
  'ricotta',
  'pasta',
  'peas',
  'lentils',
  'beans',
  'chickpeas',
  'greens',
  'oysters',
]);

const SPELLING_MAP: Record<string, string> = {
  yoghurt: 'yogurt',
  yoghurts: 'yogurt',
  courgette: 'zucchini',
  courgettes: 'zucchini',
  aubergine: 'eggplant',
  aubergines: 'eggplant',
  prawns: 'shrimp',
  prawn: 'shrimp',
  porridge: 'oats',
  oatmeal: 'oats',
  omelet: 'omelette',
  omelets: 'omelette',
  capsicum: 'bell pepper',
  capsicums: 'bell pepper',
  satsuma: 'mandarin',
  clementine: 'mandarin',
  tangerine: 'mandarin',
};

export function normalizeIngredient(name: string): string {
  let normalized = name
    .toLowerCase()
    .replace(/[()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return '';
  if (SPELLING_MAP[normalized]) return SPELLING_MAP[normalized];
  if (INVARIANT_S_WORDS.has(normalized)) return normalized;

  // Handle common English plural forms carefully without mangling words like hummus/couscous
  if (normalized.endsWith('ies') && normalized.length > 4) {
    normalized = normalized.slice(0, -3) + 'y';
  } else if (
    (normalized.endsWith('tomatoes') ||
      normalized.endsWith('potatoes') ||
      normalized.endsWith('mangoes')) &&
    normalized.length > 4
  ) {
    normalized = normalized.slice(0, -2);
  } else if (
    normalized.endsWith('s') &&
    !normalized.endsWith('ss') &&
    !normalized.endsWith('us') &&
    !normalized.endsWith('is') &&
    normalized.length > 3
  ) {
    normalized = normalized.slice(0, -1);
  }

  return SPELLING_MAP[normalized] || normalized;
}

/**
 * Curated offline food-to-category dictionary.
 * Multi-word phrases are matched longest-first and consume their character span so
 * phrases like "peanut butter" or "almond milk" do NOT falsely trigger Dairy.
 */
const FOOD_DICTIONARY: FoodEntry[] = [
  // Non-dairy nut/plant milks & butters (MUST precede "milk" and "butter")
  { canonical: 'peanut butter', aliases: ['peanut butter', 'pb&j', 'pb'], categories: ['Peanut', 'Protein'] },
  { canonical: 'peanut flour', aliases: ['peanut flour', 'peanut powder', 'pb2', 'peanut puffs', 'bamba', 'crushed peanuts', 'peanuts', 'peanut'], categories: ['Peanut', 'Protein'] },
  { canonical: 'almond butter', aliases: ['almond butter'], categories: ['Tree Nuts', 'Protein'] },
  { canonical: 'cashew butter', aliases: ['cashew butter'], categories: ['Tree Nuts', 'Protein'] },
  { canonical: 'walnut butter', aliases: ['walnut butter'], categories: ['Tree Nuts', 'Omega-3', 'Protein'] },
  { canonical: 'hazelnut butter', aliases: ['hazelnut butter', 'nutella'], categories: ['Tree Nuts'] },
  { canonical: 'sunflower seed butter', aliases: ['sunflower seed butter', 'sunbutter'], categories: ['Protein', 'Iron'] },
  { canonical: 'pumpkin seed butter', aliases: ['pumpkin seed butter'], categories: ['Protein', 'Iron'] },
  { canonical: 'almond milk', aliases: ['almond milk'], categories: ['Tree Nuts'] },
  { canonical: 'cashew milk', aliases: ['cashew milk'], categories: ['Tree Nuts'] },
  { canonical: 'fortified soy milk', aliases: ['fortified soy milk'], categories: ['Soy', 'Protein', 'B12'] },
  { canonical: 'soy milk', aliases: ['soy milk', 'soymilk'], categories: ['Soy', 'Protein'] },
  { canonical: 'oat milk', aliases: ['oat milk'], categories: [] },
  { canonical: 'coconut milk', aliases: ['coconut milk', 'coconut yogurt', 'coconut cream'], categories: [] },
  { canonical: 'coconut oil', aliases: ['coconut oil'], categories: [] },
  { canonical: 'olive oil', aliases: ['olive oil'], categories: [] },
  { canonical: 'avocado oil', aliases: ['avocado oil'], categories: [] },
  { canonical: 'sesame oil', aliases: ['sesame oil'], categories: ['Sesame'] },
  { canonical: 'peanut oil', aliases: ['peanut oil'], categories: ['Peanut'] },
  { canonical: 'canola oil', aliases: ['canola oil', 'rapeseed oil'], categories: ['Omega-3'] },
  { canonical: 'algae oil', aliases: ['algae oil', 'flaxseed oil', 'flax oil'], categories: ['Omega-3'] },

  // Compound dishes
  { canonical: 'mac and cheese', aliases: ['mac and cheese', 'mac & cheese', 'macaroni and cheese', 'mac n cheese'], categories: ['Wheat', 'Dairy', 'Protein', 'B12'] },
  { canonical: 'grilled cheese', aliases: ['grilled cheese'], categories: ['Wheat', 'Dairy', 'Protein', 'B12'] },
  { canonical: 'french toast', aliases: ['french toast'], categories: ['Wheat', 'Egg', 'Dairy', 'Protein'] },
  { canonical: 'scrambled egg', aliases: ['scrambled eggs', 'scrambled egg', 'hard boiled egg', 'boiled egg', 'poached egg', 'fried egg', 'egg strip', 'egg strips', 'omelette', 'omelet', 'frittata'], categories: ['Egg', 'Protein', 'B12'] },
  { canonical: 'egg yolk', aliases: ['egg yolk', 'egg yolks'], categories: ['Egg', 'Protein', 'Iron', 'B12'] },
  { canonical: 'egg white', aliases: ['egg white', 'egg whites'], categories: ['Egg', 'Protein'] },
  { canonical: 'pancake', aliases: ['pancakes', 'pancake', 'waffles', 'waffle', 'crepe', 'crepes'], categories: ['Wheat', 'Egg', 'Dairy'] },
  { canonical: 'muffin', aliases: ['muffins', 'muffin'], categories: ['Wheat'] },
  { canonical: 'pesto', aliases: ['pesto'], categories: ['Tree Nuts', 'Dairy'] },
  { canonical: 'hummus', aliases: ['hummus', 'houmous'], categories: ['Protein', 'Iron', 'Sesame'] },
  { canonical: 'babaganoush', aliases: ['babaganoush', 'baba ganoush'], categories: ['Sesame'] },
  { canonical: 'tahini', aliases: ['tahini', 'sesame paste'], categories: ['Sesame', 'Iron', 'Protein'] },
  { canonical: 'sesame seed', aliases: ['sesame seeds', 'sesame seed', 'sesame'], categories: ['Sesame', 'Iron'] },
  { canonical: 'mayonnaise', aliases: ['mayonnaise', 'mayo'], categories: ['Egg'] },
  { canonical: 'fortified cereal', aliases: ['fortified cereal', 'baby cereal', 'iron-fortified cereal', 'iron fortified cereal', 'rice cereal', 'oat cereal'], categories: ['Iron'] },
  { canonical: 'nutritional yeast', aliases: ['nutritional yeast', 'nooch'], categories: ['B12', 'Protein'] },
  { canonical: 'sweet potato', aliases: ['sweet potatoes', 'sweet potato'], categories: ['Vitamin C'] },
  { canonical: 'butternut squash', aliases: ['butternut squash'], categories: ['Vitamin C'] },
  { canonical: 'bell pepper', aliases: ['bell peppers', 'bell pepper', 'red pepper', 'yellow pepper', 'orange pepper', 'sweet pepper', 'capsicum'], categories: ['Vitamin C'] },
  { canonical: 'cherry tomato', aliases: ['cherry tomatoes', 'cherry tomato', 'grape tomatoes', 'grape tomato'], categories: ['Vitamin C'] },
  { canonical: 'brussels sprout', aliases: ['brussels sprouts', 'brussels sprout', 'brussel sprouts'], categories: ['Vitamin C'] },
  { canonical: 'green bean', aliases: ['green beans', 'green bean'], categories: ['Vitamin C'] },
  { canonical: 'black bean', aliases: ['black beans', 'black bean', 'kidney beans', 'kidney bean', 'pinto beans', 'pinto bean', 'white beans', 'cannellini beans', 'navy beans', 'baked beans', 'refried beans', 'butter beans'], categories: ['Protein', 'Iron'] },
  { canonical: 'chia seed', aliases: ['chia seeds', 'chia seed', 'chia pudding', 'chia'], categories: ['Omega-3', 'Iron'] },
  { canonical: 'flaxseed', aliases: ['flaxseeds', 'flaxseed', 'flax seeds', 'flax seed', 'ground flax', 'linseed'], categories: ['Omega-3'] },
  { canonical: 'hemp seed', aliases: ['hemp seeds', 'hemp seed', 'hemp hearts', 'hemp'], categories: ['Omega-3', 'Protein', 'Iron'] },
  { canonical: 'pumpkin seed', aliases: ['pumpkin seeds', 'pumpkin seed', 'pepitas', 'pepita'], categories: ['Iron', 'Protein'] },
  { canonical: 'sunflower seed', aliases: ['sunflower seeds', 'sunflower seed'], categories: ['Protein', 'Iron'] },
  { canonical: 'cottage cheese', aliases: ['cottage cheese'], categories: ['Dairy', 'Protein', 'B12'] },
  { canonical: 'cream cheese', aliases: ['cream cheese'], categories: ['Dairy'] },
  { canonical: 'greek yogurt', aliases: ['greek yogurt', 'greek yoghurt', 'plain yogurt', 'whole milk yogurt'], categories: ['Dairy', 'Protein', 'B12'] },
  { canonical: 'soy sauce', aliases: ['soy sauce', 'tamari', 'shoyu'], categories: ['Soy', 'Wheat'] },
  { canonical: 'fish stick', aliases: ['fish sticks', 'fish stick', 'fish fingers', 'fish finger'], categories: ['Fish', 'Wheat', 'Protein'] },
  { canonical: 'chicken nugget', aliases: ['chicken nuggets', 'chicken nugget'], categories: ['Protein', 'Wheat'] },
  { canonical: 'meatball', aliases: ['meatballs', 'meatball'], categories: ['Protein', 'Iron', 'B12'] },
  { canonical: 'salmon cake', aliases: ['salmon cakes', 'salmon cake', 'salmon patty', 'salmon patties'], categories: ['Fish', 'Protein', 'Omega-3', 'B12'] },

  // Proteins, meats, fish, shellfish
  { canonical: 'egg', aliases: ['eggs', 'egg'], categories: ['Egg', 'Protein', 'B12'] },
  { canonical: 'salmon', aliases: ['salmon'], categories: ['Fish', 'Protein', 'Omega-3', 'B12'] },
  { canonical: 'sardine', aliases: ['sardines', 'sardine'], categories: ['Fish', 'Protein', 'Omega-3', 'B12', 'Iron'] },
  { canonical: 'mackerel', aliases: ['mackerel'], categories: ['Fish', 'Protein', 'Omega-3', 'B12'] },
  { canonical: 'trout', aliases: ['trout'], categories: ['Fish', 'Protein', 'Omega-3', 'B12'] },
  { canonical: 'herring', aliases: ['herring', 'anchovy', 'anchovies'], categories: ['Fish', 'Protein', 'Omega-3', 'B12'] },
  { canonical: 'tuna', aliases: ['tuna'], categories: ['Fish', 'Protein', 'B12'] },
  { canonical: 'cod', aliases: ['cod', 'haddock', 'halibut', 'tilapia', 'pollock', 'sole', 'sea bass', 'white fish', 'fish'], categories: ['Fish', 'Protein', 'B12'] },
  { canonical: 'shrimp', aliases: ['shrimp', 'shrimps', 'prawn', 'prawns'], categories: ['Shellfish', 'Protein', 'B12'] },
  { canonical: 'crab', aliases: ['crab', 'lobster', 'scallop', 'scallops', 'mussel', 'mussels', 'clam', 'clams', 'oyster', 'oysters', 'shellfish'], categories: ['Shellfish', 'Protein', 'B12', 'Iron'] },
  { canonical: 'beef', aliases: ['beef', 'steak', 'ground beef', 'brisket', 'veal'], categories: ['Protein', 'Iron', 'B12'] },
  { canonical: 'lamb', aliases: ['lamb'], categories: ['Protein', 'Iron', 'B12'] },
  { canonical: 'pork', aliases: ['pork', 'ham', 'sausage'], categories: ['Protein', 'B12'] },
  { canonical: 'chicken', aliases: ['chicken'], categories: ['Protein'] },
  { canonical: 'turkey', aliases: ['turkey'], categories: ['Protein', 'Iron'] },
  { canonical: 'liver', aliases: ['liver', 'chicken liver', 'beef liver', 'pate'], categories: ['Protein', 'Iron', 'B12'] },

  // Soy & legumes
  { canonical: 'tofu', aliases: ['tofu'], categories: ['Soy', 'Protein', 'Iron'] },
  { canonical: 'edamame', aliases: ['edamame'], categories: ['Soy', 'Protein', 'Iron'] },
  { canonical: 'tempeh', aliases: ['tempeh'], categories: ['Soy', 'Protein', 'Iron'] },
  { canonical: 'miso', aliases: ['miso'], categories: ['Soy'] },
  { canonical: 'lentils', aliases: ['lentils', 'lentil', 'red lentils', 'green lentils', 'daal', 'dal', 'dahl'], categories: ['Protein', 'Iron'] },
  { canonical: 'chickpeas', aliases: ['chickpeas', 'chickpea', 'garbanzo beans', 'garbanzo'], categories: ['Protein', 'Iron'] },
  { canonical: 'beans', aliases: ['beans', 'bean'], categories: ['Protein', 'Iron'] },
  { canonical: 'peas', aliases: ['peas', 'pea', 'green peas', 'split peas'], categories: ['Protein', 'Vitamin C'] },

  // Tree nuts
  { canonical: 'walnut', aliases: ['walnuts', 'walnut'], categories: ['Tree Nuts', 'Omega-3', 'Protein'] },
  { canonical: 'almond', aliases: ['almonds', 'almond', 'almond flour'], categories: ['Tree Nuts', 'Protein'] },
  { canonical: 'cashew', aliases: ['cashews', 'cashew'], categories: ['Tree Nuts', 'Protein', 'Iron'] },
  { canonical: 'hazelnut', aliases: ['hazelnuts', 'hazelnut'], categories: ['Tree Nuts'] },
  { canonical: 'pistachio', aliases: ['pistachios', 'pistachio'], categories: ['Tree Nuts', 'Protein'] },
  { canonical: 'pecan', aliases: ['pecans', 'pecan'], categories: ['Tree Nuts'] },
  { canonical: 'brazil nut', aliases: ['brazil nuts', 'brazil nut', 'macadamia', 'pine nuts', 'pine nut'], categories: ['Tree Nuts'] },

  // Dairy
  { canonical: 'yogurt', aliases: ['yogurt', 'yoghurt', 'yogurts'], categories: ['Dairy', 'Protein', 'B12'] },
  { canonical: 'kefir', aliases: ['kefir'], categories: ['Dairy', 'Protein', 'B12'] },
  { canonical: 'ricotta', aliases: ['ricotta'], categories: ['Dairy', 'Protein', 'B12'] },
  { canonical: 'cheese', aliases: ['cheese', 'cheddar', 'mozzarella', 'parmesan', 'gouda', 'feta', 'brie', 'swiss cheese', 'mascarpone', 'paneer'], categories: ['Dairy', 'Protein', 'B12'] },
  { canonical: 'milk', aliases: ['whole milk', 'cow milk', 'cows milk', 'milk'], categories: ['Dairy', 'Protein', 'B12'] },
  { canonical: 'butter', aliases: ['butter', 'ghee', 'heavy cream', 'sour cream'], categories: ['Dairy'] },

  // Grains & wheat
  { canonical: 'oats', aliases: ['oats', 'oatmeal', 'rolled oats', 'porridge'], categories: ['Iron'] },
  { canonical: 'quinoa', aliases: ['quinoa'], categories: ['Protein', 'Iron'] },
  { canonical: 'couscous', aliases: ['couscous'], categories: ['Wheat'] },
  { canonical: 'bread', aliases: ['bread', 'toast', 'sourdough', 'bagel', 'pita', 'naan', 'brioche', 'english muffin', 'croissant', 'bun', 'roll'], categories: ['Wheat'] },
  { canonical: 'pasta', aliases: ['pasta', 'spaghetti', 'penne', 'fusilli', 'macaroni', 'orzo', 'noodles', 'noodle', 'ramen', 'udon', 'ravioli', 'lasagna'], categories: ['Wheat'] },
  { canonical: 'tortilla', aliases: ['tortilla', 'tortillas', 'flatbread', 'wrap'], categories: ['Wheat'] },
  { canonical: 'crackers', aliases: ['crackers', 'cracker', 'breadsticks', 'breadstick', 'pretzel', 'pretzels', 'bulgur', 'semolina', 'wheat flour', 'wheat', 'farro', 'spelt'], categories: ['Wheat'] },

  // Iron & Vitamin C produce
  { canonical: 'spinach', aliases: ['spinach'], categories: ['Iron', 'Vitamin C'] },
  { canonical: 'kale', aliases: ['kale', 'swiss chard', 'chard', 'bok choy', 'collard greens'], categories: ['Iron', 'Vitamin C'] },
  { canonical: 'broccoli', aliases: ['broccoli', 'broccolini'], categories: ['Iron', 'Vitamin C'] },
  { canonical: 'orange', aliases: ['oranges', 'orange', 'mandarin', 'mandarins', 'clementine', 'clementines', 'tangerine', 'grapefruit'], categories: ['Vitamin C'] },
  { canonical: 'strawberry', aliases: ['strawberries', 'strawberry'], categories: ['Vitamin C'] },
  { canonical: 'blueberry', aliases: ['blueberries', 'blueberry'], categories: ['Vitamin C'] },
  { canonical: 'raspberry', aliases: ['raspberries', 'raspberry', 'blackberries', 'blackberry'], categories: ['Vitamin C'] },
  { canonical: 'kiwi', aliases: ['kiwis', 'kiwi'], categories: ['Vitamin C'] },
  { canonical: 'mango', aliases: ['mangoes', 'mangos', 'mango'], categories: ['Vitamin C'] },
  { canonical: 'papaya', aliases: ['papaya'], categories: ['Vitamin C'] },
  { canonical: 'tomato', aliases: ['tomatoes', 'tomato', 'tomato sauce', 'marinara'], categories: ['Vitamin C'] },
  { canonical: 'potato', aliases: ['potatoes', 'potato', 'mashed potatoes', 'mashed potato'], categories: ['Vitamin C'] },
  { canonical: 'cauliflower', aliases: ['cauliflower', 'cabbage', 'cantaloupe', 'pineapple', 'guava', 'melon', 'watermelon'], categories: ['Vitamin C'] },

  // Common everyday baby foods (captured in library even without nutrient/allergen tags)
  { canonical: 'avocado', aliases: ['avocado', 'avocados', 'guacamole'], categories: [] },
  { canonical: 'banana', aliases: ['bananas', 'banana'], categories: [] },
  { canonical: 'apple', aliases: ['apples', 'apple', 'applesauce'], categories: [] },
  { canonical: 'pear', aliases: ['pears', 'pear'], categories: [] },
  { canonical: 'peach', aliases: ['peaches', 'peach', 'nectarine', 'plum', 'apricot'], categories: [] },
  { canonical: 'grape', aliases: ['grapes', 'grape'], categories: [] },
  { canonical: 'carrot', aliases: ['carrots', 'carrot'], categories: [] },
  { canonical: 'zucchini', aliases: ['zucchini', 'courgette', 'courgettes'], categories: [] },
  { canonical: 'cucumber', aliases: ['cucumbers', 'cucumber'], categories: [] },
  { canonical: 'corn', aliases: ['corn', 'sweetcorn', 'polenta'], categories: [] },
  { canonical: 'rice', aliases: ['rice', 'brown rice', 'white rice', 'risotto'], categories: [] },
  { canonical: 'mushroom', aliases: ['mushrooms', 'mushroom'], categories: [] },
  { canonical: 'pumpkin', aliases: ['pumpkin', 'squash'], categories: [] },
  { canonical: 'beet', aliases: ['beets', 'beet', 'beetroot'], categories: [] },
  { canonical: 'asparagus', aliases: ['asparagus'], categories: [] },
];

interface AliasRule {
  alias: string;
  regex: RegExp;
  entry: FoodEntry;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Precompute alias matchers sorted longest-first for deterministic, accurate span matching
const SORTED_ALIAS_RULES: AliasRule[] = FOOD_DICTIONARY.flatMap((entry) =>
  entry.aliases.map((alias) => ({
    alias,
    regex: new RegExp(`(?<![a-z])${escapeRegex(alias)}(?![a-z])`, 'gi'),
    entry,
  }))
).sort((a, b) => b.alias.length - a.alias.length);

const FILLER_WORDS = new Set([
  'a',
  'an',
  'the',
  'some',
  'bit',
  'of',
  'little',
  'small',
  'big',
  'piece',
  'pieces',
  'slice',
  'slices',
  'spoon',
  'spoonful',
  'bowl',
  'cup',
  'half',
  'few',
  'handful',
  'with',
  'and',
  'on',
  'in',
  'over',
  'side',
  'plus',
  'for',
  'breakfast',
  'lunch',
  'dinner',
  'snack',
  'steamed',
  'roasted',
  'baked',
  'mashed',
  'sliced',
  'diced',
  'chopped',
  'cooked',
  'boiled',
  'warm',
  'fresh',
  'plain',
  'unsalted',
  'homemade',
  'soft',
  'tiny',
]);

/**
 * Parses a plain-text meal description completely offline ($0 cost).
 */
export function parseMealOffline(text: string): OfflineParseResult {
  const lower = text.toLowerCase();
  const consumed = new Array<boolean>(lower.length).fill(false);

  const ingredientMappings: Record<string, CategoryId[]> = {};
  const categoriesHitSet = new Set<CategoryId>();
  const parsedIngredientsSet = new Set<string>();

  for (const rule of SORTED_ALIAS_RULES) {
    rule.regex.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = rule.regex.exec(lower)) !== null) {
      const start = match.index;
      const end = start + match[0].length;

      let overlaps = false;
      for (let i = start; i < end; i++) {
        if (consumed[i]) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      for (let i = start; i < end; i++) {
        consumed[i] = true;
      }

      const canonical = normalizeIngredient(rule.entry.canonical);
      parsedIngredientsSet.add(canonical);

      if (!ingredientMappings[canonical]) {
        ingredientMappings[canonical] = [];
      }
      for (const cat of rule.entry.categories) {
        categoriesHitSet.add(cat);
        if (!ingredientMappings[canonical].includes(cat)) {
          ingredientMappings[canonical].push(cat);
        }
      }
    }
  }

  // Collect remaining unmatched text segments so unusual foods aren't lost silently
  let remainder = '';
  for (let i = 0; i < lower.length; i++) {
    remainder += consumed[i] ? ',' : lower[i];
  }

  const unmatchedTerms: string[] = [];
  const rawSegments = remainder
    .split(/[,;&+/.\n]|\b(?:and|with|on|in|over|plus)\b/gi)
    .map((seg) =>
      seg
        .replace(/[^a-z\s-]/gi, ' ')
        .trim()
        .split(/\s+/)
        .filter((w) => w.length > 1 && !FILLER_WORDS.has(w))
        .join(' ')
    )
    .filter((seg) => seg.length >= 2);

  for (const seg of rawSegments) {
    const normalized = normalizeIngredient(seg);
    if (!normalized || parsedIngredientsSet.has(normalized)) continue;
    unmatchedTerms.push(normalized);
    parsedIngredientsSet.add(normalized);
    ingredientMappings[normalized] = [];
  }

  return {
    parsed_ingredients: Array.from(parsedIngredientsSet),
    categories_hit: Array.from(categoriesHitSet),
    ingredient_mappings: ingredientMappings,
    unmatched_terms: unmatchedTerms,
  };
}
