// @cejel/cejel/release: the release record and the release certificate as a library, for hosted
// and any other caller. Every export is pure: no file, process or network access. The one function
// that reads the network, readReleaseRange, is given its fetch function by the caller.
//
// Built for a Cloudflare Worker with nodejs_compat. The only Node built-in it uses is node:crypto
// (createHash, for SHA-256). It also uses the web globals TextEncoder, TextDecoder and URL.

export {
  CLAIM_PREDICATE_TYPES,
  RELEASE_CERTIFICATE_FILE,
  RELEASE_RECORD_FILE,
  RELEASE_RECORD_FORMAT,
  RELEASE_RECORD_PREDICATE_TYPE,
  RELEASE_RECORD_STATEMENT_FILE,
  RELEASE_RESULT_EXIT_CODES,
  buildReleaseRecord,
  buildReleaseStatement,
  parseClaimRecord,
  parseGateRecord,
  parseReleaseRecord,
  releaseResult,
  serializeReleaseRecord,
  serializeReleaseStatement,
  webUrlFor,
} from './record.js';
export type {
  CarriedClaim,
  ClaimEntry,
  ClaimInput,
  GateInput,
  GateRow,
  GateStatus,
  RecordRow,
  RecordRowId,
  ReleaseRecord,
  ReleaseRecordInputs,
  ReleaseRecordStatement,
  ReleaseResult,
  Verdict,
} from './record.js';
export {
  buildReleaseFirstPage,
  releaseCounts,
  releaseFirstPageFixedSentences,
  releaseProducerNotice,
  releaseRatingLine,
  renderReleaseCertificate,
  renderReleaseTerminal,
} from './certificate.js';
export type { ReleaseCertificateOptions, ReleaseCheckNextItem, ReleaseCounts, ReleaseFirstPage, ReleaseListItem } from './certificate.js';
export { TAG_SEARCH_PAGES, parseReleaseRange, readReleaseRange, readReleaseRangeFile } from './range.js';
export type { MergedPullRequest, RangeFailure, ReadRangeOptions, ReleaseRange, ReleaseRangeFile } from './range.js';
export { DEFAULT_API_URL } from './github-client.js';
export type { FetchLike, FetchResponseLike, ReadLogEntry, ReadState } from './github-client.js';
export { RELEASE_REASONS, releaseReason } from './reasons.js';
export type { Reason } from './reasons.js';
export { ReleaseInputError } from './errors.js';
export { canonicalize } from './canonical.js';
export { parseCejelReport, readCejelReport } from './report-input.js';
export type { ReleaseReportInput } from './report-input.js';
export { RELEASE_STANDARDS_MAPPING, RELEASE_STANDARDS_NOTICE, SLSA_SOURCE_REQUIREMENTS_URL } from './standards.js';
