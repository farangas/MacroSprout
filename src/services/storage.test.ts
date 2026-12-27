import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createBackupJson,
  createMealsCsv,
  parseBackupJson,
  sortMealsDescending,
} from './storage.ts';
import type { AppSettings, Meal } from '../types.ts';

const sampleMeals: Meal[] = [
  {
    id: 'meal-1',
    date: '2026-12-20',
    raw_text: 'Oatmeal with almond milk and chia seeds',
    parsed_ingredients: ['oats', 'almond milk', 'chia seed'],
    categories_hit: ['Iron', 'Tree Nuts', 'Omega-3'],
    ingredient_mappings: {
      oats: ['Iron'],
      'almond milk': ['Tree Nuts'],
      'chia seed': ['Omega-3', 'Iron'],
    },
    parseSource: 'offline',
    createdAt: '2026-12-20T08:00:00.000Z',
  },
  {
    id: 'meal-2',
    date: '2026-12-21',
    raw_text: '=SUM(A1:A2) Hummus and pita',
    parsed_ingredients: ['hummus', 'bread'],
    categories_hit: ['Protein', 'Iron', 'Sesame', 'Wheat'],
    ingredient_mappings: {
      hummus: ['Protein', 'Iron', 'Sesame'],
      bread: ['Wheat'],
    },
    parseSource: 'offline',
    createdAt: '2026-12-21T12:00:00.000Z',
  },
];

const sampleSettings: AppSettings = {
  disclaimerAcceptedAt: '2026-12-20T07:00:00.000Z',
  customIntervals: { Peanut: 5 },
  byokApiKey: 'AIza-secret-should-never-export',
  byokModel: 'gemini-2.5-flash-lite',
};

test('createBackupJson omits BYOK API key and round-trips meals and intervals', () => {
  const json = createBackupJson(sampleMeals, sampleSettings);
  assert.ok(!json.includes('AIza-secret-should-never-export'), 'Backup must never include BYOK API key');

  const restored = parseBackupJson(json);
  assert.equal(restored.meals.length, 2);
  assert.equal(restored.meals[0].id, 'meal-2');
  assert.equal(restored.customIntervals.Peanut, 5);
});

test('createMealsCsv neutralizes spreadsheet formula injection', () => {
  const csv = createMealsCsv(sampleMeals);
  assert.ok(csv.includes('"\'=SUM(A1:A2) Hummus and pita"'), 'Leading = must be escaped in CSV');
  assert.ok(csv.startsWith('Date,Meal Entry,Tags,Ingredients'));
});

test('sortMealsDescending orders newest calendar dates first', () => {
  const sorted = sortMealsDescending(sampleMeals);
  assert.equal(sorted[0].date, '2026-12-21');
  assert.equal(sorted[1].date, '2026-12-20');
});
