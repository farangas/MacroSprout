import {
  DEFAULT_SETTINGS,
  VALID_CATEGORY_IDS,
  type AppSettings,
  type CategoryId,
  type Meal,
} from '../types.ts';

const MEALS_STORAGE_KEY = 'macrosprout_meals_v1';
const SETTINGS_STORAGE_KEY = 'macrosprout_settings_v1';

export interface MacroSproutBackup {
  app: 'MacroSprout';
  schemaVersion: 1;
  exportedAt: string;
  meals: Meal[];
  customIntervals: Partial<Record<CategoryId, number>>;
}

function isValidDateString(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function sanitizeMeal(raw: unknown): Meal | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  if (typeof item.raw_text !== 'string' || !item.raw_text.trim()) return null;
  if (!isValidDateString(item.date)) return null;

  const categories = Array.isArray(item.categories_hit)
    ? item.categories_hit.filter((c): c is CategoryId => VALID_CATEGORY_IDS.has(c as CategoryId))
    : [];

  const parsedIngredients = Array.isArray(item.parsed_ingredients)
    ? item.parsed_ingredients.filter((i): i is string => typeof i === 'string' && i.trim().length > 0)
    : [];

  const mappings: Record<string, CategoryId[]> = {};
  if (item.ingredient_mappings && typeof item.ingredient_mappings === 'object') {
    for (const [k, v] of Object.entries(item.ingredient_mappings as Record<string, unknown>)) {
      if (!k.trim() || !Array.isArray(v)) continue;
      mappings[k] = v.filter((c): c is CategoryId => VALID_CATEGORY_IDS.has(c as CategoryId));
    }
  }

  const parseSource =
    item.parseSource === 'byok_ai' || item.parseSource === 'manual' ? item.parseSource : 'offline';

  return {
    id: typeof item.id === 'string' && item.id ? item.id : crypto.randomUUID(),
    date: item.date,
    raw_text: item.raw_text.trim(),
    parsed_ingredients: parsedIngredients,
    categories_hit: Array.from(new Set(categories)),
    ingredient_mappings: mappings,
    parseSource,
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
    updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : undefined,
  };
}

export function sortMealsDescending(meals: Meal[]): Meal[] {
  return [...meals].sort((a, b) => {
    const dateCompare = b.date.localeCompare(a.date);
    if (dateCompare !== 0) return dateCompare;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function loadMeals(): Meal[] {
  try {
    const raw = localStorage.getItem(MEALS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sortMealsDescending(
      parsed.map(sanitizeMeal).filter((m): m is Meal => m !== null)
    );
  } catch {
    return [];
  }
}

export function saveMeals(meals: Meal[]): void {
  localStorage.setItem(MEALS_STORAGE_KEY, JSON.stringify(sortMealsDescending(meals)));
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const customIntervals: Partial<Record<CategoryId, number>> = {};

    if (parsed.customIntervals && typeof parsed.customIntervals === 'object') {
      for (const [k, v] of Object.entries(parsed.customIntervals)) {
        if (VALID_CATEGORY_IDS.has(k as CategoryId) && typeof v === 'number' && v >= 1 && v <= 30) {
          customIntervals[k as CategoryId] = Math.round(v);
        }
      }
    }

    return {
      disclaimerAcceptedAt:
        typeof parsed.disclaimerAcceptedAt === 'string' ? parsed.disclaimerAcceptedAt : null,
      customIntervals,
      byokApiKey: typeof parsed.byokApiKey === 'string' ? parsed.byokApiKey : '',
      byokModel:
        typeof parsed.byokModel === 'string' && parsed.byokModel.trim()
          ? parsed.byokModel.trim()
          : DEFAULT_SETTINGS.byokModel,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

export function clearAllLocalData(): void {
  localStorage.removeItem(MEALS_STORAGE_KEY);
  localStorage.removeItem(SETTINGS_STORAGE_KEY);
}

/**
 * Exports a portable JSON backup. Intentionally omits any locally stored BYOK API key
 * so users never accidentally share credentials when backing up meal logs.
 */
export function createBackupJson(meals: Meal[], settings: AppSettings): string {
  const backup: MacroSproutBackup = {
    app: 'MacroSprout',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    meals: sortMealsDescending(meals),
    customIntervals: settings.customIntervals,
  };
  return JSON.stringify(backup, null, 2);
}

export function parseBackupJson(jsonText: string): {
  meals: Meal[];
  customIntervals: Partial<Record<CategoryId, number>>;
} {
  const parsed = JSON.parse(jsonText) as Partial<MacroSproutBackup>;
  if (!parsed || !Array.isArray(parsed.meals)) {
    throw new Error('This file is not a valid MacroSprout backup.');
  }

  const meals = parsed.meals
    .map(sanitizeMeal)
    .filter((m): m is Meal => m !== null);

  const customIntervals: Partial<Record<CategoryId, number>> = {};
  if (parsed.customIntervals && typeof parsed.customIntervals === 'object') {
    for (const [k, v] of Object.entries(parsed.customIntervals)) {
      if (VALID_CATEGORY_IDS.has(k as CategoryId) && typeof v === 'number' && v >= 1 && v <= 30) {
        customIntervals[k as CategoryId] = Math.round(v);
      }
    }
  }

  return { meals: sortMealsDescending(meals), customIntervals };
}

function escapeCsvCell(value: string): string {
  // Prevent CSV formula injection when opened in Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function createMealsCsv(meals: Meal[]): string {
  const header = ['Date', 'Meal Entry', 'Tags', 'Ingredients'].join(',');
  const rows = sortMealsDescending(meals).map((meal) =>
    [
      escapeCsvCell(meal.date),
      escapeCsvCell(meal.raw_text),
      escapeCsvCell(meal.categories_hit.join('; ')),
      escapeCsvCell(meal.parsed_ingredients.join('; ')),
    ].join(',')
  );
  return [header, ...rows].join('\n');
}
