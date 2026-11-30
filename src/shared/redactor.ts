// Vendored free-text redaction behavior from BargLabs/alfred at
// 7583b6ed7b26f0527f4b89ae7b6bd5d5f20fedb0. Keep this pinned copy as the sole
// credential redactor on Cejel's offline ingest path.

import {
  CREDENTIAL_QUERY_PARAM_START_DETECT,
  containsCredentialQueryParam,
} from './credential-query-param.js';

export const REDACTED_SECRET = '[redacted: secret]';
export const REDACTED_UNCLASSIFIED = '[redacted: unclassified]';

// A match anywhere drops the whole field. The query-parameter expression is a
// candidate start and is completed by the linear scanner in matchesSecretPattern.
const SECRET_PATTERNS: readonly RegExp[] = [
  /\bgh\s+secret\s+set\b/i,
  /\b[A-Za-z_]{0,64}(?:KEY|TOKEN|SECRET|PASSWORD|PASSWD|CREDENTIAL)[A-Za-z_]{0,64}\s*=/i,
  /postgres(?:ql)?:\/\/(?:(?!postgres(?:ql)?:\/\/)[^\s]){0,1024}@/i,
  /\bAuthorization\s*:/i,
  /\.env\b/i,
  /\.pem\b/i,
  /\bid_(?:rsa|ed25519|ecdsa|dsa)\b/i,
  /\bANTHROPIC_API_KEY\b/,
  /\bALFRED_RUNNER_TOKEN\b/,
  /\s--?(?:password|token|api-key|apikey)\b/i,
  /\bcurl\b(?:(?!\bcurl\b)[^|;&]){0,1024}\s-u\s+\S+:\S+/i,
  /\b(?:sk|pk)-[A-Za-z0-9_-]{8,}\b/,
  /\bgh[pousr]_[A-Za-z0-9_]{8,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{8,}\b/,
  /\bxox[bpars]-[A-Za-z0-9-]{8,}\b/,
  /\bAKIA[A-Z0-9]{16}\b/,
  /\beyJ(?:(?!\beyJ)[A-Za-z0-9_-]){10,1024}\.[A-Za-z0-9_-]{5,}/,
  /^[0-9a-f]{40}$/i,
  /(?<![a-z0-9+.-])[a-z][a-z0-9+.-]{0,64}:\/\/[^\s/?#@]+@/i,
  /\b(?:authorization|proxy-authorization|x-api-key|x-auth-token|x-access-token|cookie|set-cookie|api-key)\s*:\s*\S/i,
  CREDENTIAL_QUERY_PARAM_START_DETECT,
  /\b(?:oauth2|x-access-token):(?:(?!(?:oauth2|x-access-token):)[^\s@]){1,1024}@/i,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bnpm_[A-Za-z0-9]{36}\b/,
];

const HIGH_ENTROPY_RUN = /[A-Za-z0-9+/=]{20,}/g;
const PURE_HEX_RUN = /^[0-9a-f]+=*$/i;

/** Redact untrusted free text, failing closed on named or unclassified credentials. */
export function redactText(raw: string, maxLength = 240): string {
  const text = raw.replace(/\s+/g, ' ').trim();
  if (text.length === 0) return '[empty]';
  if (matchesSecretPattern(text)) return REDACTED_SECRET;
  if (carriesCredentialShapedToken(text)) return REDACTED_UNCLASSIFIED;
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

function matchesSecretPattern(text: string): boolean {
  return SECRET_PATTERNS.some((pattern) =>
    pattern === CREDENTIAL_QUERY_PARAM_START_DETECT
      ? containsCredentialQueryParam(text, false)
      : pattern.test(text),
  );
}

function carriesCredentialShapedToken(text: string): boolean {
  for (const run of text.match(HIGH_ENTROPY_RUN) ?? []) {
    if (PURE_HEX_RUN.test(run)) continue;
    if (/[A-Za-z]/.test(run) && /[0-9]/.test(run)) return true;
  }
  return false;
}
