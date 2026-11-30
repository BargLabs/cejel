import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import type { GitExecFailureReason } from '../git-exec.js';
import { isWitanHistoryDepthUnknownAbstention } from '../history-depth.js';
import { scoreRepoWithPublicCejel } from '../public-scan.js';
import { usesV27FalseAssuranceGate } from '../repo-signals.js';
import {
  WITAN_RUBRIC_VERSION_V17,
  WITAN_RUBRIC_VERSION_V27,
  WITAN_SELECTABLE_RUBRIC_VERSIONS,
} from '../rubric-version.js';
import type { WitanCriterionScore, WitanReport } from '../schemas.js';
import {
  buildA2HistoryOrigin,
  cloneShallowA2Origin,
  removeShallowA2Fixtures,
} from './fixtures/shallow-a2-shapes.js';

// #574 item 3, review of b67489a96 (operator rulings of 11 Nov, items A and C).
//
// Item A: a scan reads its history depth once (readHistoryDepthAnswer, which falls back to the
// shallow file git itself reads), and every criterion uses that one answer. Before, each of four
// `rev-parse --is-shallow-repository` checks fell back on its own: on a depth-1 clone whose B2 check
// alone failed, v17's B2 read the truncated window as complete; on a full clone where one check
// failed, v27's A2 or B2 abstained although another check had answered "complete". v27's A2 and B2
// abstain on the depth only where git failed and the files cannot settle it.
//
// Item C was v27 A1's builtin-copy check, which listed every tracked file and stated a failed
// listing. goal_cejel_v27_a1_builtin_copy_withhold_2026-11-17 (#664, option B) removed that check:
// the block at the end now pins that the hook reader makes no git call at all.
//
// Failures are injected through the execGit mock, as #560's tests do. `fail` sees the argv and the
// call's stack, so a test can fail the call one function makes and run the real git for the rest.
const injected = vi.hoisted(() => ({
  fail: null as null | ((argv: readonly string[], stack: string) => GitExecFailureReason | null),
  shallowChecks: 0,
  gitEntry: undefined as string | undefined,
  // Where set, git's depth check exits 0 and prints the option back, as a git too old to know
  // --is-shallow-repository does.
  echo: false,
}));
vi.mock('../git-exec.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../git-exec.js')>();
  return {
    ...actual,
    execGit: (argv: readonly string[], options: Parameters<typeof actual.execGit>[1]) => {
      if (argv[0] === 'rev-parse' && argv.includes('--is-shallow-repository')) {
        injected.shallowChecks += 1;
        if (injected.echo) return { ok: true as const, stdout: '--is-shallow-repository\n' };
      }
      let stack = '';
      if (injected.fail) {
        const limit = Error.stackTraceLimit;
        Error.stackTraceLimit = 64;
        stack = new Error('stack').stack ?? '';
        Error.stackTraceLimit = limit;
      }
      const reason = injected.fail?.(argv, stack) ?? null;
      return reason ? { ok: false as const, reason } : actual.execGit(argv, options);
    },
    // Where a test sets gitEntry, the history-depth reader's files fallback reads it as the `.git`
    // entry: a gitfile whose git directory is gone, so the files cannot settle the depth.
    findVisibleGitMetadata: (repoPath: string) => injected.gitEntry ?? actual.findVisibleGitMetadata(repoPath),
  };
});

const V17 = WITAN_RUBRIC_VERSION_V17;
const V27 = WITAN_RUBRIC_VERSION_V27;
const isShallowCheck = (argv: readonly string[]) => argv[0] === 'rev-parse' && argv.includes('--is-shallow-repository');
const calledFrom = (stack: string, name: string) => new RegExp(`\\b${name}\\b`).test(stack);

const DEPTH_TIMEOUT_SETTLED =
  "Cejel: local git history-depth check exceeded the 30 second timeout. Cejel read the history depth from the repository's own shallow file, which is the file git reads to answer.";
const DEPTH_TIMEOUT_UNSETTLED =
  "Cejel: local git history-depth check exceeded the 30 second timeout. Cejel could not read the history depth from the repository's files either.";
const DEPTH_ECHO_SETTLED =
  "Cejel: local git history-depth check gave no answer (git printed neither true nor false). Cejel read the history depth from the repository's own shallow file, which is the file git reads to answer.";
const DEPTH_ECHO_UNSETTLED =
  "Cejel: local git history-depth check gave no answer (git printed neither true nor false). Cejel could not read the history depth from the repository's files either.";

const files = {
  'package.json': '{"name":"loaded-host","version":"1.0.0","scripts":{"test":"node --test"}}\n',
  'src/a.js': 'export const a = 1;\n',
  'test/a.test.js': "import { test } from 'node:test';\ntest('a', () => {});\n",
  '.github/workflows/ci.yml':
    'name: ci\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm test\n',
};
// A pytest suite whose conftest.py hook empties the collected items and puts back a copy made
// through the builtin list(): v27 A1 never credits it (#664, option B).
const pythonFiles = {
  'pyproject.toml': '[project]\nname = "loaded-host-py"\nversion = "1.0.0"\n',
  'src/loaded/__init__.py': 'VALUE = 1\n',
  'tests/test_value.py': 'def test_value():\n    assert 1 == 1\n',
  'tests/conftest.py':
    'def pytest_collection_modifyitems(config, items):\n    saved = list(items)\n    items.clear()\n    items.extend(saved)\n',
};
const repos = { complete: '', shallow: '', python: '' };
let scratch = '';
let danglingGitFile = '';

beforeAll(() => {
  const origin = buildA2HistoryOrigin('one-answer', [
    { write: files },
    { write: { 'README.md': '# loaded host\n' } },
    { write: { 'src/b.js': 'export const b = 2;\n' } },
  ]);
  repos.complete = cloneShallowA2Origin(origin, 'full');
  repos.shallow = cloneShallowA2Origin(origin, 1);
  repos.python = cloneShallowA2Origin(buildA2HistoryOrigin('one-answer-py', [{ write: pythonFiles }]), 'full');
  scratch = mkdtempSync(join(tmpdir(), 'cejel-574-one-answer-'));
  danglingGitFile = join(scratch, '.git');
  writeFileSync(danglingGitFile, `gitdir: ${join(scratch, 'gone')}\n`);
}, 120_000);

afterEach(() => {
  injected.fail = null;
  injected.gitEntry = undefined;
  injected.echo = false;
});

afterAll(() => {
  injected.fail = null;
  injected.gitEntry = undefined;
  injected.echo = false;
  rmSync(scratch, { recursive: true, force: true });
  removeShallowA2Fixtures();
});

function scan(repoPath: string, rubricVersion: string): WitanReport {
  return scoreRepoWithPublicCejel({
    repoPath,
    productSlug: 'loaded-host',
    productDisplayName: 'Loaded host',
    generatedAt: '2026-11-11T00:00:00.000Z',
    rubricVersion,
    ingestPatterns: [],
    autoDiscoverIngest: false,
  });
}

function scanFailing(
  repoPath: string,
  rubricVersion: string,
  fail: (argv: readonly string[], stack: string) => GitExecFailureReason | null,
): WitanReport {
  injected.fail = fail;
  try {
    return scan(repoPath, rubricVersion);
  } finally {
    injected.fail = null;
  }
}

const criterion = (report: WitanReport, id: string): WitanCriterionScore => {
  const found = report.criteria.find((entry) => entry.id === id);
  if (!found) throw new Error(`no ${id}`);
  return found;
};
const reading = (report: WitanReport, id: string) => {
  const { status, score } = criterion(report, id);
  return { status, score };
};
const scores = (report: WitanReport) => ({
  verdict: report.verdict,
  overallScore: report.overallScore,
  insufficientSourceReason: report.insufficientSourceReason,
  criteria: report.criteria.map(({ id, status, score }) => ({ id, status, score })),
});

const everyShallowCheck = (argv: readonly string[]) => (isShallowCheck(argv) ? ('timeout' as const) : null);

describe('#574 item A: one history-depth answer per scan', () => {
  it('a scan asks git for the history depth once', () => {
    for (const rubricVersion of [V17, V27]) {
      injected.shallowChecks = 0;
      scan(repos.complete, rubricVersion);
      expect(injected.shallowChecks, rubricVersion).toBe(1);
      injected.shallowChecks = 0;
      scan(repos.shallow, rubricVersion);
      expect(injected.shallowChecks, rubricVersion).toBe(1);
    }
  });

  it('v17, depth-1 clone: a failed check where B2 read it leaves B2 as git answering gives it', () => {
    const idle = scan(repos.shallow, V17);
    const b2Only = scanFailing(repos.shallow, V17, (argv, stack) =>
      isShallowCheck(argv) && calledFrom(stack, 'collectB2PrTraceEvidence') ? 'timeout' : null,
    );
    expect(reading(b2Only, 'B2')).toEqual(reading(idle, 'B2'));
    expect(scores(b2Only)).toEqual(scores(idle));
  });

  it('depth-1 clone, every check failing: every rubric scores as git answering gives it, and states the failed read', () => {
    for (const rubricVersion of WITAN_SELECTABLE_RUBRIC_VERSIONS) {
      const idle = scan(repos.shallow, rubricVersion);
      const loaded = scanFailing(repos.shallow, rubricVersion, everyShallowCheck);
      expect(scores(loaded), rubricVersion).toEqual(scores(idle));
      expect(loaded.scanLimitations ?? [], rubricVersion).toContain(DEPTH_TIMEOUT_SETTLED);
      expect(idle.scanLimitations ?? [], rubricVersion).not.toContain(DEPTH_TIMEOUT_SETTLED);
    }
  });

  it('v27, full clone of 3 commits: a check failing in A2 or in B2 alone moves nothing', () => {
    const idle = scan(repos.complete, V27);
    for (const caller of ['a2HistoryIncompleteness', 'collectB2PrTraceEvidence']) {
      const loaded = scanFailing(repos.complete, V27, (argv, stack) =>
        isShallowCheck(argv) && calledFrom(stack, caller) ? 'timeout' : null,
      );
      expect(scores(loaded), caller).toEqual(scores(idle));
    }
  });

  it('full clone, every check failing: the shallow file settles "complete", so no rubric moves, v27 included', () => {
    for (const rubricVersion of WITAN_SELECTABLE_RUBRIC_VERSIONS) {
      const idle = scan(repos.complete, rubricVersion);
      const loaded = scanFailing(repos.complete, rubricVersion, everyShallowCheck);
      expect(scores(loaded), rubricVersion).toEqual(scores(idle));
      expect(criterion(loaded, 'B2').notes, rubricVersion).toBe(criterion(idle, 'B2').notes);
      expect(criterion(loaded, 'A2').notes, rubricVersion).toBe(criterion(idle, 'A2').notes);
      expect(loaded.scanLimitations ?? [], rubricVersion).toContain(DEPTH_TIMEOUT_SETTLED);
    }
  });

  it('git failing and the files unable to settle the depth: stated under every rubric, no verdict, A2 abstains under every rubric, and v27 B2 abstains', () => {
    for (const rubricVersion of WITAN_SELECTABLE_RUBRIC_VERSIONS) {
      const idle = scan(repos.complete, rubricVersion);
      injected.gitEntry = danglingGitFile;
      const loaded = scanFailing(repos.complete, rubricVersion, everyShallowCheck);
      injected.gitEntry = undefined;
      expect(loaded.scanLimitations ?? [], rubricVersion).toContain(DEPTH_TIMEOUT_UNSETTLED);
      expect(loaded.scanLimitations ?? [], rubricVersion).not.toContain(DEPTH_TIMEOUT_SETTLED);
      expect(isWitanHistoryDepthUnknownAbstention(loaded), rubricVersion).toBe(true);
      expect(loaded.overallScore, rubricVersion).toBeNull();
      expect(loaded.verdict, rubricVersion).toBe('insufficient_source');
      // Every rubric, v17 included: A2 counts the failed check as a failed history read and
      // abstains (the report withholds its verdict for the depth, so abstainsOnIncompleteHistory
      // holds under every rubric). With git answering, this repository's A2 is not applicable.
      expect(reading(idle, 'A2'), rubricVersion).toEqual({ status: 'not_applicable', score: 0 });
      expect(reading(loaded, 'A2'), rubricVersion).toEqual({ status: 'insufficient_data', score: 0 });
      // v28 carries v27's gate (usesV27FalseAssuranceGate), so it reads B2 as v27 does.
      if (!usesV27FalseAssuranceGate(rubricVersion)) {
        // v17 to v26: B2 reads "not shallow", as with git answering "complete".
        expect(reading(loaded, 'B2'), rubricVersion).toEqual(reading(idle, 'B2'));
        expect(criterion(loaded, 'B2').notes, rubricVersion).toBe(criterion(idle, 'B2').notes);
      }
      if (usesV27FalseAssuranceGate(rubricVersion)) {
        const b2 = criterion(loaded, 'B2');
        expect(b2.status).toBe('insufficient_data');
        expect(b2.score).toBe(0);
        expect(b2.notes ?? '').toContain('could not tell whether this clone is shallow');
      }
    }
  });

  it('a timeout checking a visible broken .git file is named as a failed read, not as an unopenable repository', () => {
    const repoPath = join(scratch, 'broken-gitfile-repo');
    mkdirSync(join(repoPath, 'src'), { recursive: true });
    writeFileSync(join(repoPath, 'package.json'), '{"name":"broken-gitfile","version":"1.0.0"}\n');
    writeFileSync(join(repoPath, 'README.md'), '# broken gitfile fixture\n');
    writeFileSync(join(repoPath, 'src', 'index.js'), 'export const ok = true;\n');
    injected.gitEntry = danglingGitFile;
    const loaded = scanFailing(repoPath, V17, (argv) =>
      argv[0] === 'rev-parse' && argv.includes('--git-dir') ? 'timeout' : null,
    );
    injected.gitEntry = undefined;

    expect(loaded.scanLimitations ?? []).toContain(
      "Cejel: local git repository openness check exceeded the 30 second timeout. Cejel continued with reduced Git history evidence.",
    );
    expect(criterion(loaded, 'A2').notes ?? '').toContain("stopped at Cejel's own 30-second timeout");
    expect(criterion(loaded, 'A2').notes ?? '').not.toContain('unopenable');
  });
});

// Operator ruling of 11 Nov (item B of the second review of #718): where git does not answer the
// depth check and the depth is read from the repository's files, the report says so. A git too old
// to know --is-shallow-repository exits 0 and echoes the option back; until this ruling that fell
// back to the files with nothing stated, though a timeout, an output limit or a failed run was
// stated. Disclosure only: no score, status or verdict moves.
describe('#574 item B: an old git that echoes the depth check back is stated', () => {
  function scanEchoing(repoPath: string, rubricVersion: string): WitanReport {
    injected.echo = true;
    try {
      return scan(repoPath, rubricVersion);
    } finally {
      injected.echo = false;
    }
  }

  it('v17 and v27: the files settle the depth, the scan states how it was read, and nothing else moves', () => {
    for (const rubricVersion of WITAN_SELECTABLE_RUBRIC_VERSIONS) {
      for (const repoPath of [repos.complete, repos.shallow]) {
        const idle = scan(repoPath, rubricVersion);
        const echoed = scanEchoing(repoPath, rubricVersion);
        expect(echoed.scanLimitations ?? [], rubricVersion).toContain(DEPTH_ECHO_SETTLED);
        expect(idle.scanLimitations ?? [], rubricVersion).not.toContain(DEPTH_ECHO_SETTLED);
        expect(scores(echoed), rubricVersion).toEqual(scores(idle));
      }
    }
    // The ruling names v17 and v27; the loop above covers both.
    expect(WITAN_SELECTABLE_RUBRIC_VERSIONS).toEqual(expect.arrayContaining([V17, V27]));
  });

  it('v17 and v27: where the files cannot settle the depth either, that is stated too, and A2 and B2 read as before', () => {
    for (const rubricVersion of WITAN_SELECTABLE_RUBRIC_VERSIONS) {
      const idle = scan(repos.complete, rubricVersion);
      injected.gitEntry = danglingGitFile;
      const echoed = scanEchoing(repos.complete, rubricVersion);
      injected.gitEntry = undefined;
      expect(echoed.scanLimitations ?? [], rubricVersion).toContain(DEPTH_ECHO_UNSETTLED);
      expect(isWitanHistoryDepthUnknownAbstention(echoed), rubricVersion).toBe(true);
      // No failure: git ran and exited 0, so neither A2 nor B2 counts a failed read.
      expect(reading(echoed, 'A2'), rubricVersion).toEqual(reading(idle, 'A2'));
      expect(reading(echoed, 'B2'), rubricVersion).toEqual(reading(idle, 'B2'));
    }
  });
});

// goal_cejel_v27_a1_builtin_copy_withhold_2026-11-17 (#664, option B) replaces #574's item C block:
// v27 never credits a copy made through a builtin, so A1's hook reader lists no file to decide it,
// and no failed listing from that path can reach the scan's limitations.
describe("#664: v27 A1's hook reader asks git for no tracked-file listing", () => {
  /** Every git call made while the run-wide skip reader is on the stack, with a stub that fails each. */
  const recordHookReaderCalls = (calls: string[][]) => (argv: readonly string[], stack: string) => {
    if (!calledFrom(stack, 'findPytestRunWideSkips')) return null;
    calls.push([...argv]);
    return 'timeout' as const;
  };

  it('v27: the builtin-copy hook is named, and no git call, ls-files or other, comes from the hook reader', () => {
    const calls: string[][] = [];
    const loaded = scanFailing(repos.python, V27, recordHookReaderCalls(calls));
    expect(calls).toEqual([]);
    expect(criterion(loaded, 'A1').notes ?? '').toContain(
      'Hook not read: `saved = list(items)` in tests/conftest.py copies the collected items through a builtin, which v27 does not credit',
    );
    expect((loaded.scanLimitations ?? []).filter((entry) => entry.includes('full tracked-file inventory'))).toEqual([]);
    expect(loaded).toEqual(scan(repos.python, V27));
  });

  it('v17 reads no collection hook, so the hook reader makes no git call there either', () => {
    const calls: string[][] = [];
    const loaded = scanFailing(repos.python, V17, recordHookReaderCalls(calls));
    expect(calls).toEqual([]);
    expect(scores(loaded)).toEqual(scores(scan(repos.python, V17)));
  });
});
