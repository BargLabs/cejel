// Synthetic repositories for v28's A5 reading.
//
// goal_cejel_v28_a5_claim_status_reading_2026-11-20 first read a limitations, status or
// known-issues section, or a feature-status table, in a claim source as reconciling that source's
// claims. goal_cejel_v28_a5_claim_status_tightening_2026-12-09 (operator rulings of 9 Dec) narrows
// it: a passage earns credit only where it ties a first-party claim and a complete outcome to
// evidence in the repository, through a named test, a recorded result or an enforcing guard, and
// each distinct record counts once across copies and translations. Every fixture is synthetic;
// none is modelled on a named repository.

import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { HERMETIC_GIT_ENV } from './behaviour-corpus.js';

export interface V28A5Fixture {
  readonly name: string;
  /** The files of the repository's first commit. */
  readonly files: Readonly<Record<string, string>>;
  /** Where present, builds the repository (and returns its path) in place of one commit of `files`. */
  readonly build?: () => string;
}

function writeFiles(dir: string, files: Readonly<Record<string, string>>): void {
  for (const [relativePath, contents] of Object.entries(files)) {
    const path = join(dir, relativePath);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, contents, 'utf8');
  }
}

function gitIn(dir: string): (...args: string[]) => string {
  return (...args) => execFileSync('git', args, { cwd: dir, env: HERMETIC_GIT_ENV, encoding: 'utf8', stdio: 'pipe' });
}

/** Builds a fixture as its own test does: `build` where it has one, else one commit of `files`. */
export function buildV28A5Fixture(fixture: V28A5Fixture): string {
  if (fixture.build) return fixture.build();
  const dir = mkdtempSync(join(tmpdir(), 'witan-v28-a5-'));
  const git = gitIn(dir);
  git('init', '--quiet');
  writeFiles(dir, fixture.files);
  git('add', '--all');
  git('commit', '--quiet', '--no-gpg-sign', '-m', 'synthetic');
  return dir;
}

/**
 * `files` as a first commit, then a second commit of the files `later` writes, given the first
 * commit's SHA: a recorded result can name a revision that is an ancestor of the scanned one.
 */
function twoCommits(
  files: Readonly<Record<string, string>>,
  later: (firstCommit: string) => Readonly<Record<string, string>>,
  options: { readonly origin?: string } = {},
): () => string {
  return () => {
    const dir = mkdtempSync(join(tmpdir(), 'witan-v28-a5-'));
    const git = gitIn(dir);
    git('init', '--quiet');
    if (options.origin) git('remote', 'add', 'origin', options.origin);
    writeFiles(dir, files);
    git('add', '--all');
    git('commit', '--quiet', '--no-gpg-sign', '-m', 'code');
    const first = git('rev-parse', 'HEAD').trim();
    writeFiles(dir, later(first));
    git('add', '--all');
    git('commit', '--quiet', '--no-gpg-sign', '-m', 'later');
    return dir;
  };
}

/** One commit of `files`, in a repository whose `origin` remote is `origin`. */
function withOrigin(files: Readonly<Record<string, string>>, origin: string): () => string {
  return () => {
    const dir = mkdtempSync(join(tmpdir(), 'witan-v28-a5-'));
    const git = gitIn(dir);
    git('init', '--quiet');
    git('remote', 'add', 'origin', origin);
    writeFiles(dir, files);
    git('add', '--all');
    git('commit', '--quiet', '--no-gpg-sign', '-m', 'synthetic');
    return dir;
  };
}

const JS_SOURCE = { 'src/index.js': 'export function add(a, b) {\n  return a + b;\n}\n' };
const README_INTRO = '# Synthetic\n\nAdds two numbers and returns the sum.\n\n## Usage\n\nCall `add(1, 2)`.\n';
const pkg = (name: string): string => `${JSON.stringify({ name, version: '1.0.0', private: true }, null, 2)}\n`;

// tests/test_paths.py, by line: 1 `import os`; 4 test_windows_paths; 8 test_posix_paths;
// 12 test_unc_paths.
const PATHS_TEST = {
  'tests/test_paths.py':
    'import os\n\n\ndef test_windows_paths():\n    assert os.sep\n\n\ndef test_posix_paths():\n    assert os.sep\n\n\ndef test_unc_paths():\n    assert os.sep\n',
};
const SYNC_TEST = { 'tests/test_sync.py': 'def test_linux_sync():\n    assert True\n' };

// src/upload/guard.ts: lines 10 to 14 hold the function that throws for a streaming upload; lines
// 3 to 6 an interface with no enforcing statement.
const UPLOAD_GUARD = {
  'src/upload/guard.ts':
    '// Upload guard.\n' +
    '\n' +
    'export interface UploadRequest {\n' +
    '  readonly streaming: boolean;\n' +
    '  readonly size: number;\n' +
    '}\n' +
    '\n' +
    'export const MAX_UPLOAD_BYTES = 1_048_576;\n' +
    '\n' +
    'export function guardUpload(request: UploadRequest): void {\n' +
    '  if (request.streaming) {\n' +
    "    throw new Error('streaming uploads are not supported');\n" +
    '  }\n' +
    '}\n',
};

const startupResults = (entry: Record<string, unknown>): Record<string, string> => ({
  'bench/results/startup.json': `${JSON.stringify({ cold_start: entry }, null, 2)}\n`,
});

const statusProse = (sentence: string): string => `${README_INTRO}\n## Status\n\n${sentence}\n`;

const CLAIM_TABLE_HEADER = '| Claim | Outcome | Evidence |\n| --- | --- | --- |\n';
const WINDOWS_ROW = '| Windows paths | ✅ supported | [test](tests/test_paths.py::test_windows_paths) |\n';
const POSIX_ROW = '| POSIX paths | ✅ supported | [test](tests/test_paths.py::test_posix_paths) |\n';
const UNC_ROW = '| UNC paths | ✅ supported | [test](tests/test_paths.py::test_unc_paths) |\n';
const fromDocs = (row: string): string => row.replace('](tests/', '](../tests/');

/** A README whose status table ties two claims to two named tests. */
const COPY_README = `${README_INTRO}\n## Status\n\n${CLAIM_TABLE_HEADER}${WINDOWS_ROW}${POSIX_ROW}`;

// Eight translated mirrors of the README, each linking to it on its first line. The table's
// header, subjects and outcomes stay in English, so each row is read as the README's is.
const MIRROR_LANGUAGES: readonly (readonly [string, string, string])[] = [
  ['fr', 'Synthétique', 'Additionne deux nombres et renvoie la somme.'],
  ['de', 'Synthetisch', 'Addiert zwei Zahlen und gibt die Summe zurück.'],
  ['es', 'Sintético', 'Suma dos números y devuelve el resultado.'],
  ['it', 'Sintetico', 'Somma due numeri e restituisce il risultato.'],
  ['pt-BR', 'Sintético', 'Soma dois números e retorna o resultado.'],
  ['ja', '合成', '二つの数を足して合計を返します。'],
  ['zh-CN', '合成', '将两个数相加并返回总和。'],
  ['ko', '합성', '두 수를 더해 합계를 반환합니다.'],
];
const mirror = (title: string, sentence: string, rows: readonly string[]): string =>
  `[English](../README.md)\n\n# ${title}\n\n${sentence}\n\n## Status\n\n${CLAIM_TABLE_HEADER}${rows.map(fromDocs).join('')}`;

/** A top-level doc whose status table ties one claim to one named test. */
const docWithRow = (title: string, row: string): string => `# ${title}\n\n## Status\n\n${CLAIM_TABLE_HEADER}${fromDocs(row)}`;
const SYNC_ROW = '| Linux sync | ✅ supported | [test](tests/test_sync.py::test_linux_sync) |\n';

/**
 * The four shapes the first A5 reading credited and which establish nothing: under v28 on this
 * branch they earn zero and the claim-reconciliation finding stays. Main's v28 credits each one.
 */
export const V28_A5_FALSE_POSITIVE_FIXTURES: readonly V28A5Fixture[] = [
  {
    name: 'v28a5fp-comparison-table-ticks',
    files: {
      'README.md':
        `${README_INTRO}\n## Comparison\n\n` +
        '| Feature | synthetic | OtherAdder | ThirdSum |\n| --- | :-: | :-: | :-: |\n' +
        '| Integer addition | ✅ | ✅ | ❌ |\n| Float addition | ❌ | ✅ | ✅ |\n',
      'package.json': pkg('synthetic'),
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5fp-reference-tables',
    files: {
      'README.md':
        `${README_INTRO}\n## Options\n\n` +
        '| Option | Required | Meaning |\n| --- | --- | --- |\n| `base` | yes | The radix |\n| `strict` | no | Reject floats |\n' +
        '\n## Terms\n\n' +
        '| Term | Preferred | Note |\n| --- | --- | --- |\n| sum | ✅ | |\n| total | ❌ | Say "sum" |\n' +
        '\n## Conventions\n\n' +
        '| Form | Allowed |\n| --- | --- |\n| `add(1, 2)` | ✅ |\n| `add("1", "2")` | ❌ |\n',
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5fp-catalogue-status-descriptions',
    files: {
      'README.md':
        `${README_INTRO}\n## Modules\n\n` +
        '| Module | Status |\n| --- | --- |\n| adder | Adds two integers and returns the sum |\n| parser | Reads numbers from text |\n',
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5fp-catalogue-status-badges',
    files: {
      'README.md':
        `${README_INTRO}\n## Features\n\n` +
        '| Feature | Status |\n| --- | --- |\n' +
        '| Integer addition | ![stable](https://img.shields.io/badge/status-stable-green) |\n' +
        '| Float addition | ![beta](https://img.shields.io/badge/status-beta-yellow) |\n',
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5fp-status-section-production',
    files: { 'README.md': `${README_INTRO}\n## Status\n\nUsed in production and maintained.\n`, ...JS_SOURCE },
  },
];

/**
 * Candidates that earn zero: each lacks exactly one thing B or C requires, and the rest of the
 * passage is as a genuine one would be. Main's v28 credits each one.
 */
export const V28_A5_ZERO_FIXTURES: readonly V28A5Fixture[] = [
  {
    name: 'v28a5zero-outcome-without-locator',
    files: { 'README.md': statusProse('Windows paths are supported.'), ...PATHS_TEST, ...JS_SOURCE },
  },
  {
    name: 'v28a5zero-locator-to-docs',
    files: {
      'README.md': statusProse('Windows paths are supported, see [the feature list](docs/features.md).'),
      'docs/features.md': '# Features\n\nWindows and POSIX paths.\n',
      ...PATHS_TEST,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5zero-locator-to-ci-workflow',
    files: {
      'README.md': statusProse('Windows paths are supported, see [CI](.github/workflows/ci.yml).'),
      '.github/workflows/ci.yml':
        'name: ci\non: [push]\njobs:\n  test:\n    runs-on: windows-latest\n    steps:\n      - run: python -m pytest tests/test_paths.py::test_windows_paths\n',
      ...PATHS_TEST,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5zero-bare-test-file-link',
    files: {
      'README.md': statusProse('Windows paths are supported, see [the tests](tests/test_paths.py).'),
      ...PATHS_TEST,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5zero-line-anchor-not-a-test',
    files: {
      'README.md': statusProse('Windows paths are supported, see [the test](tests/test_paths.py#L1).'),
      ...PATHS_TEST,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5zero-named-test-lacks-subject-word',
    files: {
      'README.md': statusProse('Windows paths are supported, see `tests/test_paths.py::test_posix_paths`.'),
      ...PATHS_TEST,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5zero-guard-anchor-without-enforcing-statement',
    files: {
      'README.md': `${README_INTRO}\n## Known limitations\n\nStreaming uploads are not supported, see \`src/upload/guard.ts#L3-L6\`.\n`,
      ...UPLOAD_GUARD,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5zero-result-without-revision',
    files: {
      'README.md': statusProse('Cold start measured at 120 ms, see [results](bench/results/startup.json#/cold_start).'),
      ...startupResults({ ms: 120, platform: 'linux-x64, node 22' }),
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5zero-result-revision-outside-history',
    files: {
      'README.md': statusProse('Cold start measured at 120 ms, see [results](bench/results/startup.json#/cold_start).'),
      ...startupResults({ ms: 120, platform: 'linux-x64, node 22', commit: '0123456789abcdef0123456789abcdef01234567' }),
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5zero-measured-number-differs',
    files: {
      'README.md': statusProse('Cold start measured at 150 ms, see [results](bench/results/startup.json#/cold_start).'),
      ...JS_SOURCE,
    },
    build: twoCommits(
      {
        'README.md': statusProse('Cold start measured at 150 ms, see [results](bench/results/startup.json#/cold_start).'),
        ...JS_SOURCE,
      },
      (commit) => startupResults({ ms: 120, platform: 'linux-x64, node 22', commit }),
    ),
  },
  {
    name: 'v28a5zero-column-named-by-uncorroborated-heading',
    files: {
      'README.md':
        '# Widget Pro\n\nAdds two numbers and returns the sum.\n\n## Platforms\n\n' +
        '| Platform | Widget Pro | Evidence |\n| --- | --- | --- |\n' +
        '| Windows paths | ✅ supported | [test](tests/test_paths.py::test_windows_paths) |\n',
      'package.json': pkg('synthetic-adder'),
      ...PATHS_TEST,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5zero-cell-tick-see-notes',
    files: {
      'README.md':
        `${README_INTRO}\n## Status\n\n${CLAIM_TABLE_HEADER}` +
        '| Windows paths | ✅ see notes | [test](tests/test_paths.py::test_windows_paths) |\n',
      ...PATHS_TEST,
      ...JS_SOURCE,
    },
  },
];

/** Genuine reconciliation: under v28, one counted record, cited at its first validated entry. */
export const V28_A5_GENUINE_FIXTURES: readonly V28A5Fixture[] = [
  {
    name: 'v28a5-genuine-claim-outcome-evidence-table',
    files: {
      'README.md':
        `${README_INTRO}\n## Status\n\n${CLAIM_TABLE_HEADER}` +
        '| Windows paths | supported | [test](tests/test_paths.py::test_windows_paths) |\n',
      ...PATHS_TEST,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5-genuine-project-column',
    files: {
      'README.md':
        `${README_INTRO}\n## Comparison\n\n` +
        '| Capability | Syncer | OtherSync | Evidence |\n| --- | :-: | :-: | --- |\n' +
        '| Sync | ✅ supported on Linux | ❌ | [test](tests/test_sync.py::test_linux_sync) |\n',
      'package.json': pkg('@acme/syncer'),
      ...SYNC_TEST,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5-genuine-limitation-guard',
    files: {
      'README.md': `${README_INTRO}\n## Known limitations\n\nStreaming uploads are not supported, see \`src/upload/guard.ts#L10-L14\`.\n`,
      ...UPLOAD_GUARD,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5-genuine-recorded-result',
    files: {
      'README.md': statusProse('Cold start measured at 120 ms, see [results](bench/results/startup.json#/cold_start).'),
      ...JS_SOURCE,
    },
    build: twoCommits(
      {
        'README.md': statusProse('Cold start measured at 120 ms, see [results](bench/results/startup.json#/cold_start).'),
        ...JS_SOURCE,
      },
      (commit) => startupResults({ ms: 120, platform: 'linux-x64, node 22', commit }),
    ),
  },
  {
    // The uncorroborated-heading fixture's README, in a repository whose origin URL names it.
    name: 'v28a5-genuine-heading-corroborated-by-origin',
    files: {
      'README.md':
        '# Widget Pro\n\nAdds two numbers and returns the sum.\n\n## Platforms\n\n' +
        '| Platform | Widget Pro | Evidence |\n| --- | --- | --- |\n' +
        '| Windows paths | ✅ supported | [test](tests/test_paths.py::test_windows_paths) |\n',
      'package.json': pkg('synthetic-adder'),
      ...PATHS_TEST,
      ...JS_SOURCE,
    },
    build: withOrigin(
      {
        'README.md':
          '# Widget Pro\n\nAdds two numbers and returns the sum.\n\n## Platforms\n\n' +
          '| Platform | Widget Pro | Evidence |\n| --- | --- | --- |\n' +
          '| Windows paths | ✅ supported | [test](tests/test_paths.py::test_windows_paths) |\n',
        'package.json': pkg('synthetic-adder'),
        ...PATHS_TEST,
        ...JS_SOURCE,
      },
      'https://example.invalid/synthetic/widget-pro.git',
    ),
  },
];

const eightMirrors = Object.fromEntries(
  MIRROR_LANGUAGES.map(([tag, title, sentence]) => [`docs/README.${tag}.md`, mirror(title, sentence, [WINDOWS_ROW, POSIX_ROW])]),
);

/** Records, copies and translations: each counted record is one claim source's new entries. */
export const V28_A5_COPY_FIXTURES: readonly V28A5Fixture[] = [
  { name: 'v28a5copy-readme-with-eight-mirrors', files: { 'README.md': COPY_README, ...eightMirrors, ...PATHS_TEST, ...JS_SOURCE } },
  {
    name: 'v28a5copy-mirror-omits-a-row',
    files: {
      'README.md': COPY_README,
      'docs/README.fr.md': mirror('Synthétique', 'Additionne deux nombres et renvoie la somme.', [WINDOWS_ROW]),
      ...PATHS_TEST,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5copy-mirror-adds-a-test',
    files: {
      'README.md': COPY_README,
      'docs/README.fr.md': mirror('Synthétique', 'Additionne deux nombres et renvoie la somme.', [WINDOWS_ROW, POSIX_ROW, UNC_ROW]),
      ...PATHS_TEST,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5copy-two-independent-sources',
    files: {
      'README.md': `${README_INTRO}\n## Status\n\n${CLAIM_TABLE_HEADER}${WINDOWS_ROW}`,
      'docs/platforms.md': docWithRow('Platforms', SYNC_ROW),
      ...PATHS_TEST,
      ...SYNC_TEST,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5copy-four-independent-records',
    files: {
      'README.md': `${README_INTRO}\n## Status\n\n${CLAIM_TABLE_HEADER}${WINDOWS_ROW}`,
      'docs/posix.md': docWithRow('POSIX', POSIX_ROW),
      'docs/unc.md': docWithRow('UNC', UNC_ROW),
      'docs/sync.md': docWithRow('Sync', SYNC_ROW),
      ...PATHS_TEST,
      ...SYNC_TEST,
      ...JS_SOURCE,
    },
  },
  {
    // The four-record repository's files, but docs/sync.md repeats docs/unc.md's entry, so three
    // records count: the same claim sources, the same depth denominators.
    name: 'v28a5copy-three-independent-records',
    files: {
      'README.md': `${README_INTRO}\n## Status\n\n${CLAIM_TABLE_HEADER}${WINDOWS_ROW}`,
      'docs/posix.md': docWithRow('POSIX', POSIX_ROW),
      'docs/unc.md': docWithRow('UNC', UNC_ROW),
      'docs/sync.md': docWithRow('Sync', UNC_ROW),
      ...PATHS_TEST,
      ...SYNC_TEST,
      ...JS_SOURCE,
    },
  },
];

/** The first A5 reading's shapes (2026-11-21). The first four it credited; none earns credit now. */
export const V28_A5_FIRST_READING_FIXTURES: readonly V28A5Fixture[] = [
  {
    name: 'v28a5-known-limitations-section',
    files: {
      'README.md': `${README_INTRO}\n## Known limitations\n\n- Integers only; floats are rounded.\n- No overflow check.\n`,
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5-feature-status-table',
    files: {
      'README.md':
        `${README_INTRO}\n## Features\n\n` +
        '| Feature | Status |\n| --- | --- |\n| Integer addition | Done |\n| Float addition | Planned |\n',
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5-status-marks-table',
    files: {
      'README.md':
        `${README_INTRO}\n## Platforms\n\n` +
        '| Platform | Node 20 | Node 22 |\n| :-- | :-: | :-: |\n| Linux | ✅ | ✅ |\n| Windows | ✅ | ❌ |\n',
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5-known-issues-in-top-level-doc',
    files: {
      'README.md': README_INTRO,
      'docs/known-issues.md': '# Known issues\n\nThe sum of two very large integers is not exact.\n',
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5-status-heading-empty',
    files: { 'README.md': `# Synthetic\n\nAdds two numbers.\n\n## Status\n\n## Usage\n\nCall \`add(1, 2)\`.\n`, ...JS_SOURCE },
  },
  {
    name: 'v28a5-ordinary-table',
    files: {
      'README.md':
        `${README_INTRO}\n## Options\n\n` +
        '| Option | Default | Meaning |\n| --- | --- | --- |\n| `base` | `10` | The radix |\n| `strict` | `false` | Reject floats |\n',
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5-nested-limitations-only',
    files: {
      'README.md': README_INTRO,
      'docs/nested/limitations.md': '# Limitations\n\n- Integers only.\n- No overflow check.\n',
      ...JS_SOURCE,
    },
  },
  {
    name: 'v28a5-status-heading-in-code-fence',
    files: {
      'README.md': `${README_INTRO}\n\`\`\`markdown\n## Status\n\n| Feature | Status |\n| --- | --- |\n| add | Done |\n\`\`\`\n`,
      ...JS_SOURCE,
    },
  },
];

/** Every fixture that earns no A5 credit under v28: the finding fires as under v27. */
export const V28_A5_NOT_RECONCILING_FIXTURES: readonly V28A5Fixture[] = [
  ...V28_A5_FIRST_READING_FIXTURES,
  ...V28_A5_FALSE_POSITIVE_FIXTURES,
  ...V28_A5_ZERO_FIXTURES,
];

/** Every fixture with at least one counted record under v28. */
export const V28_A5_RECONCILING_FIXTURES: readonly V28A5Fixture[] = [...V28_A5_GENUINE_FIXTURES, ...V28_A5_COPY_FIXTURES];

export const V28_A5_FIXTURES: readonly V28A5Fixture[] = [
  ...V28_A5_NOT_RECONCILING_FIXTURES,
  ...V28_A5_RECONCILING_FIXTURES,
];
