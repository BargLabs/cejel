// The release record: one record that holds what the gate check (Darz) and the claim check
// (Dunstan) found for a release. Ported from Barg Labs' Darz (BargLabs/darz-dev#108 head 60ffb5f,
// src/attest/build.ts), where it was the release attestation; the certificate is Cejel's, so the
// record is built here (operator, 14 Dec 2026).
//
// Rules it keeps:
// - Record, never stop. Every gate row and claim row is carried unchanged, fail and unverifiable
//   included, and every merged pull request in the range is listed, those with no claim record too.
// - Three results, not pass and not-pass. `failed` when any row or entry failed (exit 1);
//   `not_known` when none failed and any row or entry is unverifiable, a merged pull request has no
//   claim record among them (exit 2); `holds` when every row that gives a verdict passed (exit 0).
//   A gate row with status `context` gives no verdict: it is counted and listed, and never changes
//   the result. As in ADR-0017, what was not established is never aggregated into what holds.
// - No score and no weighting.
// - Pure: no file, process or network access. The only built-in is node:crypto's createHash, which
//   a Cloudflare Worker with nodejs_compat provides.
//
// Cejel reads Darz's and Dunstan's record formats. It imports no code from either.

import { createHash } from 'node:crypto';

import { z } from 'zod';

import { canonicalize } from './canonical.js';
import { ReleaseInputError } from './errors.js';
import type { ReadLogEntry } from './github-client.js';
import type { RangeFailure, ReleaseRange } from './range.js';
import { type Reason, releaseReason } from './reasons.js';

export const RELEASE_RECORD_FORMAT = 'cejel-release-record-0.1';
/** Each 0.x minor counts as a major, so cejel-release-record-0.1 is `.../v0.1`. */
export const RELEASE_RECORD_PREDICATE_TYPE = 'https://barglabs.ai/cejel/release-record/v0.1';
export const RELEASE_RECORD_FILE = 'release-record.json';
export const RELEASE_RECORD_STATEMENT_FILE = 'release-record.intoto.json';
export const RELEASE_CERTIFICATE_FILE = 'certificate.html';

const STATEMENT_TYPE = 'https://in-toto.io/Statement/v1';
const GATE_PREDICATE_PREFIX = 'https://barglabs.ai/darz/gate-check/record/v';

/**
 * The claim check's record predicate types this version reads: 0.1, its DRAFT 0.2.0, and the
 * GitLab profile (a record of another forge, so always for another repository here).
 */
export const CLAIM_PREDICATE_TYPES: readonly string[] = [
  'https://barglabs.ai/dunstan/record/v0.1',
  'https://barglabs.ai/dunstan/record/v0.2-draft',
  'https://barglabs.ai/dunstan/record/v0.1-gitlab',
  'https://barglabs.ai/dunstan/record/v0.1-gitlab-draft',
];

const GATE_STATUSES = new Set(['pass', 'fail', 'unverifiable', 'context']);
const VERDICTS = new Set(['pass', 'fail', 'unverifiable']);
const FULL_SHA = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/;

export type GateStatus = 'pass' | 'fail' | 'unverifiable' | 'context';
export type Verdict = 'pass' | 'fail' | 'unverifiable';
export type ReleaseResult = 'failed' | 'not_known' | 'holds';

/** The exit code of each result: 1 failed, 2 not known, 0 holds. */
export const RELEASE_RESULT_EXIT_CODES: Readonly<Record<ReleaseResult, 0 | 1 | 2>> = {
  failed: 1,
  not_known: 2,
  holds: 0,
};

/** A gate row as the record reads it: an id and a status, and everything else carried as parsed. */
export interface GateRow {
  id: string;
  status: GateStatus;
  [key: string]: unknown;
}

/** A gate record as read from darz-record.json or darz-record.intoto.json. */
export interface GateInput {
  name: string;
  sha256: string;
  input: 'record' | 'statement';
  format: string;
  repository: string;
  commitSha: string | null;
  /** The record's check rows, exactly as parsed. */
  rows: GateRow[];
}

/** A claim check record, as read from its Statement JSON. */
export interface ClaimInput {
  name: string;
  sha256: string;
  predicateType: string;
  repository: string;
  pullRequest: number;
  headSha: string;
  forge: { kind: string; host: string } | null;
  verdict: Verdict;
  /** The record's claim rows, exactly as parsed. */
  claims: unknown[];
}

export interface ReleaseRecordInputs {
  /** The repository the release belongs to, `owner/repo`. */
  repository: string;
  apiUrl: string;
  readAt: string;
  /** The tool that builds the record, e.g. `{ name: 'cejel', version: '0.6.12' }`. */
  tool: { name: string; version: string };
  /**
   * The service that produced the record with this library, as it names itself, e.g. 'Darz hosted'.
   * Null or absent on the command line. The certificate stays a Cejel release certificate either
   * way; this only says where it was made. Not checked: it is the caller's statement.
   */
  producer?: string | null;
  /** The release ref, as given. Used when no range is given; a range carries its own. */
  release: string;
  /** The previous release ref, as given, or null. Used when no range is given. */
  previous: string | null;
  /** The release range as read from GitHub, or null when none was given. */
  range: ReleaseRange | null;
  /**
   * The file the range was read from, by its name and the SHA-256 of its bytes (readReleaseRangeFile
   * gives both); null or absent when the range was not given as a file. Only with a range.
   */
  rangeSource?: { name: string; sha256: string } | null;
  gate: GateInput;
  claims: ClaimInput[];
  /**
   * Cejel's report for the codebase rating section, by its file name and the SHA-256 of its bytes
   * (readCejelReport gives both). Null or absent when none was given. The certificate must be
   * rendered with this same report, or with none when this is null.
   */
  report?: { name: string; sha256: string } | null;
}

export interface CarriedClaim {
  name: string;
  sha256: string;
  predicateType: string;
  repository: string;
  pullRequest: number;
  headSha: string;
  forge?: { kind: string; host: string };
  verdict: Verdict;
  claims: unknown[];
}

export interface ClaimEntry {
  pullRequest: number;
  mergeCommitSha: string | null;
  /**
   * The head commit GitHub merged, as the range lists it; null when the range does not list the
   * pull request or lists no head commit. Only a claim record made at this head gives a verdict.
   */
  headSha: string | null;
  /** true when the range lists the pull request; null when the range was not read in full and it does not. */
  inRange: true | null;
  status: Verdict;
  reasons: Reason[];
  records: CarriedClaim[];
}

export type RecordRowId = 'gate_record_repository' | 'gate_record_commit' | 'claim_records_repository' | 'release_range';

export interface RecordRow {
  id: RecordRowId;
  status: Verdict;
  reasons: Reason[];
  context: string[];
}

export interface ReleaseRecord {
  format: typeof RELEASE_RECORD_FORMAT;
  tool: { name: string; version: string };
  /** The service that produced the record, as it names itself; null when made by the cejel command. */
  producer: string | null;
  repository: string;
  apiUrl: string;
  readAt: string;
  release: { ref: string; commitSha: string | null };
  range: {
    /** false when no range was given: which pull requests were merged is then not known. */
    given: boolean;
    /** The range file, by name and SHA-256, when the range was given as one; null otherwise. */
    source: { name: string; sha256: string } | null;
    status: ReleaseRange['status'];
    basis: ReleaseRange['basis'];
    previous: ReleaseRange['previous'];
    commits: string[] | null;
    failures: RangeFailure[];
    reads: ReadLogEntry[];
  };
  gate: GateInput;
  claim: {
    /** Merged pull requests the range lists; null when the range was not read. */
    pullRequests: number | null;
    entries: ClaimEntry[];
    outsideRange: CarriedClaim[];
    otherRepository: CarriedClaim[];
  };
  rows: RecordRow[];
  /** Cejel's report shown in the codebase rating section, by name and SHA-256; null when none was given. */
  report: { name: string; sha256: string } | null;
  summary: {
    gate: { pass: number; fail: number; unverifiable: number; context: number };
    claim: { pass: number; fail: number; unverifiable: number };
    record: { pass: number; fail: number; unverifiable: number };
    result: ReleaseResult;
  };
  /** 1 failed; 2 not known; 0 holds. */
  exitCode: 0 | 1 | 2;
}

const textEncoder = new TextEncoder();
const sha256Hex = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function parseJson(bytes: Uint8Array, name: string): unknown {
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new ReleaseInputError(`${name} is not UTF-8 text`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new ReleaseInputError(`${name} is not JSON`);
  }
}

/**
 * Read a gate record: darz-record.json, or darz-record.intoto.json whose predicate is that record.
 * The rows are kept exactly as parsed.
 */
export function parseGateRecord(bytes: Uint8Array, name: string): GateInput {
  const doc = parseJson(bytes, name);
  if (!isObject(doc)) throw new ReleaseInputError(`${name} is not a gate record`);
  let record: unknown = doc;
  let input: GateInput['input'] = 'record';
  if (doc._type !== undefined) {
    if (doc._type !== STATEMENT_TYPE || typeof doc.predicateType !== 'string' || !doc.predicateType.startsWith(GATE_PREDICATE_PREFIX)) {
      throw new ReleaseInputError(`${name} is an in-toto Statement, but not of a gate record`);
    }
    record = doc.predicate;
    input = 'statement';
  }
  if (!isObject(record) || typeof record.format !== 'string' || !/^darz-record-0\.\d+$/.test(record.format)) {
    throw new ReleaseInputError(`${name} is not a gate record (no darz-record format)`);
  }
  if (typeof record.repository !== 'string') throw new ReleaseInputError(`${name} names no repository`);
  if (record.commitSha !== null && typeof record.commitSha !== 'string') throw new ReleaseInputError(`${name} has no commitSha`);
  if (!Array.isArray(record.checks)) throw new ReleaseInputError(`${name} has no checks`);
  if (record.checks.length === 0) throw new ReleaseInputError(`${name} has no check rows`);
  for (const row of record.checks) {
    if (!isObject(row) || typeof row.id !== 'string' || typeof row.status !== 'string' || !GATE_STATUSES.has(row.status)) {
      throw new ReleaseInputError(`${name} has a check row without an id or a known status`);
    }
  }
  return {
    name,
    sha256: sha256Hex(bytes),
    input,
    format: record.format,
    repository: record.repository,
    commitSha: record.commitSha,
    rows: record.checks as GateRow[],
  };
}

/** Read a claim check record (its in-toto Statement JSON). The claim rows are kept exactly as parsed. */
export function parseClaimRecord(bytes: Uint8Array, name: string): ClaimInput {
  const doc = parseJson(bytes, name);
  if (!isObject(doc) || doc._type !== STATEMENT_TYPE) throw new ReleaseInputError(`${name} is not an in-toto Statement`);
  if (typeof doc.predicateType !== 'string' || !CLAIM_PREDICATE_TYPES.includes(doc.predicateType)) {
    throw new ReleaseInputError(`${name} is not a claim record this version reads (predicate type ${String(doc.predicateType)})`);
  }
  const p = doc.predicate;
  if (!isObject(p) || !isObject(p.subject)) throw new ReleaseInputError(`${name} has no predicate subject`);
  const s = p.subject;
  if (typeof s.repository !== 'string') throw new ReleaseInputError(`${name} names no repository`);
  if (typeof s.pullRequest !== 'number' || !Number.isSafeInteger(s.pullRequest) || s.pullRequest < 1) {
    throw new ReleaseInputError(`${name} names no pull request`);
  }
  if (typeof s.headSha !== 'string') throw new ReleaseInputError(`${name} has no head commit`);
  if (typeof p.verdict !== 'string' || !VERDICTS.has(p.verdict)) throw new ReleaseInputError(`${name} has no verdict`);
  if (!Array.isArray(p.claims)) throw new ReleaseInputError(`${name} has no claims`);
  let forge: ClaimInput['forge'] = null;
  if (s.forge !== undefined) {
    if (!isObject(s.forge) || typeof s.forge.kind !== 'string' || typeof s.forge.host !== 'string') {
      throw new ReleaseInputError(`${name} has a forge that is not {kind, host}`);
    }
    forge = { kind: s.forge.kind, host: s.forge.host };
  }
  return {
    name,
    sha256: sha256Hex(bytes),
    predicateType: doc.predicateType,
    repository: s.repository,
    pullRequest: s.pullRequest,
    headSha: s.headSha,
    forge,
    verdict: p.verdict as Verdict,
    claims: p.claims,
  };
}

const sameRepository = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const byString = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

function carried(c: ClaimInput): CarriedClaim {
  const out: CarriedClaim = {
    name: c.name,
    sha256: c.sha256,
    predicateType: c.predicateType,
    repository: c.repository,
    pullRequest: c.pullRequest,
    headSha: c.headSha,
    verdict: c.verdict,
    claims: c.claims,
  };
  if (c.forge !== null) out.forge = { ...c.forge };
  return out;
}

const byRecord = (a: CarriedClaim, b: CarriedClaim) => byString(a.sha256, b.sha256) || byString(a.name, b.name);

/** fail if any record fails, else unverifiable if any is, else pass: a failing claim decides. */
function worst(records: CarriedClaim[]): Verdict {
  if (records.some((r) => r.verdict === 'fail')) return 'fail';
  if (records.some((r) => r.verdict === 'unverifiable')) return 'unverifiable';
  return 'pass';
}

/**
 * A claim record is joined to a merged pull request on the head commit it checked, never on the
 * pull request number alone: a record made at an earlier head says nothing about the code that was
 * merged. Only records at the merged head give a verdict; the others are carried and named in a
 * reason. When the merged head is not known, no record gives one.
 */
function entry(
  pullRequest: number,
  mergeCommitSha: string | null,
  headSha: string | null,
  inRange: true | null,
  records: CarriedClaim[],
): ClaimEntry {
  const sorted = [...records].sort(byRecord);
  const base = { pullRequest, mergeCommitSha, headSha, inRange };
  if (sorted.length === 0) {
    return { ...base, status: 'unverifiable', reasons: [releaseReason('no_claim_record')], records: [] };
  }
  if (headSha === null) {
    return { ...base, status: 'unverifiable', reasons: [releaseReason('merged_head_not_known')], records: sorted };
  }
  const merged = headSha.toLowerCase();
  const atHead = sorted.filter((r) => r.headSha.toLowerCase() === merged);
  const stale = sorted.filter((r) => r.headSha.toLowerCase() !== merged);
  const reasons =
    stale.length === 0 ? [] : [releaseReason('claim_record_not_at_merged_head', stale.map((r) => `${r.name} (head ${r.headSha})`))];
  return { ...base, status: atHead.length === 0 ? 'unverifiable' : worst(atHead), reasons, records: sorted };
}

/** The record's own four rows, from what the record holds. The builder and the reader both use this. */
function ownRows(o: {
  repository: string;
  gate: { repository: string; commitSha: string | null };
  releaseSha: string | null;
  given: boolean;
  rangeStatus: ReleaseRange['status'];
  failures: RangeFailure[];
  otherRepository: CarriedClaim[];
  claimCount: number;
}): RecordRow[] {
  const failed = o.failures.map((f) => f.endpoint);
  const rangeReasons: Reason[] = [];
  if (!o.given) {
    rangeReasons.push(releaseReason('release_range_not_given'));
  } else if (o.rangeStatus !== 'read') {
    rangeReasons.push(releaseReason('release_range_unreadable', failed));
    const limited = o.failures.filter((f) => f.errorKind === 'rate_limited').map((f) => f.endpoint);
    if (limited.length > 0) rangeReasons.push(releaseReason('rate_limited', limited));
  }
  return [
    row(
      'gate_record_repository',
      sameRepository(o.gate.repository, o.repository) ? [] : [releaseReason('gate_record_other_repository', [o.gate.repository])],
    ),
    row(
      'gate_record_commit',
      o.releaseSha === null
        ? [o.given ? releaseReason('release_range_unreadable', failed) : releaseReason('release_range_not_given')]
        : o.gate.commitSha === o.releaseSha
          ? []
          : [releaseReason('gate_record_not_at_release_commit', [o.gate.commitSha ?? 'null'])],
    ),
    row(
      'claim_records_repository',
      o.otherRepository.length === 0
        ? []
        : [
            releaseReason(
              'claim_record_other_repository',
              o.otherRepository.map((c) => `${c.forge ? `${c.forge.host}/` : ''}${c.repository}#${c.pullRequest}`),
            ),
          ],
      o.claimCount === 0 ? ['No claim record was given.'] : [],
    ),
    row('release_range', rangeReasons),
  ];
}

function row(id: RecordRowId, reasons: Reason[], context: string[] = []): RecordRow {
  return { id, status: reasons.length === 0 ? 'pass' : 'unverifiable', reasons, context };
}

/** The range used when none was given: unread, with the refs as given. */
function rangeNotGiven(inputs: ReleaseRecordInputs): ReleaseRange {
  return {
    repository: inputs.repository,
    // A full commit SHA given as the release names its commit; a tag is not resolved offline.
    release: { ref: inputs.release, commitSha: FULL_SHA.test(inputs.release) ? inputs.release : null },
    previous:
      inputs.previous === null ? null : { ref: inputs.previous, commitSha: FULL_SHA.test(inputs.previous) ? inputs.previous : null },
    basis: null,
    status: 'unread',
    commits: null,
    pullRequests: [],
    failures: [],
    reads: [],
  };
}

/**
 * The result: failed if any row or entry failed; else not_known if any is unverifiable; else holds.
 * Context gate rows give no verdict and are not looked at.
 */
export function releaseResult(summary: Omit<ReleaseRecord['summary'], 'result'>): ReleaseResult {
  if (summary.gate.fail + summary.claim.fail + summary.record.fail > 0) return 'failed';
  if (summary.gate.unverifiable + summary.claim.unverifiable + summary.record.unverifiable > 0) return 'not_known';
  return 'holds';
}

/** A producer name: 1 to 80 characters, no control characters, no leading or trailing space. */
const PRODUCER_NAME = /^(?! )[^\x00-\x1f\x7f]{1,80}(?<! )$/;
const SHA256_HEX = /^[0-9a-f]{64}$/;

/** Build the release record from parsed inputs. The same inputs give the same value, whatever order the claims come in. */
export function buildReleaseRecord(inputs: ReleaseRecordInputs): ReleaseRecord {
  const { repository, gate } = inputs;
  const producer = inputs.producer ?? null;
  if (producer !== null && !PRODUCER_NAME.test(producer)) {
    throw new ReleaseInputError('producer must be 1 to 80 characters, with no control characters and no leading or trailing space');
  }
  const report = inputs.report ?? null;
  if (report !== null && (report.name.length === 0 || !SHA256_HEX.test(report.sha256))) {
    throw new ReleaseInputError('report must have a name and the SHA-256 of its bytes, as readCejelReport gives them');
  }
  const given = inputs.range !== null;
  const range = inputs.range ?? rangeNotGiven(inputs);
  const rangeSource = inputs.rangeSource ?? null;
  if (rangeSource !== null && (!given || rangeSource.name.length === 0 || !SHA256_HEX.test(rangeSource.sha256))) {
    throw new ReleaseInputError('rangeSource must come with a range, with a name and the SHA-256 of its bytes, as readReleaseRangeFile gives them');
  }

  // The same file given twice is one record.
  const unique = new Map<string, ClaimInput>();
  for (const c of inputs.claims) if (!unique.has(c.sha256)) unique.set(c.sha256, c);
  const claims = [...unique.values()];

  const own = claims.filter((c) => c.forge === null && sameRepository(c.repository, repository));
  const other = claims.filter((c) => !own.includes(c));

  // Every pull request the range lists gets an entry. A claim record for another pull request is
  // outside the range only if the range was read in full; otherwise where it lies is unknown, so it
  // gets an entry of its own and is never dropped.
  const complete = range.status === 'read';
  const byNumber = new Map<number, CarriedClaim[]>();
  for (const c of own) byNumber.set(c.pullRequest, [...(byNumber.get(c.pullRequest) ?? []), carried(c)]);
  const entries: ClaimEntry[] = [];
  const listed = new Set<number>();
  for (const pr of range.pullRequests) {
    if (listed.has(pr.number)) continue;
    listed.add(pr.number);
    entries.push(entry(pr.number, pr.mergeCommitSha, pr.headSha, true, byNumber.get(pr.number) ?? []));
  }
  const outsideRange: CarriedClaim[] = [];
  for (const [n, records] of byNumber) {
    if (listed.has(n)) continue;
    if (complete) outsideRange.push(...records);
    else entries.push(entry(n, null, null, null, records));
  }
  entries.sort((a, b) => a.pullRequest - b.pullRequest);
  outsideRange.sort((a, b) => a.pullRequest - b.pullRequest || byRecord(a, b));
  const otherRepository = other
    .map(carried)
    .sort((a, b) => byString(a.repository, b.repository) || a.pullRequest - b.pullRequest || byRecord(a, b));

  const rows = ownRows({
    repository,
    gate,
    releaseSha: range.release.commitSha,
    given,
    rangeStatus: range.status,
    failures: range.failures,
    otherRepository,
    claimCount: claims.length,
  });

  const countGate = (s: GateStatus) => gate.rows.filter((r) => r.status === s).length;
  const count = (list: Array<{ status: Verdict }>, s: Verdict) => list.filter((x) => x.status === s).length;
  const counts: Omit<ReleaseRecord['summary'], 'result'> = {
    gate: { pass: countGate('pass'), fail: countGate('fail'), unverifiable: countGate('unverifiable'), context: countGate('context') },
    claim: { pass: count(entries, 'pass'), fail: count(entries, 'fail'), unverifiable: count(entries, 'unverifiable') },
    record: { pass: count(rows, 'pass'), fail: count(rows, 'fail'), unverifiable: count(rows, 'unverifiable') },
  };
  const result = releaseResult(counts);

  const reads = [...range.reads].sort((x, y) => byString(x.endpoint, y.endpoint));
  return {
    format: RELEASE_RECORD_FORMAT,
    tool: { name: inputs.tool.name, version: inputs.tool.version },
    producer,
    repository,
    apiUrl: inputs.apiUrl,
    readAt: inputs.readAt,
    release: { ...range.release },
    range: {
      given,
      source: rangeSource === null ? null : { name: rangeSource.name, sha256: rangeSource.sha256 },
      status: range.status,
      basis: range.basis,
      previous: range.previous === null ? null : { ...range.previous },
      commits: range.commits === null ? null : [...range.commits],
      failures: range.failures.map((f) => ({ ...f })),
      reads,
    },
    gate: { ...gate },
    claim: {
      pullRequests: range.status === 'unread' ? null : listed.size,
      entries,
      outsideRange,
      otherRepository,
    },
    rows,
    report: report === null ? null : { name: report.name, sha256: report.sha256 },
    summary: { ...counts, result },
    exitCode: RELEASE_RESULT_EXIT_CODES[result],
  };
}

/** The record's exact bytes (RFC 8785 canonical JSON, UTF-8) and their SHA-256. */
export function serializeReleaseRecord(record: ReleaseRecord): { bytes: Uint8Array; sha256: string } {
  const bytes = textEncoder.encode(canonicalize(record));
  return { bytes, sha256: sha256Hex(bytes) };
}

export interface ReleaseRecordStatement {
  _type: typeof STATEMENT_TYPE;
  subject: Array<{ name: string; digest: Record<string, string> }>;
  predicateType: typeof RELEASE_RECORD_PREDICATE_TYPE;
  predicate: ReleaseRecord;
}

/** The web URL behind a GitHub API URL (github.com, GHE.com, or GitHub Enterprise Server's /api/v3), or null when it cannot be told. */
export function webUrlFor(apiUrl: string): string | null {
  let u: URL;
  try {
    u = new URL(apiUrl);
  } catch {
    return null;
  }
  const path = u.pathname.replace(/\/+$/, '');
  if (u.hostname === 'api.github.com' && path === '') return 'https://github.com';
  if (/^api\.[a-z0-9-]+\.ghe\.com$/i.test(u.hostname) && path === '') return `${u.protocol}//${u.host.slice(4)}`;
  if (path === '/api/v3') return u.origin;
  return null;
}

/**
 * An unsigned in-toto Statement v1 whose predicate is the release record, unchanged.
 *
 * Subjects, in this order:
 * - the release commit, by `gitCommit`, named `git+<web URL>/<owner>/<repo>`; left out when the
 *   release commit is not known, or when the web URL behind the API URL cannot be told;
 * - the gate record input, by the SHA-256 of its bytes;
 * - the release range file, when the range was given as one, by the SHA-256 of its bytes;
 * - each claim record input, by the SHA-256 of its bytes, in order of digest;
 * - Cejel's report, when one was given, by the SHA-256 of its bytes.
 *
 * Nothing here signs. A signer wraps this Statement in a DSSE envelope with payload type
 * `application/vnd.in-toto+json`.
 */
export function buildReleaseStatement(record: ReleaseRecord): ReleaseRecordStatement {
  const subject: ReleaseRecordStatement['subject'] = [];
  const web = webUrlFor(record.apiUrl);
  if (record.release.commitSha !== null && web !== null) {
    subject.push({ name: `git+${web}/${record.repository}`, digest: { gitCommit: record.release.commitSha } });
  }
  subject.push({ name: record.gate.name, digest: { sha256: record.gate.sha256 } });
  if (record.range.source !== null) subject.push({ name: record.range.source.name, digest: { sha256: record.range.source.sha256 } });
  const c = record.claim;
  const claims = [...c.entries.flatMap((e) => e.records), ...c.outsideRange, ...c.otherRepository].sort(byRecord);
  for (const r of claims) subject.push({ name: r.name, digest: { sha256: r.sha256 } });
  if (record.report !== null) subject.push({ name: record.report.name, digest: { sha256: record.report.sha256 } });
  return { _type: STATEMENT_TYPE, subject, predicateType: RELEASE_RECORD_PREDICATE_TYPE, predicate: record };
}

/** The Statement's exact bytes: RFC 8785 canonical JSON, UTF-8. */
export function serializeReleaseStatement(statement: ReleaseRecordStatement): Uint8Array {
  return textEncoder.encode(canonicalize(statement));
}

// ---- reading a stored record --------------------------------------------------------------------

const reasonSchema = z.object({ code: z.string(), message: z.string(), subjects: z.array(z.string()).optional() }).strict();
const verdictSchema = z.enum(['pass', 'fail', 'unverifiable']);
const readStateSchema = z.enum(['read', 'not_permitted', 'error']);
const refSchema = z.object({ ref: z.string(), commitSha: z.string().nullable() }).strict();
const carriedClaimSchema = z
  .object({
    name: z.string(),
    sha256: z.string().regex(SHA256_HEX),
    predicateType: z.string(),
    repository: z.string(),
    pullRequest: z.number().int(),
    headSha: z.string(),
    forge: z.object({ kind: z.string(), host: z.string() }).strict().optional(),
    verdict: verdictSchema,
    claims: z.array(z.unknown()),
  })
  .strict();
const countsSchema = z.object({ pass: z.number().int(), fail: z.number().int(), unverifiable: z.number().int() }).strict();

const releaseRecordSchema = z
  .object({
    format: z.literal(RELEASE_RECORD_FORMAT),
    tool: z.object({ name: z.string(), version: z.string() }).strict(),
    producer: z.string().regex(PRODUCER_NAME).nullable(),
    repository: z.string(),
    apiUrl: z.string(),
    readAt: z.string(),
    release: refSchema,
    range: z
      .object({
        given: z.boolean(),
        source: z.object({ name: z.string().min(1), sha256: z.string().regex(SHA256_HEX) }).strict().nullable(),
        status: z.enum(['read', 'incomplete', 'unread']),
        basis: z.enum(['previous_flag', 'nearest_earlier_tag', 'release_commit_only']).nullable(),
        previous: refSchema.nullable(),
        commits: z.array(z.string()).nullable(),
        failures: z.array(
          z.object({ endpoint: z.string(), state: readStateSchema, status: z.number().nullable(), errorKind: z.string().optional() }).strict(),
        ),
        reads: z.array(
          z
            .object({
              endpoint: z.string(),
              state: readStateSchema,
              status: z.number().nullable(),
              pages: z.number().optional(),
              absent: z.boolean().optional(),
              errorKind: z.string().optional(),
              partial: z.literal(true).optional(),
            })
            .strict(),
        ),
      })
      .strict(),
    gate: z
      .object({
        name: z.string(),
        sha256: z.string().regex(SHA256_HEX),
        input: z.enum(['record', 'statement']),
        format: z.string(),
        repository: z.string(),
        commitSha: z.string().nullable(),
        rows: z.array(z.object({ id: z.string(), status: z.enum(['pass', 'fail', 'unverifiable', 'context']) }).passthrough()),
      })
      .strict(),
    claim: z
      .object({
        pullRequests: z.number().int().nullable(),
        entries: z.array(
          z
            .object({
              pullRequest: z.number().int(),
              mergeCommitSha: z.string().nullable(),
              headSha: z.string().nullable(),
              inRange: z.literal(true).nullable(),
              status: verdictSchema,
              reasons: z.array(reasonSchema),
              records: z.array(carriedClaimSchema),
            })
            .strict(),
        ),
        outsideRange: z.array(carriedClaimSchema),
        otherRepository: z.array(carriedClaimSchema),
      })
      .strict(),
    rows: z.array(
      z
        .object({
          id: z.enum(['gate_record_repository', 'gate_record_commit', 'claim_records_repository', 'release_range']),
          status: verdictSchema,
          reasons: z.array(reasonSchema),
          context: z.array(z.string()),
        })
        .strict(),
    ),
    report: z.object({ name: z.string().min(1), sha256: z.string().regex(SHA256_HEX) }).strict().nullable(),
    summary: z
      .object({
        gate: countsSchema.extend({ context: z.number().int() }).strict(),
        claim: countsSchema,
        record: countsSchema,
        result: z.enum(['failed', 'not_known', 'holds']),
      })
      .strict(),
    exitCode: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  })
  .strict();

const ROW_ORDER: readonly RecordRowId[] = ['gate_record_repository', 'gate_record_commit', 'claim_records_repository', 'release_range'];

/**
 * Read a stored release record (release-record.json), to render its certificate again.
 *
 * Refused, never rendered from: anything that is not this format's record; a record whose bytes are
 * not its own canonical JSON (so not the bytes that were written and hashed); and a record whose
 * counts, result, exit code, claim entries or own rows do not follow from its contents by the
 * rules that built it. Gate rows and claim records are the inputs' own and are carried as they are.
 */
export function parseReleaseRecord(bytes: Uint8Array, name: string): ReleaseRecord {
  const doc = parseJson(bytes, name);
  const parsed = releaseRecordSchema.safeParse(doc);
  if (!parsed.success) throw new ReleaseInputError(`${name} is not a ${RELEASE_RECORD_FORMAT} release record`);
  const text = new TextDecoder().decode(bytes);
  if (canonicalize(doc) !== text) {
    throw new ReleaseInputError(`${name} is not a release record as cejel writes it: its bytes are not its canonical JSON`);
  }
  const record = doc as ReleaseRecord;
  const inconsistent = (what: string) => new ReleaseInputError(`${name} does not hold together: ${what}`);

  if (record.rows.map((r) => r.id).join() !== ROW_ORDER.join()) throw inconsistent('its own rows are not the four rows in order');
  for (const r of record.rows) {
    if (r.status !== (r.reasons.length === 0 ? 'pass' : 'unverifiable')) throw inconsistent(`row ${r.id} has the wrong status for its reasons`);
  }
  for (const e of record.claim.entries) {
    const expected = entry(e.pullRequest, e.mergeCommitSha, e.headSha, e.inRange, e.records);
    if (canonicalize(expected) !== canonicalize(e)) throw inconsistent(`the entry for pull request #${e.pullRequest} does not follow from its claim records`);
  }
  const countGate = (s: GateStatus) => record.gate.rows.filter((r) => r.status === s).length;
  const count = (list: Array<{ status: Verdict }>, s: Verdict) => list.filter((x) => x.status === s).length;
  const counts: Omit<ReleaseRecord['summary'], 'result'> = {
    gate: { pass: countGate('pass'), fail: countGate('fail'), unverifiable: countGate('unverifiable'), context: countGate('context') },
    claim: { pass: count(record.claim.entries, 'pass'), fail: count(record.claim.entries, 'fail'), unverifiable: count(record.claim.entries, 'unverifiable') },
    record: { pass: count(record.rows, 'pass'), fail: count(record.rows, 'fail'), unverifiable: count(record.rows, 'unverifiable') },
  };
  const summary = { ...counts, result: releaseResult(counts) };
  if (canonicalize(summary) !== canonicalize(record.summary)) throw inconsistent('its counts or result do not follow from its rows and entries');
  if (record.exitCode !== RELEASE_RESULT_EXIT_CODES[summary.result]) throw inconsistent('its exit code is not the one for its result');

  // Build the record again from what it holds, by the same rules, and compare the bytes. This
  // recomputes the own rows from the gate record, the release commit and the range (not only their
  // status from their reasons), places every claim record (entry, outside the range or another
  // repository), and checks pullRequests, sorting and duplicates. What it cannot recheck: which
  // pull requests the range listed, since the record carries them only as its entries; the range
  // file's SHA-256 (range.source) names the file that can settle it.
  const listedEntries = record.claim.entries.filter((e) => e.inRange === true);
  for (const e of listedEntries) {
    if (e.mergeCommitSha === null) throw inconsistent(`the entry for pull request #${e.pullRequest} is in the range but names no merge commit`);
  }
  const range: ReleaseRange | null = record.range.given
    ? {
        repository: record.repository,
        release: { ...record.release },
        previous: record.range.previous === null ? null : { ...record.range.previous },
        basis: record.range.basis,
        status: record.range.status,
        commits: record.range.commits === null ? null : [...record.range.commits],
        pullRequests: listedEntries.map((e) => ({
          number: e.pullRequest,
          mergeCommitSha: e.mergeCommitSha as string,
          headSha: e.headSha,
          mergedAt: '',
        })),
        failures: record.range.failures.map((f) => ({ ...f })),
        reads: record.range.reads.map((r) => ({ ...r })),
      }
    : null;
  const toInput = (c: CarriedClaim): ClaimInput => ({ ...c, forge: c.forge === undefined ? null : { ...c.forge } });
  let rebuilt: ReleaseRecord;
  try {
    rebuilt = buildReleaseRecord({
      repository: record.repository,
      apiUrl: record.apiUrl,
      readAt: record.readAt,
      tool: { ...record.tool },
      producer: record.producer,
      release: record.release.ref,
      previous: record.range.previous === null ? null : record.range.previous.ref,
      range,
      rangeSource: record.range.source,
      gate: record.gate,
      claims: [...record.claim.entries.flatMap((e) => e.records), ...record.claim.outsideRange, ...record.claim.otherRepository].map(toInput),
      report: record.report,
    });
  } catch (e) {
    if (e instanceof ReleaseInputError) throw inconsistent(e.message);
    throw e;
  }
  if (canonicalize(rebuilt) !== text) throw inconsistent('it is not the record its own contents build by the rules that made it');
  return record;
}
