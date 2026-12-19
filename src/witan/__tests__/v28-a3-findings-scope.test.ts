import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';

import { beforeAll, describe, expect, it } from 'vitest';

import { serializeWitanReport } from '../attestation.js';
import { scoreRepoWithPublicCejel } from '../public-scan.js';
import {
  WITAN_RUBRIC_VERSION_V17,
  WITAN_RUBRIC_VERSION_V20,
  WITAN_RUBRIC_VERSION_V27,
  WITAN_RUBRIC_VERSION_V28,
  WITAN_SELECTABLE_RUBRIC_VERSIONS,
} from '../rubric-version.js';
import type { WitanCriterionScore, WitanReport } from '../schemas.js';
import { buildFalseAssuranceFixture, type FalseAssuranceFixture } from './fixtures/false-assurance-fixtures.js';
import { V28_A3_SCOPE_FIXTURES } from './fixtures/v28-a3-findings-scope-fixtures.js';
import { v28Rises } from './v28-rises.js';

// goal_cejel_v28_a3_findings_scope_2026-12-09 (operator rulings of 9 Dec 2026). Three v28 A3
// readings are narrowed to what they establish, under v28 only:
//   A. the healthcheck info finding of v28's own item A is reported but no longer caps A3;
//   B. the health-route info finding fires only where the entrypoint's path is not a non-production
//      path and a run configuration in the tree names it, which the finding's criterion cites;
//   C. rollback_safety_depth admits a docs/ file only where it can be read as text, so a Git LFS
//      pointer to a binary docs/ file is never read and never makes A3 abstain.
// Every other rubric reads every fixture here exactly as main did before this change: the pins in
// fixtures/v28-a3-findings-scope-main-pins.json were captured from main 9e14d0bba's scoring code.

const V17 = WITAN_RUBRIC_VERSION_V17;
const V20 = WITAN_RUBRIC_VERSION_V20;
const V27 = WITAN_RUBRIC_VERSION_V27;
const V28 = WITAN_RUBRIC_VERSION_V28;
const OTHER_RUBRICS = WITAN_SELECTABLE_RUBRIC_VERSIONS.filter((version) => version !== V28);

const PINS_PATH = new URL('./fixtures/v28-a3-findings-scope-main-pins.json', import.meta.url);
const CAPTURE = process.env.V28_A3_FINDINGS_SCOPE_PINS;

const HEALTHCHECK = 'A runtime Dockerfile declares no active HEALTHCHECK instruction.';
const HEALTH_ROUTE = 'A production HTTP entrypoint handles requests directly but declares no health or readiness route.';
const RUN_CONFIGURATION_LABEL = /^Run configuration naming the production HTTP entrypoint /;

const dirs = new Map<string, string>();
const reports = new Map<string, WitanReport>();

function score(name: string, rubricVersion: string): WitanReport {
  const key = `${rubricVersion}/${name}`;
  const cached = reports.get(key);
  if (cached) return cached;
  const report = scoreRepoWithPublicCejel({
    repoPath: dirs.get(name) as string,
    productSlug: 'synthetic-v28-a3-findings-scope',
    productDisplayName: 'Synthetic v28 A3 findings scope',
    generatedAt: '2026-12-19T00:00:00.000Z',
    rubricVersion,
    ingestPatterns: [],
    autoDiscoverIngest: false,
  });
  reports.set(key, report);
  return report;
}

function criterion(name: string, rubricVersion: string, id: string): WitanCriterionScore {
  const found = score(name, rubricVersion).criteria.find((entry) => entry.id === id);
  if (!found) throw new Error(`${name}@${rubricVersion} has no ${id}`);
  return found;
}

const findings = (name: string, rubricVersion: string, summary: string) =>
  criterion(name, rubricVersion, 'A3').findings.filter((finding) => finding.summary === summary);

const runConfigurationCitations = (name: string) =>
  criterion(name, V28, 'A3')
    .evidence.filter(({ label }) => RUN_CONFIGURATION_LABEL.test(label))
    .map(({ path, line }) => [path, line]);

const metricValue = (name: string, rubricVersion: string, metric: string) =>
  criterion(name, rubricVersion, 'A3').metrics.find((entry) => entry.name === metric)?.value;

const sha256 = (text: string): string => createHash('sha256').update(text, 'utf8').digest('hex');

/** The serialized report with the scan directory written as <scan>, so a pin does not hold a temp path. */
function reportHash(name: string, rubricVersion: string): string {
  const dir = dirs.get(name) as string;
  const text = serializeWitanReport(score(name, rubricVersion)).split(realpathSync(dir)).join('<scan>').split(dir).join('<scan>');
  return sha256(text);
}

beforeAll(() => {
  // The builder reads only `name` and `commits`; its issue and purpose fields describe other cards.
  for (const fixture of V28_A3_SCOPE_FIXTURES) dirs.set(fixture.name, buildFalseAssuranceFixture(fixture as FalseAssuranceFixture));
}, 120_000);

describe('item A: the healthcheck finding is reported and never caps A3 under v28', () => {
  const name = 'v28-a3scope-a-uncovered-dockerfile-metrics-3-9';

  it('A3 metrics give 3.9 and the one runtime Dockerfile has no healthcheck: the finding is present, A3 is 3.9', () => {
    const fired = findings(name, V28, HEALTHCHECK);
    expect(fired.map(({ severity, evidence }) => [severity, evidence?.path])).toEqual([['info', 'Dockerfile']]);
    expect(criterion(name, V28, 'A3').score).toBe(3.9);
    expect(criterion(name, V28, 'A3').metrics).toEqual(criterion(name, V27, 'A3').metrics);
    expect(criterion(name, V27, 'A3').score).toBe(3.9);
  });

  it('the same repository under v20 is capped by v20 finding of the same summary, as on main', () => {
    expect(findings(name, V20, HEALTHCHECK)).toHaveLength(1);
    expect(criterion(name, V20, 'A3').score).toBe(3.4);
  });

  it('a v28 repository with a different info finding is still capped', () => {
    const capped = 'v28-a3scope-a-health-route-finding-still-caps';
    expect(findings(capped, V28, HEALTH_ROUTE)).toHaveLength(1);
    expect(criterion(capped, V17, 'A3').score).toBe(3.5);
    expect(criterion(capped, V28, 'A3').score).toBe(3.4);
  });
});

describe('item B: the health-route finding fires only where a run configuration names the entrypoint', () => {
  it('server/index.js run by the root package.json start script: the finding fires and cites the script line', () => {
    const name = 'v28-a3scope-b-root-start-script-names-entrypoint';
    expect(findings(name, V28, HEALTH_ROUTE).map(({ evidence }) => evidence?.path)).toEqual(['server/index.js']);
    expect(runConfigurationCitations(name)).toEqual([['package.json', 5]]);
  });

  it('the same file with no run configuration naming it: no finding', () => {
    const name = 'v28-a3scope-b-no-run-configuration';
    expect(findings(name, V28, HEALTH_ROUTE)).toEqual([]);
    expect(runConfigurationCitations(name)).toEqual([]);
  });

  it('mock-api/server.js run by mock-api/package.json: no finding, the path is non-production', () => {
    const name = 'v28-a3scope-b-mock-api-entrypoint';
    expect(findings(name, V28, HEALTH_ROUTE)).toEqual([]);
    expect(runConfigurationCitations(name)).toEqual([]);
  });

  it('web/server.mjs run by web/package.json, whose start script runs node on server.mjs: fires', () => {
    const name = 'v28-a3scope-b-web-package-runs-file-name';
    expect(findings(name, V28, HEALTH_ROUTE).map(({ evidence }) => evidence?.path)).toEqual(['web/server.mjs']);
    expect(runConfigurationCitations(name)).toEqual([['web/package.json', 4]]);
  });

  it('src/ui/server.js where only src/ui/package.json runs bin/server.js: no finding', () => {
    const name = 'v28-a3scope-b-same-name-elsewhere';
    expect(findings(name, V28, HEALTH_ROUTE)).toEqual([]);
    expect(runConfigurationCitations(name)).toEqual([]);
  });

  it('a Dockerfile CMD naming lib/app.js: fires and cites the CMD line', () => {
    const name = 'v28-a3scope-b-dockerfile-cmd-names-entrypoint';
    expect(findings(name, V28, HEALTH_ROUTE).map(({ evidence }) => evidence?.path)).toEqual(['lib/app.js']);
    expect(runConfigurationCitations(name)).toEqual([['Dockerfile', 4]]);
  });
});

describe('item C: a docs/ file is read for rollback_safety_depth only where it can be read as text', () => {
  it('a binary design file under docs/ as a Git LFS pointer: v28 scores A3 and counts the migration', () => {
    const name = 'v28-a3scope-c-docs-design-file-pointer';
    expect(criterion(name, V28, 'A3').status).not.toBe('insufficient_data');
    expect(metricValue(name, V28, 'rollback_safety_depth')).toBe(1);
    expect(criterion(name, V27, 'A3').status).toBe('insufficient_data');
  });

  it('docs/rollback.md mentioning rollback is still counted under v28', () => {
    const name = 'v28-a3scope-c-docs-rollback-note';
    expect(metricValue(name, V28, 'rollback_safety_depth')).toBe(2);
  });
});

// Every fixture here on which v28 scores above v27, by any exit v28Rises counts, with its item.
// Item A only removes a cap v28's own item A added, and item B only withdraws a finding, so neither
// raises v28 above v27; item C does where v27 abstains on the pointer.
const DECLARED_RISES: Readonly<Record<string, 'C'>> = {
  'v28-a3scope-c-docs-design-file-pointer': 'C',
  'v28-a3scope-c-docs-rollback-note': 'C',
};

describe('no rise above v27 except by item C', () => {
  it('every v28 rise over v27 is a declared item C fixture', () => {
    const risen: Record<string, string[]> = {};
    for (const { name } of V28_A3_SCOPE_FIXTURES) {
      const moved = v28Rises(score(name, V27), score(name, V28));
      if (moved.length > 0) risen[name] = moved;
    }
    expect(Object.keys(risen).sort()).toEqual(Object.keys(DECLARED_RISES).sort());
  });

  it('items A and B never raise A3 above v27', () => {
    for (const { name } of V28_A3_SCOPE_FIXTURES) {
      if (DECLARED_RISES[name]) continue;
      expect(criterion(name, V28, 'A3').score, name).toBeLessThanOrEqual(criterion(name, V27, 'A3').score);
    }
  });
});

describe('every rubric but v28 reads each fixture exactly as main did', () => {
  it.runIf(CAPTURE !== undefined)('writes the pins', () => {
    const reportSha256: Record<string, string> = {};
    for (const { name } of V28_A3_SCOPE_FIXTURES) {
      for (const rubricVersion of OTHER_RUBRICS) reportSha256[`${rubricVersion}/${name}`] = reportHash(name, rubricVersion);
    }
    writeFileSync(CAPTURE ?? '', `${JSON.stringify({ reportSha256 }, null, 2)}\n`);
  });

  it.runIf(CAPTURE === undefined)('matches main on every fixture under every rubric but v28', () => {
    const pins = JSON.parse(readFileSync(PINS_PATH, 'utf8')) as { reportSha256: Record<string, string> };
    const keys = V28_A3_SCOPE_FIXTURES.flatMap(({ name }) => OTHER_RUBRICS.map((rubricVersion) => `${rubricVersion}/${name}`));
    expect(Object.keys(pins.reportSha256).sort()).toEqual([...keys].sort());
    for (const key of keys) {
      const slash = key.indexOf('/');
      expect(reportHash(key.slice(slash + 1), key.slice(0, slash)), key).toBe(pins.reportSha256[key]);
    }
  });
});
