import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { listCejelLlmPackFiles } from '../../packs/llm/files.js';
import { runCejelScan } from '../../scan.js';
import { WITAN_DIRECTORY_WALK_AUTHENTICATED_A1_ABSENCE_SUMMARY } from '../abstention.js';
import { renderWitanHtmlReport } from '../html.js';
import { renderWitanMarkdownReport } from '../markdown.js';

const execFileSyncMock = vi.hoisted(() => vi.fn());

vi.mock('node:child_process', () => ({
  execFileSync: execFileSyncMock,
}));

const temporaryDirectories: string[] = [];

function fixtureRepo(): string {
  const root = mkdtempSync(join(tmpdir(), 'cejel-inventory-fallback-'));
  temporaryDirectories.push(root);
  mkdirSync(join(root, 'src'), { recursive: true });
  mkdirSync(join(root, '.github', 'workflows'), { recursive: true });
  writeFileSync(
    join(root, 'package.json'),
    `${JSON.stringify(
      {
        name: 'inventory-fallback-fixture',
        version: '1.0.0',
        scripts: { test: 'vitest run', typecheck: 'tsc --noEmit' },
      },
      null,
      2,
    )}\n`,
  );
  writeFileSync(join(root, 'README.md'), '# Inventory fallback fixture\n');
  writeFileSync(join(root, 'src', 'index.ts'), 'export const value = 42;\n');
  writeFileSync(join(root, 'src', 'index.test.ts'), 'it("works", () => {});\n');
  writeFileSync(
    join(root, '.github', 'workflows', 'ci.yml'),
    'on: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm test\n',
  );
  return root;
}

function fixtureRepoWithoutTests(): string {
  const root = mkdtempSync(join(tmpdir(), 'cejel-inventory-fallback-absence-'));
  temporaryDirectories.push(root);
  mkdirSync(join(root, 'src'), { recursive: true });
  writeFileSync(join(root, 'README.md'), '# Inventory fallback absence fixture\n');
  writeFileSync(join(root, 'src', 'index.ts'), 'export const value = 42;\n');
  return root;
}

function commandArguments(rawArguments: readonly string[] | undefined): readonly string[] {
  if (!rawArguments) return [];
  let index = 0;
  if (rawArguments[index] === '--no-pager') index += 1;
  while (rawArguments[index] === '-c') index += 2;
  return rawArguments.slice(index);
}

function mockInventoryBufferFailure(repoPath: string): void {
  execFileSyncMock.mockImplementation((_file, rawArguments) => {
    const argv = commandArguments(rawArguments);
    if (argv[0] === 'ls-files') {
      throw Object.assign(new Error('stdout maxBuffer length exceeded'), { code: 'ENOBUFS' });
    }
    if (argv[0] === 'rev-parse' && argv[1] === '--is-inside-work-tree') return 'true\n';
    if (argv[0] === 'rev-parse' && argv[1] === '--show-toplevel') {
      return `${realpathSync(repoPath)}\n`;
    }
    if (argv[0] === 'rev-parse' && argv[1] === 'HEAD') {
      return '0123456789abcdef0123456789abcdef01234567\n';
    }
    return '';
  });
}

afterEach(() => {
  execFileSyncMock.mockReset();
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe('tracked-file inventory fallback', () => {
  it('declares an oversized git inventory in JSON, HTML, and markdown', () => {
    const repoPath = fixtureRepo();
    mockInventoryBufferFailure(repoPath);

    const { report } = runCejelScan({ repoPath });

    // The mock answers every other git call with an empty output, the history-depth check
    // included: git exits 0 and prints neither true nor false, and no `.git` entry is visible.
    // Since the operator's ruling of 11 Nov (#574 item 3) the scan states that it got no answer.
    expect(report.scanLimitations).toEqual([
      expect.stringContaining('output exceeded the explicit 8 MiB limit'),
      "Cejel: local git history-depth check gave no answer (git printed neither true nor false). Cejel could not read the history depth from the repository's files either.",
    ]);
    expect(JSON.stringify(report)).toContain('bounded directory walk');
    expect(JSON.stringify(report)).not.toContain('complete tracked inventory');
    expect(JSON.stringify(report)).not.toContain('tracked-scan-eligible');
    expect(JSON.stringify(report)).not.toContain('inventory-scan');
    expect(renderWitanMarkdownReport(report)).toContain('## Scan limitations');
    expect(renderWitanMarkdownReport(report)).toContain('bounded directory walk');
    expect(renderWitanHtmlReport(report)).toContain('Scan limitations');
    expect(renderWitanHtmlReport(report)).toContain('bounded directory walk');
  });

  it('does not describe a bounded directory fallback as a complete tracked inventory', () => {
    const repoPath = fixtureRepoWithoutTests();
    mockInventoryBufferFailure(repoPath);

    const { report } = runCejelScan({ repoPath });

    expect(
      report.criteria.flatMap((criterion) =>
        criterion.findings.map(({ summary }) => summary),
      ),
    ).toContain(WITAN_DIRECTORY_WALK_AUTHENTICATED_A1_ABSENCE_SUMMARY);
    expect(JSON.stringify(report)).not.toContain('complete tracked inventory');
    expect(JSON.stringify(report)).not.toContain('inventory-scan');
  });

  it('makes an oversized LLM-pack inventory a hard failure instead of a silent downgrade', () => {
    const repoPath = fixtureRepo();
    mockInventoryBufferFailure(repoPath);

    expect(() => listCejelLlmPackFiles(repoPath)).toThrow(
      'local git tracked-file inventory exceeded the 8 MiB output limit',
    );
  });

  it('keeps a nested scan on the declared fallback when monorepo inventory retries fail', () => {
    const rootPath = fixtureRepo();
    const nestedPath = join(rootPath, 'packages', 'app');
    mkdirSync(join(nestedPath, 'src'), { recursive: true });
    writeFileSync(join(nestedPath, 'src', 'index.ts'), 'export const nested = true;\n');
    writeFileSync(
      join(nestedPath, 'package.json'),
      '{"name":"nested-inventory-fallback","version":"1.0.0"}\n',
    );
    mockInventoryBufferFailure(rootPath);

    const { report } = runCejelScan({ repoPath: nestedPath });

    expect(report.scanLimitations).toEqual(
      expect.arrayContaining([
        expect.stringContaining('bounded directory walk'),
        expect.stringContaining('continued without monorepo root-level shared configuration'),
      ]),
    );
    expect(report.criteria.length).toBeGreaterThan(0);
  });

  it.each(['git_absent', 'not_a_repo'] as const)(
    'keeps %s as a normal directory-walk certificate',
    (condition) => {
      const repoPath = fixtureRepo();
      execFileSyncMock.mockImplementation(() => {
        if (condition === 'git_absent') {
          throw Object.assign(new Error('spawn git ENOENT'), { code: 'ENOENT' });
        }
        throw Object.assign(new Error('fatal'), {
          status: 128,
          stderr: 'fatal: not a git repository (or any parent up to mount point)',
        });
      });

      const { report } = runCejelScan({ repoPath });

      expect(report.scanLimitations).toEqual(
        expect.arrayContaining([
          expect.stringContaining('Cejel used a bounded directory walk with different exclusion semantics'),
        ]),
      );
      expect(report.criteria.length).toBeGreaterThan(0);
      // Operator ruling of 2 Nov: Cejel read no history here, so under every rubric the report
      // gives no composite and no verdict (a history abstention), while each criterion is still read
      // and shown from the directory walk.
      expect(report.overallScore).toBeNull();
      expect(report.verdict).toBe('insufficient_source');
      expect(report.insufficientSourceReason).toMatch(/\(reason: (?:no_git_history|history_depth_unknown)\)/);
      expect(report.repo.headSha).toBeUndefined();
      expect(JSON.stringify(report)).not.toContain('complete tracked inventory');
      expect(JSON.stringify(report)).not.toContain('tracked-scan-eligible');
      expect(JSON.stringify(report)).not.toContain('inventory-scan');
    },
  );
});
