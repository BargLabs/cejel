import {
  WITAN_A2_PLACEHOLDER_SET_ASIDE_PREFIX,
  WITAN_A2_HISTORY_APPLICABILITY_PREFIX,
  witanV27LfsPointerNotApplicablePrefix,
  WITAN_A2_TENANT_ISOLATION_UNSETTLED_DISCLOSURE,
  WITAN_A3_BUILD_STEP_UNSETTLED_DISCLOSURE,
  WITAN_A5_RECONCILIATION_UNSETTLED_DISCLOSURE,
  WITAN_A4_LOCKFILE_COVERAGE_NOT_COMPUTED_PREFIX,
  WITAN_A4_LOCKFILE_REQUIREMENT_NOT_DETERMINED_PREFIX,
  WITAN_B2_UNCREDITED_CI_WORKFLOW_PREFIX,
  WITAN_B3_IGNORED_TEST_FAILURE_PREFIX,
  WITAN_B3_UNCREDITED_CI_WORKFLOW_PREFIX,
  WITAN_B3_PUBLISHING_CI_WORKFLOW_PREFIX,
  WITAN_B3_UNSHOWN_CHECK_PREFIX,
} from './abstention.js';
import {
  LOW_CONFIDENCE_COVERAGE_THRESHOLD,
  type MeasuredCoverage,
  computeMeasuredCoverage,
  isMeasuredCriterionStatus,
  shortCategoryLabel,
} from './coverage.js';
import { statesUnlistedWithheldPaths } from './path-limits.js';
import type {
  WitanContentReadSummary,
  WitanCriterionMetric,
  WitanCriterionScore,
  WitanFinding,
  WitanReport,
  WitanScoredVerdict,
  WitanWithheldPath,
} from './schemas.js';
import { usesV27FalseAssuranceGate } from './repo-signals.js';
import { witanVerdictForScore } from './schemas.js';
import { withAppliedWeightShares } from './scoring.js';

export interface CertificateGlossaryEntry {
  key: string;
  term: string;
  definition: string;
  metricNames: readonly string[];
}

export interface RelyingPartySummary {
  scope: string;
  examined: string;
  established: string;
  notEstablished: string;
  next: string;
}

// The fact is unchanged from 0.4.5 (product identity is caller context and is excluded from
// byte-comparison claims); only the wording and its position moved, so a first-time reader meets
// the run, CLI and rubric before this note (goal_cejel_certificate_first_reader_legibility_2026-10-06).
export const CALLER_CONTEXT_PRODUCT_IDENTITY_NOTICE =
  'The product name and its short ID were given by whoever ran the scan, or taken from package.json or the folder name. They are not evidence from the repository, and they are not covered when Cejel says two scans of the same revision give identical results.';

// Standing, non-conditional scope statement: appears on every certificate, scored or abstained,
// because the boundary it names — a pinned tree, not the system that tree belongs to — is true of
// every scan Cejel runs, not just the ones with a disclosed limitation. Scoring only the pinned
// tree is deliberate and correct (a certificate that reached outside it could not be reproduced by
// whoever received it); the gap this closes is that nothing on the artifact previously told the
// reader which kind of statement — about the tree, or about the system — they were holding. A
// finding that says evidence was not found in this tree stays exactly as stated; this notice adds
// the boundary alongside it rather than softening it.
export const CERTIFICATE_SCOPE_NOTICE =
  'This certificate is a statement about the repository tree at the revision pinned above, not ' +
  'about the system that tree is part of. Evidence outside that tree — for example, a test suite ' +
  'kept in a separate repository, or CI configuration that changes into a different working ' +
  'directory before running its checks — is neither seen by this scan nor claimed to be absent.';

// Every metric emitted by the repository detector must be registered here before it can compile.
// The glossary guard below then requires a reader-facing definition for every registered name.
// Labels are presentation-only: report values, maxima, weights, and rubric behavior do not read
// this registry.
export const CERTIFICATE_METRIC_REGISTRY = {
  test_to_source_ratio: { displayLabel: 'Test-to-source file ratio' },
  coverage_percent: { displayLabel: 'Static coverage percentage' },
  verification_script_ratio: { displayLabel: 'Verification script ratio' },
  non_hollow_test_share: { displayLabel: 'Non-hollow test share' },
  secret_cleanliness: { displayLabel: 'Secret cleanliness' },
  env_handling_depth: { displayLabel: 'Environment handling depth' },
  rls_policy_count: { displayLabel: 'RLS policy count' },
  tenant_scope_ratio: { displayLabel: 'Tenant-scoped schema ratio' },
  crypto_comparison_hygiene: { displayLabel: 'Crypto comparison hygiene' },
  prod_readiness_primitives: { displayLabel: 'Production-readiness basic checks' },
  prod_workflow_depth: {
    displayLabel: 'Production workflow depth (automated build/test/release pipeline)',
  },
  observability_depth: { displayLabel: 'Observability depth' },
  rollback_safety_depth: { displayLabel: 'Rollback and migration-safety depth' },
  dependency_automation_ratio: { displayLabel: 'Dependency automation ratio' },
  pinned_dependency_ratio: { displayLabel: 'Pinned dependency ratio' },
  lockfile_coverage: { displayLabel: 'Lockfile coverage' },
  declared_version_range_ratio: { displayLabel: 'Declared version range ratio' },
  dependency_count_sanity: { displayLabel: 'Dependency count sanity' },
  claim_match_rate: { displayLabel: 'Implementation-to-claim-source file ratio' },
  claim_source_depth: { displayLabel: 'Claim source depth' },
  reconciliation_artifact_depth: { displayLabel: 'Reconciliation artifact depth' },
  pr_trace_primitives: { displayLabel: 'PR trace basic checks' },
  pr_merge_ratio: { displayLabel: 'Recent commits with recognizable PR references' },
  ci_script_depth: { displayLabel: 'CI verification depth' },
  default_branch_ci_depth: {
    displayLabel: 'PR-gate CI workflow count (automated build/test pipeline)',
  },
  audit_artifact_depth: { displayLabel: 'Audit artifact depth' },
  audit_freshness_depth: { displayLabel: 'Audit freshness depth' },
  kill_switch_fail_safe_present: { displayLabel: 'Un-overridable kill-switch present' },
  human_gate_documented: { displayLabel: 'Human gate documented' },
  fail_closed_privilege_check: { displayLabel: 'Fail-closed privilege check present' },
  privilege_escalation_cleanliness: { displayLabel: 'Privilege-escalation cleanliness' },
  protected_path_review_gate: { displayLabel: 'Protected-path review gate' },
} as const;

export type CertificateMetricName = keyof typeof CERTIFICATE_METRIC_REGISTRY;

// Reader-facing copy. Detector-produced component names are carried as optional presentation
// metadata in WitanReport so a persisted certificate can still name what was present and missing.
// None of this copy participates in metric values, weights, scores, or calibrated statuses.
export const CERTIFICATE_GLOSSARY: readonly CertificateGlossaryEntry[] = [
  {
    key: 'labels',
    term: 'labels / why the labels differ',
    definition:
      'Three labels can appear on one line because they answer three different questions. Finding severity describes how serious one issue is. The dimension band summarizes the criterion evidence. The numeric band comes from the weighted score.',
    metricNames: [],
  },
  {
    key: 'capped',
    term: 'capped',
    definition:
      'Credit stops increasing after the maximum defined by the scoring rubric, even when the raw count is higher. Caps are fixed per rubric version because they are part of what was calibrated. Extra volume therefore cannot outweigh the rest of the rubric.',
    metricNames: [],
  },
  {
    key: 'test-to-source-file-ratio',
    term: 'Test-to-source file ratio',
    definition:
      'The number of detected test files compared with detected source files. A larger implementation surface needs a correspondingly visible test surface.',
    metricNames: ['test_to_source_ratio'],
  },
  {
    key: 'static-coverage',
    term: 'Static coverage percentage',
    definition:
      'A percentage read from a coverage report or threshold that the repository itself publishes. Cejel does not run the repository\'s tests. The scoring rubric defines how much credit the published percentage receives. When no percentage above 0 is published, the rubric scores this metric as 0 of 100.',
    metricNames: ['coverage_percent'],
  },
  {
    key: 'verification-script',
    term: 'Verification script ratio',
    definition:
      'A capped scoring input that adds one for each detected test, coverage, lint, or type-check command and one for each detected test-runner configuration file. The raw count is capped at four for scoring. Build is not measured by this metric.',
    metricNames: ['verification_script_ratio'],
  },
  {
    key: 'non-hollow',
    term: 'Non-hollow test share',
    definition: 'test files that actually assert something rather than being empty or skipped',
    metricNames: ['non_hollow_test_share'],
  },
  {
    key: 'secrets',
    term: 'Secret cleanliness',
    definition:
      'A binary result. Clean means the static repository-tree and reachable-history scan produced no critical secret finding. It is not a count of files containing secrets.',
    metricNames: ['secret_cleanliness'],
  },
  {
    key: 'environment-handling-depth',
    term: 'Environment handling depth',
    definition:
      'A count of three named practices: an environment template file, a .gitignore rule for environment files, and environment reads in implementation code in a supported language.',
    metricNames: ['env_handling_depth'],
  },
  {
    key: 'rls-policy-count',
    term: 'RLS policy count',
    definition:
      'A selected-rubric static count of row-level-security markers. The calibrated detector counts CREATE POLICY, ENABLE ROW LEVEL SECURITY, and FORCE ROW LEVEL SECURITY matches. Prospective native-RLS detection counts repository-native CREATE POLICY definitions.',
    metricNames: ['rls_policy_count'],
  },
  {
    key: 'tenant-scoped-schema-ratio',
    term: 'Tenant-scoped schema ratio',
    definition:
      'The share of detected data-layer or migration files carrying the selected rubric\'s tenant-scope marker. Prospective native-RLS detection instead uses repository-native scoped storage files. It is a file-level static proxy, not a table-by-table proof.',
    metricNames: ['tenant_scope_ratio'],
  },
  {
    key: 'crypto-comparison-hygiene',
    term: 'Crypto comparison hygiene',
    definition:
      'A conditional binary result shown only when production code exposes a signing, HMAC, or secret-comparison surface. Clean means no detected plain-equality secret comparison or non-canonical JSON signing pattern. Detected constant-time comparison and canonical serialization are positive evidence, but the metric does not require both when only one relevant surface exists.',
    metricNames: ['crypto_comparison_hygiene'],
  },
  {
    key: 'production-readiness-basic-checks',
    term: 'Production-readiness basic checks',
    definition:
      'A count of six named checks: a build or type-check command, a CI workflow, deployment configuration, an environment template, a health or readiness signal, and an error boundary. In the calibrated rubric the health or readiness signal is credited only for a dedicated health or readiness file (such as health.ts or readiness.ts), a Dockerfile HEALTHCHECK, or Kubernetes liveness or readiness probes. A health route declared inline in an application file does not count there. The prospective witan-rubric-v25 and witan-rubric-v26 also credit such an inline route.',
    metricNames: ['prod_readiness_primitives'],
  },
  {
    key: 'pr-trace-basic-checks',
    term: 'PR trace basic checks',
    definition:
      'A capped scoring input that counts detected CI workflow files, a pull-request template, and a review-gate record such as CODEOWNERS or branch-protection documentation. The raw count is capped at two for scoring. Under the prospective witan-rubric-v27, a CI workflow file is not counted when Cejel reads every step as only checking out, printing text or doing nothing, or, for a workflow with no pull-request trigger, as only uploading an already-built artifact. Cejel makes either reading only when the runs-on value of every job names a documented GitHub-hosted Ubuntu or macOS runner label. Such a file was not shown to run a check, which is not a finding that it runs none.',
    metricNames: ['pr_trace_primitives'],
  },
  {
    key: 'workflow-depth',
    term: 'Production workflow depth (automated build/test/release pipeline)',
    definition:
      'The number of detected CI workflow files plus deployment-configuration files, capped at six for scoring. It counts files, not team policies or distinct pipeline stages.',
    metricNames: ['prod_workflow_depth'],
  },
  {
    key: 'observability-depth',
    term: 'Observability depth',
    definition:
      'The number of implementation files containing a recognized logging, metrics, tracing, or error-reporting marker, capped at four for scoring.',
    metricNames: ['observability_depth'],
  },
  {
    key: 'rollback-and-migration-safety-depth',
    term: 'Rollback and migration-safety depth',
    definition:
      'The number of files under recognized documentation, migration, or script paths containing a rollback, reversal, undo, or migration-safety marker, capped at four for scoring.',
    metricNames: ['rollback_safety_depth'],
  },
  {
    key: 'dependency-automation-ratio',
    term: 'Dependency automation ratio',
    definition:
      'The share of expected automated dependency-update and audit controls that are present. Stale or vulnerable packages otherwise depend on manual discovery.',
    metricNames: ['dependency_automation_ratio'],
  },
  {
    key: 'pinned-dependency-ratio',
    term: 'Pinned dependency ratio',
    definition:
      'The share of application dependencies fixed to exact versions. Exact inputs make deployed builds more reproducible.',
    metricNames: ['pinned_dependency_ratio'],
  },
  {
    key: 'lockfile-coverage',
    term: 'Lockfile coverage',
    definition:
      'A binary check for at least one detected lockfile in the scanned package or its covering monorepo root. It does not compare each manifest with a separate lockfile.',
    metricNames: ['lockfile_coverage'],
  },
  {
    key: 'declared-version-range-ratio',
    term: 'Declared version range ratio',
    definition:
      'For a library or CLI, the share of detected dependency specifications carrying any explicit constraint, including an exact version or a compatible range. Bare names, *, latest, and x do not count.',
    metricNames: ['declared_version_range_ratio'],
  },
  {
    key: 'dependency-count-sanity',
    term: 'Dependency count sanity',
    definition:
      'A low-weight library/CLI metric with full credit through 120 detected dependency specifications across manifests, then linearly declining to zero over the next 240.',
    metricNames: ['dependency_count_sanity'],
  },
  {
    key: 'claim-match-rate',
    term: 'Implementation-to-claim-source file ratio',
    definition:
      'A bounded file-count ratio: detected implementation-file count divided by that count plus detected headline claim-source document count. It does not verify whether individual prose claims are true.',
    metricNames: ['claim_match_rate'],
  },
  {
    key: 'claim-source-depth',
    term: 'Claim source depth',
    definition:
      'The number of detected README or headline claim-source documents, capped at four for scoring. It measures visible document depth, not the truth or specificity of their prose.',
    metricNames: ['claim_source_depth'],
  },
  {
    key: 'reconciliation-artifact-depth',
    term: 'Reconciliation artifact depth',
    definition:
      'The number of detected dedicated claim-reality reconciliation artifacts, capped at three for scoring.',
    metricNames: ['reconciliation_artifact_depth'],
  },
  {
    key: 'recent-pr-merge-ratio',
    term: 'Recent commits with recognizable PR references',
    definition:
      'Among up to 12 recent local commit subjects, the share containing “merge pull request”, “pull request”, or a #number reference. A zero means no recognizable reference was found, not that Cejel detected a merge without a PR. When history is empty or unavailable, scoring conservatively uses a denominator of one.',
    metricNames: ['pr_merge_ratio'],
  },
  {
    key: 'ci-verification-depth',
    term: 'CI verification depth',
    definition:
      'A capped scoring input that adds package-script and CI-command detections separately for test, lint, type-check, and build. The same category can therefore contribute once as a package script and once in CI. The raw count is capped at four for scoring.',
    metricNames: ['ci_script_depth'],
  },
  {
    key: 'pr-gate-ci-workflow-count',
    term: 'PR-gate CI workflow count (automated build/test pipeline)',
    definition:
      'The number of detected CI workflow files configured for pull requests or the main or master branch, including a covering monorepo-root workflow, capped at four for scoring. Under the prospective witan-rubric-v27, a workflow file is not counted when Cejel reads every step as only checking out, printing text or doing nothing, or, for a workflow with no pull-request trigger, as only uploading an already-built artifact. Cejel makes either reading only when the runs-on value of every job names a documented GitHub-hosted Ubuntu or macOS runner label. Such a file was not shown to run a check, which is not a finding that it runs none. Under the same rubric, a workflow file with no pull-request trigger is also not counted, by this metric or by CI verification depth, when a step publishes, releases or deploys (a registry publish or upload, a release, an image push or a deploy command or action) on every run its triggers start, whatever else it runs, including through a job that calls a reusable workflow in the same repository. An if condition is a gate only when it can be false under the workflow\'s own triggers in the repository itself (a check of the repository\'s own name or owner guards forks, not runs), and a continue-on-error setting keeps the file counted. Cejel reads a publishing action on any runner, and a publish command only on the same runner labels, with no shell setting other than bash.',
    metricNames: ['default_branch_ci_depth'],
  },
  {
    key: 'audit-artifact-depth',
    term: 'Audit artifact depth',
    definition:
      'The number of files whose paths match recognized changelog, audit, incident, status, runbook, provenance, release-note, or security-policy forms, capped at three for scoring.',
    metricNames: ['audit_artifact_depth'],
  },
  {
    key: 'audit-freshness-depth',
    term: 'Audit freshness depth',
    definition:
      'The share of detected audit-artifact files containing recent, latest, or current, or the applicable reference year. The calibrated rubric uses the scan year. Prospective v19 uses the scanned HEAD committer year when available. This is a text-marker proxy, not a file-history age check.',
    metricNames: ['audit_freshness_depth'],
  },
  {
    key: 'un-overridable-kill-switch',
    term: 'Un-overridable kill-switch present',
    definition:
      'A positive-only binary check for a named governance or safety toggle whose falsy state immediately returns or throws before lower-priority configuration can proceed. The metric is omitted when no such pattern is detected.',
    metricNames: ['kill_switch_fail_safe_present'],
  },
  {
    key: 'human-gate-documented',
    term: 'Human gate documented',
    definition:
      'A binary check for documentation saying privileged or credentialed operations are human-executed or human-gated and never agent-run. It is scored only when a privileged-operation-shaped surface exists.',
    metricNames: ['human_gate_documented'],
  },
  {
    key: 'fail-closed-privilege-check',
    term: 'Fail-closed privilege check present',
    definition:
      'A binary check for implementation code that checks role membership and fails closed before setting or elevating a role. It is scored only when a privileged-operation-shaped surface exists.',
    metricNames: ['fail_closed_privilege_check'],
  },
  {
    key: 'privilege-escalation-cleanliness',
    term: 'Privilege-escalation cleanliness',
    definition:
      'A binary result. Clean means the selected rubric detected no ungated production privilege-escalation pattern. The calibrated detector checks executed role-membership grants and SUPERUSER escalation. Prospective v21 also checks authored administrative SQL and direct database-driver literals for administrative role grants and schema-wide table grants. Tests and fixtures are excluded from the metric.',
    metricNames: ['privilege_escalation_cleanliness'],
  },
  {
    key: 'protected-path-review-gate',
    term: 'Protected-path review gate',
    definition:
      'A binary check for a CODEOWNERS file in a location GitHub reads (the repository root, .github/ or docs/), or a document stating a required-review or branch-protection policy. A changelog, an experiment or calibration record, a review note or a report does not count. This is the repository-visible proxy for human review of sensitive-path changes.',
    metricNames: ['protected_path_review_gate'],
  },
] as const;

// The PR-gate CI count's definition on a witan-rubric-v27 certificate only (#517 correction,
// operator's ruling of 1 November 2026): a publishing workflow that runs a check before every
// publish is counted. Every other rubric's certificate keeps CERTIFICATE_GLOSSARY's sentence, so its
// text stays byte-identical (second pass on #620, item H). The fourth pass (#627, #628) adds the
// known-runner and environment conditions; the fifth pass (review of #640) states them as what the
// reader reads, adds the lint form and the container, and says that this is no proof the check can fail.
// The sixth pass (review of #645) adds a command written as a path, a Makefile assignment and where a
// tsc build writes. The seventh pass (#641, #647) adds the justfile, tox and script-alias readings,
// the runner flag list and the Python module rule; its item F, the flag values and the project install;
// the review of #657, ctest, argument files and the modules a python -m run imports. The 13 Nov
// publishing-gate rulings (refs #517) add the environment gate and the citation of each uncounted file;
// the 19 Nov change (refs #600) cites every workflow file read, counted ones first. The 19 Nov rulings
// on #748 add the housekeeping and nested-file readings and the publishing workflow kept for this
// metric where pull-request CI runs tests and lint.
const V27_PR_GATE_CI_WORKFLOW_COUNT_DEFINITION =
  'The number of detected CI workflow files configured for pull requests or the main or master branch, including a covering monorepo-root workflow, capped at four for scoring. Under the prospective witan-rubric-v27, a workflow file is not counted when Cejel reads every step as only checking out, printing text or doing nothing, or, for a workflow with no pull-request trigger, as only uploading an already-built artifact. Cejel makes either reading only when the runs-on value of every job names a documented GitHub-hosted Ubuntu or macOS runner label. Such a file was not shown to run a check, which is not a finding that it runs none. Under the same rubric, a workflow file with no pull-request trigger is also not counted, by this metric or by CI verification depth, when a step publishes, releases or deploys (a registry publish or upload, a release, an image push or a deploy command or action) on every run its triggers start, including through a job that calls a reusable workflow in the same repository, unless a check (a test, lint, type-check or verifying-build command whose failure stops the job) runs before every publish step, in the publishing job or in a job it needs. It is counted too when every job that publishes on every run, in the workflow or in a reusable workflow in the same repository that it calls, declares a job-level environment whose name is not an expression: Cejel credits that declaration as a deployment gate, and cannot read offline the protection rules the environment sets. Such a publishing workflow file that targets the main or master branch is still counted by this metric, though not by CI verification depth, when another counted workflow file with a pull-request trigger runs both a test and a lint command. Under the same rubric, a workflow file is not counted when every step only checks out, prints, or labels, comments on or closes issues and pull requests (through actions/labeler, actions/stale, actions/first-interaction or a GitHub CLI comment or label command with inert arguments), or when the file is in a subfolder of .github/workflows, which GitHub does not run. Each workflow file read, up to 16, is cited in the criterion\'s evidence, the counted ones first: a counted file at the line that earned its credit, with what it earned, and a file not counted at the line that decided it, with why. Cejel reads a check before a publish only when it can read every step, the file holds no YAML escape and writes every other key and value plainly, nothing but setup runs before the check, no if condition uses a status-check function other than a plain success(), and no job needs itself or is part of a needs cycle. It also requires that the check command is not written as a path (such as ./ruff), that a test script, make target, justfile recipe, tox environment, or pdm, hatch or pipenv script the check runs reaches a test runner from a fixed list (no other task runner, such as nox, pre-commit, turbo, gradle, mvn, bazel or ctest, is read) with no project installed first by tox or hatch, that the runner or check carries only flags, and flag values, from a fixed list known to keep it failing, and no argument file, that a runner run as a Python module (python -m) has no module of its name, or of a module it or the standard library imports, in the repository where Python would import it first, that a Makefile it runs assigns no variable, that a tsc build before it writes only into a new directory outside node_modules, that a lint or format command is written in a form that fails on a finding, that every environment key it reads on the check\'s path (in env: mappings, in an assignment on a command\'s line, or written to GITHUB_ENV) is one from a fixed list of keys that do not choose what runs, that no earlier step writes to GITHUB_PATH, and that the job runs in no container and has no service container that sets env:. That is what Cejel reads, not a proof that the check can fail: it does not read a test runner\'s or linter\'s own configuration. An if condition is a gate only when it can be false under the workflow\'s own triggers in the repository itself (a check of the repository\'s own name or owner guards forks, not runs), and a continue-on-error setting keeps the file counted. Cejel reads a publishing action on any runner, and a publish command only on the same runner labels, with no shell setting other than bash.';

// The non-hollow share's definition on a witan-rubric-v27 certificate only
// (goal_cejel_v27_a1_restore_proof_and_hookwrapper_2026-11-02, #634 item E): how A1's note writes
// the paths it names, and what a pytest collection hook it names as not read means; and, from
// goal_cejel_v27_a1_restore_proof_v2_2026-11-02 item E, that a deselect-everything or
// skip-everything hook reaches files outside its directory; and, from
// goal_cejel_v27_a1_pytest_runs_and_config_2026-11-02 items A and E, what a pytest run named as not
// read means and that settings and runs carry evidence pointers too. Every other
// rubric's certificate keeps CERTIFICATE_GLOSSARY's sentence, so its text stays byte-identical.
const V27_NON_HOLLOW_TEST_SHARE_DEFINITION =
  'test files that actually assert something rather than being empty or skipped. Under the prospective witan-rubric-v27, A1\'s note names each file a v27 rule rates hollow, and each pytest collection hook it did not read (as "hook not read", with the reason and the conftest.py\'s path: it could prove neither that the hook leaves no test to run nor that it puts the collected tests back, so no file was rated hollow for it), and each pytest run whose arguments or directory it could not read from the repository (as "pytest run not read", with the reason and the file: any option may be in force for it, so no file it may collect is rated hollow). A collection hook that removes or skips every test is applied to every test file a pytest run that loads it collects, inside its directory and outside it, since pytest calls it with every collected test. A path that holds a comma or semicolon followed by a space, a space followed by an opening parenthesis, a backtick or a double quote is written in double quotes, with each backslash and double quote in it preceded by a backslash; any other path is written as it is. The evidence cites the first eight files rated hollow, and the first eight hooks, pytest settings and runs the note names where a rule was not applied (each at the line that holds it), and the note says how many it names beyond those carry no evidence pointer.';

/** `entry` as a certificate under `rubricVersion` shows it: only v27 words two entries differently. */
export function glossaryEntryForRubric(
  entry: CertificateGlossaryEntry,
  rubricVersion: string | undefined,
): CertificateGlossaryEntry {
  if ((entry.key !== 'pr-gate-ci-workflow-count' && entry.key !== 'non-hollow') || rubricVersion === undefined) return entry;
  if (!usesV27FalseAssuranceGate(rubricVersion)) return entry;
  return {
    ...entry,
    definition: entry.key === 'non-hollow' ? V27_NON_HOLLOW_TEST_SHARE_DEFINITION : V27_PR_GATE_CI_WORKFLOW_COUNT_DEFINITION,
  };
}

const GLOSSARY_BY_METRIC = new Map(
  CERTIFICATE_GLOSSARY.flatMap((entry) =>
    entry.metricNames.map((metricName) => [metricName, entry] as const),
  ),
);

export function glossaryEntryForMetric(metric: WitanCriterionMetric, rubricVersion?: string): CertificateGlossaryEntry {
  const curated = GLOSSARY_BY_METRIC.get(metric.name);
  if (curated) return glossaryEntryForRubric(curated, rubricVersion);
  return {
    key: `metric-${metric.name.replace(/[^a-z0-9-]+/gi, '-').toLowerCase()}`,
    term: formatCertificateMetricLabel(metric),
    definition: metric.description
      ? `${metric.description} This measurement contributes to the criterion score.`
      : 'A measured input to this criterion. This measurement contributes to the criterion score.',
    metricNames: [metric.name],
  };
}

export function formatCertificateMetricLabel(metric: WitanCriterionMetric): string {
  return (
    CERTIFICATE_METRIC_REGISTRY[metric.name as CertificateMetricName]?.displayLabel ?? metric.label
  );
}

// Rounds every metric's applied share in a criterion to a whole percent using the
// largest-remainder method, so the displayed weights for a criterion always sum to exactly
// 100 — independently rounding each metric's share with Math.round() can under- or overshoot
// 100 (three equal-weight metrics each rounding to 33% reads as 99%, which a reader auditing
// the certificate could reasonably mistake for a scoring error rather than a rounding artifact).
export function formatCertificateMetricAppliedWeightPercent(
  criterion: WitanCriterionScore,
  metric: WitanCriterionMetric,
): number {
  const metrics = criterion.metrics;
  const index = metrics.indexOf(metric);
  if (index === -1) {
    throw new Error(
      'formatCertificateMetricAppliedWeightPercent: metric does not belong to criterion.metrics',
    );
  }

  // New reports carry the scorer's exact applied share. For reports issued before format 1.4,
  // derive the same data through the scoring helper rather than keeping a second formula here.
  const appliedMetrics = metrics.every((candidate) => candidate.appliedWeightShare !== undefined)
    ? metrics
    : withAppliedWeightShares(metrics);

  const shares = appliedMetrics.map((m, i) => {
    const raw = (m.appliedWeightShare ?? 0) * 100;
    const floor = Math.floor(raw);
    return { i, floor, fraction: raw - floor };
  });
  const flooredTotal = shares.reduce((sum, s) => sum + s.floor, 0);
  const byLargestRemainder = [...shares].sort((a, b) => b.fraction - a.fraction);

  const result = new Map(shares.map((s) => [s.i, s.floor]));
  let remainder = Math.round(100 - flooredTotal);
  for (const s of byLargestRemainder) {
    if (remainder <= 0) break;
    result.set(s.i, (result.get(s.i) ?? s.floor) + 1);
    remainder -= 1;
  }
  return result.get(index) ?? 0;
}

export function glossaryEntriesForReport(report: WitanReport): readonly CertificateGlossaryEntry[] {
  const entries = new Map(
    CERTIFICATE_GLOSSARY.map((entry) => [entry.key, glossaryEntryForRubric(entry, report.rubricVersion)] as const),
  );
  for (const metric of report.criteria.flatMap((criterion) => criterion.metrics)) {
    const entry = glossaryEntryForMetric(metric, report.rubricVersion);
    entries.set(entry.key, entry);
  }
  return [...entries.values()];
}

export function isCoverageNotMeasured(
  criterion: WitanCriterionScore,
  metric: WitanCriterionMetric,
): boolean {
  if (metric.name !== 'coverage_percent' || metric.value !== 0) return false;
  return ![
    ...criterion.evidence,
    ...criterion.findings.map((finding) => finding.evidence),
  ].some((evidence) => evidence.kind === 'coverage');
}

// The scanner records coverage_percent as 0 both when no coverage report or threshold states a
// percentage and when one states exactly 0; report.json does not tell the two apart. So with
// coverage configuration present, a 0 is described as "no published coverage percentage above 0",
// which is true in both cases. It is never printed as "0/100 percent", which a reader takes to
// mean the repository measured 0% coverage. Presentation only: the metric value stays 0 and scores
// exactly as before (goal_cejel_certificate_first_reader_legibility_2026-10-06).
export function isCoveragePercentageUnpublished(
  criterion: WitanCriterionScore,
  metric: WitanCriterionMetric,
): boolean {
  return (
    metric.name === 'coverage_percent' &&
    metric.value === 0 &&
    !isCoverageNotMeasured(criterion, metric)
  );
}

function labelAlreadyStatesUnit(label: string, unit: string | undefined): boolean {
  if (!unit) return false;
  const escapedUnit = unit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[\\s-])${escapedUnit}$`, 'i').test(label.trim());
}

const BINARY_METRIC_COPY: Readonly<
  Partial<Record<CertificateMetricName, { positive: string; negative: string }>>
> = {
  secret_cleanliness: {
    positive: 'clean — no critical secret findings detected',
    negative: 'not clean — one or more critical secret findings detected',
  },
  crypto_comparison_hygiene: {
    positive: 'clean — no insecure comparison or serialization pattern detected',
    negative: 'not clean — an insecure comparison or serialization pattern was detected',
  },
  lockfile_coverage: {
    positive: 'present — at least one covering lockfile detected',
    negative: 'missing — no covering lockfile detected',
  },
  kill_switch_fail_safe_present: {
    positive: 'present — a fail-closed safety toggle was detected',
    negative: 'missing — no fail-closed safety toggle detected',
  },
  human_gate_documented: {
    positive: 'present — privileged operations are documented as human-executed or gated',
    negative: 'missing — no human-gate documentation detected',
  },
  fail_closed_privilege_check: {
    positive: 'present — role membership is checked fail-closed before elevation',
    negative: 'missing — no fail-closed pre-elevation role check detected',
  },
  privilege_escalation_cleanliness: {
    positive: 'clean — no ungated production privilege-escalation pattern detected',
    negative: 'not clean — an ungated production privilege-escalation pattern was detected',
  },
  protected_path_review_gate: {
    positive: 'present — CODEOWNERS or a documented required-review policy was detected',
    negative: 'missing — no CODEOWNERS file in a location GitHub reads, and no documented required-review or branch-protection policy detected',
  },
};

const CONDITIONAL_METRIC_COPY: Readonly<Partial<Record<CertificateMetricName, string>>> = {
  crypto_comparison_hygiene: 'scored because a signing, HMAC, or secret-comparison surface was detected',
  rls_policy_count: 'scored because a multi-tenant data surface was detected',
  tenant_scope_ratio: 'scored because a multi-tenant data surface was detected',
  human_gate_documented: 'scored because a privileged-operation-shaped surface was detected',
  fail_closed_privilege_check: 'scored because a privileged-operation-shaped surface was detected',
  kill_switch_fail_safe_present:
    'shown because a fail-closed kill switch was detected; this positive-only metric is omitted when absent',
};

function appendMetricCondition(metric: WitanCriterionMetric, value: string): string {
  const condition =
    metric.presentation?.condition ??
    CONDITIONAL_METRIC_COPY[metric.name as CertificateMetricName];
  return condition ? `${value}; ${condition}` : value;
}

function formatEnumerableMetric(metric: WitanCriterionMetric): string | null {
  const components = metric.presentation?.components;
  if (!components || metric.max === undefined) return null;
  const present = components
    .filter((component) => component.count > 0)
    .map((component) =>
      component.count === 1 ? component.label : `${component.label} (${component.count} detected)`,
    );
  const missing = components
    .filter((component) => component.count === 0)
    .map((component) => component.label);
  const value =
    metric.kind === 'saturating_count' && metric.value > metric.max
      ? `${formatMetricNumber(metric.max)}/${formatMetricNumber(metric.max)} (capped; ${formatMetricNumber(metric.value)} raw)`
      : `${formatMetricNumber(metric.value)}/${formatMetricNumber(metric.max)}`;
  return `${value} — present: ${present.length > 0 ? present.join(', ') : 'none'}; missing: ${missing.length > 0 ? missing.join(', ') : 'none'}`;
}

export function formatCertificateMetricValue(
  criterion: WitanCriterionScore,
  metric: WitanCriterionMetric,
): string {
  if (isCoverageNotMeasured(criterion, metric)) {
    return 'no coverage report or threshold found, so there is no percentage to read (Cejel does not run tests); the rubric scores this as 0 of 100';
  }
  if (isCoveragePercentageUnpublished(criterion, metric)) {
    return 'coverage configuration found, but no published coverage percentage above 0 (Cejel reads published reports and thresholds and does not run tests); the rubric scores this as 0 of 100';
  }
  if (metric.name === 'test_to_source_ratio' && metric.max !== undefined) {
    const tests = formatMetricNumber(metric.value);
    const sources = formatMetricNumber(metric.max);
    const comparison = `${tests} test file${metric.value === 1 ? '' : 's'} / ${sources} source file${metric.max === 1 ? '' : 's'}`;
    return appendMetricCondition(
      metric,
      metric.value > metric.max ? `${comparison} (credit capped at parity)` : comparison,
    );
  }
  const binaryCopy = BINARY_METRIC_COPY[metric.name as CertificateMetricName];
  if (binaryCopy && metric.max === 1 && (metric.value === 0 || metric.value === 1)) {
    return appendMetricCondition(metric, metric.value === 1 ? binaryCopy.positive : binaryCopy.negative);
  }
  if (metric.name === 'pr_merge_ratio' && metric.max !== undefined) {
    const value =
      metric.value === 0
        ? `none found in bounded recent commit subjects (scoring value 0/${formatMetricNumber(metric.max)})`
        : `${formatMetricNumber(metric.value)} of ${formatMetricNumber(metric.max)} recent commit subjects contain a recognizable PR reference`;
    return appendMetricCondition(metric, value);
  }
  const enumerable = formatEnumerableMetric(metric);
  if (enumerable) return appendMetricCondition(metric, enumerable);
  // A unit that repeats the trailing word of its own label reads as a typo once concatenated, so
  // suppress it. The basic-check metrics retain their reader-facing "checks" unit for legacy
  // reports that predate component-level presentation data.
  const displayUnit =
    metric.name === 'prod_readiness_primitives' || metric.name === 'pr_trace_primitives'
      ? 'checks'
      : labelAlreadyStatesUnit(formatCertificateMetricLabel(metric), metric.unit)
        ? undefined
        : metric.unit;
  const unit = displayUnit ? ` ${displayUnit}` : '';
  if (metric.max === undefined) {
    return appendMetricCondition(metric, `${formatMetricNumber(metric.value)}${unit}`);
  }
  if (metric.kind === 'saturating_count' && metric.value > metric.max) {
    return appendMetricCondition(
      metric,
      `${formatMetricNumber(metric.max)}${unit} (capped; ${formatMetricNumber(metric.value)} raw)`,
    );
  }
  return appendMetricCondition(
    metric,
    `${formatMetricNumber(metric.value)}/${formatMetricNumber(metric.max)}${unit}`,
  );
}

const NEXT_STEP_FINDING_SEVERITIES = new Set<WitanFinding['severity']>(['critical', 'warning']);
const NEXT_STEP_FINDING_SEVERITY_RANK: Record<WitanFinding['severity'], number> = {
  critical: 0,
  warning: 1,
  info: 2,
};
const MAX_NEXT_STEP_FINDINGS = 3;

interface CriterionFinding {
  criterionId: string;
  finding: WitanFinding;
}

/**
 * Track A4 (ADR-0022): builds the certificate's "what to do next" field from the same
 * gap-detection logic that populates `notEstablished`, reordered so whatever most changes the
 * picture (an unmeasured criterion that could flip the verdict) ranks above a cosmetic gap.
 * Every sentence names an absence — missing evidence, an unmeasured metric, a scan limitation —
 * and never states or implies what score a repository would receive; see the "no score-promise
 * language" guard in certificate-legibility.test.ts.
 */
function buildNextSteps(
  report: WitanReport,
  unmeasured: readonly WitanCriterionScore[],
  notApplicable: readonly WitanCriterionScore[],
  a1: WitanCriterionScore | undefined,
  coverageMetric: WitanCriterionMetric | undefined,
): string[] {
  const steps: string[] = [];

  // Highest priority: a scored dimension with no result recorded can change the verdict outright
  // once measured, unlike a criterion correctly marked not applicable.
  if (unmeasured.length > 0) {
    const ids = unmeasured.map((criterion) => criterion.id).join(', ');
    steps.push(
      `Obtain measurable evidence for ${ids} — ${unmeasured.length === 1 ? 'this scored dimension has' : 'these scored dimensions have'} no recorded result, and could change the verdict.`,
    );
  }

  // Per-finding evidence-absence statements for critical/warning findings, capped so this field
  // stays bounded regardless of how many findings a scan produces — the findings themselves are
  // already itemized in full above (Track A1's findings-first section).
  const criterionFindings: CriterionFinding[] = report.criteria.flatMap((criterion) =>
    criterion.findings
      .filter((finding) => NEXT_STEP_FINDING_SEVERITIES.has(finding.severity))
      .map((finding) => ({ criterionId: criterion.id, finding })),
  );
  const sortedFindings = [...criterionFindings].sort(
    (a, b) =>
      NEXT_STEP_FINDING_SEVERITY_RANK[a.finding.severity] -
      NEXT_STEP_FINDING_SEVERITY_RANK[b.finding.severity],
  );
  for (const { criterionId, finding } of sortedFindings.slice(0, MAX_NEXT_STEP_FINDINGS)) {
    steps.push(
      `Evidence is currently absent for the ${finding.severity} finding on ${criterionId}: obtain independent verification before relying on this criterion.`,
    );
  }
  if (sortedFindings.length > MAX_NEXT_STEP_FINDINGS) {
    steps.push(
      `${sortedFindings.length - MAX_NEXT_STEP_FINDINGS} more critical/warning finding(s) need the same independent verification; see the findings listed above for the complete set.`,
    );
  }

  if (a1 && coverageMetric && isCoverageNotMeasured(a1, coverageMetric)) {
    steps.push(
      "Obtain a coverage report or configured threshold for A1's static coverage metric; none was found, so no percentage was measured.",
    );
  }
  if (a1 && coverageMetric && isCoveragePercentageUnpublished(a1, coverageMetric)) {
    steps.push(
      "Publish a coverage report or threshold for A1's static coverage metric; coverage configuration was found, but no published percentage above 0.",
    );
  }
  if (
    !report.repo.headSha &&
    report.criteria.some((criterion) =>
      criterion.metrics.some((metric) => metric.name === 'pr_merge_ratio'),
    )
  ) {
    steps.push(
      'Restore Git history access so the recent-commit PR-reference proxy has commit subjects to inspect; its scoring zero here is a conservative default, not a detected outcome.',
    );
  }

  // Lower priority: expected/cosmetic once confirmed correct, unlike an unmeasured dimension.
  if (notApplicable.length > 0) {
    const ids = notApplicable.map((criterion) => criterion.id).join(', ');
    steps.push(
      `Confirm ${ids} ${notApplicable.length === 1 ? 'is' : 'are'} correctly marked not applicable to this repository; ${notApplicable.length === 1 ? 'it was' : 'they were'} not examined.`,
    );
  }
  const scanLimitationCount = report.scanLimitations?.length ?? 0;
  if (scanLimitationCount > 0) {
    steps.push(
      `Resolve the ${scanLimitationCount} scan limitation${scanLimitationCount === 1 ? '' : 's'} qualifying the readable evidence, then reproduce the scan.`,
    );
  }
  // Only skip reasons the repository owner can act on get a remedy. An entry excluded by
  // extension is outside what Cejel reads by design; it is stated in notEstablished instead.
  const actionableSkips = actionableSkipReasons(report.contentReadSummary);
  if (actionableSkips.count > 0) {
    steps.push(
      `Resolve the ${actionableSkips.count} content entr${actionableSkips.count === 1 ? 'y' : 'ies'} skipped as ${joinWithOr(actionableSkips.reasons)} (see the itemized reasons in the certificate), then reproduce the scan.`,
    );
  }
  // #519. Not "skipped": under most rubrics the pointer's text was read and scored. Report format
  // 1.6+ only; absent otherwise.
  const lfsPointers = report.contentReadSummary?.byReason.lfsPointer ?? 0;
  if (lfsPointers > 0) {
    steps.push(
      `Fetch the Git LFS content for the ${lfsPointers} file${lfsPointers === 1 ? '' : 's'} whose checkout holds a pointer (git lfs pull), then reproduce the scan.`,
    );
  }

  if (steps.length === 0) {
    steps.push(
      'No unresolved evidence gaps were identified across the categories Cejel tracks; reproduce the scan at the reported revision when one is available before relying on this certificate.',
    );
  }

  return steps;
}

function joinWithConjunction(items: readonly string[], conjunction: 'and' | 'or'): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} ${conjunction} ${items[items.length - 1]}`;
}

function joinWithOr(items: readonly string[]): string {
  return joinWithConjunction(items, 'or');
}

function joinWithAnd(items: readonly string[]): string {
  return joinWithConjunction(items, 'and');
}

// Skip reasons a repository owner can act on, in the order the certificate itemizes them.
// excluded_by_extension is absent on purpose: Cejel does not read those file types at all.
const ACTIONABLE_SKIP_REASONS: ReadonlyArray<{
  key: Exclude<keyof WitanContentReadSummary['byReason'], 'excludedByExtension' | 'lfsPointer'>;
  label: string;
}> = [
  { key: 'unreadable', label: 'unreadable' },
  { key: 'tooLarge', label: 'too large' },
  { key: 'deniedPath', label: 'a denied path' },
  { key: 'nonRegularFile', label: 'not a regular file' },
];

function actionableSkipReasons(summary: WitanContentReadSummary | undefined): {
  count: number;
  reasons: string[];
} {
  if (!summary) return { count: 0, reasons: [] };
  const present = ACTIONABLE_SKIP_REASONS.filter(({ key }) => summary.byReason[key] > 0);
  return {
    count: present.reduce((sum, { key }) => sum + summary.byReason[key], 0),
    reasons: present.map(({ label }) => label),
  };
}

function contentEntries(count: number, singular: string, plural: string): string {
  return `${count} content entr${count === 1 ? `y ${singular}` : `ies ${plural}`}`;
}

/**
 * The per-category measured counts, e.g. "code 2 of 5, process 3 of 6". Every criterion in the
 * report is in the denominator, including those that do not apply, so these are the same numbers
 * the summary box, "What was established" and the low-confidence flag all use.
 */
export function formatMeasuredDimensionCounts(coverage: MeasuredCoverage): string {
  return coverage.byCategory
    .map((entry) => `${shortCategoryLabel(entry.category)} ${entry.measured} of ${entry.total}`)
    .join(', ');
}

function notApplicableCount(report: WitanReport): number {
  return report.criteria.filter((criterion) => criterion.status === 'not_applicable').length;
}

/** "Dimensions measured: code 2 of 5, process 3 of 6. 6 do not apply to this repository." */
export function formatDimensionsMeasuredSentence(report: WitanReport): string {
  const notApplicable = notApplicableCount(report);
  const counts = `Dimensions measured: ${formatMeasuredDimensionCounts(computeMeasuredCoverage(report))}.`;
  return notApplicable > 0 ? `${counts} ${notApplicable} do not apply to this repository.` : counts;
}

/**
 * Names exactly which counts set the display-only low-confidence flag (coverage.ts), or returns
 * undefined when the flag is not set. The flag counts dimensions that do not apply as not
 * measured, so a repository can be "low confidence" while every dimension that applies was
 * measured; the sentence says so rather than leave the two statements to contradict each other.
 */
export function formatLowConfidenceSentence(report: WitanReport): string | undefined {
  const coverage = computeMeasuredCoverage(report);
  if (!coverage.lowConfidence) return undefined;
  const isLow = (counts: { measured: number; total: number }) =>
    counts.total > 0 && counts.measured / counts.total < LOW_CONFIDENCE_COVERAGE_THRESHOLD;
  const parts = [
    ...coverage.byCategory
      .filter(isLow)
      .map((entry) => `${shortCategoryLabel(entry.category)} (${entry.measured} of ${entry.total})`),
    ...(isLow(coverage.overall)
      ? [`overall (${coverage.overall.measured} of ${coverage.overall.total})`]
      : []),
  ];
  const sentence = `Low confidence: fewer than half of the ${joinWithAnd(parts)} dimensions were measured.`;
  return notApplicableCount(report) > 0
    ? `${sentence} Dimensions that do not apply count as not measured here.`
    : sentence;
}

const SCORED_VERDICT_LABELS: Readonly<Record<WitanScoredVerdict, string>> = {
  verified: 'Verified',
  conditional: 'Conditional',
  at_risk: 'At risk',
  unverified: 'Unverified',
};

/**
 * v27 freeze change F1, second pass (operator decision 2026-10-28, option C): the one sentence
 * printed beside the verdict when report.verdictCap says the A2 cap lowered it. Undefined otherwise.
 */
export function formatVerdictCapSentence(report: WitanReport): string | undefined {
  if (report.verdict === 'insufficient_source' || !report.verdictCap) return undefined;
  const cap = report.verdictCap;
  return (
    `Verdict capped at ${SCORED_VERDICT_LABELS[report.verdict]} (${SCORED_VERDICT_LABELS[cap.uncappedVerdict]} from the overall score alone): ` +
    `${cap.criterionId} could not read the commit history of this shallow clone and is left out of the overall score, ` +
    `which counting ${cap.criterionId} as 0 would be ${cap.scoreWithAbstentionAsZero.toFixed(1)}; ` +
    're-scan a full clone (for actions/checkout, set fetch-depth: 0).'
  );
}

const SCORED_VERDICT_BANDS: Record<'conditional' | 'at_risk' | 'unverified', { label: string; band: string }> = {
  conditional: { label: 'Conditional', band: '2.5 up to 3.5' },
  at_risk: { label: 'At risk', band: '1.5 up to 2.5' },
  unverified: { label: 'Unverified', band: 'below 1.5' },
};
const MAX_LOWEST_DIMENSIONS = 3;

/**
 * For a scored, non-Verified verdict with no critical or warning finding, says that the verdict
 * comes from the overall score's band (witanVerdictForScore) and names the lowest-scoring measured
 * dimensions, so a reader does not hunt for a finding that does not exist. Dimensions already in
 * the Verified band are left out of the ranking. Returns undefined otherwise.
 */
export function buildVerdictExplanation(report: WitanReport): string | undefined {
  if (report.verdict === 'insufficient_source' || report.verdict === 'verified') return undefined;
  if (report.overallScore === null) return undefined;
  // A capped verdict does not come from the overall score's band; formatVerdictCapSentence says where.
  if (report.verdictCap) return undefined;
  const hasCriticalOrWarning = report.criteria.some((criterion) =>
    criterion.findings.some((finding) => finding.severity === 'critical' || finding.severity === 'warning'),
  );
  if (hasCriticalOrWarning) return undefined;
  const { label, band } = SCORED_VERDICT_BANDS[report.verdict];
  const lowest = report.criteria
    .map((criterion, index) => ({ criterion, index }))
    .filter(
      ({ criterion }) =>
        isMeasuredCriterionStatus(criterion.status) &&
        witanVerdictForScore(criterion.score) !== 'verified',
    )
    .sort((a, b) => a.criterion.score - b.criterion.score || a.index - b.index)
    .slice(0, MAX_LOWEST_DIMENSIONS)
    .map(({ criterion }) => `${criterion.id} (${criterion.score.toFixed(1)})`);
  const verdictSentence = `The ${label} verdict comes from the overall score of ${report.overallScore.toFixed(1)} out of 4.0, which is in the ${label} band (${band}). No finding set it.`;
  if (lowest.length === 0) return verdictSentence;
  return lowest.length === 1
    ? `${verdictSentence} The measured dimension scoring lowest is ${lowest[0]}.`
    : `${verdictSentence} The measured dimensions scoring lowest are ${joinWithAnd(lowest)}.`;
}

// A withheld file that touched no signal is indistinguishable, from the certificate alone, from a
// disclosure that simply failed to print — unless the withheld-path state is itself a statement on
// every certificate (goal_cejel_withheld_paths_always_disclosed_2026-09-22). report.withheldPaths
// (report format 1.3+) makes that statement possible; this renders it as exactly one of four
// sentences. `undefined` (a report produced before the field existed) prints nothing new here —
// absence of the field is not evidence either way, so this never fabricates a claim about it.
const WITHHELD_PATH_READ_FAILURE_REASONS: ReadonlySet<WitanWithheldPath['reason']> = new Set([
  'unreadable',
  'denied_path',
]);

const WITHHELD_PATH_REASON_LABELS: Record<WitanWithheldPath['reason'], string> = {
  too_large: 'too large',
  non_regular_file: 'not a regular file',
  unreadable: 'unreadable',
  denied_path: 'denied path',
  excluded_by_extension: 'excluded by extension',
  // Never a withheld-path reason today (an LFS pointer is read, not withheld); the map is total.
  lfs_pointer: 'a Git LFS pointer',
};

function describeWithheldReasons(entries: readonly WitanWithheldPath[]): string {
  return [...new Set(entries.map((entry) => WITHHELD_PATH_REASON_LABELS[entry.reason]))]
    .sort()
    .join(', ');
}

function buildWithheldPathsGapSentence(report: WitanReport): string | undefined {
  const withheldPaths = report.withheldPaths;
  if (withheldPaths === undefined) return undefined;
  // #612: a withheld path over the report's path limit is left out of withheldPaths and stated in
  // a criterion's disclosures or notes. The count here is then of the listed entries only, and the
  // "nothing withheld" sentence would be false, so it is not said.
  const unlisted = statesUnlistedWithheldPaths(report.criteria);
  if (withheldPaths.length === 0) {
    return unlisted
      ? "Content was withheld at a path longer than the report's 700-character path limit; withheldPaths does not list it, and a criterion's disclosures or notes say how much."
      : 'No content was withheld from any signal.';
  }
  const count = withheldPaths.length;
  const listed = unlisted ? 'listed ' : '';
  const entryWord = count === 1 ? `${listed}content entry was` : `${listed}content entries were`;
  const pronoun = count === 1 ? 'it' : 'them';
  const reasonLabel = describeWithheldReasons(withheldPaths);
  const intersecting = withheldPaths.filter((entry) => entry.signalsAdmitting.length > 0);
  if (intersecting.length === 0) {
    return (
      `${count} ${entryWord} withheld (${reasonLabel}); no signal that would have read ${pronoun} ` +
      `selected ${pronoun}, so no result depends on ${pronoun}.`
    );
  }
  const signals = [...new Set(intersecting.flatMap((entry) => entry.signalsAdmitting))].sort();
  const signalList = signals.join(', ');
  const actedOn = intersecting.some((entry) => entry.actedOn);
  if (actedOn) {
    const qualifier = intersecting.every((entry) => !WITHHELD_PATH_READ_FAILURE_REASONS.has(entry.reason))
      ? 'a disclosed coverage limit, not a read failure'
      : 'content Cejel could not read';
    return (
      `${count} ${entryWord} withheld (${reasonLabel}); ${signalList} abstained on ${pronoun} ` +
      `rather than assert an absence — ${qualifier}.`
    );
  }
  const reportsOnWhatItRead =
    signals.length === 1
      ? 'that signal reports on what it read'
      : 'these signals report on what they read';
  return (
    `${count} ${entryWord} withheld (${reasonLabel}); ${signalList} would have read ${pronoun}. ` +
    `Under this rubric ${reportsOnWhatItRead}; the prospective v23 rubric abstains instead.`
  );
}

// v26 items 6 and 8: a finding that abstained because the repository's own bytes do not settle it.
// The collector writes the ruling's exact sentence into that criterion's notes; this lifts it into
// "What was not established". The sentence is matched exactly and only on the criterion that owns
// it, so no other rubric's certificate changes (their notes never carry it).
const SETTLING_EVIDENCE_DISCLOSURES: ReadonlyArray<{ criterionId: string; sentence: string }> = [
  { criterionId: 'A2', sentence: WITAN_A2_TENANT_ISOLATION_UNSETTLED_DISCLOSURE },
  { criterionId: 'A3', sentence: WITAN_A3_BUILD_STEP_UNSETTLED_DISCLOSURE },
  { criterionId: 'A5', sentence: WITAN_A5_RECONCILIATION_UNSETTLED_DISCLOSURE },
];

function settlingEvidenceDisclosures(report: WitanReport): string[] {
  return SETTLING_EVIDENCE_DISCLOSURES.filter(({ criterionId, sentence }) =>
    report.criteria.some(
      (criterion) =>
        criterion.id === criterionId &&
        criterion.status !== 'not_applicable' &&
        criterion.notes?.includes(sentence) === true,
    ),
  ).map(({ sentence }) => sentence);
}

// Every rubric: the A2 disclosure naming credential-shaped values set aside as documentation
// placeholders. Listed whatever A2's status: whether it scored, abstained or was marked not
// applicable, the reader would otherwise see no trace of a value Cejel read and set aside.
function placeholderSetAsideDisclosures(report: WitanReport): string[] {
  return criterionDisclosures(report, 'A2', WITAN_A2_PLACEHOLDER_SET_ASIDE_PREFIX);
}

// Every rubric: the B3 disclosure naming counted PR-gate workflows Cejel did not see run a check.
// Listed only while B3 is scored, since only then does the count show.
function unshownCheckWorkflowDisclosures(report: WitanReport): string[] {
  const b3 = report.criteria.find((criterion) => criterion.id === 'B3');
  if (!b3 || b3.status === 'not_applicable' || b3.status === 'insufficient_data') return [];
  return criterionDisclosures(report, 'B3', WITAN_B3_UNSHOWN_CHECK_PREFIX);
}

// Every rubric: the B3 disclosure naming counted PR-gate workflows in which a failing test command
// is ignored. Listed whenever B3 carries it, as the unshown-check disclosure is and as the plain
// summary lists it, so the two surfaces agree: the sentence is true whatever B3's status.
function ignoredTestFailureDisclosures(report: WitanReport): string[] {
  return criterionDisclosures(report, 'B3', WITAN_B3_IGNORED_TEST_FAILURE_PREFIX);
}

// Every rubric (#556): A2 was marked not applicable while its history evidence was incomplete
// (shallow clone or a failed history read). Listed only while A2 is not applicable, since that is
// the result the sentence qualifies. The sentence is built from Cejel's own words only.
function historyApplicabilityDisclosures(report: WitanReport): string[] {
  const a2 = report.criteria.find((criterion) => criterion.id === 'A2');
  if (!a2 || a2.status !== 'not_applicable') return [];
  return criterionDisclosures(report, 'A2', WITAN_A2_HISTORY_APPLICABILITY_PREFIX);
}

// Prospective v27 (#519 follow-up): A2 or B4 stayed not applicable although it read Git LFS
// pointers, none at a path its applicability checks read for content. Listed only while that
// criterion is not applicable, since that is the result the sentence qualifies.
function lfsPointerNotApplicableDisclosures(report: WitanReport): string[] {
  return ['A2', 'B4'].flatMap((criterionId) => {
    const criterion = report.criteria.find((entry) => entry.id === criterionId);
    if (!criterion || criterion.status !== 'not_applicable') return [];
    return criterionDisclosures(report, criterionId, witanV27LfsPointerNotApplicablePrefix(criterionId));
  });
}

// Prospective v27 (operator ruling of 20 Nov on #753): A3 kept v17's rating although it read Git
// LFS pointers, because every metric that read one is already at its maximum. Prospective v28 (A2
// item F, operator ruling of 9 Dec): A2 kept its rating although it read Git LFS pointers, because
// none is a file A2 reads as content. A scored A2 carries that prefix under v28 alone, so every
// other rubric's list is unchanged. Listed only while the criterion is scored, since that is the
// result the sentence qualifies.
function lfsPointerAtMaximumDisclosures(report: WitanReport): string[] {
  return ['A3', 'A2'].flatMap((criterionId) => {
    const criterion = report.criteria.find((entry) => entry.id === criterionId);
    if (!criterion || criterion.status === 'not_applicable' || criterion.status === 'insufficient_data') return [];
    return criterionDisclosures(report, criterionId, witanV27LfsPointerNotApplicablePrefix(criterionId));
  });
}

// Prospective v27 (#527, #535): the B2 and B3 disclosures naming CI workflows not counted because
// Cejel did not see them run a check, and (#517) B3's naming workflows not counted because they
// publish, release or deploy with no pull-request trigger. Listed only while that criterion is scored.
function uncreditedCiWorkflowDisclosures(report: WitanReport): string[] {
  return (
    [
      ['B2', WITAN_B2_UNCREDITED_CI_WORKFLOW_PREFIX],
      ['B3', WITAN_B3_UNCREDITED_CI_WORKFLOW_PREFIX],
      ['B3', WITAN_B3_PUBLISHING_CI_WORKFLOW_PREFIX],
    ] as const
  ).flatMap(([criterionId, prefix]) => {
    const criterion = report.criteria.find((entry) => entry.id === criterionId);
    if (!criterion || criterion.status === 'not_applicable' || criterion.status === 'insufficient_data') return [];
    return criterionDisclosures(report, criterionId, prefix);
  });
}

// Every rubric but v27 (#520): A4 did not compute lockfile coverage although the repository's own
// CI or tox configuration requires a lockfile that is not committed. Every rubric: A4 did not
// compute it because whether such a requirement holds was not determined. Listed only while A4 is
// scored.
function lockfileCoverageNotComputedDisclosures(report: WitanReport): string[] {
  const a4 = report.criteria.find((criterion) => criterion.id === 'A4');
  if (!a4 || a4.status === 'not_applicable' || a4.status === 'insufficient_data') return [];
  return [
    ...criterionDisclosures(report, 'A4', WITAN_A4_LOCKFILE_COVERAGE_NOT_COMPUTED_PREFIX),
    ...criterionDisclosures(report, 'A4', WITAN_A4_LOCKFILE_REQUIREMENT_NOT_DETERMINED_PREFIX),
  ];
}

function criterionDisclosures(report: WitanReport, criterionId: string, prefix: string): string[] {
  const criterion = report.criteria.find((entry) => entry.id === criterionId);
  return (criterion?.disclosures ?? []).filter((sentence) => sentence.startsWith(prefix));
}

// Uses the same all-criterion denominators as the summary box (formatDimensionsMeasuredSentence),
// then names the not-applicable remainder, so "2 of 5" in the box and "5 of 5 that apply" here
// visibly add up instead of reading as a contradiction.
function describeEstablishedDimensions(
  report: WitanReport,
  measured: number,
  applicable: number,
): string {
  const total = report.criteria.length;
  const counts = formatMeasuredDimensionCounts(computeMeasuredCoverage(report));
  const measuredSentence = `The report measured ${measured} of the ${total} rubric dimensions (${counts}).`;
  const notApplicable = total - applicable;
  return notApplicable > 0
    ? `${measuredSentence} ${notApplicable} do not apply to this repository; ${measured} of the ${applicable} that apply were measured.`
    : `${measuredSentence} All ${total} apply to this repository.`;
}

export function buildRelyingPartySummary(report: WitanReport): RelyingPartySummary {
  const applicable = report.criteria.filter((criterion) => criterion.status !== 'not_applicable');
  const measured = applicable.filter((criterion) => criterion.status !== 'insufficient_data');
  const findings = report.criteria.reduce((sum, criterion) => sum + criterion.findings.length, 0);
  const revision = report.repo.headSha
    ? ` at revision ${report.repo.headSha}`
    : ' from the repository snapshot named in this report; no Git revision was available';
  const a1 = report.criteria.find((criterion) => criterion.id === 'A1');
  const coverageMetric = a1?.metrics.find((metric) => metric.name === 'coverage_percent');
  const gaps: string[] = [];
  if (a1 && coverageMetric && isCoverageNotMeasured(a1, coverageMetric)) {
    gaps.push(
      'No coverage report or configured threshold was found, so no static coverage percentage was measured and the rubric scored it as 0 of 100; Cejel does not run the subject\'s tests.',
    );
  }
  if (a1 && coverageMetric && isCoveragePercentageUnpublished(a1, coverageMetric)) {
    gaps.push(
      'Coverage configuration was found, but no coverage report or threshold in this tree publishes a percentage above 0, so the rubric scored static coverage as 0 of 100; Cejel does not run the subject\'s tests.',
    );
  }
  if (
    !report.repo.headSha &&
    report.criteria.some((criterion) =>
      criterion.metrics.some((metric) => metric.name === 'pr_merge_ratio'),
    )
  ) {
    gaps.push(
      'Git history was unavailable, so the recent-commit PR-reference proxy found no commit subjects to inspect; its conservative scoring zero is not a detected merge outcome.',
    );
  }
  const unmeasured = applicable.filter((criterion) => criterion.status === 'insufficient_data');
  if (unmeasured.length > 0) {
    gaps.push(`The report did not measure ${unmeasured.map((criterion) => criterion.id).join(', ')}.`);
  }
  const notApplicable = report.criteria.filter((criterion) => criterion.status === 'not_applicable');
  if (notApplicable.length > 0) {
    gaps.push(
      `${notApplicable.map((criterion) => criterion.id).join(', ')} ${notApplicable.length === 1 ? 'was' : 'were'} marked not applicable and therefore not examined.`,
    );
  }
  if ((report.scanLimitations?.length ?? 0) > 0) {
    const count = report.scanLimitations?.length ?? 0;
    gaps.push(`${count} scan limitation${count === 1 ? '' : 's'} qualifies the readable evidence.`);
  }
  const actionableSkips = actionableSkipReasons(report.contentReadSummary).count;
  if (actionableSkips > 0) {
    gaps.push(
      `${contentEntries(actionableSkips, 'was', 'were')} skipped for the reasons itemized in the certificate.`,
    );
  }
  const lfsPointerCount = report.contentReadSummary?.byReason.lfsPointer ?? 0;
  if (lfsPointerCount > 0) {
    // v27 (#519 follow-up): the third case is written only where A2 carries the disclosure, which
    // only v27 produces, so every other report keeps this sentence byte for byte.
    const keptNotApplicable = lfsPointerNotApplicableDisclosures(report).length > 0;
    // v27 (20 Nov, #753): a fourth case only where A3 carries its at-maximum disclosure.
    const keptAtMaximum = lfsPointerAtMaximumDisclosures(report).length > 0;
    gaps.push(
      `${lfsPointerCount} file${lfsPointerCount === 1 ? ' is a Git LFS pointer' : 's are Git LFS pointers'} in this checkout, so ${lfsPointerCount === 1 ? 'its' : 'their'} content was not read. ${
        keptAtMaximum
          ? "A criterion that read one abstained (it is listed among the affected criteria), scored the pointer's text, stayed not applicable where none of the pointers it read could change that, or kept its rating where every metric that read one is already at its maximum (the last two name them)."
          : keptNotApplicable
            ? "A criterion that read one abstained (it is listed among the affected criteria), scored the pointer's text, or stayed not applicable where none of the pointers it read could change that (it names them)."
            : "A criterion that read one either abstained (it is listed among the affected criteria) or scored the pointer's text."
      }`,
    );
  }
  const excludedByExtension = report.contentReadSummary?.byReason.excludedByExtension ?? 0;
  if (excludedByExtension > 0) {
    gaps.push(
      `${contentEntries(excludedByExtension, 'was', 'were')} not read because ${excludedByExtension === 1 ? 'its file type is' : 'their file types are'} outside what Cejel reads. This is a fixed limit of the tool, not something the repository needs to fix.`,
    );
  }
  gaps.push(...settlingEvidenceDisclosures(report));
  gaps.push(...placeholderSetAsideDisclosures(report));
  gaps.push(...historyApplicabilityDisclosures(report));
  gaps.push(...lfsPointerNotApplicableDisclosures(report));
  gaps.push(...lfsPointerAtMaximumDisclosures(report));
  gaps.push(...unshownCheckWorkflowDisclosures(report));
  gaps.push(...ignoredTestFailureDisclosures(report));
  gaps.push(...uncreditedCiWorkflowDisclosures(report));
  gaps.push(...lockfileCoverageNotComputedDisclosures(report));
  const withheldPathsSentence = buildWithheldPathsGapSentence(report);
  if (withheldPathsSentence !== undefined) {
    gaps.push(withheldPathsSentence);
  }
  gaps.push(
    'Anything absent from the measured evidence was not established: no measurement and no finding are not clearance.',
  );

  return {
    scope: CERTIFICATE_SCOPE_NOTICE,
    examined: `Cejel examined the repository evidence recorded for ${report.productDisplayName}${revision} under ${report.rubricVersion}.`,
    established: `${describeEstablishedDimensions(report, measured.length, applicable.length)} It recorded ${findings} evidence-backed finding${findings === 1 ? '' : 's'}.`,
    notEstablished: gaps.join(' '),
    next: buildNextSteps(report, unmeasured, notApplicable, a1, coverageMetric).join(' '),
  };
}

function formatMetricNumber(value: number): string {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
}
