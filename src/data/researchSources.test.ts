import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES } from '../types.ts';
import {
  CATEGORY_RESEARCH,
  OFFICIAL_SOURCES,
  getCategorySources,
} from './researchSources.ts';

test('every tracked category has verified NL/DE research summary and valid https links', () => {
  for (const cat of CATEGORIES) {
    const info = CATEGORY_RESEARCH[cat.id];
    assert.ok(info, `Missing research summary for ${cat.id}`);
    assert.ok(info.summary.length > 40, `Summary too short for ${cat.id}`);
    const sources = getCategorySources(cat.id);
    assert.ok(sources.length >= 2, `Expected at least 2 sources for ${cat.id}`);
    for (const src of sources) {
      assert.ok(src.url.startsWith('https://'), `Invalid URL for ${src.id}: ${src.url}`);
      assert.ok(src.country === 'NL' || src.country === 'DE');
    }
  }
});

test('all official source URLs belong to authoritative Dutch or German domains', () => {
  const allowedDomains = [
    'www.voedingscentrum.nl',
    'www.nvk.nl',
    'www.thuisarts.nl',
    'www.gesund-ins-leben.de',
    'archiv.dgaki.de',
  ];
  for (const src of Object.values(OFFICIAL_SOURCES)) {
    const host = new URL(src.url).hostname;
    assert.ok(
      allowedDomains.includes(host),
      `Unexpected source domain for ${src.id}: ${host}`
    );
  }
});
