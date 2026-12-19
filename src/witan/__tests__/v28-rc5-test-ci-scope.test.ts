import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

import { scoreRepoWithPublicCejel } from '../public-scan.js';
import { readV28A1Readings, readV28ConnectedWorkflows } from '../repo-signals.js';
import { projectWitanScoringSurface } from '../rubric-fingerprint.js';
import { WITAN_RUBRIC_VERSION_V27, WITAN_RUBRIC_VERSION_V28 } from '../rubric-version.js';
import type { WitanReport } from '../schemas.js';
import { HERMETIC_GIT_ENV } from './fixtures/behaviour-corpus.js';
import type { V28A1Fixture } from './fixtures/v28-a1-readings-fixtures.js';
import {
  V28_RC5_FIXTURES,
  V28_RC5_ITEM_A_CONTROL_FIXTURES,
  V28_RC5_ITEM_A_FIXTURES,
  V28_RC5_ITEM_C_FIXTURES,
} from './fixtures/v28-rc5-test-ci-scope-fixtures.js';
import { v28Rises } from './v28-rises.js';

// goal_cejel_v28_rc5_test_ci_scope_2026-12-19. Three v28-only corrections, each gated on
// usesV28OwnReadings: (A) Flutter runner-configuration credit needs a real, asserting, unskipped
// test in the manifest's own package, at most once per repository; (B) a conftest.py the pytest
// collection analysis establishes as support leaves both sides of non_hollow_test_share; (C) B3
// reports connected GitHub Actions workflows as evidence only, with no score or metric credit.

const NO_TEST_FILES = /A test runner is configured, but .*no concrete test file/i;
const AUTHENTICATED_ABSENCE = /^Reviewable source is present, but .*no concrete test file, configured test runner/i;
const FLUTTER_RUNNER_LABEL = 'Configured test runner (Flutter: flutter_test in dev_dependencies)';
const FLUTTER_TEST_LABEL = /^Flutter test declaration with an assertion \(static reading/;
const CONFTEST_SUPPORT_LABEL = /^pytest support file \(conftest\.py\), omitted from the non-hollow test share/;
const CONNECTED_LABEL = /^(?:workflow_run reference|Local workflow_call|Workflow reference not resolved|Release gate|Connected-workflow reading)/;

const dirs = new Map<string, string>();
const reports = new Map<string, WitanReport>();

function makeRepo(fixture: V28A1Fixture): string {
  const dir = mkdtempSync(join(tmpdir(), 'witan-v28-rc5-'));
  const git = (...args: string[]) => execFileSync('git', args, { cwd: dir, env: HERMETIC_GIT_ENV, stdio: 'pipe' });
  git('init', '--quiet');
  for (const [relativePath, contents] of Object.entries(fixture.files)) {
    const path = join(dir, relativePath);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, contents, 'utf8');
  }
  git('add', '--all');
  git('commit', '--quiet', '--no-gpg-sign', '-m', 'synthetic');
  return dir;
}

function score(name: string, rubricVersion: string): WitanReport {
  const key = `${name}\0${rubricVersion}`;
  const cached = reports.get(key);
  if (cached) return cached;
  const report = scoreRepoWithPublicCejel({
    repoPath: dirs.get(name) as string,
    productSlug: 'synthetic-v28-rc5',
    productDisplayName: 'Synthetic v28 rc5',
    generatedAt: '2026-12-19T00:00:00.000Z',
    rubricVersion,
    ingestPatterns: [],
    autoDiscoverIngest: false,
  });
  reports.set(key, report);
  return report;
}

const criterion = (name: string, rubricVersion: string, id: string) => {
  const found = score(name, rubricVersion).criteria.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`${name}: no ${id} under ${rubricVersion}`);
  return found;
};
const a1 = (name: string, rubricVersion: string) => criterion(name, rubricVersion, 'A1');
const b3 = (name: string, rubricVersion: string) => criterion(name, rubricVersion, 'B3');
const metricOf = (name: string, rubricVersion: string, metric: string) =>
  a1(name, rubricVersion).metrics?.find((candidate) => candidate.name === metric);
const runnerConfigurationCount = (name: string, rubricVersion: string) =>
  metricOf(name, rubricVersion, 'verification_script_ratio')?.presentation?.components?.find(({ label }) => label === 'test-runner configuration')
    ?.count;
const trackedFiles = (dir: string): string[] =>
  execFileSync('git', ['ls-files', '-z'], { cwd: dir, env: HERMETIC_GIT_ENV, encoding: 'utf8' }).split('\0').filter(Boolean);
const flutterRunners = (name: string) => {
  const dir = dirs.get(name) as string;
  return readV28A1Readings(dir, trackedFiles(dir)).runners.filter(({ kind }) => kind === 'flutter');
};
const connected = (name: string) => {
  const dir = dirs.get(name) as string;
  return readV28ConnectedWorkflows(dir, trackedFiles(dir));
};

beforeAll(() => {
  for (const fixture of V28_RC5_FIXTURES) dirs.set(fixture.name, makeRepo(fixture));
}, 120_000);

describe('item A: Flutter runner-configuration credit needs a real test in its own package', () => {
  const NO_CREDIT = [
    'v28rc5a-flutter-dependency-without-tests',
    'v28rc5a-flutter-generated-example-template-manifests',
    'v28rc5a-flutter-nested-package-boundary',
    'v28rc5a-flutter-skipped-test',
    'v28rc5a-flutter-comment-only-test',
    'v28rc5a-flutter-scaffold-only-test',
    'v28rc5a-flutter-lfs-pointer-test',
  ];
  for (const name of NO_CREDIT) {
    it(`${name}: no Flutter credit, and v28 scores and finds exactly as v27`, () => {
      expect(flutterRunners(name)).toEqual([]);
      expect(a1(name, WITAN_RUBRIC_VERSION_V28).evidence.some(({ label }) => label === FLUTTER_RUNNER_LABEL || FLUTTER_TEST_LABEL.test(label))).toBe(false);
      expect(a1(name, WITAN_RUBRIC_VERSION_V28).findings).toEqual(a1(name, WITAN_RUBRIC_VERSION_V27).findings);
      expect(runnerConfigurationCount(name, WITAN_RUBRIC_VERSION_V28)).toBe(runnerConfigurationCount(name, WITAN_RUBRIC_VERSION_V27));
      expect(projectWitanScoringSurface(score(name, WITAN_RUBRIC_VERSION_V28))).toEqual(
        projectWitanScoringSurface(score(name, WITAN_RUBRIC_VERSION_V27)),
      );
    });
  }

  it('a flutter_test dependency alone keeps the authenticated absence finding; it is not softened to "runner configured"', () => {
    const name = 'v28rc5a-flutter-dependency-without-tests';
    expect(a1(name, WITAN_RUBRIC_VERSION_V28).findings.some(({ summary }) => AUTHENTICATED_ABSENCE.test(summary))).toBe(true);
    expect(a1(name, WITAN_RUBRIC_VERSION_V28).findings.some(({ summary }) => NO_TEST_FILES.test(summary))).toBe(false);
  });

  it('an unread (LFS pointer) test earns nothing and fabricates no absence: v28 A1 is v27 A1, its disclosure kept', () => {
    const name = 'v28rc5a-flutter-lfs-pointer-test';
    expect(a1(name, WITAN_RUBRIC_VERSION_V28)).toEqual(a1(name, WITAN_RUBRIC_VERSION_V27));
    expect(a1(name, WITAN_RUBRIC_VERSION_V28).findings.some(({ summary }) => AUTHENTICATED_ABSENCE.test(summary))).toBe(false);
  });

  it('one package with a real test: one credit, the manifest and the test cited at their lines', () => {
    const name = 'v28rc5a-flutter-one-package-real-test';
    const [runner, ...rest] = flutterRunners(name);
    expect(rest).toEqual([]);
    expect(runner).toMatchObject({ path: 'pubspec.yaml', line: 10, test: { path: 'test/add_test.dart', line: 5 } });
    const evidence = a1(name, WITAN_RUBRIC_VERSION_V28).evidence;
    expect(evidence.some(({ path, line, label }) => path === 'pubspec.yaml' && line === 10 && label === FLUTTER_RUNNER_LABEL)).toBe(true);
    expect(evidence.some(({ path, line, label }) => path === 'test/add_test.dart' && line === 5 && FLUTTER_TEST_LABEL.test(label))).toBe(true);
    expect(runnerConfigurationCount(name, WITAN_RUBRIC_VERSION_V28)).toBe(1);
    expect(runnerConfigurationCount(name, WITAN_RUBRIC_VERSION_V27)).toBe(0);
  });

  for (const name of ['v28rc5a-flutter-two-related-packages', 'v28rc5a-flutter-two-independent-packages', 'v28rc5a-flutter-duplicate-manifests']) {
    it(`${name}: however many manifests qualify, at most one Flutter credit`, () => {
      expect(flutterRunners(name)).toHaveLength(1);
      expect(runnerConfigurationCount(name, WITAN_RUBRIC_VERSION_V28)).toBe(1);
      expect(a1(name, WITAN_RUBRIC_VERSION_V28).evidence.filter(({ label }) => label === FLUTTER_RUNNER_LABEL)).toHaveLength(1);
    });
  }

  it('the credited test is beneath the credited manifest\'s own package directory', () => {
    for (const { name } of V28_RC5_ITEM_A_FIXTURES) {
      for (const runner of flutterRunners(name)) {
        const packageDir = runner.path.includes('/') ? `${runner.path.slice(0, runner.path.lastIndexOf('/'))}/` : '';
        expect(runner.test?.path.startsWith(`${packageDir}test/`), name).toBe(true);
      }
    }
  });

  it('controls: .NET test projects and react-scripts keep their v28 credit', () => {
    const dotnet = V28_RC5_ITEM_A_CONTROL_FIXTURES[0]?.name as string;
    expect(runnerConfigurationCount(dotnet, WITAN_RUBRIC_VERSION_V28)).toBe(2);
    expect(runnerConfigurationCount(dotnet, WITAN_RUBRIC_VERSION_V27)).toBe(0);
    const react = V28_RC5_ITEM_A_CONTROL_FIXTURES[1]?.name as string;
    expect(
      a1(react, WITAN_RUBRIC_VERSION_V28).evidence.some(
        ({ path, line, label }) => path === 'package.json' && line === 8 && /^Configured test runner \(react-scripts test/.test(label),
      ),
    ).toBe(true);
    expect(
      metricOf(react, WITAN_RUBRIC_VERSION_V28, 'verification_script_ratio')?.presentation?.components?.find(({ label }) => label === 'test command')
        ?.count,
    ).toBe(1);
  });
});

describe('item B: a support conftest.py leaves both sides of the non-hollow test share', () => {
  const share = (name: string, rubricVersion: string) => {
    const metric = metricOf(name, rubricVersion, 'non_hollow_test_share');
    return { nonHollow: metric?.value, rated: metric?.max };
  };
  const cites = (name: string, rubricVersion: string, pattern: RegExp) =>
    a1(name, rubricVersion).evidence.some(({ path, label }) => path === 'tests/conftest.py' && pattern.test(label));

  it('an asserting test plus a support conftest: v27 rates the conftest hollow (1 of 2); v28 omits it (1 of 1)', () => {
    const name = 'v28rc5b-asserting-test-and-support-conftest';
    expect(share(name, WITAN_RUBRIC_VERSION_V27)).toEqual({ nonHollow: 1, rated: 2 });
    expect(share(name, WITAN_RUBRIC_VERSION_V28)).toEqual({ nonHollow: 1, rated: 1 });
    expect(cites(name, WITAN_RUBRIC_VERSION_V27, /^Rated hollow under this rubric/)).toBe(true);
    expect(cites(name, WITAN_RUBRIC_VERSION_V28, /^Rated hollow under this rubric/)).toBe(false);
    expect(cites(name, WITAN_RUBRIC_VERSION_V28, CONFTEST_SUPPORT_LABEL)).toBe(true);
    expect(cites(name, WITAN_RUBRIC_VERSION_V28, /^Detected test file/)).toBe(false);
    expect(metricOf(name, WITAN_RUBRIC_VERSION_V28, 'test_to_source_ratio')).toEqual(metricOf(name, WITAN_RUBRIC_VERSION_V27, 'test_to_source_ratio'));
    expect(a1(name, WITAN_RUBRIC_VERSION_V28).notes).toMatch(/conftest\.py.*omitted from the non-hollow test share/);
  });

  it('only support files: no perfect share; v28 keeps v27\'s zero and its findings', () => {
    const name = 'v28rc5b-only-support-conftest';
    expect(share(name, WITAN_RUBRIC_VERSION_V28).nonHollow).toBe(0);
    expect(share(name, WITAN_RUBRIC_VERSION_V27).nonHollow).toBe(0);
    expect(a1(name, WITAN_RUBRIC_VERSION_V28).score).toBe(a1(name, WITAN_RUBRIC_VERSION_V27).score);
    expect(a1(name, WITAN_RUBRIC_VERSION_V28).status).toBe(a1(name, WITAN_RUBRIC_VERSION_V27).status);
    // The same findings at the same file and line; the metric-derived finding's pointer names the
    // conftest.py as support, not as a file rated hollow in the share.
    const strip = (rubricVersion: string) =>
      a1(name, rubricVersion).findings.map(({ evidence, ...finding }) => ({ ...finding, path: evidence?.path, line: evidence?.line }));
    expect(strip(WITAN_RUBRIC_VERSION_V28)).toEqual(strip(WITAN_RUBRIC_VERSION_V27));
    expect(a1(name, WITAN_RUBRIC_VERSION_V28).findings.map(({ evidence }) => evidence?.label)).not.toContain(
      'Rated hollow under this rubric: runs no test (conftest)',
    );
  });

  it('a genuinely hollow test stays hollow beside an omitted support conftest', () => {
    const name = 'v28rc5b-hollow-test-and-support-conftest';
    expect(share(name, WITAN_RUBRIC_VERSION_V27)).toEqual({ nonHollow: 0, rated: 2 });
    expect(share(name, WITAN_RUBRIC_VERSION_V28)).toEqual({ nonHollow: 0, rated: 1 });
    expect(a1(name, WITAN_RUBRIC_VERSION_V28).score).toBe(a1(name, WITAN_RUBRIC_VERSION_V27).score);
  });

  it('an active skip hook still disables the actual test; its finding stays', () => {
    const name = 'v28rc5b-skip-hook-and-support-conftest';
    expect(share(name, WITAN_RUBRIC_VERSION_V28)).toEqual({ nonHollow: 0, rated: 1 });
    expect(share(name, WITAN_RUBRIC_VERSION_V27)).toEqual({ nonHollow: 0, rated: 2 });
    const hook = (rubricVersion: string) => a1(name, rubricVersion).findings.filter(({ summary }) => /pytest collection hook/.test(summary));
    expect(hook(WITAN_RUBRIC_VERSION_V28)).toEqual(hook(WITAN_RUBRIC_VERSION_V27));
    expect(hook(WITAN_RUBRIC_VERSION_V28)).toHaveLength(1);
    expect(a1(name, WITAN_RUBRIC_VERSION_V28).score).toBe(a1(name, WITAN_RUBRIC_VERSION_V27).score);
  });

  for (const name of ['v28rc5b-python-files-matches-conftest', 'v28rc5b-unknown-collection-settings']) {
    it(`${name}: collection cannot be ruled out, so v28 keeps v27's share and A1 exactly`, () => {
      expect(share(name, WITAN_RUBRIC_VERSION_V28)).toEqual(share(name, WITAN_RUBRIC_VERSION_V27));
      expect(cites(name, WITAN_RUBRIC_VERSION_V28, CONFTEST_SUPPORT_LABEL)).toBe(false);
      expect(a1(name, WITAN_RUBRIC_VERSION_V28)).toEqual(a1(name, WITAN_RUBRIC_VERSION_V27));
    });
  }
});

describe('item C: connected workflows are reported, with no B3 score or metric credit', () => {
  it('every item C fixture: the scoring surface is v27\'s, B3 keeps v27\'s evidence first, and the added evidence is bounded and claims no outcome', () => {
    for (const { name } of V28_RC5_ITEM_C_FIXTURES) {
      expect(projectWitanScoringSurface(score(name, WITAN_RUBRIC_VERSION_V28)), name).toEqual(
        projectWitanScoringSurface(score(name, WITAN_RUBRIC_VERSION_V27)),
      );
      const before = b3(name, WITAN_RUBRIC_VERSION_V27);
      const after = b3(name, WITAN_RUBRIC_VERSION_V28);
      expect(after.score, name).toBe(before.score);
      expect(after.metrics, name).toEqual(before.metrics);
      expect(after.findings, name).toEqual(before.findings);
      expect(after.evidence.slice(0, before.evidence.length), name).toEqual(before.evidence);
      const added = after.evidence.slice(before.evidence.length);
      // A B3 that abstains on a Git LFS pointer (v27's gate, which v28 carries) cites only its
      // pointers, so the reading adds nothing to it; everywhere else it is cited.
      if (before.status === 'insufficient_data') expect(added, name).toEqual([]);
      else expect(added.length, name).toBeGreaterThan(0);
      expect(added.length, name).toBeLessThanOrEqual(8);
      for (const { label } of added) {
        expect(label, name).toMatch(CONNECTED_LABEL);
        expect(label.length, name).toBeLessThanOrEqual(180);
        expect(label, name).not.toMatch(/\b(?:passed|succeeded|verified|is gated)\b/i);
      }
    }
  });

  it('a uniquely resolved tested build: cited at the reference, completion only, no outcome claimed', () => {
    const name = 'v28rc5c-tested-build-and-success-guarded-release';
    const { relationships, gates } = connected(name);
    expect(relationships).toEqual([
      expect.objectContaining({ kind: 'workflow_run', from: '.github/workflows/release.yml', line: 4, to: '.github/workflows/build.yml', status: 'resolved', completion: true }),
    ]);
    expect(gates).toEqual([
      expect.objectContaining({ workflow: '.github/workflows/release.yml', line: 9, automaticSuccessRequired: true, otherTriggers: [] }),
    ]);
    const labels = b3(name, WITAN_RUBRIC_VERSION_V28).evidence.map(({ label }) => label);
    expect(labels.some((label) => /^workflow_run reference to \.github\/workflows\/build\.yml: completion trigger only/.test(label))).toBe(true);
    expect(labels.some((label) => /^Release gate: every publishing job requires upstream success on the workflow_run path/.test(label))).toBe(true);
  });

  for (const name of ['v28rc5c-completed-without-success-guard', 'v28rc5c-failed-or-cancelled-upstream']) {
    it(`${name}: completion is not success; no upstream-success requirement is reported`, () => {
      const [gate] = connected(name).gates;
      expect(gate).toMatchObject({ automaticSuccessRequired: false, otherTriggers: [] });
      expect(b3(name, WITAN_RUBRIC_VERSION_V28).evidence.some(({ label }) => /^Release gate: upstream success is not required by a recognized condition/.test(label))).toBe(true);
    });
  }

  it('a manual bypass: the overall release gate is not established', () => {
    const name = 'v28rc5c-manual-bypass';
    expect(connected(name).gates).toEqual([expect.objectContaining({ automaticSuccessRequired: false, otherTriggers: ['workflow_dispatch'] })]);
    expect(b3(name, WITAN_RUBRIC_VERSION_V28).evidence.some(({ label }) => /^Release gate not established: workflow_dispatch can reach publication/.test(label))).toBe(true);
  });

  it('a guarded automatic route plus a manual one: the automatic condition does not gate the manual path', () => {
    const name = 'v28rc5c-guarded-automatic-and-manual';
    expect(connected(name).gates).toEqual([expect.objectContaining({ automaticSuccessRequired: true, otherTriggers: ['workflow_dispatch'] })]);
    expect(
      b3(name, WITAN_RUBRIC_VERSION_V28).evidence.some(({ label }) =>
        /^Release gate not established: the workflow_run path requires upstream success, but workflow_dispatch can reach publication/.test(label),
      ),
    ).toBe(true);
  });

  it('an `||` branch: a positive success term does not make the condition require success', () => {
    expect(connected('v28rc5c-or-branch-condition').gates).toEqual([
      expect.objectContaining({ automaticSuccessRequired: false, otherTriggers: ['workflow_dispatch'] }),
    ]);
  });

  it('ambiguous, missing and dynamic names are not resolved, never an absence or a success', () => {
    expect(connected('v28rc5c-ambiguous-name').relationships).toEqual([
      expect.objectContaining({ kind: 'workflow_run', status: 'not_resolved', reason: 'ambiguous', reference: 'build' }),
    ]);
    expect(connected('v28rc5c-missing-and-dynamic-names').relationships).toEqual([
      expect.objectContaining({ status: 'not_resolved', reason: 'no_match', reference: 'verify' }),
      expect.objectContaining({ status: 'not_resolved', reason: 'dynamic' }),
    ]);
    const labels = b3('v28rc5c-missing-and-dynamic-names', WITAN_RUBRIC_VERSION_V28).evidence.map(({ label }) => label);
    expect(labels.filter((label) => /^Workflow reference not resolved/.test(label))).toHaveLength(2);
  });

  it('a local workflow_call is a call only; a call to an untracked path is not resolved', () => {
    expect(connected('v28rc5c-local-workflow-call').relationships).toEqual([
      expect.objectContaining({ kind: 'workflow_call', from: '.github/workflows/ci.yml', line: 5, to: '.github/workflows/reusable-tests.yml', status: 'resolved' }),
      expect.objectContaining({ kind: 'workflow_call', from: '.github/workflows/ci.yml', line: 7, status: 'not_resolved', reason: 'untracked' }),
    ]);
    expect(
      b3('v28rc5c-local-workflow-call', WITAN_RUBRIC_VERSION_V28).evidence.some(({ label }) =>
        /^Local workflow_call to \.github\/workflows\/reusable-tests\.yml: a call only, not an additional independent check/.test(label),
      ),
    ).toBe(true);
  });

  it('a cycle is disclosed as not resolved', () => {
    const { relationships } = connected('v28rc5c-workflow-run-cycle');
    expect(relationships).toHaveLength(2);
    for (const relationship of relationships) expect(relationship).toMatchObject({ status: 'not_resolved', reason: 'cycle' });
  });

  it('an unreadable upstream leaves the reference not resolved; B3 keeps v27\'s abstention', () => {
    const name = 'v28rc5c-unreadable-upstream';
    expect(connected(name).relationships).toEqual([expect.objectContaining({ status: 'not_resolved', reason: 'unread', reference: 'build' })]);
    expect(connected(name).unread).toEqual(['.github/workflows/build.yml']);
    expect(b3(name, WITAN_RUBRIC_VERSION_V28).status).toBe('insufficient_data');
    expect(b3(name, WITAN_RUBRIC_VERSION_V28)).toEqual(b3(name, WITAN_RUBRIC_VERSION_V27));
  });

  it('cache-restored artifacts establish no provenance: the reading is unchanged by them', () => {
    const name = 'v28rc5c-cache-restored-artifacts';
    expect(connected(name).relationships).toEqual(connected('v28rc5c-tested-build-and-success-guarded-release').relationships);
    expect(b3(name, WITAN_RUBRIC_VERSION_V28).evidence.some(({ label }) => /artifact provenance established/.test(label) && !/no .*artifact provenance/.test(label))).toBe(false);
  });
});

// Every fixture here on which v28 scores above v27, with the reading that raises it. Item A narrows
// item D's existing Flutter credit and never adds any; item C adds none; item B raises the share.
export const V28_RC5_DECLARED_RISES: Readonly<Record<string, 'D' | 'rc5-B'>> = {
  'v28rc5a-flutter-one-package-real-test': 'D',
  'v28rc5a-flutter-two-related-packages': 'D',
  'v28rc5a-flutter-two-independent-packages': 'D',
  'v28rc5a-flutter-duplicate-manifests': 'D',
  'v28rc5a-control-two-dotnet-test-projects': 'D',
  'v28rc5a-control-react-scripts': 'D',
  'v28rc5b-asserting-test-and-support-conftest': 'rc5-B',
};

describe('no rise above v27 except by a declared reading', () => {
  it('every v28 rise over v27 on these fixtures is declared, and every declared one rises', () => {
    const moved: Record<string, string[]> = {};
    for (const { name } of V28_RC5_FIXTURES) {
      const rises = v28Rises(score(name, WITAN_RUBRIC_VERSION_V27), score(name, WITAN_RUBRIC_VERSION_V28));
      if (rises.length > 0) moved[name] = rises;
    }
    expect(Object.keys(moved).sort()).toEqual(Object.keys(V28_RC5_DECLARED_RISES).sort());
    expect(moved['v28rc5b-asserting-test-and-support-conftest']).toContain('A1');
  });
});
