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

// The names SLSA v1.2's Source Track requirements page uses, read in full on 2 January 2027:
// two requirements, and two of the named parts of Two-party review. The certificate says its
// requirements are as named on that page, so a name of our own making would be a false statement.
const NAMES_ON_THE_PAGE = new Set([
  'Continuous technical controls',
  'Two-party review',
  'Two-party review (final revision approved)',
  'Two-party review (trusted robot contributions)',
]);

describe('the docs carry the same SLSA Source Track mapping as the certificate', () => {
  it('every requirement carries the name the Source Track page gives it', () => {
    const used = new Set(Object.values(RELEASE_STANDARDS_MAPPING).flatMap((reqs) => reqs.map((r) => r.requirement)));
    expect(used).toEqual(NAMES_ON_THE_PAGE);
  });

  it('says one reading is not continuous enforcement', () => {
    const row = RELEASE_STANDARDS_MAPPING.gate_files_owned?.[0];
    expect(row?.evidence).toContain('one reading, at one time');
  });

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
