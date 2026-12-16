// cejel attest: the files it writes, its exit codes, and what it refuses. Offline: it reads only the
// files given, and the release range comes in as a file.

import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { runWitanFreeCli } from '../../index.js';
import { ATTEST_EXIT, RELEASE_OUTPUT_FILES, runAttestCli } from '../cli.js';
import { RELEASE_CERTIFICATE_FILE, RELEASE_RECORD_FILE, RELEASE_RECORD_STATEMENT_FILE } from '../record.js';
import { PREVIOUS_SHA, RELEASE_SHA, REPO, claimRecordBytes, gateRecord, gateRecordBytes, readRange } from './fixtures/release.js';

const NOW = () => new Date('2026-12-14T12:00:00.000Z');

function workdir() {
  return mkdtempSync(join(tmpdir(), 'cejel-attest-'));
}

function put(dir: string, name: string, bytes: Uint8Array | string): string {
  const path = join(dir, name);
  writeFileSync(path, bytes);
  return path;
}

function run(args: string[]) {
  let stdout = '';
  let stderr = '';
  const code = runAttestCli(args, { stdout: (t) => (stdout += t), stderr: (t) => (stderr += t), version: '0.0.0-test', now: NOW });
  return { code, stdout, stderr };
}

/** Inputs in a fresh directory; returns the args and the output directory. */
function setup(o: { gate?: Uint8Array; claims?: Uint8Array[]; range?: unknown | null; extra?: string[] } = {}) {
  const dir = workdir();
  const out = join(dir, 'out');
  const args = [REPO, '--release', 'v1.1.0', '--previous', 'v1.0.0', '--gate', put(dir, 'darz-record.json', o.gate ?? gateRecordBytes()), '--out', out];
  (o.claims ?? []).forEach((c, i) => args.push('--claim', put(dir, `claim-${i}.json`, c)));
  const range = o.range === undefined ? readRange([]) : o.range;
  if (range !== null) args.push('--range', put(dir, 'range.json', JSON.stringify(range)));
  args.push(...(o.extra ?? []));
  return { args, out, dir };
}

const read = (out: string, name: string) => readFileSync(join(out, name));

describe('cejel attest writes the record and the certificate for each of the three results', () => {
  it('holds: exit 0, four files, the .sha256 matches the record bytes', () => {
    const { args, out } = setup();
    const r = run(args);
    expect(r.code).toBe(0);
    for (const f of RELEASE_OUTPUT_FILES) expect(existsSync(join(out, f)), f).toBe(true);
    const bytes = read(out, RELEASE_RECORD_FILE);
    const sha = createHash('sha256').update(bytes).digest('hex');
    expect(read(out, `${RELEASE_RECORD_FILE}.sha256`).toString('utf8')).toBe(`${sha}  ${RELEASE_RECORD_FILE}\n`);
    const record = JSON.parse(bytes.toString('utf8'));
    expect(record.summary.result).toBe('holds');
    expect(record.tool).toEqual({ name: 'cejel', version: '0.0.0-test' });
    expect(record.producer).toBeNull();
    const statement = JSON.parse(read(out, RELEASE_RECORD_STATEMENT_FILE).toString('utf8'));
    expect(statement.predicate).toEqual(record);
    expect(r.stdout).toContain('What holds');
    expect(r.stdout).toContain('exit 0:');
  });

  it('failed: a failing gate row still writes every file, the row unchanged; exit 1', () => {
    const { args, out } = setup({ gate: gateRecordBytes({ statuses: { gate_files_owned: 'fail' } }) });
    const r = run(args);
    expect(r.code).toBe(ATTEST_EXIT.failed);
    const record = JSON.parse(read(out, RELEASE_RECORD_FILE).toString('utf8'));
    expect(record.summary.result).toBe('failed');
    expect(record.gate.rows).toEqual(gateRecord({ statuses: { gate_files_owned: 'fail' } }).checks);
    expect(read(out, RELEASE_CERTIFICATE_FILE).toString('utf8')).toContain('What is wrong <span class="plain-count">(1)</span>');
  });

  it('not known: a merged pull request with no claim record; exit 2, named on the first page', () => {
    const { args, out } = setup({ range: readRange([12, 13]), claims: [claimRecordBytes({ pullRequest: 13 })] });
    const r = run(args);
    expect(r.code).toBe(ATTEST_EXIT.notKnown);
    const html = read(out, RELEASE_CERTIFICATE_FILE).toString('utf8');
    const first = html.slice(html.indexOf('<!-- cejel:first-page -->'), html.indexOf('<!-- /cejel:first-page -->'));
    expect(first.split('What is not known')[1]).toContain('Pull request #12 has no claim record');
    expect(r.stdout).toContain('Pull request #12 has no claim record');
  });

  it('with no range given, the record says so and the result is not known; every claim record is listed', () => {
    const { args, out } = setup({ range: null, claims: [claimRecordBytes({ pullRequest: 12 })] });
    const r = run(args);
    expect(r.code).toBe(ATTEST_EXIT.notKnown);
    const record = JSON.parse(read(out, RELEASE_RECORD_FILE).toString('utf8'));
    expect(record.range.given).toBe(false);
    expect(record.claim.entries.map((e: { pullRequest: number }) => e.pullRequest)).toEqual([12]);
    expect(record.rows.find((x: { id: string }) => x.id === 'release_range').reasons[0].code).toBe('release_range_not_given');
  });

  it('the same inputs and clock give identical bytes in every file', () => {
    const one = setup({ range: readRange([12]), claims: [claimRecordBytes({ pullRequest: 12, verdict: 'fail' })] });
    run(one.args);
    const two = setup({ range: readRange([12]), claims: [claimRecordBytes({ pullRequest: 12, verdict: 'fail' })] });
    run(two.args);
    for (const f of RELEASE_OUTPUT_FILES) expect(read(two.out, f).equals(read(one.out, f)), f).toBe(true);
  });

  it('runs as `cejel attest` through the CLI entry', async () => {
    const { args, out } = setup();
    const code = await runWitanFreeCli(['attest', ...args]);
    expect(code).toBe(0);
    expect(existsSync(join(out, RELEASE_CERTIFICATE_FILE))).toBe(true);
  });
});

describe('usage errors write nothing and exit 64', () => {
  const cases: Array<[string, (s: ReturnType<typeof setup>) => string[]]> = [
    ['no --gate', (s) => s.args.filter((_, i, a) => a[i] !== '--gate' && a[i - 1] !== '--gate')],
    ['no repository', (s) => s.args.slice(1)],
    ['an unknown option', (s) => [...s.args, '--sign']],
    ['a gate file that is not a gate record', (s) => [...s.args.slice(0, 6), put(s.dir, 'x.json', '{}'), ...s.args.slice(7)]],
    ['a claim file that is not a claim record', (s) => [...s.args, '--claim', put(s.dir, 'c.json', gateRecordBytes())]],
    ['a range for another repository', (s) => [...s.args.filter((a) => !a.endsWith('range.json') && a !== '--range'), '--range', put(s.dir, 'r2.json', JSON.stringify({ ...readRange([]), repository: 'other/repo' }))]],
    ['a range for another release', (s) => [...s.args.filter((a) => !a.endsWith('range.json') && a !== '--range'), '--range', put(s.dir, 'r3.json', JSON.stringify({ ...readRange([]), release: { ref: 'v9', commitSha: RELEASE_SHA } }))]],
    ['a range not read from --previous', (s) => [...s.args.filter((a) => !a.endsWith('range.json') && a !== '--range'), '--range', put(s.dir, 'r4.json', JSON.stringify({ ...readRange([]), previous: { ref: 'v0.9.0', commitSha: PREVIOUS_SHA } }))]],
    ['a report that is not a Cejel report', (s) => [...s.args, '--report', put(s.dir, 'report.json', '{"overallScore": 9}')]],
    ['a release that is not a ref', (s) => [...s.args.slice(0, 2), '-x', ...s.args.slice(3)]],
    ['--out given twice', (s) => [...s.args, '--out', join(s.dir, 'other')]],
    ['an http api URL', (s) => [...s.args, '--api-url', 'http://api.github.com']],
  ];
  for (const [name, make] of cases) {
    it(name, () => {
      const s = setup();
      const r = run(make(s));
      expect(r.code, r.stderr).toBe(ATTEST_EXIT.usage);
      expect(r.stderr).toContain('cejel attest:');
      expect(existsSync(s.out)).toBe(false);
    });
  }

  it('--help prints the usage and exits 0', () => {
    const r = run(['--help']);
    expect(r.code).toBe(0);
    expect(r.stdout).toContain('Usage: cejel attest');
  });
});
