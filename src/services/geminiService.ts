import { VALID_CATEGORY_IDS, type CategoryId } from '../types.ts';
import { normalizeIngredient } from './offlineParser.ts';

export interface ByokParseResult {
  parsed_ingredients: string[];
  categories_hit: CategoryId[];
  ingredient_mappings: Record<string, CategoryId[]>;
}

interface GeminiMappingItem {
  ingredient: string;
  categories: string[];
}

interface RawGeminiParse {
  parsed_ingredients?: string[];
  categories_hit?: string[];
  ingredient_mappings?: GeminiMappingItem[];
}

const ALLOWED_CATEGORY_LIST = Array.from(VALID_CATEGORY_IDS).join('", "');

/**
 * Optional Bring-Your-Own-Key (BYOK) Gemini parser.
 * Uses the user's own locally stored API key directly from the device via REST fetch
 * (no developer server, no bundled API key, and strictly NO medical or dietary advice).
 */
export async function parseMealWithByokGemini(
  text: string,
  apiKey: string,
  model: string = 'gemini-2.5-flash-lite'
): Promise<ByokParseResult> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error('Add your personal Gemini API key in Settings to use AI parsing.');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': trimmedKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [
          {
            text: `You are a neutral food-label classifier for a personal meal journal.
Never provide medical, pediatric, dietary, or nutritional advice.
Return ONLY valid JSON matching the schema.
Allowed category names (use exact spelling only): "${ALLOWED_CATEGORY_LIST}".
Map each distinct ingredient in the meal text to any matching allowed categories (or an empty array if none apply).`,
          },
        ],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: `Classify ingredients in this meal journal entry: "${text}"` }],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        maxOutputTokens: 450,
        temperature: 0.1,
        responseSchema: {
          type: 'OBJECT',
          properties: {
            parsed_ingredients: {
              type: 'ARRAY',
              items: { type: 'STRING' },
            },
            categories_hit: {
              type: 'ARRAY',
              items: { type: 'STRING' },
            },
            ingredient_mappings: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  ingredient: { type: 'STRING' },
                  categories: {
                    type: 'ARRAY',
                    items: { type: 'STRING' },
                  },
                },
                required: ['ingredient', 'categories'],
              },
            },
          },
          required: ['parsed_ingredients', 'categories_hit', 'ingredient_mappings'],
        },
      },
    }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new Error('Your Gemini API key was rejected. Check the key in Settings.');
    }
    if (response.status === 429) {
      throw new Error('Gemini API rate limit reached on your key. You can still log meals offline.');
    }
    throw new Error(`Gemini request failed (${response.status})${errBody ? ': check your API key and model name.' : '.'}`);
  }

  const payload = await response.json();
  const rawText: string | undefined = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty response. Try offline parsing instead.');
  }

  let cleaned = rawText.trim();
  if (cleaned.startsWith('```json')) cleaned = cleaned.slice(7);
  else if (cleaned.startsWith('```')) cleaned = cleaned.slice(3);
  if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, -3);
  cleaned = cleaned.trim();

  const parsed = JSON.parse(cleaned) as RawGeminiParse;

  const ingredientMappings: Record<string, CategoryId[]> = {};
  const categoriesHitSet = new Set<CategoryId>();
  const ingredientsSet = new Set<string>();

  if (Array.isArray(parsed.ingredient_mappings)) {
    for (const item of parsed.ingredient_mappings) {
      if (!item || typeof item.ingredient !== 'string') continue;
      const key = normalizeIngredient(item.ingredient);
      if (!key) continue;
      ingredientsSet.add(key);

      const validCats = (Array.isArray(item.categories) ? item.categories : []).filter(
        (c): c is CategoryId => VALID_CATEGORY_IDS.has(c as CategoryId)
      );
      ingredientMappings[key] = Array.from(new Set(validCats));
      validCats.forEach((c) => categoriesHitSet.add(c));
    }
  }

  if (Array.isArray(parsed.parsed_ingredients)) {
    for (const ing of parsed.parsed_ingredients) {
      if (typeof ing !== 'string') continue;
      const key = normalizeIngredient(ing);
      if (!key) continue;
      ingredientsSet.add(key);
      if (!ingredientMappings[key]) ingredientMappings[key] = [];
    }
  }

  if (Array.isArray(parsed.categories_hit)) {
    for (const cat of parsed.categories_hit) {
      if (VALID_CATEGORY_IDS.has(cat as CategoryId)) {
        categoriesHitSet.add(cat as CategoryId);
      }
    }
  }

  return {
    parsed_ingredients: Array.from(ingredientsSet),
    categories_hit: Array.from(categoriesHitSet),
    ingredient_mappings: ingredientMappings,
  };
}
