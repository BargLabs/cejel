// The release certificate (Q cejel-release-certificate-verdict, 14 Dec 2026): the first page keeps
// the four lists, fed by the gate and claim rows unchanged, and carries no overall verdict line; the
// codebase rating appears once, in its own section, with its notice; the standards section states
// evidence toward a requirement and no level.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

import { isPlainText } from '../../plain-summary.js';
import { runCejelScan } from '../../scan.js';
import { renderReportVerdict } from '../../witan/html.js';
import type { WitanReport } from '../../witan/schemas.js';
import {
  RELEASE_ANCHOR_CONTEXT,
  RELEASE_ANCHOR_RATING,
  RELEASE_ANCHOR_STANDARDS,
  RELEASE_RATING_LABELS,
  RELEASE_RATING_NOTICE,
  buildReleaseFirstPage,
  releaseClaimAnchor,
  releaseFirstPageFixedSentences,
  renderReleaseCertificate,
  renderReleaseTerminal,
} from '../certificate.js';
import { buildReleaseRecord, parseClaimRecord, parseGateRecord } from '../record.js';
import { type ReleaseReportInput, readCejelReport } from '../report-input.js';
import { READ_AT, RELEASE_SHA, REPO, claimRecordBytes, gateRecord, gateRecordBytes, readRange } from './fixtures/release.js';

type BuildOptions = { gate?: Uint8Array; claims?: Uint8Array[]; range?: ReturnType<typeof readRange> | null; report?: ReleaseReportInput | null };

function build(o: BuildOptions = {}) {
  return buildReleaseRecord({
    repository: REPO,
    apiUrl: 'https://api.github.com',
    readAt: READ_AT,
    tool: { name: 'cejel', version: '0.0.0-test' },
    release: 'v1.1.0',
    previous: 'v1.0.0',
    range: o.range === undefined ? readRange([]) : o.range,
    gate: parseGateRecord(o.gate ?? gateRecordBytes(), 'darz-record.json'),
    claims: (o.claims ?? []).map((b, i) => parseClaimRecord(b, `claim-${i}.json`)),
    report: o.report ?? null,
  });
}

/** A report as readCejelReport reads it from report.json. */
const input = (report: WitanReport): ReleaseReportInput => readCejelReport(new TextEncoder().encode(JSON.stringify(report)), 'report.json');

/** A report changed by hand past what its schema allows, named by the SHA-256 of its JSON. */
const forced = (report: WitanReport): ReleaseReportInput => ({
  name: 'report.json',
  sha256: createHash('sha256').update(JSON.stringify(report)).digest('hex'),
  report,
});

/** The certificate for a record built with this report (or none), rendered with it. */
function certify(o: BuildOptions = {}): string {
  return renderReleaseCertificate(build(o), { report: o.report ?? null });
}

/** The first page's HTML: between its two markers. */
function firstPage(html: string): string {
  const start = html.indexOf('<!-- cejel:first-page -->');
  const end = html.indexOf('<!-- /cejel:first-page -->', start);
  expect(start).toBeGreaterThan(-1);
  return html.slice(start, end);
}

/** A section card, from its opening tag to the next card or the footer. */
function section(html: string, id: string): string {
  const start = html.indexOf(`id="${id}">`);
  expect(start).toBeGreaterThan(-1);
  const next = html.indexOf('<section class="release-section"', start + 1);
  const end = next === -1 ? html.indexOf('<footer', start) : next;
  return html.slice(start, end);
}

/** What a reader sees: no styles, no tags, entities for quotes undone. */
function visibleText(html: string): string {
  return html
    .replace(/<style>[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
}

const VERDICT_WORDS = /\b(?:overall|verdict|result|not_known|Verified|Conditional|At risk|Unverified)\b/i;

let scanned: WitanReport;

beforeAll(() => {
  const repo = mkdtempSync(join(tmpdir(), 'cejel-release-cert-'));
  const git = (...args: string[]) => execFileSync('git', args, { cwd: repo });
  git('init', '--quiet');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  git('config', 'commit.gpgsign', 'false');
  const files: Record<string, string> = {
    'package.json': `${JSON.stringify({ name: 'release-cert-fixture', scripts: { test: 'vitest run' }, devDependencies: { vitest: '2.1.9' } })}\n`,
    'README.md': '# Release certificate fixture\n',
    'src/app.ts': 'export function app(): number { return 1; }\n',
    'test/app.test.ts': "import { app } from '../src/app';\nimport { it, expect } from 'vitest';\nit('works', () => expect(app()).toBe(1));\n",
  };
  for (const [path, contents] of Object.entries(files)) {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), contents, 'utf8');
    git('add', path);
  }
  git('commit', '--quiet', '-m', 'init');
  scanned = runCejelScan({ repoPath: repo, generatedAt: '2026-12-14T12:00:00.000Z', toolVersion: '0.0.0-test' }).report;
}, 120_000);

describe('the first page', () => {
  it('a failing gate row still yields the certificate: the row is listed as wrong and shown unchanged below', () => {
    const record = build({ gate: gateRecordBytes({ statuses: { gate_files_owned: 'fail' } }) });
    expect(record.summary.result).toBe('failed');
    const html = renderReleaseCertificate(record);
    expect(firstPage(html)).toContain('title of gate_files_owned: failed. Reasons: gate_files_unowned.');
    const row = gateRecord({ statuses: { gate_files_owned: 'fail' } }).checks[0];
    // The row as recorded is shown in full, JSON-escaped.
    expect(html).toContain(JSON.stringify(row, null, 2).replace(/"/g, '&quot;').split('\n')[1]);
  });

  it('a merged pull request with no claim record is named under what is not known', () => {
    const record = build({ range: readRange([12]) });
    expect(record.summary.result).toBe('not_known');
    const page = buildReleaseFirstPage(record);
    expect(page.notKnown).toContainEqual(
      expect.objectContaining({ area: 'Claim check', anchor: releaseClaimAnchor(12), text: expect.stringContaining('Pull request #12 has no claim record') }),
    );
    expect(page.checkNext).toContainEqual(expect.objectContaining({ for: 'claim/12', text: 'Run the claim check on pull request #12 and give its record.' }));
    const html = renderReleaseCertificate(record);
    const notKnown = firstPage(html).split('What is not known')[1] ?? '';
    expect(notKnown).toContain('Pull request #12 has no claim record');
  });

  it('context-only rows: no list carries them, and they appear under their own heading, agent merges first', () => {
    const record = build({ gate: gateRecordBytes({ statuses: { lessons_hold: 'context', agent_merges_touching_gates: 'context' } }) });
    expect(record.summary.result).toBe('holds');
    const page = buildReleaseFirstPage(record);
    const ids = [...page.holds, ...page.wrong, ...page.notKnown].map((i) => i.id);
    expect(ids).not.toContain('gate/agent_merges_touching_gates');
    expect(ids).not.toContain('gate/lessons_hold');
    const ctx = section(renderReleaseCertificate(record), RELEASE_ANCHOR_CONTEXT);
    expect(ctx).toContain('A person should read them.');
    expect(ctx.indexOf('agent_merges_touching_gates')).toBeGreaterThan(-1);
    expect(ctx.indexOf('agent_merges_touching_gates')).toBeLessThan(ctx.indexOf('lessons_hold'));
  });

  it('carries no overall verdict line, for each of the three results, with or without a rating', () => {
    const cases: BuildOptions[] = [{ gate: gateRecordBytes({ statuses: { gate_files_owned: 'fail' } }) }, { range: readRange([12]) }, {}];
    expect(cases.map((o) => build(o).summary.result)).toEqual(['failed', 'not_known', 'holds']);
    for (const o of cases) {
      for (const report of [null, input(scanned)]) {
        const first = firstPage(certify({ ...o, report }));
        expect(visibleText(first)).not.toMatch(VERDICT_WORDS);
        expect(first).not.toContain('class="score"');
        // The first page's list headings are exactly the four lists.
        expect([...first.matchAll(/<h3 id="plain-[a-z]+-heading"><span[^>]*>[^<]*<\/span> ([^<]+?) <span/g)].map((m) => m[1]?.trim())).toEqual([
          'What holds',
          'What is wrong',
          'What is not known',
          'What to check next',
        ]);
      }
    }
  });

  it('the terminal block carries no overall verdict line either; only the codebase rating line has a label', () => {
    for (const o of [{ gate: gateRecordBytes({ statuses: { gate_files_owned: 'fail' } }) }, { range: readRange([12]) }, {}] as BuildOptions[]) {
      const report = input(scanned);
      const record = build({ ...o, report });
      const lines = renderReleaseTerminal(record, { report }).split('\n');
      const rating = lines.filter((l) => l.startsWith('codebase rating'));
      expect(rating).toHaveLength(1);
      for (const line of lines.filter((l) => !l.startsWith('codebase rating'))) {
        expect(line).not.toMatch(/\b(?:overall|verdict|result|not_known|Verified|Conditional|At risk|Unverified)\b/i);
      }
      expect(lines).toContain(`What is not known (${buildReleaseFirstPage(record).notKnown.length})`);
      if (scanned.overallScore !== null) expect(rating[0]).toContain(RELEASE_RATING_LABELS[scanned.verdict] as string);
      expect(rating[0]).toContain('(the code, not the release)');
    }
  });

  it('every fixed first-page sentence is in plain words', () => {
    for (const sentence of releaseFirstPageFixedSentences()) expect(isPlainText(sentence), sentence).toBe(true);
  });
});

describe('the codebase rating', () => {
  it("appears once, in its own section, in Cejel's format with its label and notice, and says when the report is not at the release commit", () => {
    const report = input(scanned);
    const html = certify({ report });
    expect(html.split('<h2>7. Codebase rating</h2>')).toHaveLength(2);
    expect(html.split(RELEASE_RATING_NOTICE)).toHaveLength(2);
    const rating = section(html, RELEASE_ANCHOR_RATING);
    expect(rating).toContain('Cejel did not run the code');
    expect(rating).toContain('it is not a result of the gate check or the claim check');
    expect(rating).toContain(`<dd>${scanned.rubricVersion}</dd>`);
    expect(rating).toContain(`<dd>report.json, sha256 ${report.sha256}</dd>`);
    expect(rating).toContain(`not at the release commit ${RELEASE_SHA}`);
    expect(rating).toContain('<div class="score-badge">Codebase</div>');
    expect(rating).toContain('The code, not the release.');
    expect(scanned.overallScore).not.toBeNull();
    expect(rating).toContain(`<div class="verdict">${RELEASE_RATING_LABELS[scanned.verdict]}</div>`);
    for (const c of scanned.criteria.filter((x) => x.status !== 'not_applicable')) {
      expect(rating).toContain(`<div class="criterion-id">${c.id}</div>`);
    }
    // The score and the label appear nowhere but this section.
    expect(html.split('<div class="score">')).toHaveLength(2);
    expect(html.split('<div class="verdict">')).toHaveLength(2);
    expect(rating).toContain('<div class="score">');
  });

  it("uses Cejel's own labels, exactly as its scan certificate prints them", () => {
    for (const verdict of ['verified', 'conditional', 'at_risk', 'unverified'] as const) {
      const report = { ...scanned, verdict } as WitanReport;
      expect(RELEASE_RATING_LABELS[verdict]).toBe(renderReportVerdict(report));
    }
  });

  it('says when the report rates the release commit, and when no report was given', () => {
    const atRelease = { ...scanned, repo: { ...scanned.repo, headSha: RELEASE_SHA } } as WitanReport;
    expect(section(certify({ report: input(atRelease) }), RELEASE_ANCHOR_RATING)).toContain(
      `The report rates the code at the release commit, ${RELEASE_SHA}.`,
    );
    expect(section(renderReleaseCertificate(build()), RELEASE_ANCHOR_RATING)).toContain('No Cejel report was given');
  });
});

describe('the standards mapping', () => {
  it('never states a level, and never says compliant, certified or verified', () => {
    for (const o of [{}, { gate: gateRecordBytes({ statuses: { gate_files_owned: 'fail', lessons_hold: 'context' } }) }] as BuildOptions[]) {
      const standards = visibleText(section(certify({ ...o, report: input(scanned) }), RELEASE_ANCHOR_STANDARDS));
      expect(standards).toContain('no SLSA level is stated');
      expect(standards).not.toMatch(/\bLevel\s*\d/i);
      expect(standards).not.toMatch(/\bL\d\b/);
      expect(standards).not.toMatch(/\b(?:compliant|compliance|certified|verified)\b/i);
      expect(standards).toContain('Continuous technical controls');
      expect(standards).toContain('Two-party review');
    }
  });
});

describe('the whole certificate', () => {
  it("never says verified, proven or certified outside the codebase rating, where Cejel's labels belong", () => {
    const html = certify({
      range: readRange([12, 13]),
      claims: [claimRecordBytes({ pullRequest: 13, verdict: 'fail' })],
      report: forced({ ...scanned, verdict: 'verified' } as WitanReport),
    });
    const rating = section(html, RELEASE_ANCHOR_RATING);
    expect(visibleText(rating)).toContain('Verified');
    expect(visibleText(html.replace(rating, ''))).not.toMatch(/\b(?:verified|proven|certified)\b/i);
  });

  it('heads the gate section "1. Gate check", with no product name (#794)', () => {
    const heading = /<h2[^>]*>([\s\S]*?)<\/h2>/.exec(section(certify(), 'release-gate'));
    expect(heading?.[1]).toBe('1. Gate check');
  });

  it('the same record and report give identical bytes', () => {
    const make = () => certify({ range: readRange([12, 13]), claims: [claimRecordBytes({ pullRequest: 12 })], report: input(scanned) });
    expect(make()).toBe(make());
  });

  it('the record names the report it was built with, and is rendered only with that report', () => {
    const report = input(scanned);
    const other = input({ ...scanned, productDisplayName: `${scanned.productDisplayName} (another run)` });
    const record = build({ report });
    expect(record.report).toEqual({ name: 'report.json', sha256: report.sha256 });
    expect(() => renderReleaseCertificate(record, { report: other })).toThrow(/is not the one the record names/);
    expect(() => renderReleaseCertificate(record)).toThrow(/give that report/);
    expect(() => renderReleaseCertificate(build(), { report })).toThrow(/names no Cejel report/);
    expect(() => renderReleaseTerminal(record, { report: other })).toThrow(/is not the one the record names/);
  });

  it('escapes everything taken from the inputs', () => {
    const record = build();
    (record.gate.rows[0] as unknown as { title: string }).title = '<script>alert(1)</script>';
    const html = renderReleaseCertificate(record);
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
});

describe('a certificate produced by a service is still a Cejel release certificate', () => {
  function produced(producer: string | null) {
    return buildReleaseRecord({
      repository: REPO,
      apiUrl: 'https://api.github.com',
      readAt: READ_AT,
      tool: { name: 'cejel', version: '0.0.0-test' },
      producer,
      release: 'v1.1.0',
      previous: 'v1.0.0',
      range: readRange([12]),
      gate: parseGateRecord(gateRecordBytes(), 'darz-record.json'),
      claims: [parseClaimRecord(claimRecordBytes({ pullRequest: 12 }), 'claim-0.json')],
    });
  }

  it('names the producer in the header, the footer and the terminal block, under the Cejel name', () => {
    const record = produced('Darz hosted');
    expect(record.producer).toBe('Darz hosted');
    const html = renderReleaseCertificate(record);
    expect(html).toContain('<title>Cejel Release Certificate - ');
    expect(html).toContain('<span class="brand-name">Cejel</span>');
    expect(html).toContain('<p class="eyebrow">Release Certificate</p>');
    expect(html).toContain('<dt>Produced by</dt><dd>Darz hosted');
    expect(html).toContain('This is a Cejel release certificate, produced by Darz hosted with the cejel library. Cejel signs nothing in it.');
    expect(html).not.toContain('are not signed');
    expect(renderReleaseTerminal(record).split('\n')[0]).toContain('Cejel release certificate  produced by Darz hosted');
  });

  it('a record with no producer has no Produced by line and keeps the unsigned notice', () => {
    const record = produced(null);
    expect(record.producer).toBeNull();
    const html = renderReleaseCertificate(record);
    expect(html).not.toContain('<dt>Produced by</dt>');
    expect(html).toContain('are not signed');
  });

  it('the first page is the same with or without a producer', () => {
    expect(buildReleaseFirstPage(produced('Darz hosted'))).toEqual(buildReleaseFirstPage(produced(null)));
  });

  it('refuses a producer name that is empty, too long, padded or holds a control character', () => {
    for (const bad of ['', ' Darz hosted', 'Darz hosted ', 'x'.repeat(81), 'Darz\nhosted']) {
      expect(() => produced(bad), JSON.stringify(bad)).toThrow(/producer must be/);
    }
  });
});
