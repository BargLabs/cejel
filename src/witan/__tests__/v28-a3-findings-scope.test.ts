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
import { buildFalseAssuranceFixture, lfsPointerFor, type FalseAssuranceFixture } from './fixtures/false-assurance-fixtures.js';
import { V28_A3_SCOPE_FIXTURES, V28_A3_SCOPE_ITEM_A_FIXTURES, V28_A3_SCOPE_ITEM_B_FIXTURES, V28_A3_SCOPE_ITEM_C_FIXTURES } from './fixtures/v28-a3-findings-scope-fixtures.js';
import { v28Rises } from './v28-rises.js';

// goal_cejel_v28_a3_findings_scope_2026-12-09: two v28 A3 findings readings are narrowed:
//   A. the healthcheck info finding of v28's own item A is reported but no longer caps A3;
//   B. the health-route info finding fires only where the entrypoint's path is not a non-production
//      path and a run configuration in the tree names it, which the finding's criterion cites;
// The proposed rollback file-type exception was withdrawn; v27's reader and guard remain.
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

describe('the rollback reader retains the v27 guard', () => {
  it('abstains on the design pointer and counts ordinary text when it is readable', () => {
    for (const name of ['v28-a3scope-c-docs-design-file-pointer', 'v28-a3scope-c-docs-rollback-note']) {
      expect(criterion(name, V28, 'A3').status).toBe('insufficient_data');
      expect(criterion(name, V27, 'A3').status).toBe('insufficient_data');
    }
  });
});

describe('no rise above v27 by the findings-scope changes', () => {
  it('does not raise A3 in the card fixtures', () => {
    for (const { name } of V28_A3_SCOPE_FIXTURES) {
      expect(v28Rises(score(name, V27), score(name, V28)), name).toEqual([]);
    }
  });
});

// Additional synthetic cases do not change the historical main-report pin set above.
describe('review regressions', () => {
  function synthetic(files: Readonly<Record<string, string | null>>, rubricVersion = V28): WitanCriterionScore {
    const repoPath = buildFalseAssuranceFixture({ name: 'review-regression', issue: '#517', purpose: 'regression', commits: [files] });
    const report = scoreRepoWithPublicCejel({ repoPath, productSlug: 'review-regression', productDisplayName: 'Review regression',
      generatedAt: '2026-12-19T00:00:00.000Z', rubricVersion, ingestPatterns: [], autoDiscoverIngest: false });
    return report.criteria.find(({ id }) => id === 'A3') as WitanCriterionScore;
  }
  const noRole = V28_A3_SCOPE_ITEM_B_FIXTURES[1]!.commits[0]!;
  it.each([
    ['compose environment', { 'docker-compose.yml': 'services:\n  app:\n    image: example/service\n    command: node other.js\n    environment:\n      command: node server/index.js\n' }],
    ['fly environment', { 'fly.toml': 'app = "svc"\n[env]\n  MESSAGE = "see server/index.js"\n' }],
  ])('does not treat %s as a run command', (_name, extra) => {
    expect(synthetic({ ...noRole, ...extra }).findings.filter(({ summary }) => summary === HEALTH_ROUTE)).toEqual([]);
  });
  it.each([
    ['compose', { 'docker-compose.yml': 'services:\n  app:\n    command: node server/index.js\n' }],
    ['fly', { 'fly.toml': '[processes]\n  app = "node server/index.js"\n' }],
  ])('recognizes a %s runtime command', (_name, extra) => {
    expect(synthetic({ ...noRole, ...extra }).findings.filter(({ summary }) => summary === HEALTH_ROUTE)).toHaveLength(1);
  });
  it('continues past a mock entrypoint to a configured production entrypoint', () => {
    const mock = V28_A3_SCOPE_ITEM_B_FIXTURES[2]!.commits[0]!;
    const live = "import http from 'node:http';\nhttp.createServer((request,response)=>response.end(request.method)).listen(5301);\n";
    const result = synthetic({ ...mock, 'zzz/live.js': live,
      'package.json': JSON.stringify({name:'svc', scripts:{build:'node scripts/build.js', start:'node zzz/live.js'}}) });
    expect(result.findings.filter(({ summary }) => summary === HEALTH_ROUTE).map(({ evidence }) => evidence?.path)).toEqual(['zzz/live.js']);
  });
  it('does not score through an LFS pointer among the newly read candidates', () => {
    const result = synthetic({ ...noRole, 'zzz/live.js': lfsPointerFor('server source'),
      'package.json': JSON.stringify({ name: 'svc', scripts: { start: 'node zzz/live.js' } }) });
    expect(result.status).toBe('insufficient_data');
  });
  it('counts rollback text in AsciiDoc and even in a file with an asset extension', () => {
    const base = V28_A3_SCOPE_ITEM_C_FIXTURES[0]!.commits[0]!;
    for (const file of ['docs/rollback.adoc', 'docs/design/brand.fig']) {
      const result = synthetic({ ...base, 'docs/design/brand.fig': null, [file]: 'rollback to the previous release\n' });
      expect(result.metrics.find(({ name }) => name === 'rollback_safety_depth')?.value).toBe(2);
    }
  });
  it('withdrawing the last capped finding can raise prior v28 but not v27', () => {
    const base = V28_A3_SCOPE_ITEM_A_FIXTURES[1]!.commits[0]!;
    const pkg = JSON.parse(base['package.json'] as string); delete pkg.main; delete pkg.scripts.start;
    const files = { ...base, 'package.json': JSON.stringify(pkg), Dockerfile: (base.Dockerfile as string).replace('server.js', 'other.js') };
    expect(synthetic(files).score).toBe(3.5);
    expect(synthetic(files, V27).score).toBe(3.5);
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
