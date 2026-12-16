// Ported from Barg Labs' Darz (BargLabs/darz-dev#108 head 60ffb5f, src/attest/reasons.ts).

/** A reason as the gate check writes it: a code, a fixed message and the subjects it is about. */
export interface Reason {
  code: string;
  message: string;
  subjects?: string[];
}

/**
 * Every reason code the release record's own rows and its claim entries can
 * carry, with its message. docs/release-certificate.md mirrors this table. The
 * gate check's reasons are carried inside the gate rows, unchanged, and are not
 * repeated here.
 */
export const RELEASE_REASONS: Readonly<Record<string, string>> = {
  no_claim_record:
    'No claim record was given for this merged pull request, so what its coding agent reported is unchecked. An entry with no claim record never holds.',
  claim_record_not_at_merged_head:
    'A claim record for this pull request was made at a head commit other than the one GitHub merged, so it says nothing about the merged code and gives no verdict here. The records and their head commits are the subjects.',
  merged_head_not_known:
    'The head commit GitHub merged for this pull request is not known, because the range does not list the pull request or lists no head commit for it. No claim record can be matched to the merged code, so none gives a verdict here.',
  gate_record_other_repository:
    'The gate record is for another repository than the one in the release record. Its rows are carried unchanged, but they say nothing about this repository.',
  claim_record_other_repository:
    "A claim record is for another repository, or another forge, than the one in the release record. It is carried unchanged, but it says nothing about this repository's pull requests.",
  gate_record_not_at_release_commit:
    'The gate record was read at a commit other than the release commit, so its rows may not describe the gate as it stood at the release.',
  release_range_unreadable:
    'The release range, or the pull requests merged in it, could not be read in full, so the list of merged pull requests may be incomplete. The reads that failed are the subjects.',
  release_range_not_given:
    'No release range was given, so which pull requests were merged in the release is not known. Every claim record given is still listed.',
  rate_limited:
    'GitHub refused some of the release range\'s reads for rate limiting, so what they would have said is unknown; read the range again later. A quota check (GET /rate_limit) does not prove the API will answer.',
};

export function releaseReason(code: string, subjects?: string[]): Reason {
  const message = RELEASE_REASONS[code];
  if (message === undefined) throw new Error(`unknown release record reason code ${code}`);
  return subjects && subjects.length > 0 ? { code, message, subjects } : { code, message };
}
