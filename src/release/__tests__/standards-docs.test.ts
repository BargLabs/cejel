// S0 (operator, 16 Dec 2026): docs/release-certificate.md carries the SLSA Source Track mapping.
// The docs table and the certificate's table (src/release/standards.ts) must say the same thing,
// and neither may state a level or claim that a requirement is met.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { RELEASE_STANDARDS_MAPPING } from '../standards.js';

const docs = readFileSync(join(process.cwd(), 'docs', 'release-certificate.md'), 'utf8');

function docsTable(): Map<string, string[]> {
  const start = docs.indexOf('<!-- release-standards-mapping:start -->');
  const end = docs.indexOf('<!-- release-standards-mapping:end -->');
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  const rows = new Map<string, string[]>();
  for (const line of docs.slice(start, end).split('\n')) {
    const m = /^\| `([a-z_]+)` \| (.+) \|$/.exec(line);
    if (!m) continue;
    const reqs = m[2] === 'none mapped' ? [] : (m[2] as string).split('; ');
    rows.set(m[1] as string, reqs);
  }
  return rows;
}

describe('the docs carry the same SLSA Source Track mapping as the certificate', () => {
  it('every gate check, with the same requirements in the same order', () => {
    const fromDocs = docsTable();
    const fromCode = new Map(Object.entries(RELEASE_STANDARDS_MAPPING).map(([id, reqs]) => [id, reqs.map((r) => r.requirement)]));
    expect(fromDocs).toEqual(fromCode);
  });

  it('the section states no level and no claim that a requirement is met', () => {
    const start = docs.indexOf('## Standards mapping: SLSA Source Track');
    const section = docs.slice(start, docs.indexOf('\n## ', start + 1));
    expect(section).toContain('no SLSA level is stated');
    expect(section).not.toMatch(/\bLevel\s*\d/i);
    expect(section).not.toMatch(/\bL\d\b/);
    expect(section).not.toMatch(/\b(?:compliant|compliance|certified|verified)\b/i);
  });
});
