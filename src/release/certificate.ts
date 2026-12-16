// The release certificate: the release record rendered for a person to read, as certificate.html and
// as a terminal block. Built only from the record and, for its last section, from Cejel's own report
// on the repository's code.
//
// Rules it keeps (operator, 14 Dec 2026, Q cejel-release-certificate-verdict):
// - No overall verdict line. The first page keeps Cejel's four lists (what holds, what is wrong,
//   what is not known, what to check next), fed by the gate and claim rows unchanged. The record's
//   result (failed, not_known, holds) stays in the record and the exit code.
// - Cejel's codebase rating is shown once, in its own section, with its notice, and is never
//   presented as the result for the release.
// - A context row gives no verdict: it is listed under its own heading for a person to read.
//
// Pure: no file, process or network access, and deterministic: the same record and report give the
// same bytes. It imports only types and the rubric-version table, so a Worker can load it.

import type { WitanReport } from '../witan/schemas.js';
import { CERTIFICATE_CSS, PLAIN_FIRST_PAGE_CSS } from '../witan/certificate-css.js';
import { PROSPECTIVE_RUBRIC_NOTICE, isProspectiveRubricVersion } from '../witan/rubric-version.js';
import { ReleaseInputError } from './errors.js';
import type { CarriedClaim, ClaimEntry, GateRow, RecordRow, ReleaseRecord } from './record.js';
import { serializeReleaseRecord } from './record.js';
import { RELEASE_REASONS, type Reason } from './reasons.js';
import type { ReleaseReportInput } from './report-input.js';
import {
  RELEASE_STANDARDS_MAPPING,
  RELEASE_STANDARDS_NOTICE,
  RELEASE_STANDARDS_UNMAPPED,
  SLSA_SOURCE_REQUIREMENTS_URL,
} from './standards.js';

export type ReleaseArea = 'Gate check' | 'Claim check' | 'Release record';

export interface ReleaseListItem {
  readonly id: string;
  readonly area: ReleaseArea;
  readonly text: string;
  /** The id of the element further down the certificate that holds the source. */
  readonly anchor: string;
}

export interface ReleaseCheckNextItem {
  readonly id: string;
  /** The id of the wrong or not-known item this line serves. */
  readonly for: string;
  readonly area: ReleaseArea;
  readonly text: string;
  readonly anchor: string;
}

export interface ReleaseFirstPage {
  readonly holds: readonly ReleaseListItem[];
  readonly wrong: readonly ReleaseListItem[];
  readonly notKnown: readonly ReleaseListItem[];
  readonly checkNext: readonly ReleaseCheckNextItem[];
}

export interface ReleaseCertificateOptions {
  /**
   * Cejel's own report (report.json) for the repository's code, for the codebase rating section, as
   * readCejelReport reads it. It must be the report the record names (same SHA-256), and absent or
   * null when the record names none; anything else is refused. Null or absent: the section says no
   * report was given.
   */
  readonly report?: ReleaseReportInput | null;
}

/** The report to render, after checking it is the one the record names. */
function boundReport(record: ReleaseRecord, given: ReleaseReportInput | null | undefined): ReleaseReportInput | null {
  const report = given ?? null;
  if (record.report === null && report !== null) {
    throw new ReleaseInputError('the record names no Cejel report, so none can be shown with it');
  }
  if (record.report !== null && report === null) {
    throw new ReleaseInputError(`the record names Cejel report ${record.report.name} (sha256 ${record.report.sha256}); give that report`);
  }
  if (record.report !== null && report !== null && report.sha256 !== record.report.sha256) {
    throw new ReleaseInputError(
      `the report given (sha256 ${report.sha256}) is not the one the record names (${record.report.name}, sha256 ${record.report.sha256})`,
    );
  }
  return report;
}

// ---- anchors ----------------------------------------------------------------------------------

const anchorSafe = (s: string) => s.replace(/[^A-Za-z0-9_-]/g, '_');
export const releaseGateAnchor = (id: string) => `release-gate-${anchorSafe(id)}`;
export const releaseClaimAnchor = (pullRequest: number) => `release-claim-${pullRequest}`;
export const releaseRecordRowAnchor = (id: string) => `release-row-${anchorSafe(id)}`;
export const RELEASE_ANCHOR_CONTEXT = 'release-context';
export const RELEASE_ANCHOR_LESSONS = 'release-lessons';
export const RELEASE_ANCHOR_STANDARDS = 'release-standards';
export const RELEASE_ANCHOR_COUNTS = 'release-counts';
export const RELEASE_ANCHOR_RATING = 'release-codebase-rating';

// ---- the four lists ----------------------------------------------------------------------------

const RECORD_ROW_HOLDS: Readonly<Record<RecordRow['id'], string>> = {
  gate_record_repository: 'The gate record is for this repository.',
  gate_record_commit: 'The gate record was read at the release commit.',
  claim_records_repository: 'Every claim record given is for this repository.',
  release_range: 'The release range was read in full.',
};

/** What to check next for a release record row, by its first reason code. */
const RECORD_REASON_NEXT: Readonly<Record<string, string>> = {
  release_range_not_given:
    'Give the release range, read from GitHub (cejel attest --range), so every pull request merged in the release is listed.',
  release_range_unreadable: 'Read the release range again; the reads that failed are listed with this row below.',
  rate_limited: 'Read the release range again later; GitHub refused some reads for rate limiting.',
  gate_record_not_at_release_commit: 'Run the gate check at the release commit and give that record.',
  gate_record_other_repository: 'Give the gate record for this repository.',
  claim_record_other_repository: 'Give claim records for pull requests of this repository; the others are listed below.',
};

const RECORD_NEXT_FALLBACK = 'Read this row and its reasons in the release record section below.';

function gateTitle(row: GateRow): string {
  return typeof row.title === 'string' && row.title.length > 0 ? row.title : row.id;
}

function reasonsOf(value: unknown): Reason[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (r): r is Reason => typeof r === 'object' && r !== null && typeof (r as Reason).code === 'string' && typeof (r as Reason).message === 'string',
  );
}

function stringsOf(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

const codesOf = (reasons: Reason[]) => (reasons.length === 0 ? '' : ` Reasons: ${reasons.map((r) => r.code).join(', ')}.`);

/** The four lists, built only from the record. No line restates the record's result. */
export function buildReleaseFirstPage(record: ReleaseRecord): ReleaseFirstPage {
  const holds: ReleaseListItem[] = [];
  const wrong: ReleaseListItem[] = [];
  const notKnown: ReleaseListItem[] = [];
  const checkNext: ReleaseCheckNextItem[] = [];

  for (const row of record.gate.rows) {
    const anchor = releaseGateAnchor(row.id);
    const title = gateTitle(row);
    const reasons = reasonsOf(row.reasons);
    const id = `gate/${row.id}`;
    if (row.status === 'pass') {
      holds.push({ id, area: 'Gate check', text: `${title}: passed.`, anchor });
    } else if (row.status === 'fail') {
      wrong.push({ id, area: 'Gate check', text: `${title}: failed.${codesOf(reasons)}`, anchor });
      checkNext.push({
        id: `next/${id}`,
        for: id,
        area: 'Gate check',
        text: `Change what the row "${title}" names in its reasons, then run the gate check again at the release commit.`,
        anchor,
      });
    } else if (row.status === 'unverifiable') {
      notKnown.push({ id, area: 'Gate check', text: `${title}: could not be checked.${codesOf(reasons)}`, anchor });
      const limited = reasons.some((r) => r.code === 'rate_limited');
      checkNext.push({
        id: `next/${id}`,
        for: id,
        area: 'Gate check',
        text: limited
          ? `Run the gate check again later: GitHub refused some of the reads for "${title}" for rate limiting.`
          : `Read the reasons for "${title}" below, and run the gate check with a token that can read what they name.`,
        anchor,
      });
    }
    // A context row gives no verdict: it is in the Context section, not in these lists.
  }

  for (const e of record.claim.entries) {
    const anchor = releaseClaimAnchor(e.pullRequest);
    const id = `claim/${e.pullRequest}`;
    const pr = `Pull request #${e.pullRequest}`;
    const where = e.inRange === null ? ' (its place in the release is not known, because the range was not read in full)' : '';
    if (e.status === 'pass') {
      holds.push({ id, area: 'Claim check', text: `${pr}${where}: every claim record given for the head commit that was merged passed.`, anchor });
    } else if (e.status === 'fail') {
      wrong.push({ id, area: 'Claim check', text: `${pr}${where}: a claim record for it failed.`, anchor });
      checkNext.push({ id: `next/${id}`, for: id, area: 'Claim check', text: `Read the failing claim rows for pull request #${e.pullRequest} below.`, anchor });
    } else if (e.reasons.some((r) => r.code === 'no_claim_record')) {
      notKnown.push({
        id,
        area: 'Claim check',
        text: `${pr}${where} has no claim record, so what its coding agent reported is unchecked.`,
        anchor,
      });
      checkNext.push({
        id: `next/${id}`,
        for: id,
        area: 'Claim check',
        text: `Run the claim check on pull request #${e.pullRequest} and give its record.`,
        anchor,
      });
    } else if (e.reasons.some((r) => r.code === 'merged_head_not_known')) {
      notKnown.push({
        id,
        area: 'Claim check',
        text: `${pr}${where}: the head commit that was merged is not known, so no claim record could be matched to the merged code.`,
        anchor,
      });
      checkNext.push({
        id: `next/${id}`,
        for: id,
        area: 'Claim check',
        text: `Give a release range read in full, so the head commit merged for pull request #${e.pullRequest} is known.`,
        anchor,
      });
    } else if (e.records.length > 0 && e.records.every((r) => e.headSha === null || r.headSha.toLowerCase() !== e.headSha.toLowerCase())) {
      notKnown.push({
        id,
        area: 'Claim check',
        text: `${pr}${where}: no claim record given for it was made at the head commit that was merged, so the merged code is unchecked.`,
        anchor,
      });
      checkNext.push({
        id: `next/${id}`,
        for: id,
        area: 'Claim check',
        text: `Run the claim check on pull request #${e.pullRequest} at the head commit that was merged, ${short(e.headSha)}, and give its record.`,
        anchor,
      });
    } else {
      notKnown.push({ id, area: 'Claim check', text: `${pr}${where}: a claim for it could not be checked.`, anchor });
      checkNext.push({
        id: `next/${id}`,
        for: id,
        area: 'Claim check',
        text: `Read the claim rows for pull request #${e.pullRequest} that could not be checked, below.`,
        anchor,
      });
    }
  }

  for (const row of record.rows) {
    const anchor = releaseRecordRowAnchor(row.id);
    const id = `record/${row.id}`;
    if (row.status === 'pass') {
      const extra =
        row.id === 'release_range' && record.claim.pullRequests !== null
          ? ` It lists ${record.claim.pullRequests} merged pull ${record.claim.pullRequests === 1 ? 'request' : 'requests'}.`
          : '';
      holds.push({ id, area: 'Release record', text: `${RECORD_ROW_HOLDS[row.id]}${extra}`, anchor });
      continue;
    }
    const target = row.status === 'fail' ? wrong : notKnown;
    for (const [i, reason] of row.reasons.entries()) {
      const itemId = `${id}/${i}`;
      target.push({ id: itemId, area: 'Release record', text: reason.message, anchor });
      checkNext.push({
        id: `next/${itemId}`,
        for: itemId,
        area: 'Release record',
        text: RECORD_REASON_NEXT[reason.code] ?? RECORD_NEXT_FALLBACK,
        anchor,
      });
    }
  }

  return { holds, wrong, notKnown, checkNext };
}

/**
 * Every fixed sentence the first page can show, for the wording checks. Gate row titles and the
 * gate and claim checks' own reason codes come from the inputs and are shown as recorded.
 */
export function releaseFirstPageFixedSentences(): string[] {
  return [
    ...Object.values(RECORD_ROW_HOLDS),
    ...Object.values(RECORD_REASON_NEXT),
    ...Object.values(RELEASE_REASONS),
    RECORD_NEXT_FALLBACK,
    RELEASE_FIRST_PAGE_LEAD,
    RELEASE_EMPTY_LIST,
    RELEASE_NOT_COVERED,
    RELEASE_FOLLOWS,
  ];
}

// ---- fixed text ---------------------------------------------------------------------------------

export const RELEASE_FIRST_PAGE_LEAD =
  'What the gate check and the claim check found for this release, in four lists. Every line links to its source further down. Rows that are only context are listed under their own heading below, for a person to read.';
export const RELEASE_EMPTY_LIST = 'Nothing is listed here.';
export const RELEASE_CONTEXT_LEAD =
  'These rows give no verdict, and they do not change any list above. A person should read them.';
export const RELEASE_RATING_NOTICE =
  'This is Cejel’s own rating of the code in the repository, from reading its files and history against a published rubric; Cejel did not run the code. It rates the codebase, not the release: it is not a result of the gate check or the claim check, and it changes nothing above.';
export const RELEASE_UNSIGNED_NOTICE =
  'This certificate and its release record are not signed. The record’s SHA-256 is given above so that a copy can be compared byte for byte.';

/** The footer of a certificate whose record names its producer. Cejel itself signs nothing. */
export function releaseProducerNotice(producer: string): string {
  return `This is a Cejel release certificate, produced by ${producer} with the cejel library. Cejel signs nothing in it. The release record’s SHA-256 is given above so that a copy can be compared byte for byte with the record ${producer} keeps.`;
}

// ---- HTML ---------------------------------------------------------------------------------------
//
// Cejel's certificate format: the same styles as the scan certificate (src/witan/certificate-css.ts),
// the same "Read this first" box with its four lists, the Cejel mark, a meta table and side panel,
// and sections as cards. Two differences the rulings require: the first page has no verdict line,
// and the side panel in the header holds counts for the release, not a score. Cejel's codebase
// rating, with its label, is in section 7 only.

function escapeHtml(value: unknown): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const short = (sha: string | null) => (sha === null ? 'not known' : sha.slice(0, 12));

function jsonBlock(value: unknown): string {
  return `<pre class="json">${escapeHtml(JSON.stringify(value, null, 2))}</pre>`;
}

/** The scan certificate's status colours, for the release record's own words. */
const STATUS_CHIP: Readonly<Record<string, string>> = {
  pass: 'verified',
  fail: 'critical',
  unverifiable: 'insufficient_data',
  context: 'info',
};

function statusChip(status: string): string {
  return `<span class="status" data-status="${escapeHtml(STATUS_CHIP[status] ?? 'unverified')}">${escapeHtml(status)}</span>`;
}

function renderReasons(reasons: Reason[]): string {
  if (reasons.length === 0) return '<p class="muted">No reasons.</p>';
  return `<ul class="reasons">${reasons
    .map(
      (r) =>
        `<li><code>${escapeHtml(r.code)}</code> ${escapeHtml(r.message)}${
          r.subjects && r.subjects.length > 0
            ? `<ul class="subjects">${r.subjects.map((s) => `<li><code>${escapeHtml(s)}</code></li>`).join('')}</ul>`
            : ''
        }</li>`,
    )
    .join('')}</ul>`;
}

const PLAIN_LISTS = [
  { key: 'holds', mark: '✓', heading: 'What holds' },
  { key: 'wrong', mark: '✕', heading: 'What is wrong' },
  { key: 'unknown', mark: '?', heading: 'What is not known' },
  { key: 'next', mark: '→', heading: 'What to check next' },
] as const;

function renderPlainList(
  list: (typeof PLAIN_LISTS)[number],
  items: ReadonlyArray<{ area: string; text: string; anchor: string }>,
): string {
  const body =
    items.length === 0
      ? `<p class="plain-empty">${escapeHtml(RELEASE_EMPTY_LIST)}</p>`
      : `<ul>${items
          .map(
            (i) =>
              `<li><strong>${escapeHtml(i.area)}</strong> — ${escapeHtml(i.text)} <a href="#${escapeHtml(i.anchor)}">details</a></li>`,
          )
          .join('')}</ul>`;
  return `<section class="plain-list plain-${list.key}" aria-labelledby="plain-${list.key}-heading"><h3 id="plain-${list.key}-heading"><span class="plain-mark" aria-hidden="true">${list.mark}</span> ${escapeHtml(list.heading)} <span class="plain-count">(${items.length})</span></h3>${body}</section>`;
}

export const RELEASE_NOT_COVERED =
  'What this record does not cover: the gate check reads the repository’s settings and history, and the claim check compares what each coding agent reported with the repository and its CI record. Neither runs the code, so this record does not show that the code works as intended or that it has no vulnerabilities.';
export const RELEASE_FOLLOWS = 'The full certificate, with every row behind the lines above, follows below.';

function renderFirstPage(record: ReleaseRecord, page: ReleaseFirstPage): string {
  const lists = [page.holds, page.wrong, page.notKnown, page.checkNext];
  return `<!-- cejel:first-page -->
    <section class="plain-first-page" aria-labelledby="plain-first-page-heading">
      <style>${PLAIN_FIRST_PAGE_CSS}</style>
      <p class="eyebrow">Read this first</p>
      <h2 class="plain-title" id="plain-first-page-heading">What this release record says for <code>${escapeHtml(record.repository)}</code> release <code>${escapeHtml(record.release.ref)}</code></h2>
      <p class="plain-lead">${escapeHtml(RELEASE_FIRST_PAGE_LEAD)}</p>
      <div class="plain-grid">
        ${PLAIN_LISTS.map((list, i) => renderPlainList(list, lists[i] ?? [])).join('\n        ')}
      </div>
      <p class="plain-not-covered">${escapeHtml(RELEASE_NOT_COVERED)}</p>
      <p class="plain-follows">${escapeHtml(RELEASE_FOLLOWS)}</p>
    </section>
    <!-- /cejel:first-page -->`;
}

function rangeLine(record: ReleaseRecord): string {
  const r = record.range;
  if (!r.given) return 'not given';
  const basis =
    r.basis === 'previous_flag'
      ? 'previous release given'
      : r.basis === 'nearest_earlier_tag'
        ? 'nearest earlier tag'
        : r.basis === 'release_commit_only'
          ? 'no earlier tag: the release commit alone'
          : 'not read';
  const from = r.previous ? `from ${r.previous.ref} @ ${short(r.previous.commitSha)}, ` : '';
  const commits = r.commits === null ? '' : `, ${r.commits.length} ${r.commits.length === 1 ? 'commit' : 'commits'}`;
  const status = r.status === 'read' ? 'read in full' : r.status === 'incomplete' ? 'read in part' : 'not read';
  return `${from}${basis}${commits}, ${status}`;
}

function allClaims(record: ReleaseRecord): CarriedClaim[] {
  const c = record.claim;
  return [...c.entries.flatMap((e) => e.records), ...c.outsideRange, ...c.otherRepository];
}

function renderHeader(record: ReleaseRecord, sha256: string): string {
  const c = releaseCounts(record);
  const inputs = [
    `<li>Gate record <code>${escapeHtml(record.gate.name)}</code> (${escapeHtml(record.gate.format)}${record.gate.input === 'statement' ? ', in-toto Statement' : ''}), SHA-256 <code>${escapeHtml(record.gate.sha256)}</code></li>`,
    ...(record.range.source === null
      ? []
      : [`<li>Release range <code>${escapeHtml(record.range.source.name)}</code>, SHA-256 <code>${escapeHtml(record.range.source.sha256)}</code></li>`]),
    ...allClaims(record).map((x) => `<li>Claim record <code>${escapeHtml(x.name)}</code>, SHA-256 <code>${escapeHtml(x.sha256)}</code></li>`),
  ];
  const merged = c.mergedPullRequests === null ? 'not known' : String(c.mergedPullRequests);
  return `<header class="hero">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">C</span>
        <span class="brand-name">Cejel</span>
      </div>
      <div class="hero-grid">
        <section>
          <p class="eyebrow">Release Certificate</p>
          <h1>${escapeHtml(record.repository)}</h1>
          <dl class="meta">
            <div><dt>Release</dt><dd>${escapeHtml(record.release.ref)}</dd></div>
            <div><dt>Commit</dt><dd><code>${escapeHtml(record.release.commitSha ?? 'not known')}</code></dd></div>
            <div><dt>Range</dt><dd>${escapeHtml(rangeLine(record))}</dd></div>
            <div><dt>Read at</dt><dd>${escapeHtml(record.readAt)}</dd></div>
            ${record.producer === null ? '' : `<div><dt>Produced by</dt><dd>${escapeHtml(record.producer)} <span class="muted">(as the record names it)</span></dd></div>`}
            <div><dt>Built by</dt><dd>${escapeHtml(`${record.tool.name} ${record.tool.version}`)}</dd></div>
            <div><dt>Record</dt><dd>${escapeHtml(record.format)}, SHA-256 <code>${escapeHtml(sha256)}</code></dd></div>
            <div><dt>Inputs</dt><dd><ul class="inputs">${inputs.join('')}</ul></dd></div>
          </dl>
        </section>
        <aside class="score-panel release-panel" aria-label="This release in counts">
          <div class="score-badge">This release</div>
          <dl class="release-counts">
            <div><dt>Gate rows</dt><dd>${c.gate.pass} pass · ${c.gate.fail} fail · ${c.gate.unverifiable} unverifiable · ${c.gate.context} context</dd></div>
            <div><dt>Claim entries</dt><dd>${c.claim.pass} pass · ${c.claim.fail} fail · ${c.claim.unverifiable} unverifiable</dd></div>
            <div><dt>Merged pull requests</dt><dd>${escapeHtml(merged)}${c.mergedPullRequests === null ? '' : `, ${c.withClaimRecord} with a claim record`}</dd></div>
          </dl>
          <div class="coverage-note">Counts, not a result. The four lists above say what holds and what does not; Cejel’s rating of the code is in section 7.</div>
        </aside>
      </div>
    </header>`;
}

function card(id: string, heading: string, lead: string, inner: string): string {
  return `<section class="release-section" id="${escapeHtml(id)}">
      <h2>${escapeHtml(heading)}</h2>
      ${lead ? `<p class="release-lead">${escapeHtml(lead)}</p>` : ''}
      ${inner}
    </section>`;
}

function renderGateRow(row: GateRow): string {
  const notes = stringsOf(row.context);
  return `<article class="criterion" id="${escapeHtml(releaseGateAnchor(row.id))}">
        <div class="criterion-top"><div><div class="criterion-id">${escapeHtml(row.id)}</div><h3>${escapeHtml(gateTitle(row))}</h3></div>${statusChip(row.status)}</div>
        ${renderReasons(reasonsOf(row.reasons))}
        ${notes.length > 0 ? `<ul class="notes">${notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>` : ''}
        <details><summary>The row as recorded</summary>${jsonBlock(row)}</details>
      </article>`;
}

function renderClaimRows(claims: unknown[]): string {
  if (claims.length === 0) return '<p class="muted">The record has no claim rows.</p>';
  const cell = (v: unknown) => (v === undefined || v === null ? '' : typeof v === 'string' ? v : JSON.stringify(v));
  const rows = claims.map((x) => {
    const o = (typeof x === 'object' && x !== null ? x : {}) as Record<string, unknown>;
    const verdict = typeof o.verdict === 'string' ? o.verdict : '';
    return `<tr><td><code>${escapeHtml(cell(o.id))}</code></td><td>${escapeHtml(cell(o.declared))}</td><td>${escapeHtml(cell(o.observed))}</td><td>${verdict ? statusChip(verdict) : ''}</td><td>${o.reason === undefined ? '' : `<code>${escapeHtml(cell(o.reason))}</code>`}</td></tr>`;
  });
  return `<div class="scroll"><table class="claims"><thead><tr><th>Claim</th><th>Declared</th><th>Observed</th><th>Verdict</th><th>Reason</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

function renderCarriedClaim(x: CarriedClaim): string {
  const forge = x.forge ? ` on ${x.forge.host}` : '';
  return `<div class="claim-record">
          <p><code>${escapeHtml(x.name)}</code>: ${escapeHtml(x.repository)}${escapeHtml(forge)} #${x.pullRequest}, head <code>${escapeHtml(short(x.headSha))}</code>, verdict ${statusChip(x.verdict)}, SHA-256 <code>${escapeHtml(x.sha256)}</code></p>
          ${renderClaimRows(x.claims)}
        </div>`;
}

function renderClaimEntry(e: ClaimEntry): string {
  const where = e.inRange === null ? ' (place in the release not known)' : '';
  return `<article class="criterion" id="${escapeHtml(releaseClaimAnchor(e.pullRequest))}">
        <div class="criterion-top"><div><div class="criterion-id">merge ${escapeHtml(short(e.mergeCommitSha))} · merged head ${escapeHtml(short(e.headSha))}</div><h3>Pull request #${e.pullRequest}${escapeHtml(where)}</h3></div>${statusChip(e.status)}</div>
        ${e.records.length === 0 ? '<p><strong>No claim record.</strong></p>' : ''}
        ${e.reasons.length > 0 ? renderReasons(e.reasons) : ''}
        ${e.records.map(renderCarriedClaim).join('')}
      </article>`;
}

function renderRecordRow(row: RecordRow): string {
  return `<article class="criterion" id="${escapeHtml(releaseRecordRowAnchor(row.id))}">
        <div class="criterion-top"><div><div class="criterion-id">release record</div><h3>${escapeHtml(row.id)}</h3></div>${statusChip(row.status)}</div>
        ${renderReasons(row.reasons)}
        ${row.context.length > 0 ? `<ul class="notes">${row.context.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>` : ''}
      </article>`;
}

/** Context rows, agent merges that touched gate files first. */
function contextRows(record: ReleaseRecord): GateRow[] {
  const rows = record.gate.rows.filter((r) => r.status === 'context');
  return [...rows.filter((r) => r.id === 'agent_merges_touching_gates'), ...rows.filter((r) => r.id !== 'agent_merges_touching_gates')];
}

function renderContext(record: ReleaseRecord): string {
  const rows = contextRows(record);
  const inner =
    rows.length === 0
      ? '<p class="muted">No gate row is context.</p>'
      : `<div class="criteria-list">${rows
          .map((row) => {
            const notes = stringsOf(row.context);
            return `<article class="criterion">
        <div class="criterion-top"><div><div class="criterion-id">${escapeHtml(row.id)}</div><h3>${escapeHtml(gateTitle(row))}</h3></div>${statusChip('context')}</div>
        ${row.id === 'agent_merges_touching_gates' ? '<p class="status-explanation"><strong>Agent merges that touched gate files.</strong> Read who approved each one.</p>' : ''}
        ${renderReasons(reasonsOf(row.reasons))}
        ${notes.length > 0 ? `<ul class="notes">${notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>` : ''}
        ${row.details !== undefined ? `<details open><summary>Details as recorded</summary>${jsonBlock(row.details)}</details>` : ''}
        <p><a href="#${escapeHtml(releaseGateAnchor(row.id))}">The row in the gate check section</a></p>
      </article>`;
          })
          .join('')}</div>`;
  return card(RELEASE_ANCHOR_CONTEXT, '3. Context: rows a person should read', RELEASE_CONTEXT_LEAD, inner);
}

function renderLessons(record: ReleaseRecord): string {
  const row = record.gate.rows.find((r) => r.id === 'lessons_hold');
  const inner =
    row === undefined
      ? '<p class="muted">The gate record has no lessons row.</p>'
      : `<p>The gate record’s lessons row, <a href="#${escapeHtml(releaseGateAnchor(row.id))}"><code>${escapeHtml(row.id)}</code></a>: ${statusChip(row.status)}</p>
      ${renderReasons(reasonsOf(row.reasons))}
      ${row.details !== undefined ? `<h3>Each lesson, as recorded</h3>${jsonBlock(row.details)}` : '<p class="muted">The row records no per-lesson details.</p>'}`;
  return card(RELEASE_ANCHOR_LESSONS, '4. Lessons', '', inner);
}

function renderStandards(record: ReleaseRecord): string {
  const rows = record.gate.rows.map((row) => {
    const mapped = RELEASE_STANDARDS_MAPPING[row.id] ?? [];
    const reqs =
      mapped.length === 0
        ? `<span class="muted">${escapeHtml(RELEASE_STANDARDS_UNMAPPED)}</span>`
        : `<ul>${mapped.map((m) => `<li><strong>${escapeHtml(m.requirement)}</strong>: ${escapeHtml(m.evidence)}</li>`).join('')}</ul>`;
    return `<tr><td><code>${escapeHtml(row.id)}</code></td><td>${statusChip(row.status)}</td><td>${reqs}</td></tr>`;
  });
  return card(
    RELEASE_ANCHOR_STANDARDS,
    '5. Standards mapping: SLSA Source Track',
    RELEASE_STANDARDS_NOTICE,
    `<p class="release-lead">Requirements as named on <a href="${SLSA_SOURCE_REQUIREMENTS_URL}">${SLSA_SOURCE_REQUIREMENTS_URL}</a>.</p>
      <div class="scroll"><table class="standards"><colgroup><col style="width:26%"><col style="width:14%"><col style="width:60%"></colgroup><thead><tr><th>Gate check</th><th>Row in this release</th><th>Source Track requirement it gives evidence toward</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`,
  );
}

export interface ReleaseCounts {
  gate: ReleaseRecord['summary']['gate'];
  claim: ReleaseRecord['summary']['claim'];
  record: ReleaseRecord['summary']['record'];
  /** Merged pull requests the range lists, or null when not known. */
  mergedPullRequests: number | null;
  withClaimRecord: number;
  withoutClaimRecord: number;
  outsideRange: number;
  otherRepository: number;
}

export function releaseCounts(record: ReleaseRecord): ReleaseCounts {
  const listed = record.claim.entries.filter((e) => e.inRange === true);
  return {
    gate: { ...record.summary.gate },
    claim: { ...record.summary.claim },
    record: { ...record.summary.record },
    mergedPullRequests: record.claim.pullRequests,
    withClaimRecord: listed.filter((e) => e.records.length > 0).length,
    withoutClaimRecord: listed.filter((e) => e.records.length === 0).length,
    outsideRange: record.claim.outsideRange.length,
    otherRepository: record.claim.otherRepository.length,
  };
}

function renderCounts(record: ReleaseRecord): string {
  const c = releaseCounts(record);
  const nk = (v: number) => (c.mergedPullRequests === null ? 'not known' : String(v));
  const tr = (label: string, value: string | number) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`;
  return card(
    RELEASE_ANCHOR_COUNTS,
    '6. Counts for this release',
    '',
    `<dl class="release-count-table">
        ${tr('Gate rows: pass / fail / unverifiable / context', `${c.gate.pass} / ${c.gate.fail} / ${c.gate.unverifiable} / ${c.gate.context}`)}
        ${tr('Claim entries: pass / fail / unverifiable', `${c.claim.pass} / ${c.claim.fail} / ${c.claim.unverifiable}`)}
        ${tr('Release record rows: pass / fail / unverifiable', `${c.record.pass} / ${c.record.fail} / ${c.record.unverifiable}`)}
        ${tr('Merged pull requests in the range', c.mergedPullRequests === null ? 'not known' : c.mergedPullRequests)}
        ${tr('Of those, with a claim record', nk(c.withClaimRecord))}
        ${tr('Of those, with no claim record', nk(c.withoutClaimRecord))}
        ${tr('Claim records for pull requests outside the range', c.outsideRange)}
        ${tr('Claim records for another repository', c.otherRepository)}
      </dl>`,
  );
}

/**
 * Cejel's labels for its scored verdicts, as its scan certificate prints them (src/witan/html.ts,
 * renderReportVerdict). A test keeps the two the same. html.ts itself cannot be loaded in a Worker.
 */
export const RELEASE_RATING_LABELS: Readonly<Record<string, string>> = {
  verified: 'Verified',
  conditional: 'Conditional',
  at_risk: 'At risk',
  unverified: 'Unverified',
};

/** The codebase rating as one line of plain text, with Cejel's label, or null when no report was given. */
export function releaseRatingLine(report: WitanReport | null | undefined): string | null {
  if (report === null || report === undefined) return null;
  if (report.overallScore === null) {
    return `No score: ${report.insufficientSourceReason ?? 'Cejel withheld the score.'}`;
  }
  return `${RELEASE_RATING_LABELS[report.verdict] ?? report.verdict}, ${report.overallScore.toFixed(1)} out of 4.0, under rubric ${report.rubricVersion}`;
}

const CRITERION_CATEGORIES = [
  { key: 'code_trust', heading: 'Code trust' },
  { key: 'process_trust', heading: 'Process trust' },
] as const;

function renderRatingCriteria(report: WitanReport): string {
  return `<div class="trust-grid">${CRITERION_CATEGORIES.map(({ key, heading }) => {
    const all = report.criteria.filter((x) => x.category === key);
    const measured = all.filter((x) => x.status !== 'not_applicable');
    const na = all.filter((x) => x.status === 'not_applicable');
    return `<section class="criteria-column"><h2>${escapeHtml(heading)}</h2>
        <div class="criteria-list">${measured
          .map(
            (x) => `<article class="criterion"><div class="criterion-top"><div><div class="criterion-id">${escapeHtml(x.id)}</div><h3>${escapeHtml(x.title)}</h3></div><span class="status" data-status="${escapeHtml(x.status)}">dimension band: ${escapeHtml(x.status)}</span></div><div class="criterion-score">${x.score.toFixed(1)} <span class="score-unit">/ 4.0</span></div></article>`,
          )
          .join('')}</div>
        ${na.length > 0 ? `<div class="na-group"><p class="na-heading">Does not apply here (${na.length})</p><ul class="na-list">${na.map((x) => `<li><span class="na-id">${escapeHtml(x.id)}</span>${escapeHtml(x.title)}</li>`).join('')}</ul></div>` : ''}
      </section>`;
  }).join('')}</div>`;
}

function renderRating(record: ReleaseRecord, input: ReleaseReportInput | null): string {
  if (input === null) {
    return card(
      RELEASE_ANCHOR_RATING,
      '7. Codebase rating',
      RELEASE_RATING_NOTICE,
      '<p class="muted">No Cejel report was given, so no codebase rating is shown. Hosted never reads the code, so the rating comes from a Cejel scan run where the code is, at the release commit.</p>',
    );
  }
  const { report } = input;
  const head = report.repo.headSha ?? null;
  const release = record.release.commitSha;
  const commitNote =
    head === null
      ? 'The report names no commit, so it is not known whether it rates the code at the release commit.'
      : release === null
        ? `The report rates the code at commit ${head}; the release commit is not known, so whether they are the same is not known.`
        : head === release || (head.length < release.length && release.startsWith(head))
          ? `The report rates the code at the release commit, ${release}.`
          : `The report rates the code at commit ${head}, not at the release commit ${release}, so it may not describe the code in this release.`;
  const scored = report.overallScore !== null;
  const fmt = (v: number | null | undefined) => (typeof v === 'number' ? v.toFixed(1) : 'not measured');
  const panel = scored
    ? `<div class="score">${fmt(report.overallScore)}</div>
          <div class="score-unit">/ 4.0 overall</div>
          <div class="verdict">${escapeHtml(RELEASE_RATING_LABELS[report.verdict] ?? report.verdict)}</div>
          <div class="subscores"><span>Code ${escapeHtml(fmt(report.codeTrustScore))}</span><span>Process ${escapeHtml(fmt(report.processTrustScore))}</span></div>`
    : `<div class="verdict">No score</div>
          <p class="insufficient-note">${escapeHtml(report.insufficientSourceReason ?? 'Cejel withheld the score.')}</p>`;
  return card(
    RELEASE_ANCHOR_RATING,
    '7. Codebase rating',
    RELEASE_RATING_NOTICE,
    `<div class="hero-grid release-rating">
        <section>
          <dl class="meta">
            <div><dt>Report</dt><dd>${escapeHtml(input.name)}, sha256 ${escapeHtml(input.sha256)}</dd></div>
            <div><dt>Run</dt><dd>${escapeHtml(head === null ? 'commit not recorded' : head)}</dd></div>
            <div><dt>CLI</dt><dd>${escapeHtml(report.toolVersion ? `Cejel ${report.toolVersion}` : 'Not recorded')}</dd></div>
            <div><dt>Rubric</dt><dd>${escapeHtml(report.rubricVersion)}</dd></div>
            ${isProspectiveRubricVersion(report.rubricVersion) ? `<div><dt>Calibration</dt><dd class="prospective-rubric-notice">${escapeHtml(PROSPECTIVE_RUBRIC_NOTICE)}</dd></div>` : ''}
            <div><dt>Commit</dt><dd>${escapeHtml(commitNote)}</dd></div>
          </dl>
        </section>
        <aside class="score-panel" aria-label="Codebase rating">
          <div class="score-badge">Codebase</div>
          ${panel}
          <div class="coverage-note">The code, not the release. This rating changes nothing in the lists above.</div>
        </aside>
      </div>
      ${scored || report.criteria.length > 0 ? renderRatingCriteria(report) : ''}
      <p class="release-lead">The full rating, with the evidence behind every criterion, is in the certificate Cejel wrote with that report.</p>`,
  );
}

/** Styles the release certificate adds to Cejel's own, using Cejel's colours. */
const RELEASE_CSS = `
.release-section { margin-top: 28px; border: 1px solid var(--line-strong); border-radius: 8px; background: var(--surface); padding: 22px; }
.release-section > .criterion, .release-section .criteria-list + .criteria-list { margin-top: 12px; }
.release-section > article.criterion + article.criterion { margin-top: 12px; }
.release-lead, .muted { color: var(--muted); }
.release-section h3 { margin-top: 0; }
.release-section > h3 { margin: 22px 0 10px; }
.release-section .reasons, .release-section .notes { margin-top: 10px; font-size: 13px; }
.release-section details { margin-top: 10px; }
.release-section summary { font-size: 13px; color: var(--faint); }
pre.json { margin: 8px 0 0; padding: 12px; border-radius: 6px; background: var(--steel); color: var(--muted); font-family: var(--mono); font-size: 12px; overflow: auto; }
.scroll { overflow-x: auto; }
.release-section table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; table-layout: fixed; }
.release-section th, .release-section td { text-align: left; vertical-align: top; padding: 8px 10px; border-bottom: 1px solid var(--line); overflow-wrap: anywhere; }
.release-section th { color: var(--faint); font-family: var(--mono); font-size: 11px; text-transform: uppercase; letter-spacing: .08em; font-weight: 400; }
.claim-record { margin-top: 12px; }
.release-panel dl { display: grid; gap: 12px; margin: 0 0 14px; }
.release-panel dd { color: var(--text); font-family: var(--mono); font-size: 13px; margin-top: 4px; }
.release-count-table { display: grid; gap: 10px; margin: 0; }
.release-count-table div { display: grid; grid-template-columns: minmax(0, 1fr) 180px; gap: 18px; border-top: 1px solid var(--line); padding-top: 10px; }
.release-count-table dd { color: var(--text); font-family: var(--mono); }
.release-rating { margin-top: 8px; align-items: start; }
.release-section .trust-grid + .release-lead { margin-top: 18px; }
.inputs { padding-left: 18px; }
.inputs li { margin: 4px 0; }
footer.release-footer { margin-top: 32px; color: var(--faint); font-size: 13px; }
`;

/**
 * The release certificate as one self-contained HTML page, in Cejel's certificate format.
 * Deterministic: the same record and report, rendered by the same cejel version, give the same bytes;
 * `cejel attest --record` renders a stored record again this way. It carries no overall verdict line.
 */
export function renderReleaseCertificate(record: ReleaseRecord, options: ReleaseCertificateOptions = {}): string {
  const report = boundReport(record, options.report);
  const { sha256 } = serializeReleaseRecord(record);
  const page = buildReleaseFirstPage(record);
  const c = record.claim;
  const claimInner = `<div class="criteria-list">${c.entries.length === 0 ? `<p class="muted">${c.pullRequests === null ? 'The range was not read, and no claim record for this repository was given.' : 'No pull request was merged in the range.'}</p>` : c.entries.map(renderClaimEntry).join('\n')}</div>
      ${c.outsideRange.length > 0 ? `<h3>Claim records for pull requests outside the range</h3><p class="release-lead">Carried unchanged; they change nothing above.</p>${c.outsideRange.map(renderCarriedClaim).join('')}` : ''}
      ${c.otherRepository.length > 0 ? `<h3>Claim records for another repository or forge</h3><p class="release-lead">Carried unchanged; they say nothing about this repository’s pull requests.</p>${c.otherRepository.map(renderCarriedClaim).join('')}` : ''}
      <h3>The release record’s own rows</h3>
      <div class="criteria-list">${record.rows.map(renderRecordRow).join('\n')}</div>`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="cejel-release-certificate-format" content="${escapeHtml(record.format)}">
  <title>Cejel Release Certificate - ${escapeHtml(record.repository)} ${escapeHtml(record.release.ref)}</title>
  <style>${CERTIFICATE_CSS}${RELEASE_CSS}</style>
</head>
<body>
  <main class="certificate">
    ${renderFirstPage(record, page)}
    ${renderHeader(record, sha256)}
    ${card('release-gate', '1. Gate check (Darz)', 'Every row of the gate record, unchanged, with its reasons.', `<div class="criteria-list">${record.gate.rows.map(renderGateRow).join('\n')}</div>`)}
    ${card('release-claim', '2. Claim check (Dunstan)', 'One entry for each merged pull request in the range, and for each claim record whose place in the release is not known.', claimInner)}
    ${renderContext(record)}
    ${renderLessons(record)}
    ${renderStandards(record)}
    ${renderCounts(record)}
    ${renderRating(record, report)}
    <footer class="release-footer"><p>${escapeHtml(record.producer === null ? RELEASE_UNSIGNED_NOTICE : releaseProducerNotice(record.producer))}</p></footer>
  </main>
</body>
</html>
`;
}

// ---- terminal -----------------------------------------------------------------------------------

/** The terminal block: a heading line, the four lists, the counts and the codebase rating. No overall verdict line. */
export function renderReleaseTerminal(record: ReleaseRecord, options: ReleaseCertificateOptions = {}): string {
  const report = boundReport(record, options.report);
  const page = buildReleaseFirstPage(record);
  const c = releaseCounts(record);
  const lines: string[] = [];
  lines.push(
    `${record.tool.name} ${record.tool.version}  Cejel release certificate${record.producer === null ? '' : `  produced by ${record.producer}`}  ${record.repository}  release ${record.release.ref} @ ${short(record.release.commitSha)}  range ${rangeLine(record)}  read ${record.readAt}`,
  );
  const list = (title: string, items: ReadonlyArray<{ area: string; text: string }>) => {
    lines.push('', `${title} (${items.length})`);
    if (items.length === 0) lines.push(`  ${RELEASE_EMPTY_LIST}`);
    for (const i of items) lines.push(`  - ${i.area}: ${i.text}`);
  };
  list('What holds', page.holds);
  list('What is wrong', page.wrong);
  list('What is not known', page.notKnown);
  list('What to check next', page.checkNext);
  lines.push(
    '',
    `gate     pass ${c.gate.pass}  fail ${c.gate.fail}  unverifiable ${c.gate.unverifiable}  context ${c.gate.context}`,
    `claim    merged pull requests ${c.mergedPullRequests ?? 'not known'}  pass ${c.claim.pass}  fail ${c.claim.fail}  unverifiable ${c.claim.unverifiable}  outside range ${c.outsideRange}  other repository ${c.otherRepository}`,
    `record   pass ${c.record.pass}  fail ${c.record.fail}  unverifiable ${c.record.unverifiable}`,
    `codebase rating  ${releaseRatingLine(report?.report) ?? 'no Cejel report given'} (the code, not the release)`,
  );
  return `${lines.join('\n')}\n`;
}
