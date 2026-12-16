import type {
  WitanConsumedSignalSummary,
  WitanCriterionCategory,
  WitanCriterionScore,
  WitanCriterionStatus,
  WitanEvidencePointer,
  WitanFinding,
  WitanIngestProvenance,
  WitanReport,
  WitanReportVerdict,
} from './schemas.js';
import { witanVerdictForScore } from './schemas.js';

import { WITAN_LFS_POINTER_CITATION_LABEL, renderWitanAbstentionLabel } from './abstention.js';
import { type MeasuredCoverage, computeMeasuredCoverage } from './coverage.js';
import {
  EXTERNAL_FINDINGS_DISPLAY_LIMIT,
  type WitanExternalFinding,
  collectExternalFindings,
  formatExternalSourceLabel,
} from './external-findings.js';
import {
  describeInputBindingRecord,
  describeScannedSubject,
  importedAdjustmentSentence,
  inheritedFindingNote,
  inputBindingHeadline,
} from './input-binding-presentation.js';
import { renderFindingSummary } from './finding-presentation.js';
import {
  buildRelyingPartySummary,
  buildVerdictExplanation,
  CALLER_CONTEXT_PRODUCT_IDENTITY_NOTICE,
  CERTIFICATE_GLOSSARY,
  formatCertificateMetricAppliedWeightPercent,
  formatCertificateMetricLabel,
  formatCertificateMetricValue,
  formatDimensionsMeasuredSentence,
  formatLowConfidenceSentence,
  formatVerdictCapSentence,
  glossaryEntriesForReport,
  glossaryEntryForMetric,
  type CertificateGlossaryEntry,
  type RelyingPartySummary,
} from './certificate-presentation.js';
import { PROSPECTIVE_RUBRIC_NOTICE, isProspectiveRubricVersion } from './rubric-version.js';
import { CERTIFICATE_CSS, PLAIN_FIRST_PAGE_CSS } from './certificate-css.js';
import {
  PLAIN_ANCHOR_CONTENT_READS,
  PLAIN_ANCHOR_NOT_ESTABLISHED,
  PLAIN_ANCHOR_VERDICT,
  type PlainItem,
  type PlainSummary,
  buildPlainSummary,
  plainCriterionAnchor,
  plainFindingAnchor,
  plainHistoryLimitationAnchor,
  plainScanLimitationAnchor,
} from '../plain-summary.js';

export interface WitanHtmlReportOptions {
  /** Version of the Cejel CLI/server that produced this certificate. */
  cliVersion?: string;
  /** UTC timestamp for the scan invocation, displayed without entering report.json. */
  generatedAt?: string;
  /** GITHUB_RUN_ATTEMPT, when the scan ran under the GitHub Action. Absent otherwise. */
  runAttempt?: string;
}

export const CEJEL_CERTIFICATE_FORMAT_VERSION = '1.0' as const;

export function renderWitanHtmlReport(
  report: WitanReport,
  options: WitanHtmlReportOptions = {},
): string {
  const codeCriteria = criteriaByCategory(report, 'code_trust');
  const processCriteria = criteriaByCategory(report, 'process_trust');
  const verifiedEvidence = report.criteria.flatMap((criterion) =>
    criterion.status === 'verified'
      ? criterion.evidence.map((evidence) => renderEvidenceListItem(criterion, evidence))
      : [],
  );
  const openItems = report.criteria.flatMap(renderOpenItems);
  const externalSourceSummaries = summarizeSourcesByProvenance(report.consumedSignals ?? []);
  const contributingSources = externalSourceSummaries.map(renderSourceProvenanceLabel);
  const externalFindings = collectExternalFindings(report.consumedSignals ?? []);
  const coverage = computeMeasuredCoverage(report);
  const gitHistoryUnavailable = !report.repo.headSha;
  const relyingPartySummary = buildRelyingPartySummary(report);
  const lowConfidenceSentence = formatLowConfidenceSentence(report);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="cejel-certificate-format" content="${CEJEL_CERTIFICATE_FORMAT_VERSION}">
  <title>Cejel Trust Certificate - ${escapeHtml(report.productDisplayName)}</title>
  <style>${CERTIFICATE_CSS}</style>
</head>
<body>
  <main class="certificate">
    ${renderPlainFirstPage(report, buildPlainSummary(report))}<header class="hero">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">C</span>
        <span class="brand-name">Cejel</span>
      </div>
      <div class="hero-grid">
        <section>
          <p class="eyebrow">Trust Certificate</p>
          <h1>${escapeHtml(report.productDisplayName)}</h1>
          <dl class="meta">
            ${options.generatedAt ? `<div><dt>Date</dt><dd>${escapeHtml(formatDate(options.generatedAt))}</dd></div>` : ''}
            <div><dt>Run</dt><dd>${escapeHtml(renderRepo(report))}</dd></div>
            <div><dt>CLI</dt><dd>${escapeHtml(options.cliVersion ? `Cejel ${options.cliVersion}` : 'Not recorded')}</dd></div>
            ${options.runAttempt ? `<div><dt>Run attempt</dt><dd>${escapeHtml(options.runAttempt)}</dd></div>` : ''}
            <div><dt>Rubric</dt><dd>${escapeHtml(report.rubricVersion)}</dd></div>
            ${
              // Gated on the rubric actually being prospective — a calibrated (v17) certificate's
              // HTML stays byte-identical to before --rubric-pin existed.
              isProspectiveRubricVersion(report.rubricVersion)
                ? `<div><dt>Calibration</dt><dd class="prospective-rubric-notice">${escapeHtml(PROSPECTIVE_RUBRIC_NOTICE)}</dd></div>`
                : ''
            }
            <div><dt>About the name</dt><dd>${escapeHtml(CALLER_CONTEXT_PRODUCT_IDENTITY_NOTICE)}</dd></div>
            ${
              contributingSources.length > 0
                ? `<div><dt>Sources</dt><dd>Incorporates findings from: ${escapeHtml(contributingSources.join(', '))}<ul class="source-counts">${externalSourceSummaries
                    .map((s) => `<li>${escapeHtml(formatSourceProvenanceLine(s))}</li>`)
                    .join('')}</ul></dd></div>`
                : ''
            }
          </dl>
        </section>
        <aside class="score-panel" id="${PLAIN_ANCHOR_VERDICT}" aria-label="Summary trust score">
          <div class="score-badge">Summary</div>
          ${
            report.verdict === 'insufficient_source'
              ? `<div class="verdict">${escapeHtml(renderWitanAbstentionLabel(report))}</div>
          <p class="insufficient-note">${escapeHtml(report.insufficientSourceReason)}</p>`
              : `<div class="score">${formatScore(report.overallScore)}</div>
          <div class="score-unit">/ 4.0 overall</div>
          <div class="verdict">${escapeHtml(renderReportVerdict(report))}</div>${
            formatVerdictCapSentence(report)
              ? `\n          <div class="coverage-note verdict-cap">${escapeHtml(formatVerdictCapSentence(report) ?? '')}</div>`
              : ''
          }
          <div class="subscores">
            <span>Code ${renderCategoryScore(report.codeTrustScore, coverage, 'code_trust')}</span>
            <span>Process ${renderCategoryScore(report.processTrustScore, coverage, 'process_trust')}</span>
          </div>
          <div class="coverage-note">${escapeHtml(formatDimensionsMeasuredSentence(report))}</div>${
            lowConfidenceSentence
              ? `\n          <div class="coverage-note">${escapeHtml(lowConfidenceSentence)}</div>`
              : ''
          }`
          }
        </aside>
      </div>
    </header>

    ${renderFindingsFirstSummary(report)}

    ${renderRelyingPartySummary(relyingPartySummary)}

    ${
      (report.scanLimitations?.length ?? 0) > 0
        ? `<section class="scan-limitations-section evidence-section" aria-label="Scan limitations">
      <h2>Scan limitations</h2>
      <ul>${(report.scanLimitations ?? [])
        .map(
          (limitation, index) =>
            `<li class="scan-warning" id="${plainScanLimitationAnchor(index)}"><strong>Scan limitation</strong><span>${escapeHtml(limitation)}</span></li>`,
        )
        .join('')}</ul>
    </section>`
        : ''
    }

    ${
      (report.historyLimitations?.length ?? 0) > 0
        ? `<section class="scan-limitations-section evidence-section" aria-label="History limitations">
      <h2>History limitations</h2>
      <ul>${(report.historyLimitations ?? [])
        .map(
          (limitation, index) =>
            `<li class="scan-warning" id="${plainHistoryLimitationAnchor(index)}"><strong>History limitation</strong><span>${escapeHtml(limitation)}</span></li>`,
        )
        .join('')}</ul>
    </section>`
        : ''
    }

    ${renderContentReadSummary(report)}

    <section class="trust-grid" aria-label="Rubric criteria">
      ${renderCriterionColumn('Code trust', codeCriteria, gitHistoryUnavailable, report.rubricVersion)}
      ${renderCriterionColumn('Process trust', processCriteria, gitHistoryUnavailable, report.rubricVersion)}
    </section>

    <section class="evidence-grid" aria-label="Evidence and gaps">
      <article class="evidence-section">
        <h2>Verified evidence</h2>
        <ul>${verifiedEvidence.length > 0 ? verifiedEvidence.join('') : '<li>No verified evidence supplied.</li>'}</ul>
      </article>
      <article class="evidence-section">
        <h2>Open / unverified</h2>
        <ul>${openItems.length > 0 ? openItems.join('') : '<li>No open or unverified criteria supplied.</li>'}</ul>
      </article>
    </section>

    ${
      externalFindings.length > 0
        ? `<section class="external-findings-section" aria-label="External findings">
      <article class="evidence-section">
        <h2>External findings</h2>
        <p class="external-note">Findings surfaced by ingested external scanners, attributed to the tool and the cejel criterion they were folded into — distinct from cejel's own findings above.</p>
        <ul>${renderExternalFindingItems(externalFindings).join('')}</ul>
      </article>
    </section>`
        : ''
    }

    ${renderInputBindingSection(report)}

    ${renderGlossary(glossaryEntriesForReport(report))}
  </main>
</body>
</html>
`;
}

interface FindingsFirstEntry {
  criterion: WitanCriterionScore;
  finding: WitanFinding;
  findingIndex: number;
}

const FINDINGS_FIRST_SEVERITY_ORDER: Record<WitanFinding['severity'], number> = {
  critical: 0,
  warning: 1,
  info: 2,
};

// goal_cejel_four_question_summary_2026-11-02, items B and C: the plain first page, above everything
// the certificate held before. It renders buildPlainSummary (src/plain-summary.ts) and nothing else:
// a verdict line, the four lists, what the result does not cover, and a line saying the certificate
// follows. Each item links to the element below that holds its source. File paths and the product
// name are quoted in <code>; every other word on the page is plain (no engine vocabulary, no
// assurance word). Its styles travel inside the block, so the certificate's <head> is unchanged.
// Self-contained: no script, no external asset. Colour is never the only signal: each list has a
// text heading and a mark, and each wrong item names its level in words.

function renderPlainItemBody(item: PlainItem): string {
  const location = item.location !== undefined ? ` <code>${escapeHtml(item.location)}</code>` : '';
  return `<strong>${escapeHtml(item.area)}</strong> — ${escapeHtml(item.text)}${location} <a href="#${escapeAttribute(item.anchor)}">details</a>`;
}

function renderPlainList(
  key: string,
  mark: string,
  heading: string,
  count: number,
  leads: readonly (string | undefined)[],
  items: readonly string[],
  empty: string,
): string {
  const leadHtml = leads
    .filter((lead): lead is string => lead !== undefined)
    .map((lead) => `<p class="plain-lead">${escapeHtml(lead)}</p>`)
    .join('');
  const body =
    items.length > 0 ? `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>` : `<p class="plain-empty">${escapeHtml(empty)}</p>`;
  return `<section class="plain-list plain-${key}" aria-labelledby="plain-${key}-heading"><h3 id="plain-${key}-heading"><span class="plain-mark" aria-hidden="true">${mark}</span> ${escapeHtml(heading)} <span class="plain-count">(${count})</span></h3>${leadHtml}${body}</section>`;
}

function renderPlainFirstPage(report: WitanReport, plain: PlainSummary): string {
  const holds = renderPlainList(
    'holds',
    '✓',
    'What holds',
    plain.holds.length,
    [plain.areasLine, plain.holdsLead],
    plain.holds.map(renderPlainItemBody),
    // v2 item C: an empty list prints its one sentence, and only that one.
    plain.holdsNote ?? '',
  );
  const wrong = renderPlainList(
    'wrong',
    '✕',
    'What is wrong',
    plain.wrong.length,
    [plain.wrongNote],
    plain.wrong.map(
      (item) =>
        `<span class="plain-level" data-level="${item.level}">${item.level === 'critical' ? 'Critical' : 'Warning'}</span> ${renderPlainItemBody(item)}`,
    ),
    'Cejel recorded no critical or warning-level problem in what it checked.',
  );
  const notKnown = renderPlainList(
    'unknown',
    '?',
    'What is not known',
    plain.notKnown.length,
    [],
    plain.notKnown.map(renderPlainItemBody),
    'Cejel listed no gap here; anything it did not measure is still not established.',
  );
  const checkNext = renderPlainList(
    'next',
    '→',
    'What to check next',
    plain.checkNext.length,
    [],
    plain.checkNext.map(
      (check) =>
        `<strong>${escapeHtml(check.area)}</strong> — ${escapeHtml(check.text)} <a href="#${escapeAttribute(check.anchor)}">details</a>`,
    ),
    'Nothing to check from these lists.',
  );
  return `<!-- cejel:first-page -->
    <section class="plain-first-page" aria-labelledby="plain-first-page-heading">
      <style>${PLAIN_FIRST_PAGE_CSS}</style>
      <p class="eyebrow">Read this first</p>
      <h2 class="plain-title" id="plain-first-page-heading">What this result means for <code>${escapeHtml(report.productDisplayName)}</code></h2>
      ${plain.prospectiveNotice !== undefined ? `<p class="plain-prospective" role="note"><strong>Read this before the result:</strong> ${escapeHtml(plain.prospectiveNotice)}</p>\n      ` : ''}<p class="plain-verdict">${escapeHtml(plain.verdictLine)}</p>
      <div class="plain-grid">
        ${holds}
        ${wrong}
        ${notKnown}
        ${checkNext}
      </div>
      <p class="plain-not-covered">${escapeHtml(plain.notCovered)}</p>
      <p class="plain-follows">The full certificate, with the evidence behind every line above, follows below.</p>
    </section>
    <!-- /cejel:first-page -->
    `;
}

// Track A1 (ADR-0022): surfaces "what's wrong" before the scope/completeness prose below it.
// Reorders and re-renders existing finding data via the same renderFindingEvidence used inside
// each criterion card; it does not compute or invent new finding text, and touches no report.json,
// attestation.json, summary.json, or badge byte.
function collectFindingsFirstEntries(report: WitanReport): FindingsFirstEntry[] {
  return report.criteria
    .flatMap((criterion) =>
      criterion.findings
        .map((finding, findingIndex) => ({ criterion, finding, findingIndex }))
        .filter(({ finding }) => finding.severity === 'critical' || finding.severity === 'warning'),
    )
    .sort(
      (a, b) =>
        FINDINGS_FIRST_SEVERITY_ORDER[a.finding.severity] -
        FINDINGS_FIRST_SEVERITY_ORDER[b.finding.severity],
    );
}

function renderFindingsFirstSummary(report: WitanReport): string {
  const entries = collectFindingsFirstEntries(report);
  const body =
    entries.length > 0
      ? `<ul>${entries
          .map(
            ({ criterion, finding, findingIndex }) =>
              `<li id="${plainFindingAnchor(criterion.id, findingIndex)}">${renderFindingEvidence(criterion, finding)}</li>`,
          )
          .join('')}</ul>`
      : '<p class="findings-first-empty">No critical or warning findings were identified across any criterion in this scan.</p>';
  const verdictExplanation = buildVerdictExplanation(report);
  const explanation = verdictExplanation
    ? `\n      <p class="verdict-explanation">${escapeHtml(verdictExplanation)}</p>`
    : '';
  return `<section class="findings-first-summary" aria-labelledby="findings-first-heading">
      <h2 id="findings-first-heading">Critical and warning findings</h2>
      ${body}${explanation}
    </section>`;
}

function renderRelyingPartySummary(summary: RelyingPartySummary): string {
  return `<section class="relying-party-summary" aria-labelledby="relying-party-heading">
      <h2 id="relying-party-heading">How to read this certificate</h2>
      <dl>
        <div><dt>Scope</dt><dd>${escapeHtml(summary.scope)}</dd></div>
        <div><dt>What was examined</dt><dd>${escapeHtml(summary.examined)}</dd></div>
        <div><dt>What was established</dt><dd>${escapeHtml(summary.established)}</dd></div>
        <div id="${PLAIN_ANCHOR_NOT_ESTABLISHED}"><dt>What was not established</dt><dd>${escapeHtml(summary.notEstablished)}</dd></div>
        <div><dt>What to do next</dt><dd>${escapeHtml(summary.next)}</dd></div>
      </dl>
    </section>`;
}

// Track A3 (ADR-0022): collapsed by default behind native <details>/<summary> — zero JavaScript,
// so the certificate stays a single, offline, self-contained HTML file. The heading stays a real
// <h2> nested as the summary's first child, which the HTML spec treats as the disclosure widget's
// accessible label while still exposing it as a heading in the accessibility tree.
function renderGlossary(entries: readonly CertificateGlossaryEntry[]): string {
  return `<section class="glossary" aria-labelledby="glossary-heading">
      <details>
        <summary><h2 id="glossary-heading">Plain-language glossary</h2></summary>
        <dl>${entries
          .map(
            (entry) =>
              `<div><dt id="glossary-${escapeAttribute(entry.key)}">${escapeHtml(entry.term)}</dt><dd>${escapeHtml(entry.definition)}</dd></div>`,
          )
          .join('')}</dl>
      </details>
    </section>`;
}

function renderContentReadSummary(report: WitanReport): string {
  const summary = report.contentReadSummary;
  if (!summary || summary.skipped === 0) return '';
  const errnoCounts = Object.entries(summary.unreadableByErrno)
    .map(([errno, count]) => `${errno}: ${count}`)
    .join(', ');
  const affected =
    summary.affectedCriteria.length > 0
      ? `<p>Affected criteria abstained as <code>insufficient_data</code>: ${escapeHtml(summary.affectedCriteria.join(', '))}.</p>`
      : '';
  return `<section class="scan-limitations-section evidence-section" id="${PLAIN_ANCHOR_CONTENT_READS}" aria-label="Skipped content reads">
      <h2>Skipped content reads</h2>
      <p>${summary.skipped} content entr${summary.skipped === 1 ? 'y was' : 'ies were'} skipped. Counts only; repository paths are intentionally omitted.</p>
      <ul>
        <li>Unreadable: ${summary.byReason.unreadable}${errnoCounts ? ` (${escapeHtml(errnoCounts)})` : ''}</li>
        <li>Too large: ${summary.byReason.tooLarge}</li>
        <li>Excluded by extension: ${summary.byReason.excludedByExtension}</li>
        <li>Denied path: ${summary.byReason.deniedPath}</li>
        <li>Non-regular file: ${summary.byReason.nonRegularFile}</li>${
          summary.byReason.lfsPointer
            ? `
        <li>Git LFS pointer (content not in this checkout): ${summary.byReason.lfsPointer}</li>`
            : ''
        }
      </ul>
      ${affected}
    </section>`;
}

interface ProvenanceSourceSummary {
  source: string;
  provenance: WitanIngestProvenance;
  findingCount: number;
  dimensions: string[];
}

function summarizeSourcesByProvenance(
  signals: readonly WitanConsumedSignalSummary[],
): ProvenanceSourceSummary[] {
  const grouped = new Map<
    string,
    {
      source: string;
      provenance: WitanIngestProvenance;
      findingCount: number;
      dimensions: Set<string>;
    }
  >();
  for (const signal of signals) {
    const provenance = signal.provenance ?? 'operator_supplied';
    const key = `${signal.source}\u0000${provenance}`;
    const summary = grouped.get(key) ?? {
      source: signal.source,
      provenance,
      findingCount: 0,
      dimensions: new Set<string>(),
    };
    summary.findingCount += signal.findingCount;
    summary.dimensions.add(signal.dimension);
    grouped.set(key, summary);
  }
  return Array.from(grouped.values())
    .map((summary) => ({ ...summary, dimensions: Array.from(summary.dimensions).sort() }))
    .sort(
      (a, b) =>
        a.source.localeCompare(b.source) || a.provenance.localeCompare(b.provenance),
    );
}

function renderSourceProvenanceLabel(summary: ProvenanceSourceSummary): string {
  const label = formatExternalSourceLabel(summary.source);
  return summary.provenance === 'auto_discovered'
    ? `"${label}" (self-declared by the scanned repository — not verified)`
    : `${label} (operator-supplied)`;
}

function formatSourceProvenanceLine(summary: ProvenanceSourceSummary): string {
  const noun = summary.findingCount === 1 ? 'finding' : 'findings';
  return `${renderSourceProvenanceLabel(summary)}: ${summary.findingCount} ${noun} ingested (folded into ${summary.dimensions.join(', ')})`;
}

function renderExternalFindingItems(findings: readonly WitanExternalFinding[]): string[] {
  const shown = findings.slice(0, EXTERNAL_FINDINGS_DISPLAY_LIMIT);
  const items = shown.map(
    (f) =>
      `<li><strong>${escapeHtml(f.label)} → ${escapeHtml(f.dimension)}</strong><span>${escapeHtml(f.severity)}: ${escapeHtml(f.ruleId)} — ${escapeHtml(f.message)}${
        f.location ? ` (${escapeHtml(f.location)})` : ''
      }</span>${renderInheritedFindingNote(f.ruleId)}</li>`,
  );
  const remaining = findings.length - shown.length;
  if (remaining > 0) {
    items.push(`<li><em>...and ${remaining} more — see report.json for the full list.</em></li>`);
  }
  return items;
}

function renderInheritedFindingNote(ruleId: string): string {
  const note = inheritedFindingNote(ruleId);
  return note ? `<span class="external-note">${escapeHtml(note)}</span>` : '';
}

// Per ingested document: digest, producer, declared subject and binding status. Present only when
// report.json carries inputBinding, so a certificate without ingest is byte-identical.
function renderInputBindingSection(report: WitanReport): string {
  const binding = report.inputBinding;
  if (!binding) return '';
  return `<section class="external-findings-section" aria-label="Ingested inputs">
      <article class="evidence-section">
        <h2>Ingested inputs</h2>
        <p class="external-note">${escapeHtml(inputBindingHeadline(binding))} ${escapeHtml(describeScannedSubject(binding))}</p>
        <ul>${binding.inputs.map((input) => `<li>${escapeHtml(describeInputBindingRecord(input))}</li>`).join('')}</ul>
      </article>
    </section>`;
}

function criteriaByCategory(
  report: WitanReport,
  category: WitanCriterionCategory,
): WitanCriterionScore[] {
  return report.criteria.filter((criterion) => criterion.category === category);
}

// A dimension the repository's archetype was never evaluated on (e.g. the two
// Alfred-substrate-only dimensions on external code) is not rendered as a scored
// section — that would imply the repo was assessed on it and found wanting. It is
// grouped separately, named, with its reason stated. This is presentation-only:
// applicability is read straight off the existing status field (scoring.ts), not
// a second detection path. 'insufficient_data' (a measurement gap, not
// inapplicability) stays in the normal scored list, unchanged — see
// goal_cejel_cert_applicable_dims_and_link_integrity_2026-07-12.
function renderCriterionColumn(
  title: string,
  criteria: readonly WitanCriterionScore[],
  gitHistoryUnavailable: boolean,
  rubricVersion: string,
): string {
  const applicable = criteria.filter((criterion) => criterion.status !== 'not_applicable');
  const notApplicable = criteria.filter((criterion) => criterion.status === 'not_applicable');
  const notApplicableGroup =
    notApplicable.length > 0 ? `\n        ${renderNotApplicableGroup(notApplicable)}` : '';
  return `<section class="criteria-column">
        <h2>${escapeHtml(title)}</h2>
        <div class="criteria-list">
          ${applicable.map((criterion) => renderCriterionCard(criterion, gitHistoryUnavailable, rubricVersion)).join('')}
        </div>${notApplicableGroup}
      </section>`;
}

// Track A3 (ADR-0022): collapsed by default behind native <details>/<summary>, same rationale
// and heading-nesting pattern as renderGlossary above.
function renderNotApplicableGroup(criteria: readonly WitanCriterionScore[]): string {
  return `<details class="na-group">
          <summary><h3 class="na-heading">Not applicable to this repository</h3></summary>
          <ul class="na-list">
            ${criteria.map(renderNotApplicableItem).join('')}
          </ul>
        </details>`;
}

function renderNotApplicableItem(criterion: WitanCriterionScore): string {
  const reason = criterion.notes ?? 'Not applicable to this repository.';
  return `<li id="${plainCriterionAnchor(criterion.id)}"><span class="na-id">${escapeHtml(criterion.id)}</span> ${escapeHtml(criterion.title)} — <span class="na-reason">${escapeHtml(reason)}</span><span class="na-reconciliation"><strong>Why no label comparison applies:</strong> this dimension is not applicable to this repository, so it has no weighted numeric score band to compare.</span></li>`;
}

function renderCriterionCard(
  criterion: WitanCriterionScore,
  gitHistoryUnavailable: boolean,
  rubricVersion: string,
): string {
  const evidence = [
    ...criterion.evidence.map(renderEvidencePointer),
    ...criterion.findings.map((finding) => renderFindingEvidence(criterion, finding)),
  ];
  const metrics = criterion.metrics.map((metric) => renderMetric(criterion, metric, rubricVersion));
  const statusReconciliation = renderStatusReconciliation(criterion);
  const historyWarning =
    gitHistoryUnavailable && criterion.metrics.some((metric) => metric.name === 'pr_merge_ratio')
      ? `<p class="scan-warning"><strong>Scan limitation:</strong> Git history was unavailable (for example, this may be a source tarball), so the recent-commit PR-reference proxy found no commit subjects to inspect. Its conservative scoring zero is not a detected merge outcome and may undercount ${escapeHtml(criterion.id)}. Re-scan a full Git clone for this signal.</p>`
      : '';

  return `<article class="criterion" id="${plainCriterionAnchor(criterion.id)}">
            <div class="criterion-top">
              <div>
                <div class="criterion-id">${escapeHtml(criterion.id)}</div>
                <h3>${escapeHtml(criterion.title)}</h3>
              </div>
              ${renderStatusChip(criterion.id, criterion.status)}
            </div>
            <div class="criterion-score">${criterion.status === 'not_applicable' ? 'N/A' : criterion.status === 'insufficient_data' ? 'No data' : formatScore(criterion.score)}</div>
            ${statusReconciliation}${renderImportedAdjustment(criterion)}
            ${historyWarning}
            <ul class="criterion-metrics">
              ${metrics.length > 0 ? metrics.map((item) => `<li>${item}</li>`).join('') : '<li>No measured depth metrics supplied.</li>'}
            </ul>
            <ul class="criterion-evidence">
              ${evidence.length > 0 ? evidence.map((item) => `<li>${item}</li>`).join('') : '<li>No concrete evidence supplied.</li>'}
            </ul>
          </article>`;
}

function renderImportedAdjustment(criterion: WitanCriterionScore): string {
  const sentence = importedAdjustmentSentence(criterion);
  return sentence ? `\n            <p class="status-explanation">${escapeHtml(sentence)}</p>` : '';
}

function renderStatusReconciliation(criterion: WitanCriterionScore): string {
  if (criterion.status === 'not_applicable') {
    return '<p class="status-explanation"><strong>Why no label comparison applies:</strong> this dimension is not applicable to this repository, so it has no weighted numeric score band to compare.</p>';
  }
  if (criterion.status === 'insufficient_data') {
    return '<p class="status-explanation"><strong>Why no label comparison applies:</strong> this dimension has insufficient measurable data, so it has no weighted numeric score band to compare.</p>';
  }
  if (criterion.status === 'unverified') {
    return '<p class="status-explanation"><strong>Why no label comparison applies:</strong> the unverified dimension state is a fail-closed or legacy zero state, not a calibrated numeric band.</p>';
  }
  const numericBand = scoreBandForPresentation(criterion.score);
  if (numericBand === criterion.status) {
    return `<p class="status-explanation"><strong>How the labels agree:</strong> the ${escapeHtml(criterion.status)} dimension band matches the ${formatScore(criterion.score)}/4.0 weighted score (the ${numericBand} numeric band).</p>`;
  }
  if (
    criterion.status !== 'verified' &&
    criterion.status !== 'info' &&
    criterion.status !== 'warning' &&
    criterion.status !== 'critical'
  ) {
    return `<p class="status-explanation"><strong>Why no label comparison applies:</strong> this report contains an unrecognized dimension state (${escapeHtml(String(criterion.status))}), so Cejel will not infer a comparison.</p>`;
  }
  const entry = CERTIFICATE_GLOSSARY.find((candidate) => candidate.key === 'labels');
  const help = entry
    ? `<span class="term-help" tabindex="0" aria-describedby="tooltip-${criterion.id}-labels"><strong>Why the labels differ:</strong><span class="term-tooltip" id="tooltip-${criterion.id}-labels" role="tooltip">${escapeHtml(entry.definition)}</span></span>`
    : '<strong>Why the labels differ:</strong>';
  return `<p class="status-explanation">${help} the ${escapeHtml(criterion.status)} dimension band is calibrated from criterion evidence thresholds and findings, independently of the ${formatScore(criterion.score)}/4.0 weighted score (which falls in the ${numericBand} numeric band).</p>`;
}

function scoreBandForPresentation(score: number): Extract<
  WitanCriterionStatus,
  'verified' | 'info' | 'warning' | 'critical'
> {
  if (score >= 3.5) return 'verified';
  if (score >= 2.5) return 'info';
  if (score >= 1.5) return 'warning';
  return 'critical';
}

function renderMetricWeightBadge(
  criterion: WitanCriterionScore,
  metric: WitanCriterionScore['metrics'][number],
): string {
  const appliedSharePercent = formatCertificateMetricAppliedWeightPercent(criterion, metric);
  return `<span class="metric-weight">weight ${appliedSharePercent}% of ${escapeHtml(criterion.id)}</span>`;
}

function renderMetric(
  criterion: WitanCriterionScore,
  metric: WitanCriterionScore['metrics'][number],
  rubricVersion: string,
): string {
  const entry = glossaryEntryForMetric(metric, rubricVersion);
  const tooltipId = `tooltip-${criterion.id}-${entry.key}`;
  const formatted = formatCertificateMetricValue(criterion, metric);
  const weightBadge = renderMetricWeightBadge(criterion, metric);
  const cappedEntry = formatted.includes('capped')
    ? CERTIFICATE_GLOSSARY.find((candidate) => candidate.key === 'capped')
    : undefined;
  const label = `<span class="term-help" tabindex="0" aria-describedby="${escapeAttribute(tooltipId)}"><strong>${escapeHtml(formatCertificateMetricLabel(metric))}</strong><span class="term-tooltip" id="${escapeAttribute(tooltipId)}" role="tooltip">${escapeHtml(entry.definition)}</span></span>`;
  if (!cappedEntry)
    return `${label}<span class="metric-value">${escapeHtml(formatted)} ${weightBadge}</span>`;
  const cappedTooltipId = `${tooltipId}-capped`;
  return `${label}<span class="term-help metric-value" tabindex="0" aria-describedby="${escapeAttribute(cappedTooltipId)}">${escapeHtml(formatted)} ${weightBadge}<span class="term-tooltip" id="${escapeAttribute(cappedTooltipId)}" role="tooltip">${escapeHtml(cappedEntry.definition)}</span></span>`;
}

function renderCategoryScore(
  score: number | null,
  coverage: MeasuredCoverage,
  category: WitanCriterionCategory,
): string {
  const categoryCoverage = coverage.byCategory.find((entry) => entry.category === category);
  return (categoryCoverage !== undefined && categoryCoverage.measured === 0) || score === null
    ? 'not measured'
    : formatScore(score);
}

function renderStatusChip(criterionId: string, status: WitanCriterionStatus): string {
  const entry = CERTIFICATE_GLOSSARY.find((candidate) => candidate.key === 'labels');
  const tooltipId = `tooltip-${criterionId}-status-labels`;
  return `<span class="status term-help" data-status="${status}" tabindex="0" aria-describedby="${tooltipId}">dimension band: ${status}${entry ? `<span class="term-tooltip" id="${tooltipId}" role="tooltip">${escapeHtml(entry.definition)}</span>` : ''}</span>`;
}

function renderEvidenceListItem(
  criterion: WitanCriterionScore,
  evidence: WitanEvidencePointer,
): string {
  return `<li><strong>${escapeHtml(criterion.id)} - ${escapeHtml(criterion.title)}</strong><span>${renderEvidencePointer(evidence)}</span></li>`;
}

function renderOpenItems(criterion: WitanCriterionScore): string[] {
  const findingItems = criterion.findings.map(
    (finding) =>
      `<li><strong>${escapeHtml(criterion.id)} - ${escapeHtml(criterion.title)}</strong><span>finding severity ${escapeHtml(finding.severity)}: ${escapeHtml(renderFindingSummary(criterion, finding))} (${renderEvidencePointer(finding.evidence)})</span></li>`,
  );

  if (
    (criterion.status === 'unverified' || criterion.status === 'insufficient_data') &&
    // v27 (#519 follow-up): an abstention's Git LFS pointer citations are not a measured signal, so
    // they leave this line in place. No other evidence reaches an insufficient_data criterion.
    (criterion.status === 'insufficient_data'
      ? criterion.evidence.every(({ label }) => label === WITAN_LFS_POINTER_CITATION_LABEL)
      : criterion.evidence.length === 0) &&
    criterion.findings.length === 0
  ) {
    const message =
      criterion.status === 'insufficient_data'
        ? 'Insufficient data — no measurable signal; excluded from composite (unmeasured, not inapplicable).'
        : 'No concrete evidence supplied.';
    return [
      `<li><strong>${escapeHtml(criterion.id)} - ${escapeHtml(criterion.title)}</strong><span>${escapeHtml(message)}</span></li>`,
    ];
  }

  if (criterion.status === 'verified') return [];

  return findingItems;
}

function renderFindingEvidence(criterion: WitanCriterionScore, finding: WitanFinding): string {
  return `finding severity ${escapeHtml(finding.severity)}: ${escapeHtml(renderFindingSummary(criterion, finding))} (${renderEvidencePointer(finding.evidence)})`;
}

function renderEvidencePointer(evidence: WitanEvidencePointer): string {
  const target = evidence.url ?? renderPathEvidenceTarget(evidence);
  const label = escapeHtml(evidence.label);

  if (evidence.url) {
    return `<a href="${escapeAttribute(evidence.url)}">${label}</a>`;
  }

  return [label, target ? `<code>${escapeHtml(target)}</code>` : undefined]
    .filter(Boolean)
    .join(' ');
}

function renderPathEvidenceTarget(evidence: WitanEvidencePointer): string {
  const pathTarget = evidence.path
    ? `${evidence.path}${evidence.line ? `:${evidence.line}` : ''}`
    : undefined;
  const hashTarget = evidence.contentHash
    ? `sha256:${evidence.contentHash.slice(0, 12)}`
    : undefined;
  return [pathTarget, hashTarget].filter(Boolean).join(' · ');
}

function renderRepo(report: WitanReport): string {
  const repo = report.repo.path ?? report.repo.url ?? report.productSlug;
  return report.repo.headSha ? `${repo} @ ${report.repo.headSha}` : repo;
}

export function renderVerdict(score: number): string {
  return renderMachineVerdict(witanVerdictForScore(score));
}

// Headline verdict for a full report — distinct from renderVerdict(score) because a repo with
// an insufficient-source archetype must never present a confident numeric-derived verdict (see
// goal_cejel_repo_archetype_detection_2026-07-06, goal_cejel_language_calibration_2026-07-12).
// Every presentation surface (badge, terminal certificate, HTML certificate) should call this
// instead of renderVerdict(report.overallScore) directly.
export function renderReportVerdict(report: WitanReport): string {
  if (report.verdict === 'insufficient_source') {
    return renderWitanAbstentionLabel(report);
  }
  return renderMachineVerdict(report.verdict);
}

function renderMachineVerdict(verdict: WitanReportVerdict): string {
  switch (verdict) {
    case 'verified':
      return 'Verified';
    case 'conditional':
      return 'Conditional';
    case 'at_risk':
      return 'At risk';
    case 'unverified':
      return 'Unverified';
    case 'insufficient_source':
      return 'Insufficient source';
  }
}

function formatScore(score: number): string {
  return score.toFixed(1);
}

function formatDate(value: string): string {
  return value.slice(0, 10);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeAttribute(value: string): string {
  return escapeHtml(value);
}

