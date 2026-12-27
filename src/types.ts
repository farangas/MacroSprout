export type CategoryType = 'Nutrient' | 'Allergen';

export type CategoryId =
  | 'Protein'
  | 'Iron'
  | 'B12'
  | 'Vitamin C'
  | 'Omega-3'
  | 'Peanut'
  | 'Tree Nuts'
  | 'Egg'
  | 'Shellfish'
  | 'Fish'
  | 'Soy'
  | 'Wheat'
  | 'Sesame'
  | 'Dairy';

export type ParseSource = 'offline' | 'manual' | 'byok_ai';

export interface Meal {
  id: string;
  /** Local calendar date in YYYY-MM-DD format */
  date: string;
  raw_text: string;
  parsed_ingredients: string[];
  categories_hit: CategoryId[];
  ingredient_mappings: Record<string, CategoryId[]>;
  parseSource: ParseSource;
  createdAt: string;
  updatedAt?: string;
}

export interface AppSettings {
  disclaimerAcceptedAt: string | null;
  /** Parent-customizable personal reminder intervals in days */
  customIntervals: Partial<Record<CategoryId, number>>;
  /** Optional user-supplied Gemini API key stored strictly on-device */
  byokApiKey: string;
  byokModel: string;
}

export interface CategoryItem {
  id: CategoryId;
  name: string;
  type: CategoryType;
  /** Editable default cadence in days for personal journaling (not medical advice) */
  defaultIntervalDays: number;
  examples: string[];
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'Protein',
    name: 'Protein',
    type: 'Nutrient',
    defaultIntervalDays: 1,
    examples: ['Tofu', 'Lentils', 'Beans', 'Eggs', 'Yogurt', 'Chicken', 'Beef', 'Fish', 'Quinoa', 'Chickpeas', 'Ricotta', 'Cheese', 'Peas', 'Hummus'],
  },
  {
    id: 'Iron',
    name: 'Iron',
    type: 'Nutrient',
    defaultIntervalDays: 1,
    examples: ['Spinach', 'Tofu', 'Lentils', 'Fortified Cereal', 'Pumpkin Seeds', 'Beans', 'Beef', 'Egg Yolk', 'Broccoli', 'Kale', 'Chickpeas', 'Chia Seeds', 'Oats'],
  },
  {
    id: 'B12',
    name: 'B12',
    type: 'Nutrient',
    defaultIntervalDays: 2,
    examples: ['Eggs', 'Cheese', 'Milk', 'Nutritional Yeast', 'Fortified Soy Milk', 'Beef', 'Salmon', 'Tuna', 'Yogurt', 'Ricotta', 'Cottage Cheese'],
  },
  {
    id: 'Vitamin C',
    name: 'Vitamin C',
    type: 'Nutrient',
    defaultIntervalDays: 1,
    examples: ['Oranges', 'Strawberries', 'Bell Peppers', 'Broccoli', 'Tomatoes', 'Cherry Tomatoes', 'Kiwi', 'Mango', 'Potatoes', 'Butternut Squash', 'Blueberries', 'Raspberries', 'Papaya', 'Brussels Sprouts'],
  },
  {
    id: 'Omega-3',
    name: 'Omega-3',
    type: 'Nutrient',
    defaultIntervalDays: 3,
    examples: ['Chia Seeds', 'Flaxseeds', 'Walnuts', 'Algae Oil', 'Salmon', 'Sardines', 'Mackerel', 'Canola Oil', 'Hemp Seeds'],
  },
  {
    id: 'Peanut',
    name: 'Peanut',
    type: 'Allergen',
    defaultIntervalDays: 7,
    examples: ['Peanut Butter', 'Peanut Flour', 'Peanut Powder', 'Peanut Puffs'],
  },
  {
    id: 'Tree Nuts',
    name: 'Tree Nuts',
    type: 'Allergen',
    defaultIntervalDays: 7,
    examples: ['Almond Butter', 'Cashew Butter', 'Walnut Butter', 'Hazelnuts', 'Pistachios', 'Pecans', 'Pesto (Pine Nuts)'],
  },
  {
    id: 'Egg',
    name: 'Egg',
    type: 'Allergen',
    defaultIntervalDays: 7,
    examples: ['Scrambled Egg', 'Hard Boiled Egg', 'Egg in Pancakes', 'Omelette', 'Egg Yolk', 'French Toast'],
  },
  {
    id: 'Shellfish',
    name: 'Shellfish',
    type: 'Allergen',
    defaultIntervalDays: 7,
    examples: ['Shrimp', 'Crab', 'Lobster', 'Mussels', 'Clams', 'Scallops'],
  },
  {
    id: 'Fish',
    name: 'Fish',
    type: 'Allergen',
    defaultIntervalDays: 7,
    examples: ['Salmon', 'Cod', 'Tuna', 'Sardines', 'Mackerel', 'Trout', 'Haddock', 'Tilapia'],
  },
  {
    id: 'Soy',
    name: 'Soy',
    type: 'Allergen',
    defaultIntervalDays: 7,
    examples: ['Tofu', 'Edamame', 'Soy Milk', 'Tempeh', 'Soy Sauce', 'Miso'],
  },
  {
    id: 'Wheat',
    name: 'Wheat',
    type: 'Allergen',
    defaultIntervalDays: 7,
    examples: ['Bread', 'Toast', 'Pasta', 'Couscous', 'Bulgur', 'Semolina', 'Crackers', 'Pancakes'],
  },
  {
    id: 'Sesame',
    name: 'Sesame',
    type: 'Allergen',
    defaultIntervalDays: 7,
    examples: ['Tahini', 'Sesame Seeds', 'Hummus', 'Sesame Oil'],
  },
  {
    id: 'Dairy',
    name: 'Dairy',
    type: 'Allergen',
    defaultIntervalDays: 7,
    examples: ['Cheese', 'Yogurt', 'Whole Milk', 'Butter', 'Ricotta', 'Cottage Cheese', 'Cream Cheese', 'Kefir'],
  },
];

export const VALID_CATEGORY_IDS: ReadonlySet<CategoryId> = new Set(
  CATEGORIES.map((c) => c.id)
);

export const DEFAULT_SETTINGS: AppSettings = {
  disclaimerAcceptedAt: null,
  customIntervals: {},
  byokApiKey: '',
  byokModel: 'gemini-2.5-flash-lite',
};
