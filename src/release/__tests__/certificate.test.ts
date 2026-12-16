// The release certificate (Q cejel-release-certificate-verdict, 14 Dec 2026): the first page keeps
// the four lists, fed by the gate and claim rows unchanged, and carries no overall verdict line; the
// codebase rating appears once, in its own section, with its notice; the standards section states
// evidence toward a requirement and no level.

import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

import { isPlainText } from '../../plain-summary.js';
import { runCejelScan } from '../../scan.js';
import type { WitanReport } from '../../witan/schemas.js';
import {
  RELEASE_ANCHOR_CONTEXT,
  RELEASE_ANCHOR_RATING,
  RELEASE_ANCHOR_STANDARDS,
  RELEASE_RATING_NOTICE,
  buildReleaseFirstPage,
  releaseClaimAnchor,
  releaseFirstPageFixedSentences,
  renderReleaseCertificate,
  renderReleaseTerminal,
} from '../certificate.js';
import { buildReleaseRecord, parseClaimRecord, parseGateRecord } from '../record.js';
import { READ_AT, RELEASE_SHA, REPO, claimRecordBytes, gateRecord, gateRecordBytes, readRange } from './fixtures/release.js';

function build(o: { gate?: Uint8Array; claims?: Uint8Array[]; range?: ReturnType<typeof readRange> | null } = {}) {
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
  });
}

/** The first page's HTML: from the start of its section to its end. */
function firstPage(html: string): string {
  const start = html.indexOf('<section class="first-page"');
  const end = html.indexOf('</section>', start);
  expect(start).toBeGreaterThan(-1);
  return html.slice(start, end);
}

function section(html: string, id: string): string {
  const start = html.indexOf(`<section id="${id}">`);
  const end = html.indexOf('</section>', start);
  expect(start).toBeGreaterThan(-1);
  return html.slice(start, end);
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
    const records = [
      build({ gate: gateRecordBytes({ statuses: { gate_files_owned: 'fail' } }) }),
      build({ range: readRange([12]) }),
      build(),
    ];
    expect(records.map((r) => r.summary.result)).toEqual(['failed', 'not_known', 'holds']);
    for (const record of records) {
      for (const report of [null, scanned]) {
        const first = firstPage(renderReleaseCertificate(record, { report }));
        expect(first).not.toMatch(VERDICT_WORDS);
        expect(first).not.toContain('out of 4.0');
        // The first page's headings are exactly the four lists.
        expect([...first.matchAll(/<h2>([^<(]+)/g)].map((m) => m[1]?.trim())).toEqual([
          'What holds',
          'What is wrong',
          'What is not known',
          'What to check next',
        ]);
      }
    }
  });

  it('the terminal block carries no overall verdict line either', () => {
    for (const record of [build({ gate: gateRecordBytes({ statuses: { gate_files_owned: 'fail' } }) }), build({ range: readRange([12]) }), build()]) {
      const text = renderReleaseTerminal(record, { report: scanned });
      expect(text).not.toMatch(/\b(?:overall|verdict|result|not_known|Verified|Conditional|At risk|Unverified)\b/i);
      expect(text).toContain('What is not known');
    }
  });

  it('every fixed first-page sentence is in plain words', () => {
    for (const sentence of releaseFirstPageFixedSentences()) expect(isPlainText(sentence), sentence).toBe(true);
  });
});

describe('the codebase rating', () => {
  it('appears once, in its own section, with its notice, and says when the report is not at the release commit', () => {
    const html = renderReleaseCertificate(build(), { report: scanned });
    expect(html.split('<h2>7. Codebase rating</h2>')).toHaveLength(2);
    expect(html.split(RELEASE_RATING_NOTICE.replace(/’/g, '&#39;').slice(0, 40))).toHaveLength(1);
    const rating = section(html, RELEASE_ANCHOR_RATING);
    expect(rating).toContain('Cejel did not run the code');
    expect(rating).toContain('it is not a result of the gate check or the claim check');
    expect(rating).toContain(`under rubric ${scanned.rubricVersion}`);
    expect(rating).toContain(`not at the release commit ${RELEASE_SHA}`);
    // The score appears nowhere but this section.
    const score = scanned.overallScore === null ? null : `${scanned.overallScore.toFixed(1)} out of 4.0`;
    if (score !== null) expect(html.split(score)).toHaveLength(2);
  });

  it('says when the report rates the release commit, and when no report was given', () => {
    const atRelease = { ...scanned, repo: { ...scanned.repo, headSha: RELEASE_SHA } } as WitanReport;
    expect(section(renderReleaseCertificate(build(), { report: atRelease }), RELEASE_ANCHOR_RATING)).toContain(
      `The report rates the code at the release commit, ${RELEASE_SHA}.`,
    );
    expect(section(renderReleaseCertificate(build()), RELEASE_ANCHOR_RATING)).toContain('No Cejel report was given');
  });
});

describe('the standards mapping', () => {
  it('never states a level, and never says compliant, certified or verified', () => {
    for (const record of [build(), build({ gate: gateRecordBytes({ statuses: { gate_files_owned: 'fail', lessons_hold: 'context' } }) })]) {
      const standards = section(renderReleaseCertificate(record, { report: scanned }), RELEASE_ANCHOR_STANDARDS);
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
  it('never uses verified, proven or certified in its own words', () => {
    const html = renderReleaseCertificate(build({ range: readRange([12, 13]), claims: [claimRecordBytes({ pullRequest: 13, verdict: 'fail' })] }), {
      report: scanned,
    });
    expect(html).not.toMatch(/\b(?:verified|proven|certified)\b/i);
  });

  it('the same record and report give identical bytes', () => {
    const make = () => renderReleaseCertificate(build({ range: readRange([12, 13]), claims: [claimRecordBytes({ pullRequest: 12 })] }), { report: scanned });
    expect(make()).toBe(make());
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
    expect(html).toContain('<p class="eyebrow">Cejel release certificate</p>');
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
