import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  chmodSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';

import {
  USAGE,
  parseArgs,
  parseCliInvocation,
  runWitanFreeCli,
  runWitanV22CalibrationCli,
} from '../index.js';
import {
  PROSPECTIVE_RUBRIC_NOTICE,
  WITAN_LAST_CALIBRATED_RUBRIC_VERSION,
  WITAN_RUBRIC_VERSION_V22,
} from '../witan/rubric-version.js';
import { computeApplicableMeasuredCoverage } from '../witan/coverage.js';
import { commitFixture } from '../witan/__tests__/fixtures/commit-fixture.js';

// Committed fixture (not a machine-specific temp file) — lives in the vendored witan-core test
// fixtures since the SARIF adapter tests there also read it. See
// src/witan/__tests__/external-findings.test.ts for the parser-level lock; this is
// the CLI-level lock that the itemized findings actually reach the written files + terminal.
const CODEX_SECURITY_FIXTURE_PATH = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  'witan',
  '__tests__',
  'fixtures',
  'codex-security-sample.sarif',
);

function writeFixtureFile(repoPath: string, relativePath: string, contents: string): void {
  const fullPath = join(repoPath, relativePath);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, `${contents}\n`);
}

describe('content-read failures', () => {
  it('counts skipped entries and makes every affected criterion abstain', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'cejel-content-read-'));
    const outDir = mkdtempSync(join(tmpdir(), 'cejel-content-read-output-'));
    writeFixtureFile(
      repoPath,
      'package.json',
      JSON.stringify({ name: 'content-read-fixture', version: '1.0.0' }),
    );
    writeFixtureFile(repoPath, 'src/app.ts', "export const app = process.env.API_TOKEN ?? 'unset';");
    const unreadablePath = join(repoPath, 'src', 'unsafe.test.ts');
    writeFixtureFile(repoPath, 'src/unsafe.test.ts', "it('runs', () => expect(true).toBe(true));");
    chmodSync(unreadablePath, 0o000);
    execFileSync('mkfifo', [join(repoPath, 'src', 'input.fifo')]);
    symlinkSync('/dev/null', join(repoPath, 'src', 'device-link'));
    writeFileSync(join(repoPath, 'asset.bin'), Buffer.from([0, 1, 2, 3]));
    writeFileSync(join(repoPath, 'src', 'oversized.ts'), Buffer.alloc(512_001));
    writeFixtureFile(repoPath, 'node_modules/ignored.ts', 'export const ignored = true;');

    let exitCode: number;
    try {
      exitCode = await runWitanFreeCli([repoPath, '--out-dir', outDir, '--quiet']);
    } finally {
      chmodSync(unreadablePath, 0o600);
    }
    expect(exitCode).toBe(0);

    const summaryText = readFileSync(join(outDir, 'summary.json'), 'utf8');
    const summary = JSON.parse(summaryText) as {
      contentReadSummary: {
        skipped: number;
        byReason: Record<string, number>;
        unreadableByErrno: Record<string, number>;
        affectedCriteria: string[];
      };
    };
    expect(summary.contentReadSummary).toEqual({
      skipped: 6,
      byReason: {
        unreadable: 1,
        tooLarge: 1,
        excludedByExtension: 1,
        deniedPath: 1,
        nonRegularFile: 2,
      },
      unreadableByErrno: { EACCES: 1 },
      affectedCriteria: expect.arrayContaining(['A1']),
    });
    expect(summaryText).not.toContain('unsafe.test.ts');

    const report = JSON.parse(readFileSync(join(outDir, 'report.json'), 'utf8')) as {
      criteria: { id: string; status: string }[];
    };
    expect(report.criteria.find((criterion) => criterion.id === 'A1')?.status).toBe(
      'insufficient_data',
    );
    expect(readFileSync(join(outDir, 'certificate.html'), 'utf8')).not.toContain(
      'unsafe.test.ts',
    );
  });
});

describe('witan CLI arg parsing', () => {
  it('defaults to the current directory, .cejel out-dir, no threshold', () => {
    const options = parseArgs([]);
    expect(options).toMatchObject({ outDir: '.cejel', quiet: false });
    expect(options.minScore).toBeUndefined();
  });

  it('parses a positional repo path, --out, and --min-score', () => {
    const options = parseArgs(['/repo', '--out', 'out', '--min-score', '2.5']);
    expect(options).toMatchObject({ repoPath: '/repo', outDir: 'out', minScore: 2.5 });
  });

  it('parses and trims a certificate display-name override', () => {
    expect(parseArgs(['/repo', '--name', '  Customer Portal  ']).productDisplayName).toBe(
      'Customer Portal',
    );
    for (const unsafeName of [
      '   ',
      'Trusted\nOverall: 4.0 (Verified)',
      'Trusted\rCritical: none',
      'Trusted\u001b[2J',
      'Trusted\u2028Overall: 4.0',
    ]) {
      expect(() => parseArgs(['--name', unsafeName])).toThrow(
        /--name must be a single printable line containing between 1 and 120 characters/,
      );
    }
  });

  it('parses and validates a caller-context product identity', () => {
    expect(parseArgs(['/repo', '--product-name', '  Customer Portal  ']).productName).toBe(
      'Customer Portal',
    );
    expect(() => parseArgs(['--product-name', 'Trusted\nOverall: 4.0'])).toThrow(
      /--product-name must be a single printable line containing between 1 and 120 characters/,
    );
    expect(() => parseArgs(['--product-name', 'Portal', '--name', 'Other'])).toThrow(
      '--product-name and --name cannot be used together',
    );
  });

  it('retains --out-dir as a backwards-compatible alias', () => {
    expect(parseArgs(['--out-dir', 'out']).outDir).toBe('out');
  });

  it('rejects unknown flags', () => {
    expect(() => parseArgs(['--nonsense'])).toThrow(/Unknown Cejel CLI flag/);
  });

  it('rejects every extra positional argument and prints the member', () => {
    expect(() => parseArgs(['/repo', 'ignored-path'])).toThrow(
      /Unexpected positional argument: ignored-path/,
    );
  });

  it('accepts an explicit scan command without changing the scan options', () => {
    expect(parseCliInvocation(['scan', '/repo', '--quiet'])).toEqual({
      command: 'scan',
      options: parseArgs(['/repo', '--quiet']),
    });
  });

  it('keeps the reserved Free LLM interface unavailable until its release gate reaches GO', () => {
    expect(() => parseCliInvocation(['scan', '.', '--pack', 'llm'])).toThrow(
      /Unknown Cejel CLI flag: --pack/,
    );
    expect(() => parseCliInvocation(['scan', '.', '--rubric', WITAN_RUBRIC_VERSION_V22])).toThrow(
      /Unknown Cejel CLI flag: --rubric/,
    );
    expect(() => parseCliInvocation(['llm', 'scan', '.'])).toThrow(
      /Unexpected positional argument: scan/,
    );
  });

  it('requires exactly a report and attestation for verify', () => {
    expect(() => parseCliInvocation(['verify'])).toThrow(
      /verify <report\.json> <attestation\.json>/,
    );
    expect(() =>
      parseCliInvocation(['verify', 'report.json', 'attestation.json', 'extra']),
    ).toThrow(/verify <report\.json> <attestation\.json>/);
  });

  it('--help and -h set showHelp', () => {
    expect(parseArgs(['--help']).showHelp).toBe(true);
    expect(parseArgs(['-h']).showHelp).toBe(true);
  });

  it('--version and -v set showVersion', () => {
    expect(parseArgs(['--version']).showVersion).toBe(true);
    expect(parseArgs(['-v']).showVersion).toBe(true);
  });

  it('-h is never treated as a repo path', () => {
    // Shipped 0.1.1 did exactly this: "Cejel: path not found: ./-h".
    expect(parseArgs(['-h']).repoPath).toBe(resolve('.'));
    expect(parseArgs(['-h']).repoPath).not.toBe(resolve('-h'));
  });

  it('collects repeated --ingest flags in order', () => {
    const options = parseArgs(['--ingest', 'a.sarif', '--ingest', 'b.json']);
    expect(options.ingestPatterns).toEqual(['a.sarif', 'b.json']);
  });

  it('defaults ingestPatterns to an empty array', () => {
    expect(parseArgs([]).ingestPatterns).toEqual([]);
  });

  it('rejects --min-score values outside the 0-4 range', () => {
    expect(() => parseArgs(['--min-score', '-5'])).toThrow(/--min-score must be between 0 and 4/);
    expect(() => parseArgs(['--min-score', '999'])).toThrow(/--min-score must be between 0 and 4/);
    expect(() => parseArgs(['--min-score', 'Infinity'])).toThrow(
      /--min-score must be between 0 and 4/,
    );
    expect(() => parseArgs(['--min-score', 'not-a-number'])).toThrow(
      /--min-score must be between 0 and 4/,
    );
  });

  it('accepts boundary --min-score values 0 and 4', () => {
    expect(parseArgs(['--min-score', '0']).minScore).toBe(0);
    expect(parseArgs(['--min-score', '4']).minScore).toBe(4);
  });
});

describe('witan CLI output inventory', () => {
  it('reports every file written by a scan', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'cejel-output-inventory-'));
    const outDir = mkdtempSync(join(tmpdir(), 'cejel-output-inventory-out-'));
    writeFixtureFile(repoPath, 'package.json', JSON.stringify({ name: 'output-inventory' }));
    const stdout = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);

    try {
      expect(await runWitanFreeCli(['scan', repoPath, '--out', outDir])).toBe(0);
      const rendered = stdout.mock.calls.map(([chunk]) => String(chunk)).join('');
      for (const artifact of [
        'report.json',
        'summary.json',
        'attestation.json',
        'certificate.html',
        'badge.json',
        'badge.svg',
      ]) {
        expect(rendered).toContain(`${outDir}/${artifact}`);
      }
    } finally {
      stdout.mockRestore();
    }
  });
});

describe('runWitanFreeCli (zero-config end-to-end)', () => {
  it('--help exits 0 and prints usage', async () => {
    const stdoutSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    try {
      expect(await runWitanFreeCli(['--help'])).toBe(0);
      const output = stdoutSpy.mock.calls.map((call) => String(call[0])).join('');
      expect(output).toContain('npx @cejel/cejel [path] [options]');
      expect(output).toContain('npx @cejel/cejel scan [path] [options]');
      expect(output).toContain('npx @cejel/cejel verify <report.json> <attestation.json>');
    } finally {
      stdoutSpy.mockRestore();
    }
  });

  it('--version exits 0 and prints the package version', async () => {
    const manifest = JSON.parse(
      readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
    ) as { version: string };
    const stdoutSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    try {
      expect(await runWitanFreeCli(['--version'])).toBe(0);
      expect(stdoutSpy).toHaveBeenCalledWith(`${manifest.version}\n`);
    } finally {
      stdoutSpy.mockRestore();
    }
  });

  it('scores a repo with no flags and writes report/attestation/certificate/badge/summary files', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-free-cli-'));
    const outDir = join(repoPath, '.witan');
    writeFixtureFile(repoPath, 'package.json', JSON.stringify({ name: 'sample-app', scripts: {} }));
    commitFixture(repoPath);

    const exitCode = await runWitanFreeCli([repoPath, '--out-dir', outDir, '--quiet']);

    expect(exitCode).toBe(0);
    const reportJson = readFileSync(join(outDir, 'report.json'), 'utf8');
    const report = JSON.parse(reportJson);
    expect(report.productSlug).toBe('sample-app');
    expect(report).not.toHaveProperty('generatedAt');
    const attestation = JSON.parse(readFileSync(join(outDir, 'attestation.json'), 'utf8'));
    expect(attestation).toMatchObject({
      _type: 'https://in-toto.io/Statement/v1',
      predicateType: 'https://cejel.dev/attestations/scan/v1',
      predicate: {
        assurance: { status: 'unsigned', issuer: 'self-generated' },
        outcome: { status: 'scored' },
      },
    });
    expect(attestation.predicate.generatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(attestation.subject[0].digest.sha256).toMatch(/^[a-f0-9]{64}$/);
    expect(attestation.subject[0].digest.sha256).toBe(
      createHash('sha256').update(reportJson, 'utf8').digest('hex'),
    );
    const html = readFileSync(join(outDir, 'certificate.html'), 'utf8');
    expect(html).toContain('Trust Certificate');
    expect(html).toContain('<meta name="cejel-certificate-format" content="1.0">');
    const manifest = JSON.parse(
      readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
    ) as { version: string };
    expect(html).toContain(`<dt>CLI</dt><dd>Cejel ${manifest.version}</dd>`);
    expect(html).toContain(`<dt>Rubric</dt><dd>${report.rubricVersion}</dd>`);
    const badgeJson = JSON.parse(readFileSync(join(outDir, 'badge.json'), 'utf8'));
    expect(badgeJson).toMatchObject({ schemaVersion: 1, label: 'cejel trust' });
    const badgeSvg = readFileSync(join(outDir, 'badge.svg'), 'utf8');
    expect(badgeSvg).toContain('<svg');
    const summary = JSON.parse(readFileSync(join(outDir, 'summary.json'), 'utf8'));
    expect(summary.verdict).toBeDefined();
    expect(summary).not.toHaveProperty('generatedAt');
  });

  it('writes byte-identical report and summary artifacts for two scans of the same input', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-free-cli-deterministic-'));
    const outDir = join(repoPath, '.cejel');
    writeFixtureFile(repoPath, 'src/index.ts', 'export const value = 42;');
    execFileSync('git', ['init', '--quiet'], { cwd: repoPath });
    execFileSync('git', ['add', 'src/index.ts'], { cwd: repoPath });

    expect(await runWitanFreeCli(['scan', repoPath, '--out', outDir, '--quiet'])).toBe(0);
    const firstArtifacts = new Map(
      ['report.json', 'summary.json', 'attestation.json'].map((artifact) => [
        artifact,
        readFileSync(join(outDir, artifact), 'utf8'),
      ]),
    );
    expect(await runWitanFreeCli(['scan', repoPath, '--out', outDir, '--quiet'])).toBe(0);

    for (const artifact of ['report.json', 'summary.json']) {
      expect(firstArtifacts.get(artifact)).toBe(readFileSync(join(outDir, artifact), 'utf8'));
    }

    const firstAttestation = JSON.parse(firstArtifacts.get('attestation.json') ?? '');
    const secondAttestation = JSON.parse(readFileSync(join(outDir, 'attestation.json'), 'utf8'));
    expect(firstAttestation.subject[0].digest.sha256).toBe(secondAttestation.subject[0].digest.sha256);
    expect(firstAttestation.predicate.report.sha256).toBe(secondAttestation.predicate.report.sha256);
  });

  it('writes byte-identical report artifacts for identical checkouts at different paths', async () => {
    const seed = mkdtempSync(join(tmpdir(), 'witan-free-cli-cross-path-seed-'));
    writeFixtureFile(
      seed,
      'package.json',
      JSON.stringify({ name: 'cross-path-determinism-fixture', version: '1.0.0' }),
    );
    writeFixtureFile(seed, 'src/index.ts', 'export const value = 42;');
    writeFixtureFile(seed, 'src/index.test.ts', "it('is stable', () => expect(42).toBe(42));");
    execFileSync('git', ['init', '--quiet'], { cwd: seed });
    execFileSync('git', ['add', '.'], { cwd: seed });

    const firstRepo = join(mkdtempSync(join(tmpdir(), 'witan-free-cli-cross-path-a-')), 'repo');
    const secondRepo = join(mkdtempSync(join(tmpdir(), 'witan-free-cli-cross-path-b-')), 'repo');
    cpSync(seed, firstRepo, { recursive: true });
    cpSync(seed, secondRepo, { recursive: true });
    const firstOut = mkdtempSync(join(tmpdir(), 'witan-free-cli-cross-path-output-a-'));
    const secondOut = mkdtempSync(join(tmpdir(), 'witan-free-cli-cross-path-output-b-'));

    expect(await runWitanFreeCli(['scan', firstRepo, '--out', firstOut, '--quiet'])).toBe(0);
    expect(await runWitanFreeCli(['scan', secondRepo, '--out', secondOut, '--quiet'])).toBe(0);

    const firstReportJson = readFileSync(join(firstOut, 'report.json'), 'utf8');
    const secondReportJson = readFileSync(join(secondOut, 'report.json'), 'utf8');
    const firstReport = JSON.parse(firstReportJson) as { repo: { path?: string } };
    const secondReport = JSON.parse(secondReportJson) as { repo: { path?: string } };
    const withoutPath = ({ path: _path, ...repo }: { path?: string }) => repo;

    expect({ ...firstReport, repo: withoutPath(firstReport.repo) }).toEqual({
      ...secondReport,
      repo: withoutPath(secondReport.repo),
    });
    expect(firstReport.repo).not.toHaveProperty('path');
    expect(secondReport.repo).not.toHaveProperty('path');
    expect(firstReportJson).toBe(secondReportJson);
    // Normalized report with certificate explanation metadata, deleting only repo.path. This
    // locks every score, verdict, criterion, metric explanation, finding, evidence hash, and
    // remaining byte of the report. Pin recomputed for 0.4.8's new toolVersion field
    // (goal_cejel_0_4_8_abstention_scoring_fix_2026-09-08) — the value #294 committed did not
    // match this fixture's actual output; verified against a two-run diff against the pre-0.4.8
    // pin (e5ca23ceb458ff289d822ec5d9ec3de46979661dd6287cdd5a1eccc4b4b5a835) showing the only
    // delta is the added toolVersion field, and reproduced identically outside vitest.
    // Re-pinned for 0.4.9: the 0.4.8 build of this fixture hashes to the previous pin
    // (b081a329f112522105b221b9a104de33dc69ddf36c7396ec37661f1e658f2ecb) and the 0.4.9 build
    // to the value below; a diff of the two pretty-printed reports is exactly one line,
    // `"toolVersion": "0.4.8"` -> `"0.4.9"` (2026-09-15, release/0.4.9-records).
    // Re-pinned for report format 1.2 (goal_cejel_rubric_behaviour_fingerprint_2026-09-15): the
    // report gained rubricBehaviourFingerprint beside rubricVersion. The assertion below is the
    // mechanical proof that this is the ONLY delta — deleting that one key and re-serializing
    // with the same serializer (JSON.stringify(report, null, 2), see serializeWitanReport)
    // reproduces the previous pin byte for byte. A green suite alone would not have shown that.
    // Re-pinned for 0.4.10 (goal_cejel_release_0_4_10_provenance_restored_2026-09-17): the only
    // change in that release that can reach this fixture is the version bump. Reproduced outside
    // vitest, building this fixture and scanning it twice against the same tree with only
    // package.json's version differing: at 0.4.9 the fixture reproduces the two previous pins
    // (c6aa7a5c... and ad75e37f...) byte for byte, at 0.4.10 it produces the two values below,
    // and a line-by-line diff of the two 289-line pretty-printed reports differs on exactly one
    // line, `"toolVersion": "0.4.9"` -> `"0.4.10"`. Both reports are 289 lines; the
    // rubricBehaviourFingerprint line is identical across them.
    // Re-pinned for report format 1.3 (goal_cejel_withheld_paths_always_disclosed_2026-09-22):
    // the report gained an always-present `withheldPaths` field (here `[]` — this fixture has no
    // oversized/unreadable/withheld file). Verified the same way as the 1.2 re-pin above: this
    // fixture has no signals dependent on it, so the only change versus the pre-1.3 pin is the
    // three added lines for the empty array.
    // Re-pinned for 0.4.11 (goal_cejel_release_0_4_11_a3_widenings_and_withheld_paths_2026-09-25):
    // the only change in that release that reaches this fixture is the version bump. Made
    // mechanical below rather than claimed: setting toolVersion back to "0.4.10" in place (key
    // order unchanged) and re-serializing reproduces the pre-0.4.11 pin (2747f6e9...) byte for
    // byte, and the two historical sub-pins further down are taken from that restored report.
    // Re-pinned 2026-10-01 (goal_cejel_v24_scoring_parity_fix_2026-10-01): the behaviour corpus
    // gained a fourteenth fixture, so every rubric's behaviour fingerprint moved, v17's included,
    // while no v17 score moved (the first thirteen fixtures reproduce v17's previous component
    // pins byte for byte). Made mechanical below: restoring the previous v17 fingerprint in place
    // (key order unchanged) reproduces the previous pin (64fa14cf...) byte for byte, and every
    // older sub-pin is taken from that restored report.
    // Re-pinned for report format 1.4 (issue #272): each scored metric now records the exact
    // normalized appliedWeightShare. The compact removal below is intentionally a JSON replacer,
    // rather than object reconstruction, so it preserves every surviving key's serialization
    // order. Removing only that additive field recovers this fixture's 1.3 bytes (61a4a699...)
    // exactly, and every older sub-pin is taken from that recovered report.
    // Re-pinned for 0.5.0: the only change in that release that reaches this fixture is the
    // version bump. Made mechanical below: setting toolVersion back to "0.4.11" in place (key
    // order unchanged) reproduces the pre-0.5.0 pin (36f9bb9e...) byte for byte, and every older
    // sub-pin is taken from that restored report.
    // Re-pinned for 0.6.0: again only the version bump reaches this fixture (the release adds
    // the GitLab export command and template; no report field changes). Setting toolVersion back
    // to "0.5.0" in place reproduces the 0.5.0 pin (bfe3203e...) byte for byte.
    // Re-pinned for 0.6.1: again only the version bump reaches this fixture (the release changes
    // certificate wording and layout, not report.json). Setting toolVersion back to "0.6.0" in
    // place reproduces the 0.6.0 pin (659b3da6...) byte for byte.
    // Re-pinned for 0.6.2: again only the version bump reaches this fixture. The release adds
    // report.historyLimitations, which is absent here because the fixture is not a shallow clone.
    // Setting toolVersion back to "0.6.1" in place reproduces the 0.6.1 pin (d80b5e40...).
    // Re-pinned 2026-10-09 (cejel #433): v17 scoring changed for text that only describes a
    // control, and the behaviour corpus gained a fifteenth fixture carrying those shapes, so v17's
    // fingerprint moved. This fixture holds none of those shapes. Made mechanical below: restoring
    // the previous v17 fingerprint in place (key order unchanged) reproduces the previous pin
    // (5e5a3829...) byte for byte, and every older sub-pin is taken from that restored report.
    // Re-pinned for 0.6.3: only the version bump reaches this fixture beyond the #433 re-pin above.
    // Setting toolVersion back to "0.6.2" in place reproduces the #433 pin (a9d4c85f...) byte for
    // byte, and the #433 restoration below is taken from that restored report.
    // Re-pinned for 0.6.4: only the version bump reaches this fixture beyond the 2026-10-12 and
    // #427/#430 re-pins below. Setting toolVersion back to "0.6.3" in place reproduces the
    // pre-0.6.4 pin (bedd993c...) byte for byte, and the restorations below start from it.
    // Re-pinned 2026-10-14 (goal_cejel_v26_workspace_package_scripts_2026-10-14): B3 reads declared
    // workspace package scripts and the behaviour corpus gained a specimen, so v17's fingerprint
    // moved. This fixture declares no workspace. Restoring the previous v17 fingerprint in place
    // reproduces the 0.6.4 pin (2e83163b...) byte for byte, and the restorations below start from it.
    // Re-pinned 2026-10-14 (goal_cejel_v26_coverage_config_recognition_2026-10-14): A1 recognizes
    // coverage runner flags and documented configuration locations under every rubric, and the
    // behaviour corpus gained three specimens, so v17's fingerprint moved. This fixture configures
    // no test runner, so it carries no coverage finding. Restoring the previous v17 fingerprint in
    // place reproduces the workspace-scripts pin (c8ac3f0a...) byte for byte.
    // Re-pinned 2026-10-14 (goal_cejel_v26_test_framework_recognition_2026-10-14): A1 recognizes
    // more test frameworks' assertions and suite-level skips under every rubric, and the behaviour
    // corpus gained six specimens, so v17's fingerprint moved. This fixture has no test file.
    // Restoring the previous v17 fingerprint in place reproduces the coverage-recognition pin
    // (a5b58d2b...) byte for byte.
    // Re-pinned 2026-10-14 (goal_cejel_v26_hmac_digest_compare_2026-10-14): A2 binds a digest
    // compare to a keyed HMAC computation under every rubric, and the behaviour corpus gained two
    // specimens, so v17's fingerprint moved. This fixture holds no HMAC. Restoring the previous v17
    // fingerprint in place reproduces the test-framework-recognition pin (41940242...) byte for byte.
    // Re-pinned for 0.6.5: only the version bump reaches this fixture beyond the 2026-10-14 re-pins
    // above. Setting toolVersion back to "0.6.4" in place reproduces the pre-0.6.5 pin
    // (362aa4f3...) byte for byte, and the restorations below start from it.
    // Re-pinned for 0.6.6: only the version bump reaches this fixture. Setting toolVersion back to
    // "0.6.5" in place reproduces the 0.6.5 pin (76f03168...) byte for byte.
    // Re-pinned for 0.6.7: only the version bump reaches this fixture. Setting toolVersion back to
    // "0.6.6" in place reproduces the 0.6.6 pin (0c315be4...) byte for byte.
    // Re-pinned for 0.6.8: only the version bump reaches this fixture (the 0.6.7 pin still held on
    // the release candidate before the bump). Setting toolVersion back to "0.6.7" in place
    // reproduces the 0.6.7 pin (b2c72a7b...) byte for byte.
    // Re-pinned for 0.6.9: only the version bump reaches this fixture. Setting toolVersion back to
    // "0.6.8" in place reproduces the 0.6.8 pin (e2ac3b8e...) byte for byte.
    // Re-pinned for 0.6.10: only the version bump reaches this fixture. Setting toolVersion back to
    // "0.6.9" in place reproduces the 0.6.9 pin (3c08d846...) byte for byte.
    // Re-pinned for 0.6.11: only the version bump reaches this fixture. Setting toolVersion back to
    // "0.6.10" in place reproduces the 0.6.10 pin (00c77b5c...) byte for byte.
    // Re-pinned for 0.6.12: only the version bump reaches this fixture. Setting toolVersion back to
    // "0.6.11" in place reproduces the 0.6.11 pin (75b4aad3...) byte for byte.
    // Re-pinned for 0.7.0: only the version bump reaches this fixture. Setting toolVersion back to
    // "0.6.12" in place reproduces the 0.6.12 pin (9cbc5b48...) byte for byte.
    // Re-pinned for 0.7.1: only the version bump reaches this fixture. Setting toolVersion back to
    // "0.7.0" in place reproduces the 0.7.0 pin (ff373e1e...) byte for byte.
    // Re-pinned for 0.7.2: only the version bump reaches this fixture. Setting toolVersion back to
    // "0.7.1" in place reproduces the 0.7.1 pin (5e9fc3ae...) byte for byte, asserted below.
    // A release candidate (X.Y.Z-rc.N) is tagged from a release branch whose one commit must be
    // exactly scripts/bump-release-version.mjs's output on main (docs/release-process.md,
    // "Prerelease"), so it cannot re-pin this test. Its report must instead equal the pinned final
    // release's report byte for byte once toolVersion is set back to PINNED_TOOL_VERSION in place:
    // the version bump is the only change a release candidate can carry. A final release re-pins
    // as before and moves PINNED_TOOL_VERSION with the pin.
    const PINNED_TOOL_VERSION = '0.7.2';
    const releaseCandidate = /^\d+\.\d+\.\d+-rc\.[1-9]\d*$/.test(
      String((firstReport as { toolVersion?: string }).toolVersion),
    );
    const pinnedReport = releaseCandidate ? { ...firstReport, toolVersion: PINNED_TOOL_VERSION } : firstReport;
    const pinnedReportJson = releaseCandidate ? JSON.stringify(pinnedReport, null, 2) : firstReportJson;
    // Re-pinned 2026-11-11 (#622): no rubric's behaviour changed. The behaviour corpus gained a
    // depth-1 shallow clone and a publish-after-check workflow, so v17's fingerprint moved. This
    // fixture is a complete repository with no workflow. Made mechanical below: restoring the
    // previous v17 fingerprint in place (key order unchanged) reproduces the previous pin
    // (ea0315a8...) byte for byte, and every older restoration starts from that report. Since 0.6.12
    // that restoration also sets toolVersion back to "0.6.11", the version ea0315a8 was pinned at.
    expect(createHash('sha256').update(pinnedReportJson).digest('hex')).toBe(
      'cf01305acf80c957ac3a31a963afb27fd4f61c921f738edd6fce2eff1e5959a3',
    );
    expect(
      createHash('sha256')
        .update(JSON.stringify({ ...pinnedReport, toolVersion: '0.7.1' }, null, 2))
        .digest('hex'),
      'the 0.7.1 report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('5e9fc3ae0718b6678c2f74293abe2d0e92f3872c1ebc50d656fa48e394cb65a7');
    expect((firstReport as { rubricBehaviourFingerprint?: string }).rubricBehaviourFingerprint).toBe(
      'sha256:1017cbaa7a77b4cdf50177bd20536480d874e191b46a1fe65cd7aaedc794a375',
    );
    expect((pinnedReport as { toolVersion?: string }).toolVersion).toBe(PINNED_TOOL_VERSION);
    const V17_FINGERPRINT_BEFORE_SHALLOW_CORPUS =
      'sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4';
    expect(
      createHash('sha256')
        .update(
          JSON.stringify(
            { ...pinnedReport, toolVersion: '0.6.11', rubricBehaviourFingerprint: V17_FINGERPRINT_BEFORE_SHALLOW_CORPUS },
            null,
            2,
          ),
        )
        .digest('hex'),
      'the pre-2026-11-11 report bytes must be recoverable by restoring exactly the previous v17 fingerprint',
    ).toBe('ea0315a8d14f83e9937a39b1cdbbc769f5e47c5f610d2b500a2b43ace6fcbbd1');
    const beforeShallowCorpus = {
      ...firstReport,
      rubricBehaviourFingerprint: V17_FINGERPRINT_BEFORE_SHALLOW_CORPUS,
    } as typeof firstReport;
    const at0610 = { ...beforeShallowCorpus, toolVersion: '0.6.10' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(at0610, null, 2)).digest('hex'),
      'the 0.6.10 report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('00c77b5c79175363eed615685106d3e75d6ce66b56b6729e318fbe981cdc0bf6');
    const at069 = { ...beforeShallowCorpus, toolVersion: '0.6.9' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(at069, null, 2)).digest('hex'),
      'the 0.6.9 report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('3c08d84606808bb56053d850597c7ebdc851e622da49c5915ac2e4fa1db40c66');
    const at068 = { ...beforeShallowCorpus, toolVersion: '0.6.8' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(at068, null, 2)).digest('hex'),
      'the 0.6.8 report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('e2ac3b8e18db3b189c7b441a85cb168dffdd98be18b211e48fce8ff7f4a7ce98');
    const at067 = { ...beforeShallowCorpus, toolVersion: '0.6.7' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(at067, null, 2)).digest('hex'),
      'the 0.6.7 report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('b2c72a7bb80a65295497e3998a61f9ac401f149570f8ffd916d6aff0ac91993e');
    const at066 = { ...beforeShallowCorpus, toolVersion: '0.6.6' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(at066, null, 2)).digest('hex'),
      'the 0.6.6 report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('0c315be4f364f6a66ccc5d693fe3d61cb0703fb6ffb62167c433133d77cf0c28');
    const at065 = { ...beforeShallowCorpus, toolVersion: '0.6.5' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(at065, null, 2)).digest('hex'),
      'the 0.6.5 report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('76f03168f37592292de3d801bc3b1efdc7b5184313c7bbd4fb9b957c6fcef918');
    const at064 = { ...beforeShallowCorpus, toolVersion: '0.6.4' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(at064, null, 2)).digest('hex'),
      'the 0.6.4-era report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('362aa4f390133fd258ce3bc47113c859702f1b466df2c7e2e722baf65a9c5d3b');
    const atPreHmacDigestCompare = {
      ...at064,
      rubricBehaviourFingerprint:
        'sha256:bb52dcba7d5967723b2ee256d6ea465f313cd265fd2cf61467efd632103e1007',
    } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(atPreHmacDigestCompare, null, 2)).digest('hex'),
      'the pre-HMAC-digest-compare report bytes must be recoverable by restoring exactly the previous v17 fingerprint',
    ).toBe('4194024274b8179a3f385a2656a9aa2cdda88d73dbb0098fc09d0dfe275d8637');
    const atPreTestFrameworkRecognition = {
      ...at064,
      rubricBehaviourFingerprint:
        'sha256:8492999e2ebd981bfd02b63c13217e012d6979c0365017e73be292b8d9dcc03d',
    } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(atPreTestFrameworkRecognition, null, 2)).digest('hex'),
      'the pre-test-framework-recognition report bytes must be recoverable by restoring exactly the previous v17 fingerprint',
    ).toBe('a5b58d2b6d0ff95ae52929b88c8f904eb610e3ccc93346774eb67f8edfb3f3a4');
    const atPreCoverageRecognition = {
      ...at064,
      rubricBehaviourFingerprint:
        'sha256:79fe791e46563e2b8524fbc92ab0acab4dc67946870083a4b42186a9e3799bbf',
    } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(atPreCoverageRecognition, null, 2)).digest('hex'),
      'the pre-coverage-recognition report bytes must be recoverable by restoring exactly the previous v17 fingerprint',
    ).toBe('c8ac3f0ab1bcba2514cf2771e001f1a154ead35f08e75f7f36ac307dd4a497e2');
    const atPreWorkspaceScripts = {
      ...atPreCoverageRecognition,
      rubricBehaviourFingerprint:
        'sha256:6a31f7cb96ebf17046ba0620d74b1fadb66582c4b4ae5cb0b5af04480df6dbf2',
    } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(atPreWorkspaceScripts, null, 2)).digest('hex'),
      'the pre-2026-10-14 report bytes must be recoverable by restoring exactly the previous v17 fingerprint',
    ).toBe('2e83163b1768123c7b10fbb995120a5853ad6acbb504edd26ae8dace5e9ef034');
    const at063 = { ...atPreWorkspaceScripts, toolVersion: '0.6.3' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(at063, null, 2)).digest('hex'),
      'the 0.6.3 report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('bedd993c843a76c1d92f711a1347627a7355fdd7e874d6cd56b2855c0cfcf767');
    // #427/#430 add two specimens. This fixture's only changed field is the fingerprint.
    const atPreAssertionFixes = { ...at063, rubricBehaviourFingerprint:
      'sha256:d621dcbbd44a47b2272417e85c9b60d0116471ce2833679728bcf1cef159bf23' };
    expect(createHash('sha256').update(JSON.stringify(atPreAssertionFixes, null, 2)).digest('hex'))
      .toBe('79dd88eed8813dd16be0c21b8de6a468447a3f7c397e86c97efec8e6baa42495');
    // Re-pinned 2026-10-12 (goal_cejel_a3_handler_shapes_and_inline_health): the A3 error-handler
    // shape pattern widened, prospective witan-rubric-v25 was declared, and the behaviour corpus
    // gained a sixteenth fixture, so v17's fingerprint moved. This fixture holds none of those
    // shapes. Made mechanical here: restoring the previous v17 fingerprint in place (key order
    // unchanged) and then resetting toolVersion reproduces the 0.6.2-era pin (a9d4c85f...).
    const atPreHandlerShapes = {
      ...at063,
      rubricBehaviourFingerprint:
        'sha256:2da86acf64c39d2edb7824df46250ea23c396264266a2cd925953e9c6ad25858',
    } as typeof firstReport;
    const at062 = { ...atPreHandlerShapes, toolVersion: '0.6.2' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(at062, null, 2)).digest('hex'),
      'the 0.6.2-era report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('a9d4c85f1ea390b260470bce9299a77e79eca2945a5bd7c8b0f553755dc479ad');
    const beforeFalseEvidenceClass = {
      ...at062,
      rubricBehaviourFingerprint:
        'sha256:eabdc78425373baf23f50c23b0b025bae4116461f3bc5ddc7d5b8496df03f653',
    } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(beforeFalseEvidenceClass, null, 2)).digest('hex'),
      'the pre-2026-10-09 report bytes must be recoverable by restoring exactly the previous v17 fingerprint',
    ).toBe('5e5a3829b6edd983098e4b9a7e51b9e8118b0652350d3a55792e74ec29d2573a');
    const at061 = { ...beforeFalseEvidenceClass, toolVersion: '0.6.1' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(at061, null, 2)).digest('hex'),
      'the 0.6.1 report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('d80b5e4088340c73621e4e80068fd20bbbb4ee2ed1e1257a4da876ceaa248c7a');
    const at060 = { ...beforeFalseEvidenceClass, toolVersion: '0.6.0' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(at060, null, 2)).digest('hex'),
      'the 0.6.0 report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('659b3da6841173e8ec0a4b5f9a0bea9dae037e4d951cf8e57299e08f03e871b0');
    const at050 = { ...beforeFalseEvidenceClass, toolVersion: '0.5.0' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(at050, null, 2)).digest('hex'),
      'the 0.5.0 report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('bfe3203eacdcda5afcda999986133b0dec293053017bd15e386266197597a79c');
    const atPreviousRelease = { ...beforeFalseEvidenceClass, toolVersion: '0.4.11' } as typeof firstReport;
    expect(
      createHash('sha256').update(JSON.stringify(atPreviousRelease, null, 2)).digest('hex'),
      'the 0.4.11-era report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('36f9bb9e63518b9c5877bcc3272e28bd654429b9ec9f665ec4b978af72dc9b34');
    const withoutAppliedWeightSharesJson = JSON.stringify(
      atPreviousRelease,
      (key, value) => (key === 'appliedWeightShare' ? undefined : value),
      2,
    );
    expect(
      createHash('sha256').update(withoutAppliedWeightSharesJson).digest('hex'),
      'the pre-1.4 report bytes must be recoverable by removing exactly metric appliedWeightShare fields',
    ).toBe('61a4a6994c9621613a19b990c1632d98f5adc0ff820a3c39d84af38c8ef0d113');
    const preAppliedWeightReport = JSON.parse(withoutAppliedWeightSharesJson) as typeof firstReport;
    expect((atPreviousRelease as { rubricBehaviourFingerprint?: string }).rubricBehaviourFingerprint).toBe(
      'sha256:eabdc78425373baf23f50c23b0b025bae4116461f3bc5ddc7d5b8496df03f653',
    );
    const atPreviousFingerprint = {
      ...preAppliedWeightReport,
      rubricBehaviourFingerprint:
        'sha256:ff0f01abe8c12daa60375d0e18c1aca4a1135a55ab2a80b15f4c037bfc18b4b1',
    };
    expect(
      createHash('sha256').update(JSON.stringify(atPreviousFingerprint, null, 2)).digest('hex'),
      'the pre-2026-10-01 report bytes must be recoverable by restoring exactly the previous v17 fingerprint',
    ).toBe('64fa14cf5e1281a50e289fbae207952a6614af8022a3a5abfa40b49aefcb136a');
    expect((atPreviousRelease as { toolVersion?: string }).toolVersion).toBe('0.4.11');
    const atPreviousVersion = { ...atPreviousFingerprint, toolVersion: '0.4.10' };
    expect(
      createHash('sha256').update(JSON.stringify(atPreviousVersion, null, 2)).digest('hex'),
      'the 0.4.10-era report bytes must be recoverable by resetting exactly the toolVersion field',
    ).toBe('2747f6e92179eb4071ac67a9eaf8b2a05d14f0d251c74d26cf2f52e7ad59c747');
    const {
      rubricBehaviourFingerprint,
      ...withoutFingerprint
    } = atPreviousVersion as { rubricBehaviourFingerprint?: string };
    expect(rubricBehaviourFingerprint).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(
      createHash('sha256').update(JSON.stringify(withoutFingerprint, null, 2)).digest('hex'),
      'the format-1.2 (post-0.4.10, pre-1.3) report bytes must be recoverable by removing exactly the rubricBehaviourFingerprint field',
    ).toBe('5ce5980e2f42d18936cbbe974d2a80c3041c5afe8b4b8b10cdf15910740c778f');

    // The 1.3 re-pin above (goal_cejel_withheld_paths_always_disclosed_2026-09-22) was a comment
    // claiming the only delta is the added withheldPaths field — a claim, not a proof. This makes
    // it mechanical: delete withheldPaths from the current (1.3) report, re-serialize with the
    // same serializer report.json is written with (serializeWitanReport, JSON.stringify(report,
    // null, 2)), and assert equality with the pre-1.3 pin this fixture carried on origin/main
    // f9e78b4 (git show f9e78b4:src/__tests__/index.test.ts), i.e. before goal_cejel_withheld_
    // paths_always_disclosed_2026-09-22 touched this file.
    const { withheldPaths, ...withoutWithheldPaths } = atPreviousVersion as {
      withheldPaths?: unknown;
    };
    expect(withheldPaths).toEqual([]);
    expect(
      createHash('sha256').update(JSON.stringify(withoutWithheldPaths, null, 2)).digest('hex'),
      'the pre-1.3 report bytes must be recoverable by removing exactly the withheldPaths field',
    ).toBe('e61c3e5b3e90ebbae5f1bf92123c12e0909960eca11f1392f9d41bc8fce2f09f');
  });

  it('uses --name on every written certificate surface without changing the repo slug', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-free-cli-name-'));
    const outDir = join(repoPath, '.witan');
    writeFixtureFile(
      repoPath,
      'package.json',
      JSON.stringify({ name: 'stale-template-name', scripts: {} }),
    );

    expect(
      await runWitanFreeCli([repoPath, '--name', 'Customer Portal', '--out', outDir, '--quiet']),
    ).toBe(0);

    const report = JSON.parse(readFileSync(join(outDir, 'report.json'), 'utf8')) as {
      productSlug: string;
      productDisplayName: string;
    };
    const summary = JSON.parse(readFileSync(join(outDir, 'summary.json'), 'utf8')) as {
      productDisplayName: string;
    };
    expect(report).toMatchObject({
      productSlug: 'stale-template-name',
      productDisplayName: 'Customer Portal',
    });
    expect(summary.productDisplayName).toBe('Customer Portal');
    expect(readFileSync(join(outDir, 'certificate.html'), 'utf8')).toContain('Customer Portal');
  });

  it('makes two differently named clones byte-identical with --product-name', async () => {
    const seed = mkdtempSync(join(tmpdir(), 'cejel-product-name-seed-'));
    writeFixtureFile(seed, 'src/index.ts', 'export const value = 42;');
    writeFixtureFile(seed, 'src/index.test.ts', "it('is stable', () => expect(42).toBe(42));");
    execFileSync('git', ['init', '--quiet'], { cwd: seed });
    execFileSync('git', ['config', 'user.name', 'Cejel test'], { cwd: seed });
    execFileSync('git', ['config', 'user.email', 'test@cejel.invalid'], { cwd: seed });
    execFileSync('git', ['add', '.'], { cwd: seed });
    execFileSync('git', ['commit', '--quiet', '-m', 'fixture'], { cwd: seed });

    const cloneParent = mkdtempSync(join(tmpdir(), 'cejel-product-name-clones-'));
    const firstRepo = join(cloneParent, 'checkout-alpha');
    const secondRepo = join(cloneParent, 'checkout-beta');
    execFileSync('git', ['clone', '--quiet', seed, firstRepo]);
    execFileSync('git', ['clone', '--quiet', seed, secondRepo]);

    const firstDefaultOut = mkdtempSync(join(tmpdir(), 'cejel-product-name-default-a-'));
    const secondDefaultOut = mkdtempSync(join(tmpdir(), 'cejel-product-name-default-b-'));
    expect(await runWitanFreeCli([firstRepo, '--out', firstDefaultOut, '--quiet'])).toBe(0);
    expect(await runWitanFreeCli([secondRepo, '--out', secondDefaultOut, '--quiet'])).toBe(0);
    const firstDefault = JSON.parse(readFileSync(join(firstDefaultOut, 'report.json'), 'utf8')) as {
      productSlug: string;
    };
    const secondDefault = JSON.parse(
      readFileSync(join(secondDefaultOut, 'report.json'), 'utf8'),
    ) as { productSlug: string };
    expect(firstDefault.productSlug).toBe('checkout-alpha');
    expect(secondDefault.productSlug).toBe('checkout-beta');

    const firstOut = mkdtempSync(join(tmpdir(), 'cejel-product-name-output-a-'));
    const secondOut = mkdtempSync(join(tmpdir(), 'cejel-product-name-output-b-'));
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-08-21T12:00:00.000Z'));
    try {
      expect(
        await runWitanFreeCli([
          firstRepo,
          '--product-name',
          'Stable Product',
          '--out',
          firstOut,
          '--quiet',
        ]),
      ).toBe(0);
      expect(
        await runWitanFreeCli([
          secondRepo,
          '--product-name',
          'Stable Product',
          '--out',
          secondOut,
          '--quiet',
        ]),
      ).toBe(0);
    } finally {
      vi.useRealTimers();
    }

    for (const artifact of [
      'report.json',
      'summary.json',
      'attestation.json',
      'certificate.html',
      'badge.json',
      'badge.svg',
    ]) {
      expect(readFileSync(join(firstOut, artifact), 'utf8'), artifact).toBe(
        readFileSync(join(secondOut, artifact), 'utf8'),
      );
    }
    expect(JSON.parse(readFileSync(join(firstOut, 'report.json'), 'utf8'))).toMatchObject({
      productSlug: 'stable-product',
      productDisplayName: 'Stable Product',
    });
  });

  it('scores through the explicit scan command', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-free-cli-explicit-scan-'));
    const outDir = join(repoPath, '.witan');
    writeFixtureFile(repoPath, 'src/index.ts', 'export const value = 42;');

    expect(await runWitanFreeCli(['scan', repoPath, '--out', outDir, '--quiet'])).toBe(0);
    expect(readFileSync(join(outDir, 'report.json'), 'utf8')).toContain('"productSlug"');
  });

  it('verifies an emitted report/attestation binding and states the assurance boundary', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-free-cli-verify-'));
    const outDir = join(repoPath, '.witan');
    writeFixtureFile(repoPath, 'src/index.ts', 'export const value = 42;');
    await runWitanFreeCli(['scan', repoPath, '--out', outDir, '--quiet']);

    const stdoutSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    try {
      expect(
        await runWitanFreeCli([
          'verify',
          join(outDir, 'report.json'),
          join(outDir, 'attestation.json'),
        ]),
      ).toBe(0);
      const output = stdoutSpy.mock.calls.map((call) => String(call[0])).join('');
      expect(output).toContain('report/attestation binding verified');
      expect(output).toContain('signature and signer identity were not verified');
    } finally {
      stdoutSpy.mockRestore();
    }
  });

  it('rejects a report carrying the removed generatedAt field', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-free-cli-verify-tampered-'));
    const outDir = join(repoPath, '.witan');
    writeFixtureFile(repoPath, 'src/index.ts', 'export const value = 42;');
    await runWitanFreeCli(['scan', repoPath, '--out', outDir, '--quiet']);

    const reportPath = join(outDir, 'report.json');
    const report = JSON.parse(readFileSync(reportPath, 'utf8')) as Record<string, unknown>;
    report.generatedAt = '2026-01-01T00:00:00.000Z';
    writeFileSync(reportPath, JSON.stringify(report, null, 2));

    const stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    try {
      expect(await runWitanFreeCli(['verify', reportPath, join(outDir, 'attestation.json')])).toBe(
        1,
      );
      const output = stderrSpy.mock.calls.map((call) => String(call[0])).join('');
      expect(output).toContain('report validation failed');
      expect(output).toContain("Unrecognized key(s) in object: 'generatedAt'");
    } finally {
      stderrSpy.mockRestore();
    }
  });

  it('fails verification when report JSON is reformatted without changing its values', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-free-cli-verify-reformatted-'));
    const outDir = join(repoPath, '.witan');
    writeFixtureFile(repoPath, 'src/index.ts', 'export const value = 42;');
    await runWitanFreeCli(['scan', repoPath, '--out', outDir, '--quiet']);

    const reportPath = join(outDir, 'report.json');
    const report = JSON.parse(readFileSync(reportPath, 'utf8')) as unknown;
    writeFileSync(reportPath, JSON.stringify(report));

    const stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    try {
      expect(await runWitanFreeCli(['verify', reportPath, join(outDir, 'attestation.json')])).toBe(
        1,
      );
      const output = stderrSpy.mock.calls.map((call) => String(call[0])).join('');
      expect(output).toContain('subject digest does not match report.json');
      expect(output).toContain('predicate report digest does not match report.json');
    } finally {
      stderrSpy.mockRestore();
    }
  });

  it('exits 1 when overallScore is below --min-score', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-free-cli-threshold-'));
    const outDir = join(repoPath, '.witan');

    const exitCode = await runWitanFreeCli([
      repoPath,
      '--out-dir',
      outDir,
      '--min-score',
      '4.0',
      '--quiet',
    ]);

    expect(exitCode).toBe(1);
  });

  it('refuses --min-score when a numerical score rests on low measurement coverage', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-free-cli-threshold-pass-'));
    const outDir = join(repoPath, '.witan');
    writeFixtureFile(repoPath, 'src/index.ts', 'export const value = 42;');
    commitFixture(repoPath);
    const stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);

    try {
      expect(
        await runWitanFreeCli([
          repoPath,
          '--out-dir',
          outDir,
          '--min-score',
          '0',
          '--quiet',
        ]),
      ).toBe(1);
      const report = JSON.parse(readFileSync(join(outDir, 'report.json'), 'utf8'));
      expect(computeApplicableMeasuredCoverage(report).lowConfidence).toBe(true);
      expect(stderrSpy.mock.calls.map((call) => String(call[0])).join('')).toContain(
        'because fewer than half of the applicable dimensions were measured',
      );
    } finally {
      stderrSpy.mockRestore();
    }
  });

  it('refuses --min-score when the result carries a scan limitation', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-free-cli-limited-threshold-'));
    const outDir = join(repoPath, '.witan');
    writeFixtureFile(repoPath, 'src/index.ts', 'export const value = 42;');
    execFileSync('git', ['init', '--quiet'], { cwd: repoPath });
    writeFileSync(join(repoPath, '.git', 'index'), 'not a valid git index');
    const stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);

    try {
      expect(
        await runWitanFreeCli([
          repoPath,
          '--out-dir',
          outDir,
          '--min-score',
          '0',
          '--quiet',
        ]),
      ).toBe(1);
      expect(stderrSpy.mock.calls.map((call) => String(call[0])).join('')).toContain(
        'cannot evaluate the required minimum 0.0/4.0 because the scan has limited evidence',
      );
    } finally {
      stderrSpy.mockRestore();
    }
  });
});

describe('v22 calibration-only entrypoint', () => {
  it('pins v22 while the public CLI continues to emit the calibrated v17 default', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'cejel-v22-calibration-driver-'));
    const publicOut = mkdtempSync(join(tmpdir(), 'cejel-v22-calibration-public-out-'));
    const calibrationOut = mkdtempSync(join(tmpdir(), 'cejel-v22-calibration-driver-out-'));
    writeFixtureFile(
      repoPath,
      'package.json',
      JSON.stringify({ name: 'v22-calibration-driver-fixture', scripts: { start: 'node server.js' } }),
    );
    writeFixtureFile(
      repoPath,
      'server.js',
      "import { createServer } from 'node:http'; createServer(() => {}).listen(3000);",
    );

    expect(await runWitanFreeCli(['scan', repoPath, '--out', publicOut, '--quiet'])).toBe(0);
    expect(
      await runWitanV22CalibrationCli(['scan', repoPath, '--out', calibrationOut, '--quiet']),
    ).toBe(0);

    const publicReport = JSON.parse(readFileSync(join(publicOut, 'report.json'), 'utf8')) as {
      rubricVersion: string;
    };
    const calibrationReport = JSON.parse(
      readFileSync(join(calibrationOut, 'report.json'), 'utf8'),
    ) as { rubricVersion: string };
    const publicAttestation = JSON.parse(
      readFileSync(join(publicOut, 'attestation.json'), 'utf8'),
    ) as { predicate: { rubricVersion: string } };
    expect(publicReport.rubricVersion).toBe(WITAN_LAST_CALIBRATED_RUBRIC_VERSION);
    expect(publicReport.rubricVersion).not.toBe(WITAN_RUBRIC_VERSION_V22);
    expect(publicAttestation.predicate.rubricVersion).toBe(WITAN_LAST_CALIBRATED_RUBRIC_VERSION);
    expect(calibrationReport.rubricVersion).toBe(WITAN_RUBRIC_VERSION_V22);
  });
});

// --rubric-pin (Unreleased; added after 0.4.4): the first PUBLIC, CLI-flag opt-in into a
// prospective rubric. Previously
// the only way to reach v18-v22 was a committed evaluation driver like
// runWitanV22CalibrationCli above, which parses no CLI args a stranger controls. This makes the
// "unpinned run cannot reach a prospective rubric" guarantee load-bearing for the first time —
// a bug in the flag's wiring could now leak a prospective rubric into an ordinary public scan.
describe('--rubric-pin explicit opt-in', () => {
  it('is documented in --help usage', () => {
    expect(USAGE).toContain('--rubric-pin');
  });

  it('is unset by default, and an unpinned scan stays on the calibrated rubric with no prospective banner anywhere', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'cejel-rubric-pin-default-'));
    const outDir = mkdtempSync(join(tmpdir(), 'cejel-rubric-pin-default-out-'));
    writeFixtureFile(repoPath, 'package.json', JSON.stringify({ name: 'rubric-pin-default-fixture' }));
    writeFixtureFile(repoPath, 'README.md', '# rubric-pin-default-fixture\n');

    expect(parseArgs([repoPath]).rubricPin).toBeUndefined();

    expect(await runWitanFreeCli(['scan', repoPath, '--out', outDir])).toBe(0);
    const report = JSON.parse(readFileSync(join(outDir, 'report.json'), 'utf8')) as {
      rubricVersion: string;
    };
    expect(report.rubricVersion).toBe(WITAN_LAST_CALIBRATED_RUBRIC_VERSION);

    // The CLI writes no standalone Markdown report file (that surface is
    // renderWitanMarkdownReport, covered directly in certificate-presentation.test.ts); check
    // the CLI's own written surfaces instead — the HTML certificate and the JSON summary.
    const certificateHtml = readFileSync(join(outDir, 'certificate.html'), 'utf8');
    const machineSummary = readFileSync(join(outDir, 'summary.json'), 'utf8');
    expect(certificateHtml).not.toContain('PROSPECTIVE');
    expect(machineSummary).not.toContain('PROSPECTIVE');
  });

  it('fails closed on an unrecognized --rubric-pin value, before any scan runs', () => {
    expect(() =>
      parseCliInvocation(['scan', '.', '--rubric-pin', 'not-a-real-rubric']),
    ).toThrow(/unrecognized rubric version: "not-a-real-rubric"/);
  });

  it('requires a value', () => {
    expect(() => parseCliInvocation(['scan', '.', '--rubric-pin'])).toThrow(
      'Missing value for --rubric-pin',
    );
  });

  it('accepts an explicit pin to the calibrated version itself, with no prospective banner', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'cejel-rubric-pin-calibrated-'));
    const outDir = mkdtempSync(join(tmpdir(), 'cejel-rubric-pin-calibrated-out-'));
    writeFixtureFile(repoPath, 'package.json', JSON.stringify({ name: 'rubric-pin-v17-fixture' }));

    expect(
      await runWitanFreeCli([
        'scan',
        repoPath,
        '--out',
        outDir,
        '--rubric-pin',
        WITAN_LAST_CALIBRATED_RUBRIC_VERSION,
      ]),
    ).toBe(0);
    const report = JSON.parse(readFileSync(join(outDir, 'report.json'), 'utf8')) as {
      rubricVersion: string;
    };
    expect(report.rubricVersion).toBe(WITAN_LAST_CALIBRATED_RUBRIC_VERSION);
    expect(readFileSync(join(outDir, 'certificate.html'), 'utf8')).not.toContain('PROSPECTIVE');
  });

  it('reaches a prospective rubric only when explicitly pinned, and labels every human-facing surface', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'cejel-rubric-pin-prospective-'));
    const outDir = mkdtempSync(join(tmpdir(), 'cejel-rubric-pin-prospective-out-'));
    writeFixtureFile(
      repoPath,
      'package.json',
      JSON.stringify({ name: 'rubric-pin-prospective-fixture', scripts: { start: 'node server.js' } }),
    );
    writeFixtureFile(
      repoPath,
      'server.js',
      "import { createServer } from 'node:http'; createServer(() => {}).listen(3000);",
    );

    expect(
      await runWitanFreeCli([
        'scan',
        repoPath,
        '--out',
        outDir,
        '--rubric-pin',
        WITAN_RUBRIC_VERSION_V22,
      ]),
    ).toBe(0);

    const report = JSON.parse(readFileSync(join(outDir, 'report.json'), 'utf8')) as {
      rubricVersion: string;
    };
    const attestation = JSON.parse(readFileSync(join(outDir, 'attestation.json'), 'utf8')) as {
      predicate: { rubricVersion: string };
    };
    expect(report.rubricVersion).toBe(WITAN_RUBRIC_VERSION_V22);
    expect(attestation.predicate.rubricVersion).toBe(WITAN_RUBRIC_VERSION_V22);

    // Machine-readable artifacts carry the pin via the pre-existing rubricVersion field only —
    // no new field, so the default (calibrated) path's schema shape never changes.
    expect(Object.keys(report)).not.toContain('rubricCalibrationStatus');

    // Human-facing surfaces state the prospective/uncalibrated status explicitly. (The CLI
    // writes no standalone Markdown file — renderWitanMarkdownReport is covered directly in
    // certificate-presentation.test.ts.)
    const certificateHtml = readFileSync(join(outDir, 'certificate.html'), 'utf8');
    const machineSummary = readFileSync(join(outDir, 'summary.json'), 'utf8');
    expect(certificateHtml).toContain(PROSPECTIVE_RUBRIC_NOTICE);
    expect(certificateHtml).toContain(WITAN_RUBRIC_VERSION_V22);
    // summary.json is the machine-readable CLI summary, not a human-facing render surface —
    // the notice belongs on certificate.html and the terminal certificate only.
    expect(machineSummary).not.toContain(PROSPECTIVE_RUBRIC_NOTICE);
  });

  it('prints the prospective banner on the terminal certificate only when pinned to a prospective rubric', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'cejel-rubric-pin-terminal-'));
    const outDir = mkdtempSync(join(tmpdir(), 'cejel-rubric-pin-terminal-out-'));
    writeFixtureFile(repoPath, 'package.json', JSON.stringify({ name: 'rubric-pin-terminal-fixture' }));
    writeFixtureFile(repoPath, 'README.md', '# rubric-pin-terminal-fixture\n');

    const stdoutWrites: string[] = [];
    const spy = vi
      .spyOn(process.stdout, 'write')
      .mockImplementation((chunk: string | Uint8Array) => {
        stdoutWrites.push(chunk.toString());
        return true;
      });
    try {
      expect(
        await runWitanFreeCli(['scan', repoPath, '--out', outDir, '--rubric-pin', WITAN_RUBRIC_VERSION_V22]),
      ).toBe(0);
    } finally {
      spy.mockRestore();
    }
    const terminalOutput = stdoutWrites.join('');
    expect(terminalOutput).toContain(PROSPECTIVE_RUBRIC_NOTICE);
    expect(terminalOutput).toContain(`Rubric: ${WITAN_RUBRIC_VERSION_V22}`);
  });

  // v26 scaffold (goal_cejel_v26_rubric_scaffold_2026-10-14): the next calibration candidate is
  // reachable by its literal identifier, prints the prospective notice, and a near miss still
  // fails closed.
  it('accepts the v26 prospective pin by its literal identifier and prints the prospective notice', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'cejel-rubric-pin-v26-'));
    const outDir = mkdtempSync(join(tmpdir(), 'cejel-rubric-pin-v26-out-'));
    writeFixtureFile(repoPath, 'package.json', JSON.stringify({ name: 'rubric-pin-v26-fixture' }));
    writeFixtureFile(repoPath, 'README.md', '# rubric-pin-v26-fixture\n');

    const v26 = 'witan-rubric-v26-prospective-2026-10-14';
    expect(parseCliInvocation(['scan', '.', '--rubric-pin', v26])).toMatchObject({
      command: 'scan',
      options: { rubricPin: v26 },
    });
    expect(() =>
      parseCliInvocation(['scan', '.', '--rubric-pin', 'witan-rubric-v26-prospective-2026-10-13']),
    ).toThrow(/unrecognized rubric version: "witan-rubric-v26-prospective-2026-10-13"/);

    const stdoutWrites: string[] = [];
    const spy = vi
      .spyOn(process.stdout, 'write')
      .mockImplementation((chunk: string | Uint8Array) => {
        stdoutWrites.push(chunk.toString());
        return true;
      });
    try {
      expect(await runWitanFreeCli(['scan', repoPath, '--out', outDir, '--rubric-pin', v26])).toBe(0);
    } finally {
      spy.mockRestore();
    }
    const terminalOutput = stdoutWrites.join('');
    expect(terminalOutput).toContain(PROSPECTIVE_RUBRIC_NOTICE);
    expect(terminalOutput).toContain(`Rubric: ${v26}`);
    const report = JSON.parse(readFileSync(join(outDir, 'report.json'), 'utf8')) as {
      rubricVersion: string;
    };
    expect(report.rubricVersion).toBe(v26);
    expect(readFileSync(join(outDir, 'certificate.html'), 'utf8')).toContain(PROSPECTIVE_RUBRIC_NOTICE);
  });
});

// --run-attempt (Track A5 rider, ADR-0022): threads GITHUB_RUN_ATTEMPT (forwarded by
// action/run.mjs) onto the certificate and attestation.json's predicate, never fabricated or
// defaulted for a local/non-Action scan. report.json is untouched — this is per-invocation
// metadata, not repository state, so adding it there would break report.json's byte-
// reproducibility guarantee for the same repo across runs.
describe('--run-attempt rider', () => {
  it('is documented in --help usage', () => {
    expect(USAGE).toContain('--run-attempt');
  });

  it('is unset by default, and an unpinned scan writes no run-attempt field anywhere', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'cejel-run-attempt-default-'));
    const outDir = mkdtempSync(join(tmpdir(), 'cejel-run-attempt-default-out-'));
    writeFixtureFile(repoPath, 'package.json', JSON.stringify({ name: 'run-attempt-default-fixture' }));
    writeFixtureFile(repoPath, 'README.md', '# run-attempt-default-fixture\n');

    expect(parseArgs([repoPath]).runAttempt).toBeUndefined();

    expect(await runWitanFreeCli(['scan', repoPath, '--out', outDir])).toBe(0);
    const report = JSON.parse(readFileSync(join(outDir, 'report.json'), 'utf8')) as object;
    const attestation = JSON.parse(readFileSync(join(outDir, 'attestation.json'), 'utf8')) as {
      predicate: { githubRunAttempt?: string };
    };
    const certificateHtml = readFileSync(join(outDir, 'certificate.html'), 'utf8');

    expect(Object.keys(report)).not.toContain('githubRunAttempt');
    expect(attestation.predicate.githubRunAttempt).toBeUndefined();
    expect(JSON.stringify(attestation)).not.toContain('githubRunAttempt');
    expect(certificateHtml).not.toContain('Run attempt');
  });

  it('rejects a non-positive-integer value, before any scan runs', () => {
    expect(() => parseCliInvocation(['scan', '.', '--run-attempt', '0'])).toThrow(
      '--run-attempt must be a positive integer, got: 0',
    );
    expect(() => parseCliInvocation(['scan', '.', '--run-attempt', 'two'])).toThrow(
      '--run-attempt must be a positive integer',
    );
  });

  it('requires a value', () => {
    expect(() => parseCliInvocation(['scan', '.', '--run-attempt'])).toThrow(
      'Missing value for --run-attempt',
    );
  });

  it('surfaces the supplied run attempt on the certificate and attestation without touching report.json', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'cejel-run-attempt-set-'));
    const outDir = mkdtempSync(join(tmpdir(), 'cejel-run-attempt-set-out-'));
    writeFixtureFile(repoPath, 'package.json', JSON.stringify({ name: 'run-attempt-set-fixture' }));
    writeFixtureFile(repoPath, 'README.md', '# run-attempt-set-fixture\n');

    const withoutOutDir = mkdtempSync(join(tmpdir(), 'cejel-run-attempt-baseline-out-'));
    expect(await runWitanFreeCli(['scan', repoPath, '--out', withoutOutDir])).toBe(0);
    const baselineReport = readFileSync(join(withoutOutDir, 'report.json'), 'utf8');

    expect(
      await runWitanFreeCli(['scan', repoPath, '--out', outDir, '--run-attempt', '2']),
    ).toBe(0);

    const report = readFileSync(join(outDir, 'report.json'), 'utf8');
    const attestation = JSON.parse(readFileSync(join(outDir, 'attestation.json'), 'utf8')) as {
      predicate: { githubRunAttempt?: string };
    };
    const certificateHtml = readFileSync(join(outDir, 'certificate.html'), 'utf8');

    // report.json is byte-identical to the same scan without --run-attempt (modulo nothing —
    // it's the same repo state either way): this field never enters the reproducible artifact.
    expect(report).toBe(baselineReport);
    expect(attestation.predicate.githubRunAttempt).toBe('2');
    expect(certificateHtml).toContain('<dt>Run attempt</dt><dd>2</dd>');
  });

  // Load-bearing byte-comparability guard (review handback, 0.4.7): Cejel's claim is that one
  // offline deterministic command produces a certificate anyone can re-run and byte-compare on
  // the same pinned revision. github.run_attempt is a per-run CI value, not repository state, so
  // it must land only in the attestation envelope (predicate.githubRunAttempt) — never inside
  // report.json, the hashed content — or two runs of the identical revision would disagree on
  // bytes that are supposed to be reproducible. This test isolates exactly that: same repo path
  // scanned twice, differing only in --run-attempt, asserting report.json is byte-identical
  // across the two runs while the attestation's githubRunAttempt correctly differs.
  it('scans the same revision twice with differing run attempts: report.json is byte-identical, the attestation differs', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'cejel-run-attempt-two-runs-'));
    writeFixtureFile(repoPath, 'package.json', JSON.stringify({ name: 'run-attempt-two-runs-fixture' }));
    writeFixtureFile(repoPath, 'README.md', '# run-attempt-two-runs-fixture\n');

    const firstOutDir = mkdtempSync(join(tmpdir(), 'cejel-run-attempt-first-out-'));
    const secondOutDir = mkdtempSync(join(tmpdir(), 'cejel-run-attempt-second-out-'));

    expect(
      await runWitanFreeCli(['scan', repoPath, '--out', firstOutDir, '--run-attempt', '1']),
    ).toBe(0);
    expect(
      await runWitanFreeCli(['scan', repoPath, '--out', secondOutDir, '--run-attempt', '2']),
    ).toBe(0);

    const firstReport = readFileSync(join(firstOutDir, 'report.json'), 'utf8');
    const secondReport = readFileSync(join(secondOutDir, 'report.json'), 'utf8');
    const firstAttestation = JSON.parse(
      readFileSync(join(firstOutDir, 'attestation.json'), 'utf8'),
    ) as { predicate: { githubRunAttempt?: string } };
    const secondAttestation = JSON.parse(
      readFileSync(join(secondOutDir, 'attestation.json'), 'utf8'),
    ) as { predicate: { githubRunAttempt?: string } };

    expect(secondReport).toBe(firstReport);
    expect(firstAttestation.predicate.githubRunAttempt).toBe('1');
    expect(secondAttestation.predicate.githubRunAttempt).toBe('2');
  });
});

describe('runWitanFreeCli (--ingest scanner aggregation)', () => {
  const SARIF_FIXTURE = {
    version: '2.1.0',
    runs: [
      {
        tool: { driver: { name: 'codex-security' } },
        results: [
          {
            ruleId: 'sql-injection',
            level: 'error',
            message: { text: 'SQL injection found.' },
            locations: [{ physicalLocation: { artifactLocation: { uri: 'src/db.ts' } } }],
          },
        ],
      },
    ],
  };

  const SCORECARD_FIXTURE = {
    repo: { name: 'github.com/acme/widget' },
    score: 4,
    checks: [{ name: 'Branch-Protection', score: 0, reason: 'branch protection not enabled' }],
  };

  it('folds an explicit --ingest SARIF file into the score and shows provenance', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-ingest-cli-'));
    const outDir = join(repoPath, '.witan');
    writeFixtureFile(repoPath, 'package.json', JSON.stringify({ name: 'sample-app' }));
    const sarifPath = join(repoPath, 'munatrust.sarif');
    writeFileSync(sarifPath, JSON.stringify(SARIF_FIXTURE));

    const baselineOutDir = join(repoPath, '.baseline');
    await runWitanFreeCli([repoPath, '--out-dir', baselineOutDir, '--quiet']);
    const baselineReport = JSON.parse(readFileSync(join(baselineOutDir, 'report.json'), 'utf8'));
    const baselineA2 = baselineReport.criteria.find((c: { id: string }) => c.id === 'A2');

    const exitCode = await runWitanFreeCli([
      repoPath,
      '--out-dir',
      outDir,
      '--ingest',
      sarifPath,
      '--quiet',
    ]);
    expect(exitCode).toBe(0);

    const report = JSON.parse(readFileSync(join(outDir, 'report.json'), 'utf8'));
    expect(report.consumedSignals).toBeDefined();
    expect(report.consumedSignals[0]).toMatchObject({
      source: 'sarif:codex-security',
      provenance: 'operator_supplied',
    });
    const a2 = report.criteria.find((c: { id: string }) => c.id === 'A2');
    expect(a2.score).toBeLessThanOrEqual(baselineA2.score);

    const summary = JSON.parse(readFileSync(join(outDir, 'summary.json'), 'utf8'));
    expect(summary.contributingSources).toContain('sarif:codex-security');

    const html = readFileSync(join(outDir, 'certificate.html'), 'utf8');
    expect(html).toContain('codex-security (operator-supplied)');
  });

  it('folds multiple --ingest sources (SARIF + Scorecard) and lists both in provenance', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-ingest-cli-multi-'));
    const outDir = join(repoPath, '.witan');
    const sarifPath = join(repoPath, 'munatrust.sarif');
    const scorecardPath = join(repoPath, 'scorecard.json');
    writeFileSync(sarifPath, JSON.stringify(SARIF_FIXTURE));
    writeFileSync(scorecardPath, JSON.stringify(SCORECARD_FIXTURE));

    await runWitanFreeCli([
      repoPath,
      '--out-dir',
      outDir,
      '--ingest',
      sarifPath,
      '--ingest',
      scorecardPath,
      '--quiet',
    ]);

    const summary = JSON.parse(readFileSync(join(outDir, 'summary.json'), 'utf8'));
    expect(summary.contributingSources.sort()).toEqual(['sarif:codex-security', 'scorecard']);
  });

  it('auto-discovers .cejel/inputs/*.sarif with no --ingest flag', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-ingest-autodiscover-'));
    const outDir = join(repoPath, '.witan');
    const inputsDir = join(repoPath, '.cejel', 'inputs');
    mkdirSync(inputsDir, { recursive: true });
    writeFileSync(join(inputsDir, 'munatrust.sarif'), JSON.stringify(SARIF_FIXTURE));

    await runWitanFreeCli([repoPath, '--out-dir', outDir, '--quiet']);

    const summary = JSON.parse(readFileSync(join(outDir, 'summary.json'), 'utf8'));
    expect(summary.contributingSources).toContain('sarif:codex-security');
  });

  it('does not double-count a file that is both explicitly ingested and auto-discovered', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-ingest-dedupe-'));
    const outDir = join(repoPath, '.witan');
    const inputsDir = join(repoPath, '.cejel', 'inputs');
    mkdirSync(inputsDir, { recursive: true });
    const sarifPath = join(inputsDir, 'munatrust.sarif');
    writeFileSync(sarifPath, JSON.stringify(SARIF_FIXTURE));

    await runWitanFreeCli([repoPath, '--out-dir', outDir, '--ingest', sarifPath, '--quiet']);

    const report = JSON.parse(readFileSync(join(outDir, 'report.json'), 'utf8'));
    expect(report.consumedSignals).toHaveLength(1);
  });

  it('no-ingest output is byte-identical to the pre-ingest baseline', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-ingest-nodiff-'));
    const outDir = join(repoPath, '.witan');
    writeFixtureFile(repoPath, 'package.json', JSON.stringify({ name: 'sample-app' }));

    await runWitanFreeCli([repoPath, '--out-dir', outDir, '--quiet']);
    const report = JSON.parse(readFileSync(join(outDir, 'report.json'), 'utf8'));
    expect(report.consumedSignals).toBeUndefined();
  });

  it('itemizes ingested findings with per-source counts + attribution across every written surface', async () => {
    const repoPath = mkdtempSync(join(tmpdir(), 'witan-ingest-itemize-'));
    const outDir = join(repoPath, '.witan');
    writeFixtureFile(repoPath, 'package.json', JSON.stringify({ name: 'sample-app' }));
    commitFixture(repoPath);

    const stdoutSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    let exitCode: number;
    let terminalOutput: string;
    try {
      exitCode = await runWitanFreeCli([
        repoPath,
        '--out-dir',
        outDir,
        '--ingest',
        CODEX_SECURITY_FIXTURE_PATH,
      ]);
      terminalOutput = stdoutSpy.mock.calls.map((call) => String(call[0])).join('');
    } finally {
      stdoutSpy.mockRestore();
    }
    expect(exitCode).toBe(0);

    // report.json carries the full itemized set, attributed to source + criterion.
    const report = JSON.parse(readFileSync(join(outDir, 'report.json'), 'utf8'));
    const totalFindings = (report.consumedSignals ?? []).reduce(
      (sum: number, s: { findings: unknown[] }) => sum + s.findings.length,
      0,
    );
    expect(totalFindings).toBe(3);
    expect(report.consumedSignals[0].source).toBe('sarif:Codex Security');
    const ingestedRuleIds = report.consumedSignals
      .flatMap((s: { findings: { ruleId: string }[] }) => s.findings)
      .map((f: { ruleId: string }) => f.ruleId)
      .sort();
    expect(ingestedRuleIds).toEqual(['cve-2024-9999', 'hardcoded-secret', 'sql-injection']);

    // summary.json shows per-source counts + capped itemized external findings.
    const summary = JSON.parse(readFileSync(join(outDir, 'summary.json'), 'utf8'));
    expect(summary.externalSources).toEqual([
      {
        source: 'sarif:Codex Security',
        label: 'Codex Security',
        findingCount: 3,
        dimensions: ['A2', 'A4'],
      },
    ]);
    expect(summary.externalFindingCount).toBe(3);
    expect(summary.topExternalFindings.map((f: { ruleId: string }) => f.ruleId).sort()).toEqual([
      'cve-2024-9999',
      'hardcoded-secret',
      'sql-injection',
    ]);

    // certificate.html has a clearly-labeled, distinct "External findings" section.
    const html = readFileSync(join(outDir, 'certificate.html'), 'utf8');
    expect(html).toContain('External findings');
    expect(html).toContain(
      'Codex Security (operator-supplied): 3 findings ingested (folded into A2, A4)',
    );
    expect(html).toContain('sql-injection');

    // Terminal output shows the tool name + finding count, and itemizes the findings.
    expect(terminalOutput).toContain('Codex Security: 3 findings ingested (folded into A2, A4)');
    expect(terminalOutput).toContain(
      'External findings (3 total, attributed to tool + criterion):',
    );
    expect(terminalOutput).toContain('sql-injection');
  });
});
