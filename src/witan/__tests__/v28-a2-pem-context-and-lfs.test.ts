import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

import { witanV27LfsPointerNotApplicablePrefix } from '../abstention.js';
import { scoreRepoWithPublicCejel } from '../public-scan.js';
import { a2ApplicabilityReadsPointerContent, isTestOrFixturePath, isV28NonProductionPath } from '../repo-signals.js';
import {
  WITAN_RUBRIC_VERSION_V17,
  WITAN_RUBRIC_VERSION_V23,
  WITAN_RUBRIC_VERSION_V27,
  WITAN_RUBRIC_VERSION_V28,
} from '../rubric-version.js';
import { WITAN_LFS_POINTER_CITATION_LABEL } from '../abstention.js';
import type { WitanCriterionScore, WitanReport } from '../schemas.js';
import { HERMETIC_GIT_ENV } from './fixtures/behaviour-corpus.js';
import {
  V28_A2_PEM_LFS_FIXTURES,
  V28_ITEM_E_EXCLUDED_UPSTREAM_KEY_PATH,
  V28_ITEM_E_FIXTURES,
  V28_ITEM_E_NON_PRODUCTION_KEY_PATHS,
  V28_ITEM_E_PRODUCTION_KEY_PATHS,
  V28_ITEM_F_UNREAD_POINTER_PATHS,
  type V28A2PemLfsFixture,
  v28ItemEHistoryFixtureName,
  v28ItemETreeFixtureName,
} from './fixtures/v28-a2-pem-context-and-lfs-fixtures.js';
import { v28Rises } from './v28-rises.js';

// goal_cejel_v28_a2_pem_context_and_lfs_2026-12-09 (operator rulings of 8 and 9 Dec 2026). The card's
// item A is the v28 declaration's A2 item E: a PEM private key at a test, demo, example, vendored or
// CI path is informational and does not make A2 applicable. The card's item B is A2 item F: a scored
// A2 survives Git LFS pointers A2 never reads. Synthetic repositories and paths only.

const V17 = WITAN_RUBRIC_VERSION_V17;
const V23 = WITAN_RUBRIC_VERSION_V23;
const V27 = WITAN_RUBRIC_VERSION_V27;
const V28 = WITAN_RUBRIC_VERSION_V28;
const PEM = /PEM-formatted private key/i;

const dirs = new Map<string, string>();
const reports = new Map<string, WitanReport>();

function makeRepo(fixture: V28A2PemLfsFixture): string {
  const dir = mkdtempSync(join(tmpdir(), 'witan-v28-a2-pem-lfs-'));
  const git = (...args: string[]) => execFileSync('git', args, { cwd: dir, env: HERMETIC_GIT_ENV, stdio: 'pipe' });
  git('init', '--quiet');
  fixture.commits.forEach((files, index) => {
    for (const [relativePath, contents] of Object.entries(files)) {
      const path = join(dir, relativePath);
      if (contents === null) {
        rmSync(path);
        continue;
      }
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, contents, 'utf8');
    }
    git('add', '--all');
    git('commit', '--quiet', '--no-gpg-sign', '-m', `synthetic ${index + 1}`);
  });
  return dir;
}

function score(name: string, rubricVersion: string): WitanReport {
  const key = `${rubricVersion}/${name}`;
  const cached = reports.get(key);
  if (cached) return cached;
  const dir = dirs.get(name);
  if (!dir) throw new Error(`unknown fixture ${name}`);
  const report = scoreRepoWithPublicCejel({
    repoPath: dir,
    productSlug: 'synthetic-v28-a2-pem-lfs',
    productDisplayName: 'Synthetic v28 A2 PEM and LFS',
    generatedAt: '2026-12-16T00:00:00.000Z',
    rubricVersion,
    ingestPatterns: [],
    autoDiscoverIngest: false,
  });
  reports.set(key, report);
  return report;
}

function a2(name: string, rubricVersion: string): WitanCriterionScore {
  const found = score(name, rubricVersion).criteria.find((entry) => entry.id === 'A2');
  if (!found) throw new Error(`${name}@${rubricVersion} has no A2`);
  return found;
}

const pemFindings = (name: string, rubricVersion: string) =>
  a2(name, rubricVersion).findings.filter(({ summary }) => PEM.test(summary));

beforeAll(() => {
  for (const fixture of V28_A2_PEM_LFS_FIXTURES) dirs.set(fixture.name, makeRepo(fixture));
}, 180_000);

describe('isV28NonProductionPath', () => {
  it('holds for test, demo, example, vendored and CI paths', () => {
    for (const path of [
      ...V28_ITEM_E_NON_PRODUCTION_KEY_PATHS,
      'test/server.key',
      'pkg/server-tests/tls/key.pem',
      'pkg/test-keys/root.key',
      'Vendored/tls/ca.key',
      '3rdparty/openssl/ca.key',
      'third-party/x/ca.key',
      'ThirdParty/x/ca.key',
      'vendor/x/ca.key',
      'lib/MockCerts/ca.key',
      'keys/dummy.key',
      'keys/fake_root.key',
      'keys/sample1.key',
      'keys/testdata/root.key',
      'specs/tls/root.key',
      'keys/my testing key.pem',
    ]) {
      expect(isV28NonProductionPath(path), path).toBe(true);
    }
  });

  it('does not hold for ordinary paths, or for a token inside a longer word', () => {
    for (const path of [
      ...V28_ITEM_E_PRODUCTION_KEY_PATHS,
      V28_ITEM_E_EXCLUDED_UPSTREAM_KEY_PATH,
      'certs/server.key',
      'keys/root.key',
      'deploy/server.key',
      'k8s/base/secrets/tls.key',
      'helm/app/templates/tls.key',
      'charts/app/values/secret-values.yaml',
      'payments-gateway.key',
      'src/contest/key.pem',
      'src/protest.key',
      'ci.key',
      'ci-config/server.key',
      'src/cinema/server.key',
    ]) {
      expect(isV28NonProductionPath(path), path).toBe(false);
    }
  });

  it('includes every isTestOrFixturePath path', () => {
    for (const path of ['tests/a.key', 'fixtures/a.key', 'examples/a.key', 'demo/a.key', 'src/a.test.key', 'e2e/a.key']) {
      expect(isTestOrFixturePath(path), path).toBe(true);
      expect(isV28NonProductionPath(path), path).toBe(true);
    }
  });
});

describe('item E: a PEM key at a non-production path is informational under v28', () => {
  it('in the tree, as A2s only surface: the finding is info and A2 is not applicable under v28 as under v27', () => {
    for (const path of V28_ITEM_E_NON_PRODUCTION_KEY_PATHS) {
      const name = v28ItemETreeFixtureName(path);
      expect(a2(name, V27).status, name).toBe('not_applicable');
      expect(a2(name, V28).status, name).toBe('not_applicable');
      const fired = pemFindings(name, V28);
      expect(
        fired.map(({ severity, summary, evidence }) => [severity, summary, evidence?.path]),
        name,
      ).toEqual([
        [
          'info',
          `PEM-formatted private key in a test/fixture file (${path}) — likely fixture data, not a production leak; verify.`,
          path,
        ],
      ]);
    }
  });

  it('in history: the finding is info, with the history test/fixture wording', () => {
    for (const path of V28_ITEM_E_NON_PRODUCTION_KEY_PATHS) {
      const name = v28ItemEHistoryFixtureName(path);
      const fired = pemFindings(name, V28);
      expect(fired.map(({ severity, summary }) => [severity, summary]), name).toEqual([
        [
          'info',
          `PEM-formatted private key in git history for a test/fixture file (${path}) — likely fixture data, not a production leak; verify.`,
        ],
      ]);
      expect(a2(name, V28).findings.some(({ severity }) => severity === 'critical'), name).toBe(false);
    }
  });

  it('in history only, as A2s only surface: not applicable under v28 as under v27, the info finding reported', () => {
    const name = 'v28-a2e-history-only-surface-spec-key';
    expect(a2(name, V27).status).toBe('not_applicable');
    expect(a2(name, V28).status).toBe('not_applicable');
    expect(pemFindings(name, V28).map(({ severity }) => severity)).toEqual(['info']);
  });

  it('beside another A2 surface: A2 is scored and the finding is info', () => {
    const name = 'v28-a2e-tree-spec-key-beside-surface';
    expect(a2(name, V28).status).not.toBe('not_applicable');
    expect(pemFindings(name, V28).map(({ severity }) => severity)).toEqual(['info']);
    expect(a2(name, V28).score).toBe(a2(name, V27).score);
  });

  it('an informational key earlier in the scan never hides a production key later in it', () => {
    const name = 'v28-a2e-tree-fixture-key-then-production-key';
    const critical = pemFindings(name, V28).filter(({ severity }) => severity === 'critical');
    expect(critical.map(({ evidence }) => evidence?.path)).toEqual(['zzz/deploy/server.key']);
  });
});

describe('item E: a key at an ordinary path stays critical under v28', () => {
  it('in the tree: critical, and A2 scored by item C', () => {
    for (const path of V28_ITEM_E_PRODUCTION_KEY_PATHS) {
      const name = v28ItemETreeFixtureName(path);
      expect(pemFindings(name, V28).map(({ severity, evidence }) => [severity, evidence?.path]), name).toEqual([
        ['critical', path],
      ]);
      expect(a2(name, V28).status, name).not.toBe('not_applicable');
    }
  });

  it('in history: critical', () => {
    for (const path of V28_ITEM_E_PRODUCTION_KEY_PATHS) {
      const name = v28ItemEHistoryFixtureName(path);
      expect(pemFindings(name, V28).map(({ severity }) => severity), name).toEqual(['critical']);
    }
  });

  it('a key under docs/ is set aside before the PEM grammar runs, before and after item E', () => {
    expect(pemFindings(v28ItemETreeFixtureName(V28_ITEM_E_EXCLUDED_UPSTREAM_KEY_PATH), V28)).toEqual([]);
    expect(pemFindings(v28ItemEHistoryFixtureName(V28_ITEM_E_EXCLUDED_UPSTREAM_KEY_PATH), V28)).toEqual([]);
  });
});

describe('item E: the boundaries', () => {
  it('a default administrative credential under spec/ is not a PEM key, and stays critical under v28', () => {
    const name = 'v28-a2e-default-admin-in-spec';
    const fired = a2(name, V28).findings.filter(({ summary }) => /default administrative credential/i.test(summary));
    expect(fired.map(({ severity }) => severity)).toEqual(['critical']);
  });

  it('v17 and v27 read no PEM key on any item E fixture', () => {
    for (const { name } of V28_ITEM_E_FIXTURES) {
      expect(pemFindings(name, V17), name).toEqual([]);
      expect(pemFindings(name, V27), name).toEqual([]);
    }
  });

  it("v23's PEM findings keep isTestOrFixturePath: no item E path is informational under v23 unless that rule says so", () => {
    for (const path of [...V28_ITEM_E_NON_PRODUCTION_KEY_PATHS, ...V28_ITEM_E_PRODUCTION_KEY_PATHS]) {
      for (const name of [v28ItemETreeFixtureName(path), v28ItemEHistoryFixtureName(path)]) {
        for (const finding of pemFindings(name, V23)) {
          expect(finding.severity, name).toBe(isTestOrFixturePath(path) ? 'info' : 'critical');
        }
      }
    }
  });
});

describe('item F: a scored A2 survives Git LFS pointers it never reads', () => {
  it('A2 reads none of the pointer types the fixture uses, and does read the implementation file', () => {
    for (const path of V28_ITEM_F_UNREAD_POINTER_PATHS) {
      expect(a2ApplicabilityReadsPointerContent(path), path).toBe(false);
    }
    expect(a2ApplicabilityReadsPointerContent('src/crypto/hmac.js')).toBe(true);
  });

  it('under v27 A2 abstains on the pointers', () => {
    expect(a2('v28-a2f-scored-with-unread-pointers', V27).status).toBe('insufficient_data');
  });

  it("under v28 A2 keeps the control's score and status, cites the pointers and names them in one sentence", () => {
    const name = 'v28-a2f-scored-with-unread-pointers';
    const kept = a2(name, V28);
    const control = a2('v28-a2f-scored-control', V28);
    expect(kept.status).toBe(control.status);
    expect(kept.score).toBe(control.score);
    expect(kept.metrics).toEqual(control.metrics);
    const cited = kept.evidence.filter(({ label }) => label === WITAN_LFS_POINTER_CITATION_LABEL).map(({ path }) => path);
    expect(cited).toEqual([...V28_ITEM_F_UNREAD_POINTER_PATHS].sort((left, right) => left.localeCompare(right)));
    const sentences = (kept.disclosures ?? []).filter((text) => text.startsWith(witanV27LfsPointerNotApplicablePrefix('A2')));
    expect(sentences).toHaveLength(1);
    for (const path of V28_ITEM_F_UNREAD_POINTER_PATHS) expect(sentences[0]).toContain(path);
    expect(sentences[0]).toContain('None is a file A2 reads');
    expect(score(name, V28).contentReadSummary?.affectedCriteria ?? []).not.toContain('A2');
  });

  it('with one pointer at an implementation file, v28 abstains as v27 does', () => {
    const name = 'v28-a2f-scored-with-unread-pointers-and-source-pointer';
    expect(a2(name, V27).status).toBe('insufficient_data');
    expect(a2(name, V28).status).toBe('insufficient_data');
  });
});

// Every fixture here on which v28 scores above v27, with the item that raises it. Item C (21 Nov)
// raises A2 by the not-applicable exit where a production-path key is A2's only surface; item F
// keeps a scored A2 that v27 abstains. Item E never raises v28 above v27.
export const V28_A2_PEM_LFS_DECLARED_RISES: Readonly<Record<string, 'C' | 'F'>> = {
  ...Object.fromEntries(V28_ITEM_E_PRODUCTION_KEY_PATHS.map((path) => [v28ItemETreeFixtureName(path), 'C'])),
  'v28-a2e-tree-fixture-key-then-production-key': 'C',
  'v28-a2f-scored-with-unread-pointers': 'F',
};

describe('no rise above v27 except by a declared item', () => {
  it('every v28 rise over v27, the not-applicable exit included, is declared, and each declared rise happens', () => {
    const undeclared: string[] = [];
    for (const { name } of V28_A2_PEM_LFS_FIXTURES) {
      const moved = v28Rises(score(name, V27), score(name, V28));
      const item = V28_A2_PEM_LFS_DECLARED_RISES[name];
      if (moved.length > 0 && item === undefined) undeclared.push(`${name}: ${moved.join(', ')}`);
      if (item !== undefined) expect(moved.length, `${name} is declared to rise by item ${item}`).toBeGreaterThan(0);
    }
    expect(undeclared).toEqual([]);
  });

  it('item E never raises v28 above v27, on any non-production key fixture', () => {
    for (const path of V28_ITEM_E_NON_PRODUCTION_KEY_PATHS) {
      for (const name of [v28ItemETreeFixtureName(path), v28ItemEHistoryFixtureName(path)]) {
        expect(v28Rises(score(name, V27), score(name, V28)), name).toEqual([]);
      }
    }
  });
});
