// Ported from Barg Labs' Darz (BargLabs/darz-dev#108 head 60ffb5f, src/attest/range.ts). The cejel
// CLI never reads the network: it takes a range read here, by hosted or another tool, as a file
// (parseReleaseRange below). readReleaseRange is exported for callers that pass their own fetch.

import { createHash } from "node:crypto";

import { ReleaseInputError } from "./errors.js";
import { type FetchLike, GitHubClient, type ReadLogEntry, type ReadResult, type ReadState } from "./github-client.js";

/** A pull request merged in the release range: its merge commit is one of the range's commits. */
export interface MergedPullRequest {
  number: number;
  mergeCommitSha: string;
  headSha: string | null;
  mergedAt: string;
}

/** A read that did not succeed, as the client ended it. */
export interface RangeFailure {
  endpoint: string;
  state: ReadState;
  status: number | null;
  errorKind?: string;
}

/**
 * The release range as read from GitHub.
 *
 * - `basis`: `previous_flag` when --previous named the previous release;
 *   `nearest_earlier_tag` when it is the nearest tag among the release commit's
 *   ancestors; `release_commit_only` when there is none, so the range is the
 *   release commit alone; null when the range could not be read.
 * - `status`: `read` when every read succeeded; `incomplete` when the commits
 *   were read but the pull requests of some were not; `unread` when the
 *   commits themselves were not.
 * - `commits`: the commits reachable from the release and not from the
 *   previous release, oldest first; null when unread.
 */
export interface ReleaseRange {
  repository: string;
  release: { ref: string; commitSha: string | null };
  previous: { ref: string; commitSha: string | null } | null;
  basis: "previous_flag" | "nearest_earlier_tag" | "release_commit_only" | null;
  status: "read" | "incomplete" | "unread";
  commits: string[] | null;
  pullRequests: MergedPullRequest[];
  failures: RangeFailure[];
  reads: ReadLogEntry[];
}

/** Pages of the release commit's history read when looking for the nearest earlier tag: 1,000 commits. */
export const TAG_SEARCH_PAGES = 10;

export interface ReadRangeOptions {
  /** `owner/repo`. */
  repo: string;
  /** The release: a tag or a commit SHA. */
  release: string;
  /** The previous release, a tag or a commit SHA; absent or null to take the nearest earlier tag. */
  previous?: string | null;
  /** The transport. The cejel CLI never calls this (it reads no network); a Worker passes its own. */
  fetch: FetchLike;
  apiUrl?: string;
  token?: string;
  /** The User-Agent header; default "cejel". */
  userAgent?: string;
}

const FULL_SHA = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/;
const isSha = (v: unknown): v is string => typeof v === "string" && FULL_SHA.test(v);
const byEndpoint = (a: { endpoint: string }, b: { endpoint: string }) => (a.endpoint < b.endpoint ? -1 : a.endpoint > b.endpoint ? 1 : 0);

function failureOf(r: ReadResult, errorKind?: string): RangeFailure {
  const f: RangeFailure = { endpoint: r.endpoint, state: errorKind ? "error" : r.state, status: r.status };
  const kind = errorKind ?? r.errorKind;
  if (kind !== undefined) f.errorKind = kind;
  return f;
}

interface PullData {
  number?: unknown;
  merged_at?: unknown;
  merge_commit_sha?: unknown;
  head?: { sha?: unknown } | null;
}

/**
 * Read the release range: the commits reachable from the release and not from the previous
 * release (GitHub's compare), then the pull requests of each commit, keeping those merged with a
 * merge commit in the range. Without a previous release, the previous one is the nearest tag
 * among the release commit's ancestors, read newest first; with none, the range is the release
 * commit alone.
 *
 * GET only, through the read-only client, so a read ends `read`, `not_permitted` or `error` (a
 * rate limit is an `error` of kind `rate_limited`) exactly as the gate check's reads do. Nothing
 * is retried. A failed read is listed in `failures`; no pull request found is ever dropped.
 */
export async function readReleaseRange(o: ReadRangeOptions): Promise<ReleaseRange> {
  const client = new GitHubClient({
    fetch: o.fetch,
    ...(o.apiUrl !== undefined ? { apiUrl: o.apiUrl } : {}),
    ...(o.token !== undefined ? { token: o.token } : {}),
    userAgent: o.userAgent ?? "cejel",
  });
  const R = `/repos/${o.repo}`;
  const failures: RangeFailure[] = [];

  const resolve = async (ref: string): Promise<string | null> => {
    const r = await client.get<{ sha?: unknown }>(`${R}/commits/${encodeURIComponent(ref)}`);
    if (r.state === "read" && isSha(r.data?.sha)) return r.data.sha;
    failures.push(failureOf(r, r.state === "read" ? "field_missing" : undefined));
    return FULL_SHA.test(ref) ? ref : null;
  };

  const releaseSha = await resolve(o.release);
  const release = { ref: o.release, commitSha: releaseSha };
  const given = o.previous ?? null;
  const result = (partial: Pick<ReleaseRange, "previous" | "basis" | "status" | "commits" | "pullRequests">): ReleaseRange => ({
    repository: o.repo,
    release,
    ...partial,
    failures: [...failures].sort(byEndpoint),
    reads: client.log().sort(byEndpoint),
  });
  const unread = (previous: ReleaseRange["previous"]) =>
    result({ previous, basis: null, status: "unread", commits: null, pullRequests: [] });

  if (failures.length > 0 || releaseSha === null) return unread(given === null ? null : { ref: given, commitSha: null });

  let previous: ReleaseRange["previous"] = null;
  let basis: NonNullable<ReleaseRange["basis"]>;
  if (given !== null) {
    const sha = await resolve(given);
    if (failures.length > 0) return unread({ ref: given, commitSha: sha });
    previous = { ref: given, commitSha: sha };
    basis = "previous_flag";
  } else {
    const tags = await client.getAll<{ name?: unknown; commit?: { sha?: unknown } }>(`${R}/tags?per_page=100`);
    if (tags.state !== "read") {
      failures.push(failureOf(tags));
      return unread(null);
    }
    // A commit with more than one tag is named by the first tag name in code-unit order.
    const tagAt = new Map<string, string>();
    for (const t of tags.data ?? []) {
      if (typeof t.name !== "string" || !isSha(t.commit?.sha)) continue;
      const had = tagAt.get(t.commit.sha);
      if (had === undefined || t.name < had) tagAt.set(t.commit.sha, t.name);
    }
    const tagged = (c: { sha?: unknown }) => isSha(c.sha) && c.sha !== releaseSha && tagAt.has(c.sha);
    let found: string | undefined;
    if (tagAt.size > 0 && [...tagAt.keys()].some((s) => s !== releaseSha)) {
      const history = await client.getAll<{ sha?: unknown }>(
        `${R}/commits?sha=${releaseSha}&per_page=100`,
        "content",
        (items) => items.some(tagged),
        TAG_SEARCH_PAGES,
      );
      if (history.state !== "read") {
        failures.push(failureOf(history));
        return unread(null);
      }
      found = (history.data ?? []).find(tagged)?.sha as string | undefined;
      if (found === undefined && history.capped) {
        failures.push(failureOf(history, "tag_search_capped"));
        return unread(null);
      }
    }
    if (found !== undefined) {
      previous = { ref: tagAt.get(found) as string, commitSha: found };
      basis = "nearest_earlier_tag";
    } else {
      basis = "release_commit_only";
    }
  }

  let commits: string[];
  if (previous === null) {
    commits = [releaseSha];
  } else {
    const cmp = await client.getAll<{ sha?: unknown }>(
      `${R}/compare/${previous.commitSha}...${releaseSha}?per_page=100`,
      "content",
      undefined,
      undefined,
      "commits",
    );
    const list = cmp.data ?? [];
    if (cmp.state !== "read" || !list.every((c) => isSha(c.sha))) {
      failures.push(failureOf(cmp, cmp.state === "read" ? "field_missing" : undefined));
      return unread(previous);
    }
    commits = list.map((c) => c.sha as string);
  }

  const inRange = new Set(commits);
  const merged = new Map<number, MergedPullRequest>();
  await Promise.all(
    commits.map(async (sha) => {
      const r = await client.getAll<PullData>(`${R}/commits/${sha}/pulls?per_page=100`);
      if (r.state !== "read") {
        failures.push(failureOf(r));
        return;
      }
      for (const p of r.data ?? []) {
        if (typeof p.number !== "number" || typeof p.merged_at !== "string" || !isSha(p.merge_commit_sha)) continue;
        if (!inRange.has(p.merge_commit_sha)) continue;
        merged.set(p.number, {
          number: p.number,
          mergeCommitSha: p.merge_commit_sha,
          headSha: isSha(p.head?.sha) ? p.head.sha : null,
          mergedAt: p.merged_at,
        });
      }
    }),
  );
  return result({
    previous,
    basis,
    status: failures.length > 0 ? "incomplete" : "read",
    commits,
    pullRequests: [...merged.values()].sort((a, b) => a.number - b.number),
  });
}

const RANGE_BASES = new Set(["previous_flag", "nearest_earlier_tag", "release_commit_only"]);
const RANGE_STATUSES = new Set(["read", "incomplete", "unread"]);
const READ_STATES = new Set(["read", "not_permitted", "error"]);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isNullableSha = (v: unknown): v is string | null => v === null || isSha(v);
const isStatusCode = (v: unknown): v is number | null => v === null || (typeof v === "number" && Number.isSafeInteger(v));

function refOf(v: unknown, name: string, what: string): { ref: string; commitSha: string | null } {
  if (!isObj(v) || typeof v.ref !== "string" || v.ref.length === 0 || !isNullableSha(v.commitSha)) {
    throw new ReleaseInputError(`${name} has no ${what} {ref, commitSha}`);
  }
  return { ref: v.ref, commitSha: v.commitSha };
}

function readOf(v: unknown, name: string, what: string): ReadLogEntry {
  if (!isObj(v) || typeof v.endpoint !== "string" || typeof v.state !== "string" || !READ_STATES.has(v.state) || !isStatusCode(v.status)) {
    throw new ReleaseInputError(`${name} has ${what} that is not {endpoint, state, status}`);
  }
  const e: ReadLogEntry = { endpoint: v.endpoint, state: v.state as ReadState, status: v.status };
  if (v.pages !== undefined) {
    if (typeof v.pages !== "number" || !Number.isSafeInteger(v.pages) || v.pages < 0) throw new ReleaseInputError(`${name} has ${what} with bad pages`);
    e.pages = v.pages;
  }
  if (v.absent !== undefined) {
    if (v.absent !== true) throw new ReleaseInputError(`${name} has ${what} with bad absent`);
    e.absent = true;
  }
  if (v.errorKind !== undefined) {
    if (typeof v.errorKind !== "string") throw new ReleaseInputError(`${name} has ${what} with bad errorKind`);
    e.errorKind = v.errorKind;
  }
  if (v.partial !== undefined) {
    if (v.partial !== true) throw new ReleaseInputError(`${name} has ${what} with bad partial`);
    e.partial = true;
  }
  return e;
}

/**
 * Read a release range from its JSON, as readReleaseRange returns it, for `cejel attest --range`.
 * Every field is checked and nothing unknown is carried: a range that is not of this shape, or
 * whose parts contradict each other (an unread range with commits, a read range with failures), is
 * refused rather than guessed at.
 */
export function parseReleaseRange(bytes: Uint8Array, name: string): ReleaseRange {
  let doc: unknown;
  try {
    doc = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new ReleaseInputError(`${name} is not UTF-8 JSON`);
  }
  if (!isObj(doc)) throw new ReleaseInputError(`${name} is not a release range`);
  if (typeof doc.repository !== "string" || !/^[^/\s]+\/[^/\s]+$/.test(doc.repository)) throw new ReleaseInputError(`${name} names no repository`);
  const release = refOf(doc.release, name, "release");
  const previous = doc.previous === null ? null : refOf(doc.previous, name, "previous");
  if (doc.basis !== null && (typeof doc.basis !== "string" || !RANGE_BASES.has(doc.basis))) throw new ReleaseInputError(`${name} has an unknown basis`);
  if (typeof doc.status !== "string" || !RANGE_STATUSES.has(doc.status)) throw new ReleaseInputError(`${name} has an unknown status`);
  const status = doc.status as ReleaseRange["status"];
  const basis = doc.basis as ReleaseRange["basis"];
  let commits: string[] | null = null;
  if (doc.commits !== null) {
    if (!Array.isArray(doc.commits) || !doc.commits.every(isSha)) throw new ReleaseInputError(`${name} has commits that are not full SHAs`);
    commits = [...doc.commits];
  }
  if (!Array.isArray(doc.pullRequests)) throw new ReleaseInputError(`${name} has no pullRequests`);
  const pullRequests: MergedPullRequest[] = doc.pullRequests.map((p) => {
    if (
      !isObj(p) ||
      typeof p.number !== "number" ||
      !Number.isSafeInteger(p.number) ||
      p.number < 1 ||
      !isSha(p.mergeCommitSha) ||
      !isNullableSha(p.headSha) ||
      typeof p.mergedAt !== "string"
    ) {
      throw new ReleaseInputError(`${name} has a pull request that is not {number, mergeCommitSha, headSha, mergedAt}`);
    }
    return { number: p.number, mergeCommitSha: p.mergeCommitSha, headSha: p.headSha, mergedAt: p.mergedAt };
  });
  if (!Array.isArray(doc.failures)) throw new ReleaseInputError(`${name} has no failures list`);
  const failures: RangeFailure[] = doc.failures.map((f) => {
    const r = readOf(f, name, "a failure");
    const out: RangeFailure = { endpoint: r.endpoint, state: r.state, status: r.status };
    if (r.errorKind !== undefined) out.errorKind = r.errorKind;
    return out;
  });
  if (!Array.isArray(doc.reads)) throw new ReleaseInputError(`${name} has no reads list`);
  const reads = doc.reads.map((r) => readOf(r, name, "a read"));

  if (status === "unread" && (commits !== null || basis !== null || pullRequests.length > 0)) {
    throw new ReleaseInputError(`${name} is unread but lists commits, a basis or pull requests`);
  }
  if (status !== "unread" && (commits === null || basis === null)) throw new ReleaseInputError(`${name} is ${status} but has no commits or no basis`);
  if (status === "read" && failures.length > 0) throw new ReleaseInputError(`${name} is read but lists failures`);
  if (status !== "read" && failures.length === 0) throw new ReleaseInputError(`${name} is ${status} but lists no failure`);
  if (status !== "unread" && release.commitSha === null) throw new ReleaseInputError(`${name} is ${status} but its release commit is not resolved`);
  // A ref that is a full commit SHA names its own commit.
  for (const [what, ref] of [["release", release], ["previous", previous]] as const) {
    if (ref !== null && isSha(ref.ref) && ref.commitSha !== null && ref.commitSha !== ref.ref) {
      throw new ReleaseInputError(`${name} has a ${what} ref that is a commit SHA but resolves to another commit`);
    }
  }
  // The release commit is in its own range, unless the range is empty (the release is the previous release, or behind it).
  if (commits !== null && commits.length > 0 && release.commitSha !== null && !commits.includes(release.commitSha)) {
    throw new ReleaseInputError(`${name} lists commits that do not include the release commit`);
  }
  if (commits !== null) {
    const inRange = new Set(commits);
    for (const p of pullRequests) {
      if (!inRange.has(p.mergeCommitSha)) throw new ReleaseInputError(`${name} lists pull request #${p.number}, whose merge commit is not in the range`);
    }
  }
  return { repository: doc.repository, release, previous, basis, status, commits, pullRequests, failures, reads };
}

/** A range file as the release record names it: its name, the SHA-256 of its bytes, and the range. */
export interface ReleaseRangeFile {
  name: string;
  sha256: string;
  range: ReleaseRange;
}

/** Read a range file with the SHA-256 of its bytes, so the record and its Statement can name it. */
export function readReleaseRangeFile(bytes: Uint8Array, name: string): ReleaseRangeFile {
  const range = parseReleaseRange(bytes, name);
  return { name, sha256: createHash("sha256").update(bytes).digest("hex"), range };
}
