import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeIngredient, parseMealOffline } from './offlineParser.ts';

test('normalizeIngredient preserves invariant words ending in s', () => {
  assert.equal(normalizeIngredient('Hummus'), 'hummus');
  assert.equal(normalizeIngredient('Couscous'), 'couscous');
  assert.equal(normalizeIngredient('Asparagus'), 'asparagus');
  assert.equal(normalizeIngredient('Yoghurt'), 'yogurt');
  assert.equal(normalizeIngredient('Strawberries'), 'strawberry');
  assert.equal(normalizeIngredient('Tomatoes'), 'tomato');
});

test('peanut butter on toast does not falsely trigger Dairy', () => {
  const result = parseMealOffline('Peanut butter on toast');
  assert.ok(result.categories_hit.includes('Peanut'));
  assert.ok(result.categories_hit.includes('Wheat'));
  assert.ok(result.categories_hit.includes('Protein'));
  assert.ok(!result.categories_hit.includes('Dairy'), 'Peanut butter should not match Dairy');
});

test('almond milk with oats and chia seeds does not trigger Dairy', () => {
  const result = parseMealOffline('Oatmeal with almond milk and chia seeds');
  assert.ok(result.categories_hit.includes('Iron'));
  assert.ok(result.categories_hit.includes('Tree Nuts'));
  assert.ok(result.categories_hit.includes('Omega-3'));
  assert.ok(!result.categories_hit.includes('Dairy'), 'Almond milk should not match Dairy');
});

test('hummus, pita, and cherry tomatoes classifies accurately and keeps hummus spelling', () => {
  const result = parseMealOffline('Hummus and pita with cherry tomatoes');
  assert.ok(result.parsed_ingredients.includes('hummus'));
  assert.ok(result.categories_hit.includes('Sesame'));
  assert.ok(result.categories_hit.includes('Protein'));
  assert.ok(result.categories_hit.includes('Iron'));
  assert.ok(result.categories_hit.includes('Wheat'));
  assert.ok(result.categories_hit.includes('Vitamin C'));
});

test('scrambled egg with spinach, salmon, and yoghurt detects all expected categories', () => {
  const result = parseMealOffline('Scrambled egg with spinach, salmon, and yoghurt');
  for (const expected of ['Egg', 'Protein', 'B12', 'Iron', 'Vitamin C', 'Fish', 'Omega-3', 'Dairy'] as const) {
    assert.ok(result.categories_hit.includes(expected), `Missing ${expected}`);
  }
});

test('couscous with tofu and broccoli keeps couscous spelling and detects soy + wheat', () => {
  const result = parseMealOffline('Couscous with tofu and broccoli');
  assert.ok(result.parsed_ingredients.includes('couscous'));
  assert.ok(result.categories_hit.includes('Wheat'));
  assert.ok(result.categories_hit.includes('Soy'));
  assert.ok(result.categories_hit.includes('Protein'));
  assert.ok(result.categories_hit.includes('Iron'));
  assert.ok(result.categories_hit.includes('Vitamin C'));
});

test('unmatched novel foods are preserved in parsed_ingredients without crashing', () => {
  const result = parseMealOffline('Dragonfruit and buckwheat pancakes');
  assert.ok(result.parsed_ingredients.includes('dragonfruit'));
  assert.ok(result.unmatched_terms.includes('dragonfruit'));
  assert.ok(result.categories_hit.includes('Wheat'));
});
