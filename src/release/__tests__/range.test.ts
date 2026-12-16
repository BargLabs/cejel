// Ported from BargLabs/darz-dev#108 (head 60ffb5f, test/attest-range.test.ts).
// Reading the release range from GitHub: GET only, through the read-only
// client, with the gate check's read states. A read that fails or is refused
// leaves the range unread or incomplete, with the failed reads named; no pull
// request found is dropped.

import { describe, expect, it } from "vitest";
import { readReleaseRange } from "../range.js";
import { type FakeResponse, type Routes, fakeFetch, ok, paged } from "./helpers/fake-fetch.js";
import { PREVIOUS_SHA, RELEASE_SHA, REPO, commitSha } from "./fixtures/release.js";

const R = `/repos/${REPO}`;
const TOKEN = "ghs_attest_range_token";
const pullsOf = (sha: string) => `${R}/commits/${sha}/pulls?per_page=100`;
const compare = (base: string, head: string) => `${R}/compare/${base}...${head}?per_page=100`;
const pull = (number: number, merge: string | null, mergedAt: string | null = "2026-12-10T00:00:00Z") => ({
  number,
  merged_at: mergedAt,
  merge_commit_sha: merge,
  head: { sha: "d".repeat(40) },
  title: "not recorded",
});

/** A release v1.1.0 whose range from v1.0.0 holds the merge commits of 12 and 13, then the release commit. */
function routes(extra: Routes = {}): Routes {
  return {
    [`${R}/commits/v1.1.0`]: ok({ sha: RELEASE_SHA }),
    [`${R}/commits/v1.0.0`]: ok({ sha: PREVIOUS_SHA }),
    [compare(PREVIOUS_SHA, RELEASE_SHA)]: ok({ total_commits: 3, commits: [{ sha: commitSha(12) }, { sha: commitSha(13) }, { sha: RELEASE_SHA }] }),
    // The first two merged with a merge commit each. The release commit's list names the first again
    // (a commit can belong to more than one), an open pull request, and one merged elsewhere.
    [pullsOf(commitSha(12))]: ok([pull(12, commitSha(12))]),
    [pullsOf(commitSha(13))]: ok([pull(13, commitSha(13))]),
    [pullsOf(RELEASE_SHA)]: ok([pull(12, commitSha(12)), pull(40, null, null), pull(41, commitSha(999))]),
    ...extra,
  };
}

async function read(r: Routes, previous: string | null = "v1.0.0", release = "v1.1.0") {
  const f = fakeFetch(r);
  const range = await readReleaseRange({ repo: REPO, release, previous, fetch: f.fetch, token: TOKEN });
  return { range, calls: f.calls };
}

describe("readReleaseRange with --previous", () => {
  it("lists the pull requests merged in the range: compare, then each commit's pull requests", async () => {
    const { range, calls } = await read(routes());
    expect(range.status).toBe("read");
    expect(range.basis).toBe("previous_flag");
    expect(range.release).toEqual({ ref: "v1.1.0", commitSha: RELEASE_SHA });
    expect(range.previous).toEqual({ ref: "v1.0.0", commitSha: PREVIOUS_SHA });
    expect(range.commits).toEqual([commitSha(12), commitSha(13), RELEASE_SHA]);
    expect(range.pullRequests).toEqual([
      { number: 12, mergeCommitSha: commitSha(12), headSha: "d".repeat(40), mergedAt: "2026-12-10T00:00:00Z" },
      { number: 13, mergeCommitSha: commitSha(13), headSha: "d".repeat(40), mergedAt: "2026-12-10T00:00:00Z" },
    ]);
    expect(range.failures).toEqual([]);
    expect(calls.every((c) => c.method === "GET")).toBe(true);
    expect(calls.every((c) => c.headers.authorization === `Bearer ${TOKEN}`)).toBe(true);
    expect(JSON.stringify(range)).not.toContain(TOKEN);
    expect(range.reads.map((e) => e.endpoint)).toContain(compare(PREVIOUS_SHA, RELEASE_SHA));
  });

  it("follows every page of the compare and of a commit's pull requests", async () => {
    const r = routes({
      ...paged(compare(PREVIOUS_SHA, RELEASE_SHA), [[{ sha: commitSha(12) }], [{ sha: commitSha(13) }, { sha: RELEASE_SHA }]].map((commits) => commits as unknown[])),
    });
    // paged() writes bare lists; the compare wraps its list in an object.
    for (const [k, v] of Object.entries(r)) {
      if (k.startsWith(`${R}/compare/`)) {
        const res = v as FakeResponse;
        r[k] = { ...res, body: { commits: res.body } };
      }
    }
    const { range } = await read(r);
    expect(range.commits).toEqual([commitSha(12), commitSha(13), RELEASE_SHA]);
    expect(range.pullRequests.map((p) => p.number)).toEqual([12, 13]);
  });

  it("a refused compare leaves the range unread, the failure named, no pull request invented", async () => {
    const { range } = await read(routes({ [compare(PREVIOUS_SHA, RELEASE_SHA)]: { status: 403, body: { message: "Forbidden" } } }));
    expect(range.status).toBe("unread");
    expect(range.basis).toBeNull();
    expect(range.commits).toBeNull();
    expect(range.pullRequests).toEqual([]);
    expect(range.failures).toEqual([{ endpoint: compare(PREVIOUS_SHA, RELEASE_SHA), state: "not_permitted", status: 403 }]);
  });

  it("a release that does not resolve leaves the range unread, with no commit", async () => {
    const { range } = await read(routes({ [`${R}/commits/v1.1.0`]: { status: 404, body: { message: "No commit found" } } }));
    expect(range.status).toBe("unread");
    expect(range.release).toEqual({ ref: "v1.1.0", commitSha: null });
    expect(range.failures[0]).toMatchObject({ endpoint: `${R}/commits/v1.1.0`, state: "error", errorKind: "not_found" });
  });

  it("a release given as a full SHA keeps it when its read fails", async () => {
    const { range } = await read({ [`${R}/commits/${RELEASE_SHA}`]: { status: 500 } }, null, RELEASE_SHA);
    expect(range.status).toBe("unread");
    expect(range.release).toEqual({ ref: RELEASE_SHA, commitSha: RELEASE_SHA });
  });

  it("a commit whose pull requests are refused for rate limiting makes the range incomplete; the rest are kept", async () => {
    const { range } = await read(
      routes({ [pullsOf(commitSha(13))]: { status: 403, body: { message: "rate limit" }, headers: { "x-ratelimit-remaining": "0" } } }),
    );
    expect(range.status).toBe("incomplete");
    expect(range.commits).toHaveLength(3);
    expect(range.pullRequests.map((p) => p.number)).toEqual([12]);
    expect(range.failures).toEqual([{ endpoint: pullsOf(commitSha(13)), state: "error", status: 403, errorKind: "rate_limited" }]);
  });
});

describe("readReleaseRange without --previous", () => {
  const tags = (list: Array<[string, string]>) => ok(list.map(([name, sha]) => ({ name, commit: { sha } })));
  const ancestors = (shas: string[]) => ok(shas.map((sha) => ({ sha })));

  it("takes the nearest earlier tag among the release commit's ancestors", async () => {
    const { range } = await read(
      routes({
        [`${R}/tags?per_page=100`]: tags([["v1.1.0", RELEASE_SHA], ["v1.0.0", PREVIOUS_SHA], ["v0.9.0", commitSha(1)], ["elsewhere", commitSha(77)]]),
        [`${R}/commits?sha=${RELEASE_SHA}&per_page=100`]: ancestors([RELEASE_SHA, commitSha(13), commitSha(12), PREVIOUS_SHA, commitSha(1)]),
      }),
      null,
    );
    expect(range.status).toBe("read");
    expect(range.basis).toBe("nearest_earlier_tag");
    expect(range.previous).toEqual({ ref: "v1.0.0", commitSha: PREVIOUS_SHA });
    expect(range.pullRequests.map((p) => p.number)).toEqual([12, 13]);
  });

  it("with no earlier tag, the range is the release commit alone, and says so", async () => {
    const { range } = await read(
      routes({
        [`${R}/tags?per_page=100`]: tags([["v1.1.0", RELEASE_SHA]]),
        [`${R}/commits?sha=${RELEASE_SHA}&per_page=100`]: ancestors([RELEASE_SHA, commitSha(13), commitSha(12)]),
        // Only a pull request merged as the release commit itself is in a range of that commit alone.
        [pullsOf(RELEASE_SHA)]: ok([pull(12, commitSha(12)), pull(50, RELEASE_SHA)]),
      }),
      null,
    );
    expect(range.status).toBe("read");
    expect(range.basis).toBe("release_commit_only");
    expect(range.previous).toBeNull();
    expect(range.commits).toEqual([RELEASE_SHA]);
    expect(range.pullRequests.map((p) => p.number)).toEqual([50]);
  });

  it("an unreadable tag list leaves the range unread", async () => {
    const { range } = await read(routes({ [`${R}/tags?per_page=100`]: { status: 502 } }), null);
    expect(range.status).toBe("unread");
    expect(range.failures[0]).toMatchObject({ endpoint: `${R}/tags?per_page=100`, errorKind: "http_status" });
  });

  it("a tag search that reaches its page cap without a tag leaves the range unread, not release-commit-only", async () => {
    const pages = Array.from({ length: 11 }, (_, p) => Array.from({ length: 100 }, (_, i) => ({ sha: commitSha(10_000 + p * 100 + i) })));
    (pages[0] as Array<{ sha: string }>)[0] = { sha: RELEASE_SHA };
    const { range } = await read(
      routes({ [`${R}/tags?per_page=100`]: tags([["v0.1.0", commitSha(1)]]), ...paged(`${R}/commits?sha=${RELEASE_SHA}&per_page=100`, pages) }),
      null,
    );
    expect(range.status).toBe("unread");
    expect(range.basis).toBeNull();
    expect(range.failures).toEqual([
      expect.objectContaining({ endpoint: `${R}/commits?sha=${RELEASE_SHA}&per_page=100`, errorKind: "tag_search_capped" }),
    ]);
  });
});
