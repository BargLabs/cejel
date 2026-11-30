import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { scoreRepoWithPublicCejel } from '../public-scan.js';
import { WITAN_RUBRIC_VERSION_V17, WITAN_RUBRIC_VERSION_V27 } from '../rubric-version.js';
import type { WitanReport } from '../schemas.js';
import { SHALLOW_A2_SYNTHETIC_SECRET_LINE } from './fixtures/shallow-a2-shapes.js';

let repoPath = '';

function git(args: readonly string[], input?: string): string {
  return execFileSync('git', [...args], {
    cwd: repoPath,
    encoding: 'utf8',
    input,
    stdio: ['pipe', 'pipe', 'pipe'],
  }).trim();
}

function commit(message: string): void {
  git(['commit', '--quiet', '-m', message]);
}

function a2(report: WitanReport) {
  return report.criteria.find(({ id }) => id === 'A2')!;
}

function scan(rubricVersion: string): WitanReport {
  return scoreRepoWithPublicCejel({
    repoPath,
    productSlug: 'history-type-change',
    productDisplayName: 'History type-change fixture',
    generatedAt: '2026-11-29T00:00:00.000Z',
    rubricVersion,
    ingestPatterns: [],
    autoDiscoverIngest: false,
  });
}

describe('#573: history secrets introduced by a type change are read', () => {
  beforeAll(() => {
    repoPath = mkdtempSync(join(tmpdir(), 'cejel-history-type-change-573-'));
    mkdirSync(join(repoPath, 'src'));
    execFileSync('git', ['init', '--quiet', '--initial-branch=main'], { cwd: repoPath });
    git(['config', 'user.name', 'Cejel test']);
    git(['config', 'user.email', 'cejel-test@example.invalid']);
    git(['config', 'commit.gpgsign', 'false']);
    writeFileSync(join(repoPath, 'package.json'), '{"name":"history-type-change","version":"1.0.0"}\n');
    writeFileSync(join(repoPath, 'src', 'index.js'), 'export const ok = true;\n');
    git(['add', 'package.json', 'src/index.js']);
    commit('base');

    // Create a symlink tree entry without relying on host symlink privileges. The next tree
    // replaces it with a regular file (Git status T), and the following commit deletes it.
    const linkBlob = git(['hash-object', '-w', '--stdin'], 'placeholder.env');
    git(['update-index', '--add', '--cacheinfo', `120000,${linkBlob},.env`]);
    commit('add symlink');

    const secretBlob = git(['hash-object', '-w', '--stdin'], `${SHALLOW_A2_SYNTHETIC_SECRET_LINE}\n`);
    git(['update-index', '--add', '--cacheinfo', `100644,${secretBlob},.env`]);
    commit('replace symlink with credential file');

    git(['update-index', '--force-remove', '--', '.env']);
    commit('delete credential file');
  }, 120_000);

  afterAll(() => {
    if (repoPath) rmSync(repoPath, { recursive: true, force: true });
  });

  it.each([WITAN_RUBRIC_VERSION_V17, WITAN_RUBRIC_VERSION_V27])(
    '%s reports the synthetic credential from the historical regular-file blob',
    (rubricVersion) => {
      const report = scan(rubricVersion);
      expect(a2(report).findings.some(({ summary }) => /secret.*git history/i.test(summary))).toBe(true);
      expect(report.scanLimitations ?? []).toEqual([]);
    },
  );
});
