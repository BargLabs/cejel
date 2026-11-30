// Vendored from BargLabs/alfred at 7583b6ed7b26f0527f4b89ae7b6bd5d5f20fedb0.
// Credential-shaped query parameters (?token=…, &access_token=…, ?token?x=…).
//
// The grammar is exactly the one the single-regex form had:
//
//   [?&]  prefix{0,64}  keyword  suffix{0,64}  =  value
//
//   prefix  — [^=&\s], and not `?`: a name cannot run across the next query
//             separator. This temper prevents repeated `?`/`&` starts from
//             rescanning the next 64 characters.
//   keyword — token|key|secret|password|auth|sig|signature|credential, ASCII
//             case-insensitive (what V8's non-unicode `/i` does for these).
//   suffix  — [^=&\s], `?` ALLOWED. RFC 3986 allows `?` inside a query, so
//             `?token?x=SECRET` is a credential; tempering the suffix too
//             leaked `?token?x=`, `?token?=`, `?api_key?foo=` and `?password?=`
//             while preserving valid query syntax.
//   value   — [^&\s'"]+, and in skip-redacted mode not starting `[REDACTED]`.
//
// Why this is not one regex. With `?` allowed in the suffix, every `?sig` in
// `'?sig'*n` is a start whose suffix scan legitimately runs up to 64
// characters looking for `=`: linear, but ~100 regex steps per character, just
// over the repository's step budgets (8.3x benign vs 8x; 103.5 steps/char vs
// the gap rule's 100). Those budgets are the guard against a redaction pass
// becoming a denial of service on its own input, so they do not move.
//
// The work is split instead. A regex finds candidate starts — a separator with
// a keyword inside its tempered prefix window — and stops there. A scanner
// (plain code, not a regex) then reads the name run to its terminator. Every
// start inside one name run shares that run's terminator (no prefix or suffix
// character is `=`, `&` or whitespace), so the terminator is found once per
// run and cached: the scanner reads each character of a run once, whatever the
// number of starts in it. That is what the regex could not do.
//
// The step harness (regex-step-cost.ts) meters regexes only, so it sees the
// candidate regex and not the scanner. The scanner's own cost is counted by
// `QueryParamScanCounter` and asserted linear in
// credential-query-param.test.ts, on the same adversarial families.

const KEYWORDS = [
  'token',
  'key',
  'secret',
  'password',
  'auth',
  'sig',
  'signature',
  'credential',
] as const;
const NAME_BOUND = 64;
const REDACTED_MARKER = '[redacted]';

/**
 * Candidate starts for the redaction traversal: `[?&]`, a tempered prefix of at
 * most 64 characters, then a keyword. Global, because the scanner resumes it
 * from a chosen `lastIndex`. Exported so the regex-cost guards measure it.
 */
export const CREDENTIAL_QUERY_PARAM_START =
  /[?&](?:(?![?&])[^=&\s]){0,64}?(?:token|key|secret|password|auth|sig|signature|credential)/gi;
/** The same candidate regex for detection — its own instance, its own `lastIndex`. */
export const CREDENTIAL_QUERY_PARAM_START_DETECT =
  /[?&](?:(?![?&])[^=&\s]){0,64}?(?:token|key|secret|password|auth|sig|signature|credential)/gi;

/** Characters the scanner read, for the linear-cost test. */
export interface QueryParamScanCounter {
  reads: number;
}

// JavaScript's `\s`: WhiteSpace plus LineTerminator.
function isSpace(c: number): boolean {
  return (
    (c >= 0x09 && c <= 0x0d) ||
    c === 0x20 ||
    c === 0xa0 ||
    c === 0x1680 ||
    (c >= 0x2000 && c <= 0x200a) ||
    c === 0x2028 ||
    c === 0x2029 ||
    c === 0x202f ||
    c === 0x205f ||
    c === 0x3000 ||
    c === 0xfeff
  );
}

// `=`, `&` or whitespace: the end of a parameter name.
function isNameEnd(c: number): boolean {
  return c === 0x3d || c === 0x26 || isSpace(c);
}

// `&`, `'`, `"` or whitespace: the end of a value.
function isValueEnd(c: number): boolean {
  return c === 0x26 || c === 0x27 || c === 0x22 || isSpace(c);
}

/**
 * Walks every credential query parameter in `text`, left to right and
 * non-overlapping, exactly as a global `.replace` of the single-regex form
 * did. `onMatch` gets the index of the `=` and the end of the value; returning
 * `false` stops the walk.
 */
function scan(
  text: string,
  start: RegExp,
  skipRedacted: boolean,
  onMatch: (equals: number, end: number) => boolean,
  counter: QueryParamScanCounter | undefined,
): void {
  const len = text.length;
  let reads = 0;
  const at = (i: number): number => {
    reads++;
    return text.charCodeAt(i);
  };
  // ASCII case-insensitive comparison against a lower-case word.
  const wordAt = (i: number, word: string): boolean => {
    if (i + word.length > len) return false;
    for (let j = 0; j < word.length; j++) {
      const c = at(i + j);
      if ((c >= 0x41 && c <= 0x5a ? c + 0x20 : c) !== word.charCodeAt(j)) return false;
    }
    return true;
  };

  // End of the name run the current start sits in. Valid for every start
  // below it: no character between such a start and `runEnd` ends a name.
  let runEnd = -1;
  start.lastIndex = 0;
  try {
    for (let m = start.exec(text); m !== null; m = start.exec(text)) {
      const s = m.index;
      let next = s + 1;
      if (s >= runEnd) {
        runEnd = s + 1;
        while (runEnd < len && !isNameEnd(at(runEnd))) runEnd++;
      }
      if (runEnd < len && at(runEnd) === 0x3d && keywordFits(s)) {
        const valueStart = runEnd + 1;
        if (!(skipRedacted && wordAt(valueStart, REDACTED_MARKER))) {
          let end = valueStart;
          while (end < len && !isValueEnd(at(end))) end++;
          if (end > valueStart) {
            if (!onMatch(runEnd, end)) return;
            next = end;
          }
        }
      }
      start.lastIndex = next;
    }
  } finally {
    start.lastIndex = 0;
    if (counter) counter.reads += reads;
  }

  // Some keyword position p has a prefix (s, p) of at most 64 characters with
  // no `?`, and a suffix from the keyword's end to `runEnd` of at most 64.
  // The window stops at the first `?`, so windows of successive starts do not
  // overlap.
  function keywordFits(s: number): boolean {
    for (let p = s + 1; p < runEnd && p - (s + 1) <= NAME_BOUND; p++) {
      for (const word of KEYWORDS) {
        const keyEnd = p + word.length;
        if (keyEnd <= runEnd && runEnd - keyEnd <= NAME_BOUND && wordAt(p, word)) return true;
      }
      if (at(p) === 0x3f) return false;
    }
    return false;
  }
}

/**
 * Replaces every credential query-parameter value with `[REDACTED]`, keeping
 * the separator and the name: `?access_token=abc&x=1` →
 * `?access_token=[REDACTED]&x=1`. A value already reading `[REDACTED]` (any
 * case) is left alone.
 */
export function redactCredentialQueryParams(text: string, counter?: QueryParamScanCounter): string {
  let out = '';
  let last = 0;
  scan(
    text,
    CREDENTIAL_QUERY_PARAM_START,
    true,
    (equals, end) => {
      out += `${text.slice(last, equals + 1)}[REDACTED]`;
      last = end;
      return true;
    },
    counter,
  );
  return last === 0 ? text : out + text.slice(last);
}

/**
 * True when `text` carries a credential query parameter. With
 * `skipRedacted`, a value reading `[REDACTED]` does not count — the detector
 * twin of {@link redactCredentialQueryParams}; without it, any value does.
 */
export function containsCredentialQueryParam(
  text: string,
  skipRedacted: boolean,
  counter?: QueryParamScanCounter,
): boolean {
  let found = false;
  scan(
    text,
    CREDENTIAL_QUERY_PARAM_START_DETECT,
    skipRedacted,
    () => {
      found = true;
      return false;
    },
    counter,
  );
  return found;
}
