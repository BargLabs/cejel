// cejel attest --record: a stored release record, one made by a service included, is rendered again
// from the command line. Same record, same report and same cejel version give the same bytes in all
// four files; a record that is not as cejel writes it, or does not hold together, is refused.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

import { runCejelScan } from '../../scan.js';
import { renderReleaseCertificate } from '../certificate.js';
import { ATTEST_EXIT, RELEASE_OUTPUT_FILES, runAttestCli } from '../cli.js';
import {
  RELEASE_CERTIFICATE_FILE,
  RELEASE_RECORD_FILE,
  RELEASE_RECORD_STATEMENT_FILE,
  buildReleaseRecord,
  buildReleaseStatement,
  parseClaimRecord,
  parseGateRecord,
  parseReleaseRecord,
  serializeReleaseRecord,
  serializeReleaseStatement,
} from '../record.js';
import { readCejelReport } from '../report-input.js';
import { READ_AT, REPO, claimRecordBytes, gateRecordBytes, readRange } from './fixtures/release.js';

const VERSION = '0.0.0-test';
let reportBytes: Uint8Array;

beforeAll(() => {
  const repo = mkdtempSync(join(tmpdir(), 'cejel-rerender-'));
  const git = (...args: string[]) => execFileSync('git', args, { cwd: repo });
  git('init', '--quiet');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  git('config', 'commit.gpgsign', 'false');
  const files: Record<string, string> = {
    'package.json': `${JSON.stringify({ name: 'rerender-fixture', scripts: { test: 'vitest run' } })}\n`,
    'README.md': '# Rerender fixture\n',
    'src/app.ts': 'export function app(): number { return 1; }\n',
  };
  for (const [path, contents] of Object.entries(files)) {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), contents, 'utf8');
    git('add', path);
  }
  git('commit', '--quiet', '-m', 'init');
  const report = runCejelScan({ repoPath: repo, generatedAt: '2026-12-14T12:00:00.000Z', toolVersion: VERSION }).report;
  reportBytes = new TextEncoder().encode(`${JSON.stringify(report, null, 2)}\n`);
}, 120_000);

function put(dir: string, name: string, bytes: Uint8Array | string): string {
  const path = join(dir, name);
  writeFileSync(path, bytes);
  return path;
}

function run(args: string[], version = VERSION) {
  let stdout = '';
  let stderr = '';
  const code = runAttestCli(args, { stdout: (t) => (stdout += t), stderr: (t) => (stderr += t), version, now: () => new Date(READ_AT) });
  return { code, stdout, stderr };
}

/** What a service such as hosted does with the library: build, serialize and render. */
function hosted(o: { withReport: boolean; claims?: Uint8Array[]; range?: ReturnType<typeof readRange> | null }) {
  const report = o.withReport ? readCejelReport(reportBytes, 'report.json') : null;
  const record = buildReleaseRecord({
    repository: REPO,
    apiUrl: 'https://api.github.com',
    readAt: READ_AT,
    tool: { name: 'cejel', version: VERSION },
    producer: 'Darz Hosted',
    release: 'v1.1.0',
    previous: 'v1.0.0',
    range: o.range === undefined ? readRange([12, 13]) : o.range,
    gate: parseGateRecord(gateRecordBytes(), 'darz-record.json'),
    claims: (o.claims ?? [claimRecordBytes({ pullRequest: 12 })]).map((b, i) => parseClaimRecord(b, `claim-${i}.json`)),
    report,
  });
  const { bytes, sha256 } = serializeReleaseRecord(record);
  return {
    record,
    bytes,
    sha256,
    statement: serializeReleaseStatement(buildReleaseStatement(record)),
    certificate: renderReleaseCertificate(record, { report }),
  };
}

function stored(bytes: Uint8Array | string, withReport = false) {
  const dir = mkdtempSync(join(tmpdir(), 'cejel-rerender-run-'));
  const out = join(dir, 'out');
  const args = ['--record', put(dir, RELEASE_RECORD_FILE, bytes), '--out', out];
  if (withReport) args.push('--report', put(dir, 'report.json', reportBytes));
  return { dir, out, args };
}

const read = (out: string, name: string) => readFileSync(join(out, name));

describe('a record made by a service is rendered again with the same bytes', () => {
  for (const withReport of [true, false]) {
    it(`${withReport ? 'with' : 'without'} a Cejel report: the four files match what the service made, and the exit code is the record's`, () => {
      const made = hosted({ withReport });
      const s = stored(made.bytes, withReport);
      const r = run(s.args);
      expect(r.code, r.stderr).toBe(made.record.exitCode);
      expect(r.stderr).toBe('');
      expect(read(s.out, RELEASE_RECORD_FILE).equals(Buffer.from(made.bytes))).toBe(true);
      expect(read(s.out, `${RELEASE_RECORD_FILE}.sha256`).toString('utf8')).toBe(`${made.sha256}  ${RELEASE_RECORD_FILE}\n`);
      expect(read(s.out, RELEASE_RECORD_STATEMENT_FILE).equals(Buffer.from(made.statement))).toBe(true);
      expect(read(s.out, RELEASE_CERTIFICATE_FILE).toString('utf8')).toBe(made.certificate);
      expect(made.certificate).toContain('<dt>Produced by</dt><dd>Darz Hosted');
    });
  }

  it('a record built by `cejel attest` renders back to the same files too', () => {
    const dir = mkdtempSync(join(tmpdir(), 'cejel-rerender-cli-'));
    const first = join(dir, 'first');
    const args = [REPO, '--release', 'v1.1.0', '--previous', 'v1.0.0', '--gate', put(dir, 'darz-record.json', gateRecordBytes()), '--out', first];
    args.push('--range', put(dir, 'range.json', JSON.stringify(readRange([12]))), '--report', put(dir, 'report.json', reportBytes));
    expect(run(args).code).toBe(ATTEST_EXIT.notKnown);
    const second = join(dir, 'second');
    const r = run(['--record', join(first, RELEASE_RECORD_FILE), '--report', join(dir, 'report.json'), '--out', second]);
    expect(r.code, r.stderr).toBe(ATTEST_EXIT.notKnown);
    for (const f of RELEASE_OUTPUT_FILES) expect(read(second, f).equals(read(first, f)), f).toBe(true);
  });

  it('the report is named in the record and in the Statement by the SHA-256 of its bytes', () => {
    const made = hosted({ withReport: true });
    const sha = createHash('sha256').update(reportBytes).digest('hex');
    expect(made.record.report).toEqual({ name: 'report.json', sha256: sha });
    const statement = JSON.parse(new TextDecoder().decode(made.statement));
    expect(statement.subject).toContainEqual({ name: 'report.json', digest: { sha256: sha } });
  });

  it('another cejel version renders it, and says the certificate may differ and how to get the same bytes', () => {
    const made = hosted({ withReport: false });
    const s = stored(made.bytes);
    const r = run(s.args, '9.9.9');
    expect(r.code).toBe(made.record.exitCode);
    expect(r.stderr).toContain(`built by cejel ${VERSION}; this is cejel 9.9.9`);
    expect(r.stderr).toContain(`npx @cejel/cejel@${VERSION} attest --record`);
    expect(existsSync(join(s.out, RELEASE_CERTIFICATE_FILE))).toBe(true);
  });
});

describe('--record refuses, writes nothing and exits 64', () => {
  const tamper = (bytes: Uint8Array, change: (doc: Record<string, any>) => void): string => {
    const doc = JSON.parse(new TextDecoder().decode(bytes));
    change(doc);
    return new TextDecoder().decode(serializeReleaseRecord(doc).bytes);
  };
  const cases: Array<[string, () => { args: string[]; out: string }]> = [
    ['a record that is not canonical JSON (pretty-printed)', () => stored(JSON.stringify(hosted({ withReport: false }).record, null, 2))],
    ['a record with a trailing newline', () => stored(`${new TextDecoder().decode(hosted({ withReport: false }).bytes)}\n`)],
    ['a file that is not a release record', () => stored(gateRecordBytes())],
    ['a record of another format', () => stored(tamper(hosted({ withReport: false }).bytes, (d) => (d.format = 'cejel-release-record-0.2')))],
    ['a record whose result was changed to holds', () => stored(tamper(hosted({ withReport: false }).bytes, (d) => ((d.summary.result = 'holds'), (d.exitCode = 0))))],
    ['a record whose exit code does not match its result', () => stored(tamper(hosted({ withReport: false }).bytes, (d) => (d.exitCode = 0)))],
    ['a record whose counts were changed', () => stored(tamper(hosted({ withReport: false }).bytes, (d) => (d.summary.claim.unverifiable = 0)))],
    [
      'a claim entry marked pass with no claim record',
      () => stored(tamper(hosted({ withReport: false }).bytes, (d) => ((d.claim.entries[1].status = 'pass'), (d.claim.entries[1].reasons = [])))),
    ],
    ['an own row marked pass that carries a reason', () => stored(tamper(hosted({ withReport: false }).bytes, (d) => (d.rows[0].reasons = [{ code: 'gate_record_other_repository', message: 'x' }])))],
    ['an unknown field', () => stored(tamper(hosted({ withReport: false }).bytes, (d) => (d.signed = true)))],
    ['a record that names a report, given without it', () => stored(hosted({ withReport: true }).bytes, false)],
    ['a record that names no report, given one', () => stored(hosted({ withReport: false }).bytes, true)],
    [
      'a record given another report than the one it names',
      () => {
        const s = stored(hosted({ withReport: true }).bytes, true);
        const i = s.args.indexOf('--report');
        const doc = JSON.parse(new TextDecoder().decode(reportBytes));
        s.args[i + 1] = put(s.dir, 'other.json', JSON.stringify(doc));
        return s;
      },
    ],
    ['--record with a repository', () => ((s) => ({ ...s, args: [REPO, ...s.args] }))(stored(hosted({ withReport: false }).bytes))],
    ['--record with --gate', () => ((s) => ({ ...s, args: [...s.args, '--gate', put(s.dir, 'g.json', gateRecordBytes())] }))(stored(hosted({ withReport: false }).bytes))],
    ['--record with --claim', () => ((s) => ({ ...s, args: [...s.args, '--claim', put(s.dir, 'c.json', claimRecordBytes({ pullRequest: 12 }))] }))(stored(hosted({ withReport: false }).bytes))],
    ['--record with --release', () => ((s) => ({ ...s, args: [...s.args, '--release', 'v1.1.0'] }))(stored(hosted({ withReport: false }).bytes))],
    ['--record with no --out', () => ((s) => ({ ...s, args: s.args.slice(0, 2) }))(stored(hosted({ withReport: false }).bytes))],
  ];
  for (const [name, make] of cases) {
    it(name, () => {
      const s = make();
      const r = run(s.args);
      expect(r.code, r.stderr).toBe(ATTEST_EXIT.usage);
      expect(r.stderr).toContain('cejel attest:');
      expect(existsSync(s.out)).toBe(false);
    });
  }

  it('parseReleaseRecord reads back exactly what serializeReleaseRecord wrote', () => {
    const made = hosted({ withReport: true });
    expect(parseReleaseRecord(made.bytes, RELEASE_RECORD_FILE)).toEqual(made.record);
  });
});
