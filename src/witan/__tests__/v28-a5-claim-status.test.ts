import { readFileSync, rmSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { scoreRepoWithPublicCejel } from '../public-scan.js';
import { WITAN_RUBRIC_VERSION_V17, WITAN_RUBRIC_VERSION_V27, WITAN_RUBRIC_VERSION_V28 } from '../rubric-version.js';
import type { WitanReport } from '../schemas.js';
import {
  V28_A5_COPY_FIXTURES,
  V28_A5_FALSE_POSITIVE_FIXTURES,
  V28_A5_FIRST_READING_FIXTURES,
  V28_A5_FIXTURES,
  V28_A5_GENUINE_FIXTURES,
  V28_A5_NOT_RECONCILING_FIXTURES,
  V28_A5_ZERO_FIXTURES,
  buildV28A5Fixture,
} from './fixtures/v28-a5-claim-status-fixtures.js';
import { projectV28A5Pin, type V28A5Pin } from './v28-a5-pins.js';

// goal_cejel_v28_a5_claim_status_reading_2026-11-20 (operator ruling 50, 20 Nov) credited, under
// v28, a claim source whose section or table states status. goal_cejel_v28_a5_claim_status_tightening_2026-12-09
// (operator rulings of 9 Dec) narrows it: a passage earns credit only where it ties a first-party
// claim and a complete outcome to evidence in the repository, by a named test, a recorded result or
// an enforcing guard; each distinct record counts once across copies and translations. Every other
// rubric reads A5 as on origin/main, and no v28 score rises above main's v28.

const CLAIM_FINDING = /no dedicated claim-reality report artifact/;
const RECORD_LABEL = /^Claim ".+" (?:checked by test|has a recorded result in|enforced at) /;
const FIRST_READING_LABEL = /^Claim status (?:section|table)/;

const MAIN_PINS = JSON.parse(
  readFileSync(new URL('./fixtures/v28-a5-claim-status-main-pins.json', import.meta.url), 'utf8'),
) as Record<string, Record<'v17' | 'v27' | 'v28', V28A5Pin>>;

const dirs = new Map<string, string>();
const reports = new Map<string, WitanReport>();

function score(name: string, rubricVersion: string): WitanReport {
  const key = `${name}\0${rubricVersion}`;
  const cached = reports.get(key);
  if (cached) return cached;
  const report = scoreRepoWithPublicCejel({
    repoPath: dirs.get(name) as string,
    productSlug: 'synthetic-v28-a5',
    productDisplayName: 'Synthetic v28 A5',
    generatedAt: '2026-11-21T00:00:00.000Z',
    rubricVersion,
    ingestPatterns: [],
    autoDiscoverIngest: false,
  });
  reports.set(key, report);
  return report;
}

const a5 = (name: string, rubricVersion: string) => {
  const criterion = score(name, rubricVersion).criteria.find(({ id }) => id === 'A5');
  if (!criterion) throw new Error(`${name}: no A5 under ${rubricVersion}`);
  return criterion;
};
const claimFinding = (name: string, rubricVersion: string) =>
  a5(name, rubricVersion).findings.find(({ summary }) => CLAIM_FINDING.test(summary));
const recordCitations = (name: string, rubricVersion: string) =>
  a5(name, rubricVersion).evidence.filter(({ label }) => RECORD_LABEL.test(label));
const firstReadingCitations = (name: string, rubricVersion: string) =>
  a5(name, rubricVersion).evidence.filter(({ label }) => FIRST_READING_LABEL.test(label));
const depth = (name: string, rubricVersion: string) =>
  a5(name, rubricVersion).metrics?.find(({ name: metric }) => metric === 'reconciliation_artifact_depth')?.value;

beforeAll(() => {
  for (const fixture of V28_A5_FIXTURES) dirs.set(fixture.name, buildV28A5Fixture(fixture));
}, 120_000);

afterAll(() => {
  for (const dir of dirs.values()) rmSync(dir, { recursive: true, force: true });
});

/** Where each genuine fixture's one counted record is cited, and by which connection. */
const CITED: Readonly<Record<string, { path: string; line: number; connection: RegExp }>> = {
  'v28a5-genuine-claim-outcome-evidence-table': {
    path: 'README.md',
    line: 13,
    connection: /^Claim "Windows paths" checked by test "test_windows_paths" in tests\/test_paths\.py$/,
  },
  'v28a5-genuine-project-column': {
    path: 'README.md',
    line: 13,
    connection: /^Claim "Sync" checked by test "test_linux_sync" in tests\/test_sync\.py$/,
  },
  'v28a5-genuine-limitation-guard': {
    path: 'README.md',
    line: 11,
    connection: /^Claim "Streaming uploads" enforced at src\/upload\/guard\.ts#L10-L14$/,
  },
  'v28a5-genuine-recorded-result': {
    path: 'README.md',
    line: 11,
    connection: /^Claim "Cold start" has a recorded result in bench\/results\/startup\.json#\/cold_start$/,
  },
  'v28a5-genuine-heading-corroborated-by-origin': {
    path: 'README.md',
    line: 9,
    connection: /^Claim "Windows paths" checked by test "test_windows_paths" in tests\/test_paths\.py$/,
  },
};

describe('v28 A5: the four false-positive shapes earn zero and the finding stays', () => {
  for (const { name } of V28_A5_FALSE_POSITIVE_FIXTURES) {
    it(`${name}: no record, the finding fires under v28 as under v27, and A5 is v27's`, () => {
      expect(MAIN_PINS[name]?.v28.a5.findings.some(({ summary }) => CLAIM_FINDING.test(summary)), 'main credited it').toBe(false);
      expect(claimFinding(name, WITAN_RUBRIC_VERSION_V28)).toBeDefined();
      expect(recordCitations(name, WITAN_RUBRIC_VERSION_V28)).toEqual([]);
      expect(firstReadingCitations(name, WITAN_RUBRIC_VERSION_V28)).toEqual([]);
      expect(depth(name, WITAN_RUBRIC_VERSION_V28)).toBe(0);
      expect(a5(name, WITAN_RUBRIC_VERSION_V28)).toEqual(a5(name, WITAN_RUBRIC_VERSION_V27));
    });
  }
});

describe('v28 A5: candidates that earn zero', () => {
  for (const { name } of [...V28_A5_ZERO_FIXTURES, ...V28_A5_FIRST_READING_FIXTURES]) {
    it(`${name}: no record, the finding fires under v28 as under v27, and A5 is v27's`, () => {
      expect(claimFinding(name, WITAN_RUBRIC_VERSION_V28)).toBeDefined();
      expect(recordCitations(name, WITAN_RUBRIC_VERSION_V28)).toEqual([]);
      expect(firstReadingCitations(name, WITAN_RUBRIC_VERSION_V28)).toEqual([]);
      expect(a5(name, WITAN_RUBRIC_VERSION_V28)).toEqual(a5(name, WITAN_RUBRIC_VERSION_V27));
    });
  }

  it('every zero-candidate fixture was credited by main, so each one tests a narrowing', () => {
    const notCredited = V28_A5_ZERO_FIXTURES.map(({ name }) => name).filter((name) =>
      MAIN_PINS[name]?.v28.a5.findings.some(({ summary }) => CLAIM_FINDING.test(summary)),
    );
    expect(notCredited).toEqual([]);
  });
});

describe('v28 A5: genuine reconciliation earns credit', () => {
  for (const { name } of V28_A5_GENUINE_FIXTURES) {
    it(`${name}: no finding under v28, one record cited at its first validated entry`, () => {
      const cited = CITED[name] as { path: string; line: number; connection: RegExp };
      expect(claimFinding(name, WITAN_RUBRIC_VERSION_V28)).toBeUndefined();
      const citations = recordCitations(name, WITAN_RUBRIC_VERSION_V28);
      expect(citations, JSON.stringify(a5(name, WITAN_RUBRIC_VERSION_V28).evidence)).toEqual([
        expect.objectContaining({ kind: 'claim_reconciliation', path: cited.path, line: cited.line }),
      ]);
      expect(citations[0]?.label).toMatch(cited.connection);
      expect(firstReadingCitations(name, WITAN_RUBRIC_VERSION_V28)).toEqual([]);
    });
    it(`${name}: reconciliation_artifact_depth counts the record under v28 only, and A5 rises above v27`, () => {
      expect(depth(name, WITAN_RUBRIC_VERSION_V27)).toBe(0);
      expect(depth(name, WITAN_RUBRIC_VERSION_V28)).toBe(1);
      expect(a5(name, WITAN_RUBRIC_VERSION_V28).score).toBeGreaterThan(a5(name, WITAN_RUBRIC_VERSION_V27).score as number);
    });
  }
});

/** How many records each copy fixture counts under v28. */
const COPY_DEPTH: Readonly<Record<string, number>> = {
  'v28a5copy-readme-with-eight-mirrors': 1,
  'v28a5copy-mirror-omits-a-row': 1,
  'v28a5copy-mirror-adds-a-test': 2,
  'v28a5copy-two-independent-sources': 2,
  'v28a5copy-four-independent-records': 4,
  'v28a5copy-three-independent-records': 3,
};

describe('v28 A5: records, copies and translations', () => {
  for (const { name } of V28_A5_COPY_FIXTURES) {
    it(`${name}: counts ${COPY_DEPTH[name]} record(s), each cited once`, () => {
      expect(depth(name, WITAN_RUBRIC_VERSION_V28)).toBe(COPY_DEPTH[name]);
      expect(recordCitations(name, WITAN_RUBRIC_VERSION_V28)).toHaveLength(COPY_DEPTH[name] as number);
      expect(claimFinding(name, WITAN_RUBRIC_VERSION_V28)).toBeUndefined();
    });
  }

  it('the eight mirrors add nothing: the one record is the README, cited at its first row', () => {
    expect(recordCitations('v28a5copy-readme-with-eight-mirrors', WITAN_RUBRIC_VERSION_V28)).toEqual([
      expect.objectContaining({ path: 'README.md', line: 13 }),
    ]);
  });

  it('the mirror that adds a test is the second record, cited at its first validated entry', () => {
    expect(recordCitations('v28a5copy-mirror-adds-a-test', WITAN_RUBRIC_VERSION_V28)).toEqual([
      expect.objectContaining({ path: 'README.md', line: 13 }),
      expect.objectContaining({ path: 'docs/README.fr.md', line: 11 }),
    ]);
  });

  it('four records count 4 against a maximum of 3, and A5 scores as three records do', () => {
    const four = a5('v28a5copy-four-independent-records', WITAN_RUBRIC_VERSION_V28);
    const three = a5('v28a5copy-three-independent-records', WITAN_RUBRIC_VERSION_V28);
    expect(four.metrics?.find(({ name }) => name === 'reconciliation_artifact_depth')).toEqual(
      expect.objectContaining({ value: 4, max: 3 }),
    );
    expect(four.score).toBe(three.score);
    expect(score('v28a5copy-four-independent-records', WITAN_RUBRIC_VERSION_V28).overallScore).toBe(
      score('v28a5copy-three-independent-records', WITAN_RUBRIC_VERSION_V28).overallScore,
    );
  });
});

describe('v28 A5: other rubrics read as on origin/main, and v28 only narrows', () => {
  it('every fixture is pinned', () => {
    expect(Object.keys(MAIN_PINS).sort()).toEqual(V28_A5_FIXTURES.map(({ name }) => name).sort());
  });

  for (const { name } of V28_A5_FIXTURES) {
    it(`${name}: v17 and v27 read A5 and score exactly as on origin/main`, () => {
      const pins = MAIN_PINS[name] as Record<'v17' | 'v27' | 'v28', V28A5Pin>;
      expect(projectV28A5Pin(score(name, WITAN_RUBRIC_VERSION_V17))).toEqual(pins.v17);
      expect(projectV28A5Pin(score(name, WITAN_RUBRIC_VERSION_V27))).toEqual(pins.v27);
    });

    it(`${name}: no v28 score rises above v28 on origin/main`, () => {
      const pin = (MAIN_PINS[name] as Record<'v28', V28A5Pin>).v28;
      const now = projectV28A5Pin(score(name, WITAN_RUBRIC_VERSION_V28));
      const rises: string[] = [];
      const above = (after: number | null, before: number | null) =>
        typeof after === 'number' && (before === null || after > before);
      if (above(now.overallScore, pin.overallScore)) rises.push('overallScore');
      if (above(now.codeTrustScore, pin.codeTrustScore)) rises.push('codeTrustScore');
      if (above(now.processTrustScore, pin.processTrustScore)) rises.push('processTrustScore');
      if (above(now.a5.score, pin.a5.score)) rises.push('A5');
      const depthNow = now.a5.metrics.find(({ name: metric }) => metric === 'reconciliation_artifact_depth')?.value ?? 0;
      const depthMain = pin.a5.metrics.find(({ name: metric }) => metric === 'reconciliation_artifact_depth')?.value ?? 0;
      if (depthNow > depthMain) rises.push('reconciliation_artifact_depth');
      const findingMain = pin.a5.findings.some(({ summary }) => CLAIM_FINDING.test(summary));
      const findingNow = now.a5.findings.some(({ summary }) => CLAIM_FINDING.test(summary));
      if (findingMain && !findingNow) rises.push('claim-reconciliation finding withdrawn');
      expect(rises).toEqual([]);
    });
  }

  for (const { name } of V28_A5_NOT_RECONCILING_FIXTURES) {
    it(`${name}: v27 and v17 make the finding and cite no record`, () => {
      for (const rubricVersion of [WITAN_RUBRIC_VERSION_V27, WITAN_RUBRIC_VERSION_V17]) {
        expect(claimFinding(name, rubricVersion), rubricVersion).toBeDefined();
        expect(recordCitations(name, rubricVersion), rubricVersion).toEqual([]);
      }
    });
  }
});
