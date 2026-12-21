import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';

import { scoreRepoWithPublicCejel } from '../public-scan.js';
import { buildWitanInputFromRepo, ciWorkflowCitationLabel, usesV27FalseAssuranceGate } from '../repo-signals.js';
import { WITAN_RUBRIC_VERSION_V27, WITAN_RUBRIC_VERSION_V28, WITAN_SELECTABLE_RUBRIC_VERSIONS } from '../rubric-version.js';
import { makeReadsDisclosureRepo } from './fixtures/reads-disclosure.js';
import {
  U1_CROSS_REPO_REUSABLE,
  U2B_COMPOSITE_ACTION_YAML,
  U2_COMPOSITE_ACTION_YML,
  U3_LOCAL_DIRECTORY_WITHOUT_ACTION,
  U4_LOCAL_REUSABLE,
  U5B_TWO_WORKFLOWS_MARKETPLACE_ONLY,
  U5_MARKETPLACE_ACTION_ONLY,
  U6_ONE_OF_EACH,
  UNREAD_CI_DISCLOSURE_FIXTURES,
} from './fixtures/unread-ci-disclosure.js';

// goal_cejel_v26_unread_ci_disclosure_2026-10-14: B3 reads every recognised workflow's commands,
// but a workflow can hand its work to a reusable workflow in another repository or to a local
// composite action, and Cejel reads neither. A test command inside delegated code is unseen, and
// the certificate read as if it were absent. Presentation only, under every selectable rubric: the
// B3 citation that already states how many workflow files were read (#467) now also states how many
// delegated steps were not read. No score, weight, detector, file selection or finding moves.

function scan(files: Readonly<Record<string, string>>, rubricVersion: string) {
  const input = buildWitanInputFromRepo({
    productSlug: 'unread-ci-disclosure-fixture',
    productDisplayName: 'Unread CI disclosure fixture',
    repoPath: makeReadsDisclosureRepo(files),
    generatedAt: '2026-10-14T00:00:00.000Z',
    rubricVersion,
  });
  const signal = (id: string) => (input.signals ?? []).find((s) => s.criterionId === id);
  const labels = (criterion: string) =>
    (signal(criterion)?.positiveEvidence ?? []).map((e) => e.label);
  const component = (criterion: string, metricName: string, label: string) =>
    signal(criterion)
      ?.metrics?.find((m) => m.name === metricName)
      ?.presentation?.components?.find((c) => c.label === label)?.count;
  return { labels, component };
}

// The read-count pointer only. Under v27 B3 also cites each workflow it read (19 Nov, refs #600),
// with labels that start "CI workflow counted", "CI workflow read, earns no credit" or "CI workflow
// not counted"; those are not this pointer.
const ciLabel = (labels: readonly string[]) => labels.filter((l) => /^CI workflow(?: \(|$)/.test(l));

describe.each(WITAN_SELECTABLE_RUBRIC_VERSIONS)('delegated CI that was not read — %s', (rubric) => {
  // Under v27 every workflow read is cited, so with two read the label says two are cited, and it is
  // silent where nothing else is stated (ciWorkflowCitationLabel).
  // v28 carries v27's gate (usesV27FalseAssuranceGate), so it cites as v27 does.
  const twoCited = usesV27FalseAssuranceGate(rubric);
  it('a job calling org/other/.github/workflows/ci.yml@v1 is one reusable workflow in another repository', () => {
    const { labels } = scan(U1_CROSS_REPO_REUSABLE, rubric);
    expect(ciLabel(labels('B3'))).toEqual([
      'CI workflow (1 workflow file read; 1 cited; 1 delegated step not read (1 reusable workflow in another repository))',
    ]);
  });

  it('a step using ./.github/actions/setup-and-test with an action.yml is one local action', () => {
    const { labels } = scan(U2_COMPOSITE_ACTION_YML, rubric);
    expect(ciLabel(labels('B3'))).toEqual([
      'CI workflow (1 workflow file read; 1 cited; 1 delegated step not read (1 local action))',
    ]);
  });

  it('action.yaml counts too, and a quoted value, trailing slash and trailing comment do not hide it', () => {
    const { labels } = scan(U2B_COMPOSITE_ACTION_YAML, rubric);
    expect(ciLabel(labels('B3'))).toEqual([
      'CI workflow (1 workflow file read; 1 cited; 1 delegated step not read (1 local action))',
    ]);
  });

  it('a step using ./.github/actions/x whose directory holds no action.yml or action.yaml is not counted: GitHub cannot run it as an action, so nothing is delegated', () => {
    const { labels } = scan(U3_LOCAL_DIRECTORY_WITHOUT_ACTION, rubric);
    expect(ciLabel(labels('B3'))).toEqual(['CI workflow']);
  });

  it('a local reusable workflow is counted as read and not disclosed', () => {
    const { labels, component } = scan(U4_LOCAL_REUSABLE, rubric);
    expect(ciLabel(labels('B3'))).toEqual([twoCited ? 'CI workflow' : 'CI workflow (2 workflow files read; 1 cited)']);
    // Read, not merely counted: the only test command lives in the called workflow, and B3 sees it.
    expect(component('B3', 'ci_script_depth', 'repository CI command: test')).toBe(1);
  });

  it('uses: actions/checkout@v4 is not counted', () => {
    const { labels } = scan(U5_MARKETPLACE_ACTION_ONLY, rubric);
    expect(ciLabel(labels('B3'))).toEqual(['CI workflow']);
  });

  it('zero delegated steps add nothing to the #467 count, and a uses: line inside a run script is not a step', () => {
    const { labels } = scan(U5B_TWO_WORKFLOWS_MARKETPLACE_ONLY, rubric);
    expect(ciLabel(labels('B3'))).toEqual([twoCited ? 'CI workflow' : 'CI workflow (2 workflow files read; 1 cited)']);
  });

  it('one of each kind across two workflows states both; a commented-out delegation is not counted', () => {
    const { labels } = scan(U6_ONE_OF_EACH, rubric);
    expect(ciLabel(labels('B3'))).toEqual([
      `CI workflow (2 workflow files read; ${twoCited ? 2 : 1} cited; 2 delegated steps not read (1 reusable workflow in another repository, 1 local action))`,
    ]);
  });

  it('A3 and B2 count workflow paths and read no step, so their citations carry no delegated count', () => {
    const { labels } = scan(U6_ONE_OF_EACH, rubric);
    expect(ciLabel(labels('A3'))).toEqual(['CI workflow (2 workflow files counted; 1 cited)']);
    expect(labels('B2').filter((l) => l.startsWith('Pull-request CI workflow'))).toEqual([
      'Pull-request CI workflow',
      'Pull-request CI workflow',
    ]);
  });
});

describe('the delegated-step clause stays within the 180-character evidence label cap', () => {
  const ALL_WITHHELD_REASONS = new Map([
    ['denied_path', 2500],
    ['non_regular_file', 2500],
    ['too_large', 2500],
    ['unreadable', 2499],
  ] as const);

  it('states each kind when the label fits', () => {
    expect(
      ciWorkflowCitationLabel('CI workflow', 'read', 3, 1, new Map(), {
        crossRepositoryReusableWorkflows: 2,
        compositeActions: 3,
      }),
    ).toBe(
      'CI workflow (3 workflow files read; 1 cited; 5 delegated steps not read (2 reusable workflows in other repositories, 3 local actions))',
    );
  });

  it('drops only the per-kind breakdown, never the count, when the label would not fit', () => {
    const label = ciWorkflowCitationLabel(
      'CI workflow (monorepo root)',
      'read',
      9999,
      1,
      ALL_WITHHELD_REASONS,
      { crossRepositoryReusableWorkflows: 4999, compositeActions: 5000 },
    );
    expect(label).toBe(
      'CI workflow (monorepo root) (9999 workflow files read; 1 cited; 9999 not read (denied_path, non_regular_file, too_large, unreadable); 9999 delegated steps not read)',
    );
    expect(label.length).toBeLessThanOrEqual(180);
  });
});

// The identity proof. Each digest is over every UNREAD_CI_DISCLOSURE_FIXTURES report under one
// rubric, with only evidence labels (where the disclosure lives) and the behaviour fingerprint (which
// moves whenever the behaviour corpus is re-pinned, for reasons unrelated to these fixtures) removed.
// Captured on origin/main 902ae662, before this change. Every metric, weight, score, status and
// finding is inside the digest, so equality here is the "nothing but presentation moved" claim.
const LABEL_FREE_PINS: Readonly<Record<string, string>> = {
  'witan-rubric-v17-2026-07-24': '6674d3362af20c2fb0ced57413b8ab71bd47dcf3a4cd182b5582d07d5a120662',
  'witan-rubric-v18-prospective-2026-07-25':
    '59296915e0b283385e48f629328df6d441a3051441e88f9fb1db7b5535e7594d',
  'witan-rubric-v19-prospective-2026-08-09':
    'acb511fc4c4e86d6753a81375c56e2f288b815bb94b420a9b188ad2480d7454c',
  'witan-rubric-v20-prospective-2026-08-10':
    '2a7b5e550fe4a2e9e30ca2f20a47bf22657823185b0fce677b0639ef22c0f840',
  'witan-rubric-v21-prospective-2026-08-10':
    '57fd9de50adfabac12d7bde3fa539e68ae8ff157cb693a759cfa7a86754a37ae',
  'witan-rubric-v22-prospective-2026-08-10':
    '561d6fc7ffe39a25f31cb1adb740852e73ce6a7dc4a8bbdd110b72be1c5c2f58',
  'witan-rubric-v23-prospective-2026-09-06':
    'e545031f3a95e90ff2e3f2110633d44cb621a816c6eeecc70ab4c10bafcb2594',
  'witan-rubric-v24-prospective-2026-09-15':
    '2a1642e4c1f00c9ff9fccf4098e52e9695e39be1400e08df4e67d79d434a79b4',
  'witan-rubric-v25-prospective-2026-10-12':
    '28f85650fd6e8fc28c8e9a1d395479fdcf96a5c27a8384e06e38e6a1bc8c2d88',
  'witan-rubric-v26-prospective-2026-10-14':
    '8e99f3f5c36125b0e259e3db80b342d33d3c97c1250dff52ec89fd3fc92a17f5',
  // v27 scores these fixtures exactly as v17 does, criterion by criterion and composite by
  // composite; the digest differs from v17's only because report.json names the rubric.
  'witan-rubric-v27-prospective-2026-10-19':
    'd4ac3395e9ec8598cf67dae4b10be8f6210bdd3d006edc1777b3ef74be33305a',
};

// v27 (19 Nov, refs #600): B3 cites every workflow it read, one pointer each. Those pointers are
// what that change adds, so they are left out here and the v27 pin above stays main's: every other
// pointer, metric, score, status and finding still has to match.
const B3_WORKFLOW_CITATION_LABEL = /^(?:Monorepo-root )?CI workflow (?:counted|read, earns no credit|not counted)/;

function withoutEvidenceLabels(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value
      .filter(
        (entry) =>
          !(typeof entry === 'object' && entry !== null && B3_WORKFLOW_CITATION_LABEL.test(String((entry as { label?: unknown }).label ?? ''))),
      )
      .map(withoutEvidenceLabels);
  }
  if (typeof value !== 'object' || value === null) return value;
  const record = value as Record<string, unknown>;
  const isEvidencePointer =
    typeof record.kind === 'string' &&
    typeof record.label === 'string' &&
    ('path' in record || 'url' in record || 'contentHash' in record);
  return Object.fromEntries(
    Object.entries(record)
      .filter(([key]) => !(isEvidencePointer && key === 'label'))
      .filter(([key]) => key !== 'rubricBehaviourFingerprint')
      .map(([key, nested]) => [key, withoutEvidenceLabels(nested)]),
  );
}

// v28 (goal_cejel_v28_a3_findings_scope_2026-12-09, item B): where the health-route finding fires,
// A3 also cites the run configuration that names the entrypoint.
const V28_RUN_CONFIGURATION_LABEL = /^Run configuration naming the production HTTP entrypoint /;
// v28 rc.5 item C (goal_cejel_v28_rc5_test_ci_scope_2026-12-19): B3's connected-workflow evidence.
const V28_CONNECTED_WORKFLOW_LABEL =
  /^(?:workflow_run reference|Local workflow_call|Workflow reference not resolved|Release gate|Connected-workflow reading)/;

describe('the disclosure moves nothing but evidence labels', () => {
  const labelFree = (rubricVersion: string) =>
    Object.entries(UNREAD_CI_DISCLOSURE_FIXTURES).map(([name, files]) => {
      const report = scoreRepoWithPublicCejel({
        repoPath: makeReadsDisclosureRepo(files),
        productSlug: name,
        productDisplayName: name,
        generatedAt: '2026-10-14T00:00:00.000Z',
        rubricVersion,
      });
      if (rubricVersion === WITAN_RUBRIC_VERSION_V28) {
        // Set aside, before labels are removed, item B's run-configuration citation: exactly one.
        const a3 = report.criteria.find(({ id }) => id === 'A3');
        expect(a3?.evidence.filter(({ label }) => V28_RUN_CONFIGURATION_LABEL.test(label)), name).toHaveLength(1);
        if (a3) a3.evidence = a3.evidence.filter(({ label }) => !V28_RUN_CONFIGURATION_LABEL.test(label));
        // rc.5 item C (19 Dec): B3's connected-workflow evidence, which moves no metric or score.
        const b3 = report.criteria.find(({ id }) => id === 'B3');
        if (b3) b3.evidence = b3.evidence.filter(({ label }) => !V28_CONNECTED_WORKFLOW_LABEL.test(label));
      }
      return withoutEvidenceLabels(report);
    });
  it.each(WITAN_SELECTABLE_RUBRIC_VERSIONS)('%s', (rubricVersion) => {
    if (rubricVersion === WITAN_RUBRIC_VERSION_V28) {
      // v28 (2026-11-20) postdates these pins; no item B to D reading reaches these fixtures. The
      // second v28 card's item B (21 Nov) reaches every one: src/main.js handles requests and no
      // file declares a health route, so v28 adds that info finding to A3, and no score moves. Since
      // the findings-scope card (19 Dec, item B) it fires because a run configuration names
      // src/main.js, which A3 cites (set aside in labelFree above). With that finding set aside,
      // v28 must read them exactly as v27 does, each report's own rubric identifier aside.
      const healthRoute =
        'A production HTTP entrypoint handles requests directly but declares no health or readiness route.';
      const v28 = labelFree(WITAN_RUBRIC_VERSION_V28) as { criteria: { id: string; findings: { summary: string }[] }[] }[];
      for (const report of v28) {
        const a3 = report.criteria.find(({ id }) => id === 'A3');
        expect(a3?.findings.filter(({ summary }) => summary === healthRoute)).toHaveLength(1);
        if (a3) a3.findings = a3.findings.filter(({ summary }) => summary !== healthRoute);
      }
      const own = (reports: unknown, version: string) => JSON.stringify(reports).split(version).join('<rubric>');
      expect(own(v28, WITAN_RUBRIC_VERSION_V28)).toBe(own(labelFree(WITAN_RUBRIC_VERSION_V27), WITAN_RUBRIC_VERSION_V27));
      return;
    }
    expect(createHash('sha256').update(JSON.stringify(labelFree(rubricVersion))).digest('hex')).toBe(
      LABEL_FREE_PINS[rubricVersion],
    );
  });
});
