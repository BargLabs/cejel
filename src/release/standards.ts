// The standards mapping section of the release certificate: each gate check, and the SLSA Source
// Track requirement it gives evidence toward. Fixed text, taken from Barg Labs' SLSA Source Track
// fit map of 14 Dec 2026 (rows rated Strong or Good only), against SLSA v1.2's Source Track
// requirements page. It states evidence toward a requirement, never that a requirement is met, and
// states no SLSA level for anyone.

export const SLSA_SOURCE_REQUIREMENTS_URL = 'https://slsa.dev/spec/v1.2/source-requirements';

export interface StandardsRequirement {
  /** The requirement as SLSA's Source Track page names it. */
  readonly requirement: string;
  /** What the gate check reads that bears on it, in fixed words. */
  readonly evidence: string;
}

const CONTINUOUS_CONTROLS: StandardsRequirement = {
  requirement: 'Continuous technical controls',
  evidence:
    'The gate check reads the rulesets and branch protection in force and reports whether this control holds against coding agents. The organization defines and documents the control; the row is evidence for it.',
};
const TWO_PARTY_REVIEW: StandardsRequirement = {
  requirement: 'Two-party review',
  evidence:
    'The gate check reads whether a person other than the writer must approve a change. SLSA counts trusted persons, who are people; a change written by a coding agent and approved by one person has one.',
};
const FINAL_REVISION_REVIEWED: StandardsRequirement = {
  requirement: 'Final revision reviewed, including changes made during review',
  evidence: 'The gate check reads whether stale approvals are dismissed and whether the last push must be approved by someone else.',
};
const TRUSTED_ROBOT_EXCEPTIONS: StandardsRequirement = {
  requirement: 'Trusted robot exceptions',
  evidence:
    'The gate check lists agent merges that touched gate files, and leaves out dependency bots unless they are declared; a declared exception is the organization’s decision.',
};

/** Gate check id to the requirements it gives evidence toward. A check with none maps to an empty list. */
export const RELEASE_STANDARDS_MAPPING: Readonly<Record<string, readonly StandardsRequirement[]>> = {
  gate_files_owned: [CONTINUOUS_CONTROLS],
  human_review_required: [CONTINUOUS_CONTROLS, TWO_PARTY_REVIEW, FINAL_REVISION_REVIEWED],
  writer_not_approver: [CONTINUOUS_CONTROLS, TWO_PARTY_REVIEW],
  agents_cannot_bypass: [CONTINUOUS_CONTROLS],
  required_checks_fail_closed: [CONTINUOUS_CONTROLS],
  agent_merges_touching_gates: [TWO_PARTY_REVIEW, TRUSTED_ROBOT_EXCEPTIONS],
  lessons_hold: [],
};

export const RELEASE_STANDARDS_NOTICE =
  'Each gate check is listed with the SLSA Source Track requirement it gives evidence toward. ' +
  'This is evidence toward the requirement, read for this release; it does not say that the ' +
  'requirement is met, and no SLSA level is stated for this repository or for anyone. A gate check ' +
  'whose row failed or could not be checked gives no evidence here.';

export const RELEASE_STANDARDS_UNMAPPED = 'No Source Track requirement is mapped to this check.';
