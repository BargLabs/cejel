// A release range given as a file (cejel attest --range): every field is checked, and a range
// whose parts contradict each other is refused rather than guessed at.

import { describe, expect, it } from 'vitest';

import { ReleaseInputError } from '../errors.js';
import { parseReleaseRange } from '../range.js';
import { REPO, RELEASE_SHA, commitSha, readRange } from './fixtures/release.js';

const bytes = (v: unknown) => new TextEncoder().encode(JSON.stringify(v));

describe('parseReleaseRange', () => {
  it('reads a range as readReleaseRange returns it, unchanged', () => {
    const range = readRange([12, 13]);
    expect(parseReleaseRange(bytes(range), 'range.json')).toEqual(range);
  });

  it('reads an unread range and an incomplete one', () => {
    const unread = readRange([], {
      status: 'unread',
      basis: null,
      commits: null,
      pullRequests: [],
      failures: [{ endpoint: `/repos/${REPO}/compare/x...y?per_page=100`, state: 'not_permitted', status: 403 }],
    });
    expect(parseReleaseRange(bytes(unread), 'r')).toEqual(unread);
    const incomplete = readRange([12], {
      status: 'incomplete',
      failures: [{ endpoint: `/repos/${REPO}/commits/x/pulls`, state: 'error', status: 403, errorKind: 'rate_limited' }],
    });
    expect(parseReleaseRange(bytes(incomplete), 'r')).toEqual(incomplete);
  });

  it('drops no pull request and carries no unknown field', () => {
    const range = { ...readRange([12]), extra: 'not carried' };
    const parsed = parseReleaseRange(bytes(range), 'r');
    expect(parsed.pullRequests.map((p) => p.number)).toEqual([12]);
    expect('extra' in parsed).toBe(false);
  });

  it('refuses what is not a range, or a range that contradicts itself', () => {
    const bad: unknown[] = [
      'not json',
      [],
      { ...readRange([]), repository: 'no-slash' },
      { ...readRange([]), status: 'maybe' },
      { ...readRange([]), commits: ['short'] },
      { ...readRange([12]), status: 'unread', basis: null, commits: null },
      { ...readRange([]), failures: [{ endpoint: '/x', state: 'error', status: 500 }] },
      { ...readRange([]), status: 'incomplete' },
      { ...readRange([]), release: { ref: 'v1.1.0', commitSha: null } },
      { ...readRange([]), pullRequests: [{ number: 99, mergeCommitSha: commitSha(99), headSha: null, mergedAt: 'x' }] },
      { ...readRange([]), commits: [RELEASE_SHA], reads: [{ endpoint: '/x', state: 'sure', status: 200 }] },
    ];
    for (const b of bad) {
      const input = typeof b === 'string' ? new TextEncoder().encode(b) : bytes(b);
      expect(() => parseReleaseRange(input, 'r'), JSON.stringify(b)).toThrow(ReleaseInputError);
    }
  });
});
