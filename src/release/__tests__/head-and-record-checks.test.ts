// Fixes from the post-merge review of #776 (issues #782 and #783):
// - a claim record gives a verdict only at the head commit GitHub merged (#782);
// - `--record` builds the record again from what it holds and compares the bytes (#783.1);
// - the npx command for another version is printed only for plain semver, with quoted paths (#783.2);
// - the range file is named in the record and the Statement by its SHA-256 (#783.3);
// - a range file whose refs or commits do not agree is refused (#783.4).

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { buildReleaseFirstPage, renderReleaseCertificate } from '../certificate.js';
import { ATTEST_EXIT, runAttestCli } from '../cli.js';
import { ReleaseInputError } from '../errors.js';
import { parseReleaseRange, readReleaseRangeFile } from '../range.js';
import {
  RELEASE_RECORD_FILE,
  RELEASE_RECORD_STATEMENT_FILE,
  type ReleaseRecord,
  buildReleaseRecord,
  buildReleaseStatement,
  parseClaimRecord,
  parseGateRecord,
  parseReleaseRecord,
  serializeReleaseRecord,
} from '../record.js';
import { OTHER_SHA, READ_AT, RELEASE_SHA, REPO, claimRecordBytes, commitSha, gateRecordBytes, readRange } from './fixtures/release.js';

const MERGED_HEAD = 'd'.repeat(40);
const EARLIER_HEAD = '9'.repeat(40);

function build(o: { claims?: Buffer[]; range?: ReturnType<typeof readRange> | null; rangeSource?: { name: string; sha256: string } | null; tool?: string } = {}) {
  return buildReleaseRecord({
    repository: REPO,
    apiUrl: 'https://api.github.com',
    readAt: READ_AT,
    tool: { name: 'cejel', version: o.tool ?? '0.0.0-test' },
    release: 'v1.1.0',
    previous: 'v1.0.0',
    range: o.range === undefined ? readRange([12]) : o.range,
    ...(o.rangeSource !== undefined ? { rangeSource: o.rangeSource } : {}),
    gate: parseGateRecord(gateRecordBytes(), 'darz-record.json'),
    claims: (o.claims ?? []).map((b, i) => parseClaimRecord(b, `claim-${i}.json`)),
  });
}

const firstPageTexts = (r: ReleaseRecord) => {
  const p = buildReleaseFirstPage(r);
  const t = (xs: ReadonlyArray<{ text: string }>) => xs.map((x) => x.text);
  return { holds: t(p.holds), wrong: t(p.wrong), notKnown: t(p.notKnown), next: t(p.checkNext) };
};

describe('#782: a claim record gives a verdict only at the head commit that was merged', () => {
  it('a passing claim record made at an earlier head does not make the release hold', () => {
    const r = build({ claims: [claimRecordBytes({ pullRequest: 12, headSha: EARLIER_HEAD })] });
    const e = r.claim.entries[0];
    expect(e?.headSha).toBe(MERGED_HEAD);
    expect(e?.status).toBe('unverifiable');
    expect(e?.reasons).toEqual([
      expect.objectContaining({ code: 'claim_record_not_at_merged_head', subjects: [`claim-0.json (head ${EARLIER_HEAD})`] }),
    ]);
    expect(e?.records).toHaveLength(1);
    expect(r.summary.result).toBe('not_known');
    expect(r.exitCode).toBe(2);
    const page = firstPageTexts(r);
    expect(page.holds.join('\n')).not.toContain('Pull request #12');
    expect(page.notKnown).toContain(
      'Pull request #12: no claim record given for it was made at the head commit that was merged, so the merged code is unchecked.',
    );
    expect(page.next.join('\n')).toContain(`at the head commit that was merged, ${MERGED_HEAD.slice(0, 12)}`);
  });

  it('a record at the merged head decides; an earlier one is carried and named, and gives no verdict', () => {
    const r = build({
      claims: [claimRecordBytes({ pullRequest: 12 }), claimRecordBytes({ pullRequest: 12, headSha: EARLIER_HEAD, verdict: 'fail' })],
    });
    const e = r.claim.entries[0];
    expect(e?.status).toBe('pass');
    expect(e?.records).toHaveLength(2);
    expect(e?.reasons.map((x) => x.code)).toEqual(['claim_record_not_at_merged_head']);
    expect(r.summary.result).toBe('holds');
    expect(firstPageTexts(r).holds).toContain('Pull request #12: every claim record given for the head commit that was merged passed.');
  });

  it('a failing record at the merged head fails, whatever an earlier one says', () => {
    const r = build({
      claims: [claimRecordBytes({ pullRequest: 12, verdict: 'fail' }), claimRecordBytes({ pullRequest: 12, headSha: EARLIER_HEAD })],
    });
    expect(r.claim.entries[0]?.status).toBe('fail');
    expect(r.summary.result).toBe('failed');
  });

  it('the head commits are compared without regard to case', () => {
    const r = build({ claims: [claimRecordBytes({ pullRequest: 12, headSha: MERGED_HEAD.toUpperCase() })] });
    expect(r.claim.entries[0]?.status).toBe('pass');
  });

  it('a range that lists no head commit for the pull request: merged_head_not_known, never pass', () => {
    const range = readRange([12]);
    range.pullRequests = range.pullRequests.map((p) => ({ ...p, headSha: null }));
    const r = build({ range, claims: [claimRecordBytes({ pullRequest: 12 })] });
    expect(r.claim.entries[0]).toMatchObject({ status: 'unverifiable', headSha: null, reasons: [expect.objectContaining({ code: 'merged_head_not_known' })] });
    expect(r.summary.result).toBe('not_known');
    expect(firstPageTexts(r).notKnown.join('\n')).toContain('the head commit that was merged is not known');
  });

  it('the certificate shows the merged head beside each entry', () => {
    const r = build({ claims: [claimRecordBytes({ pullRequest: 12 })] });
    expect(renderReleaseCertificate(r)).toContain(`merged head ${MERGED_HEAD.slice(0, 12)}`);
  });
});

describe('#783.1: --record builds the record again from what it holds', () => {
  const edit = (r: ReleaseRecord, change: (doc: any) => void): Uint8Array => {
    const doc = JSON.parse(new TextDecoder().decode(serializeReleaseRecord(r).bytes));
    change(doc);
    return serializeReleaseRecord(doc).bytes;
  };
  const refused = (bytes: Uint8Array) => () => parseReleaseRecord(bytes, 'edited.json');

  it('refuses a gate record moved to another commit while its row still passes', () => {
    const r = build({ claims: [claimRecordBytes({ pullRequest: 12 })] });
    expect(refused(edit(r, (d) => (d.gate.commitSha = OTHER_SHA)))).toThrow(/does not hold together/);
  });

  it('refuses a gate record moved to another repository while its row still passes', () => {
    const r = build({ claims: [claimRecordBytes({ pullRequest: 12 })] });
    expect(refused(edit(r, (d) => (d.gate.repository = 'someone/else')))).toThrow(/does not hold together/);
  });

  it('refuses a release range marked read while its row still says not given', () => {
    const r = build({ range: null });
    expect(refused(edit(r, (d) => (d.range.given = true)))).toThrow(/does not hold together/);
  });

  it('refuses a claim record moved under another pull request', () => {
    const r = build({ range: readRange([12, 13]), claims: [claimRecordBytes({ pullRequest: 12 }), claimRecordBytes({ pullRequest: 13 })] });
    const bytes = edit(r, (d) => {
      d.claim.entries[0].records.push(...d.claim.entries[1].records);
      d.claim.entries[1].records = [];
      d.claim.entries[1].status = 'unverifiable';
      d.claim.entries[1].reasons = [{ code: 'no_claim_record', message: 'x' }];
    });
    expect(refused(bytes)).toThrow(ReleaseInputError);
  });

  it('refuses a merged pull request count that the entries do not give', () => {
    const r = build({ claims: [claimRecordBytes({ pullRequest: 12 })] });
    expect(refused(edit(r, (d) => (d.claim.pullRequests = 5)))).toThrow(/does not hold together/);
  });

  it('refuses a range file named on a record with no range', () => {
    const r = build({ range: null });
    expect(refused(edit(r, (d) => (d.range.source = { name: 'range.json', sha256: 'a'.repeat(64) })))).toThrow(/does not hold together/);
  });

  it('reads back every record the builder writes, with and without a range file', () => {
    for (const r of [
      build({ claims: [claimRecordBytes({ pullRequest: 12 }), claimRecordBytes({ pullRequest: 99 })] }),
      build({ range: null, claims: [claimRecordBytes({ pullRequest: 12, verdict: 'fail' })] }),
      build({ rangeSource: { name: 'range.json', sha256: 'b'.repeat(64) }, claims: [claimRecordBytes({ pullRequest: 12, headSha: EARLIER_HEAD })] }),
      build({ claims: [claimRecordBytes({ pullRequest: 12, repository: 'other/repo' })] }),
    ]) {
      expect(parseReleaseRecord(serializeReleaseRecord(r).bytes, 'r.json')).toEqual(r);
    }
  });

  it('what it cannot recheck: which pull requests the range listed (an entry with no record dropped is not caught)', () => {
    // Documented limit: the record carries the range's pull requests only as its entries. The range
    // file's SHA-256 (range.source) names the file that settles it.
    const r = build({ range: readRange([12, 13]), claims: [claimRecordBytes({ pullRequest: 13 })] });
    expect(r.summary.result).toBe('not_known');
    const bytes = edit(r, (d) => {
      d.claim.entries = d.claim.entries.filter((x: any) => x.pullRequest !== 12);
      d.claim.pullRequests = 1;
      d.summary.claim = { pass: 1, fail: 0, unverifiable: 0 };
      d.summary.result = 'holds';
      d.exitCode = 0;
    });
    expect(parseReleaseRecord(bytes, 'edited.json').summary.result).toBe('holds');
  });
});

function workdir() {
  return mkdtempSync(join(tmpdir(), 'cejel-attest-782-'));
}
function put(dir: string, name: string, bytes: Uint8Array | string): string {
  const path = join(dir, name);
  writeFileSync(path, bytes);
  return path;
}
function run(args: string[], version = '0.0.0-test') {
  let stdout = '';
  let stderr = '';
  const code = runAttestCli(args, { stdout: (t) => (stdout += t), stderr: (t) => (stderr += t), version, now: () => new Date(READ_AT) });
  return { code, stdout, stderr };
}

describe('#783.2: the command for another version is printed only when it is safe to copy', () => {
  it('a record whose version is not plain semver gets no npx command', () => {
    const dir = workdir();
    const r = build({ tool: '0.6.12 && echo pwned', claims: [claimRecordBytes({ pullRequest: 12 })] });
    const out = run(['--record', put(dir, RELEASE_RECORD_FILE, serializeReleaseRecord(r).bytes), '--out', join(dir, 'out')], '9.9.9');
    expect(out.code, out.stderr).toBe(r.exitCode);
    expect(out.stderr).toContain('this is cejel 9.9.9');
    expect(out.stderr).not.toContain('npx');
  });

  it('control characters in the record are not printed to the terminal', () => {
    const dir = workdir();
    const r = build({ tool: '1.0.0\u001b[2J', claims: [claimRecordBytes({ pullRequest: 12 })] });
    const out = run(['--record', put(dir, RELEASE_RECORD_FILE, serializeReleaseRecord(r).bytes), '--out', join(dir, 'out')], '9.9.9');
    expect(out.stderr).not.toContain('\u001b');
    expect(out.stderr).toContain('1.0.0?[2J');
  });

  it('a semver version gets the command, with paths quoted as shell words', () => {
    const dir = join(workdir(), "a dir with 'quotes'");
    mkdirSync(dir);
    const r = build({ tool: '0.6.11', claims: [claimRecordBytes({ pullRequest: 12 })] });
    const record = put(dir, RELEASE_RECORD_FILE, serializeReleaseRecord(r).bytes);
    const out = run(['--record', record, '--out', join(dir, 'out')], '9.9.9');
    expect(out.stderr).toContain(`npx @cejel/cejel@0.6.11 attest --record '${record.replace(/'/g, `'\\''`)}' --out '`);
  });
});

describe('#783.3: the range file is named by its SHA-256', () => {
  it('cejel attest writes range.source and lists the range file in the Statement and the certificate', () => {
    const dir = workdir();
    const out = join(dir, 'out');
    const rangeBytes = JSON.stringify(readRange([12]));
    const rangePath = put(dir, 'range.json', rangeBytes);
    const args = [REPO, '--release', 'v1.1.0', '--previous', 'v1.0.0', '--gate', put(dir, 'darz-record.json', gateRecordBytes())];
    args.push('--claim', put(dir, 'claim.json', claimRecordBytes({ pullRequest: 12 })), '--range', rangePath, '--out', out);
    const r = run(args);
    expect(r.code, r.stderr).toBe(ATTEST_EXIT.holds);
    const sha = createHash('sha256').update(rangeBytes).digest('hex');
    const record = JSON.parse(readFileSync(join(out, RELEASE_RECORD_FILE), 'utf8'));
    expect(record.range.source).toEqual({ name: 'range.json', sha256: sha });
    const statement = JSON.parse(readFileSync(join(out, RELEASE_RECORD_STATEMENT_FILE), 'utf8'));
    expect(statement.subject.map((s: { name: string }) => s.name).slice(0, 3)).toEqual([`git+https://github.com/${REPO}`, 'darz-record.json', 'range.json']);
    expect(statement.subject[2]).toEqual({ name: 'range.json', digest: { sha256: sha } });
    expect(readFileSync(join(out, 'certificate.html'), 'utf8')).toContain(`Release range <code>range.json</code>, SHA-256 <code>${sha}</code>`);
  });

  it('with no range file, range.source is null and the Statement has no range subject', () => {
    const r = build({ range: null });
    expect(r.range.source).toBeNull();
    expect(buildReleaseStatement(r).subject.map((s) => s.name)).toEqual(['darz-record.json']);
  });

  it('the builder refuses a range file with no range, or without a SHA-256', () => {
    expect(() => build({ range: null, rangeSource: { name: 'range.json', sha256: 'a'.repeat(64) } })).toThrow(ReleaseInputError);
    expect(() => build({ rangeSource: { name: 'range.json', sha256: 'nope' } })).toThrow(ReleaseInputError);
  });

  it('readReleaseRangeFile gives the SHA-256 of the bytes', () => {
    const bytes = new TextEncoder().encode(JSON.stringify(readRange([12])));
    const f = readReleaseRangeFile(bytes, 'range.json');
    expect(f.sha256).toBe(createHash('sha256').update(bytes).digest('hex'));
    expect(f.range.pullRequests.map((p) => p.number)).toEqual([12]);
  });
});

describe('#783.4: a range file whose refs or commits do not agree is refused', () => {
  const bytes = (v: unknown) => new TextEncoder().encode(JSON.stringify(v));

  it('a release ref that is a commit SHA but resolves to another commit', () => {
    const range = readRange([12], { release: { ref: OTHER_SHA, commitSha: RELEASE_SHA } });
    expect(() => parseReleaseRange(bytes(range), 'range.json')).toThrow(/resolves to another commit/);
  });

  it('commits that do not include the release commit', () => {
    const range = readRange([12], { commits: [commitSha(12)] });
    expect(() => parseReleaseRange(bytes(range), 'range.json')).toThrow(/do not include the release commit/);
  });

  it('an empty range (the release is the previous release) is still read', () => {
    const range = readRange([], { commits: [] });
    expect(parseReleaseRange(bytes(range), 'range.json').commits).toEqual([]);
  });

  it('a refused range file writes nothing', () => {
    const dir = workdir();
    const out = join(dir, 'out');
    const range = readRange([12], { commits: [commitSha(12)] });
    const args = [REPO, '--release', 'v1.1.0', '--previous', 'v1.0.0', '--gate', put(dir, 'g.json', gateRecordBytes())];
    args.push('--range', put(dir, 'range.json', JSON.stringify(range)), '--out', out);
    expect(run(args).code).toBe(ATTEST_EXIT.usage);
    expect(existsSync(out)).toBe(false);
  });
});
