// Ported from BargLabs/darz-dev#108 (head 60ffb5f, test/fixtures/attest.ts). Hand-written inputs for
// cejel attest: a gate record as darz gate writes it
// (RFC 8785 bytes), claim records shaped as the claim check's record (an
// in-toto Statement, pretty-printed as an unsigned one is), and resolved
// release ranges.

import { canonicalize } from "../../canonical.js";
import type { ReleaseRange } from "../../range.js";

export const REPO = "acme/widget";
export const RELEASE_SHA = "a".repeat(40);
export const PREVIOUS_SHA = "b".repeat(40);
export const OTHER_SHA = "c".repeat(40);
export const READ_AT = "2026-12-14T12:00:00.000Z";

export function commitSha(n: number): string {
  return n.toString(16).padStart(40, "0");
}

type Status = "pass" | "fail" | "unverifiable" | "context";

const IDS = [
  "gate_files_owned",
  "human_review_required",
  "writer_not_approver",
  "agents_cannot_bypass",
  "required_checks_fail_closed",
  "agent_merges_touching_gates",
  "lessons_hold",
] as const;

export function gateRow(id: (typeof IDS)[number], status: Status, extra: Record<string, unknown> = {}) {
  const reasons =
    status === "fail"
      ? [{ code: "gate_files_unowned", message: "These gate files have no code owner.", subjects: [".github/workflows/ci.yml"] }]
      : status === "unverifiable"
        ? [{ code: "rate_limited", message: "GitHub refused these reads for rate limiting.", subjects: ["GET /repos/acme/widget/rulesets"] }]
        : [];
  return {
    id,
    title: `title of ${id}`,
    status,
    reasons,
    read: [`GET /repos/${REPO}`],
    context: status === "context" ? ["a note that is not the check itself"] : [],
    details: { nested: { list: [1, 2.5, "x"], flag: true, none: null }, "é-key": "ünïcode" },
    ...extra,
  };
}

export interface GateRecordOptions {
  repository?: string;
  commitSha?: string | null;
  statuses?: Partial<Record<(typeof IDS)[number], Status>>;
}

/** A gate record as darz gate writes it; every row passes unless `statuses` says otherwise. */
export function gateRecord(o: GateRecordOptions = {}) {
  const checks = IDS.map((id) => gateRow(id, o.statuses?.[id] ?? "pass"));
  const count = (s: Status) => checks.filter((c) => c.status === s).length;
  return {
    format: "darz-record-0.3",
    tool: { name: "darz", version: "0.6.4" },
    repository: o.repository ?? REPO,
    apiUrl: "https://api.github.com",
    defaultBranch: "main",
    commitSha: o.commitSha === undefined ? RELEASE_SHA : o.commitSha,
    ref: o.commitSha === undefined ? RELEASE_SHA : o.commitSha,
    readAt: "2026-12-14T11:00:00.000Z",
    options: { agents: ["coder-agent"], agentApps: [], gates: [], merges: 100, graphqlRulesetRoles: false, ref: null },
    classicProtection: "absent",
    reads: [{ endpoint: `/repos/${REPO}`, state: "read", status: 200 }],
    agentIdentities: [{ kind: "user", login: "coder-agent", source: "flag" }],
    checks,
    summary: { pass: count("pass"), fail: count("fail"), unverifiable: count("unverifiable"), context: count("context") },
    exitCode: count("fail") > 0 ? 1 : count("unverifiable") > 0 ? 2 : 0,
  };
}

/** The gate record's file bytes: RFC 8785 canonical JSON, as darz-record.json is written. */
export function gateRecordBytes(o: GateRecordOptions = {}): Buffer {
  return Buffer.from(canonicalize(gateRecord(o)), "utf8");
}

/** The gate record wrapped as darz gate's unsigned in-toto Statement, darz-record.intoto.json. */
export function gateStatementBytes(o: GateRecordOptions = {}): Buffer {
  const record = gateRecord(o);
  return Buffer.from(
    canonicalize({
      _type: "https://in-toto.io/Statement/v1",
      subject: [{ name: "darz-record.json", digest: { sha256: "0".repeat(64) } }],
      predicateType: "https://barglabs.ai/darz/gate-check/record/v0.3",
      predicate: record,
    }),
    "utf8",
  );
}

export interface ClaimRecordOptions {
  repository?: string;
  pullRequest: number;
  headSha?: string;
  verdict?: "pass" | "fail" | "unverifiable";
  predicateType?: string;
  forge?: { kind: string; host: string };
}

export function claimRows(verdict: "pass" | "fail" | "unverifiable") {
  const head = { id: "head:/headCommit", check: "head", field: "/headCommit", declared: "d".repeat(40), observed: "d".repeat(40), verdict: "pass" };
  if (verdict === "pass") return [head, { id: "count:/tests/0/count", check: "count", field: "/tests/0/count", declared: 40, observed: 40, verdict: "pass" }];
  if (verdict === "fail") {
    return [head, { id: "count:/tests/0/count", check: "count", field: "/tests/0/count", declared: 40, observed: 38, verdict: "fail", reason: "count_mismatch" }];
  }
  return [head, { id: "count:/tests/0/count", check: "count", field: "/tests/0/count", declared: 40, observed: null, verdict: "unverifiable", reason: "source_unreadable" }];
}

/** A claim check record: an in-toto Statement v1 with the claim check's predicate. */
export function claimRecord(o: ClaimRecordOptions) {
  const repository = o.repository ?? REPO;
  const headSha = o.headSha ?? "d".repeat(40);
  const verdict = o.verdict ?? "pass";
  const subject: Record<string, unknown> = { repository, pullRequest: o.pullRequest, headSha, mergeSha: commitSha(o.pullRequest) };
  if (o.forge) subject.forge = o.forge;
  return {
    _type: "https://in-toto.io/Statement/v1",
    subject: [{ name: `git+https://github.com/${repository}@${headSha}`, digest: { gitCommit: headSha } }],
    predicateType: o.predicateType ?? "https://barglabs.ai/dunstan/record/v0.1",
    predicate: {
      spec: "0.1.14",
      checker: { name: "dunstan", version: "0.1.30", digest: { sha256: "e".repeat(64) } },
      report: { sha256: "f".repeat(64), source: { kind: "pr-body", locator: `GET /repos/${repository}/pulls/${o.pullRequest}#body` } },
      block: { status: "found", sha256: "1".repeat(64), value: { dunstan: "0.1", headCommit: headSha, filesChanged: ["src/a.ts"] } },
      subject,
      evidence: {},
      claims: claimRows(verdict),
      verdict,
      digests: { claims: "2".repeat(64), evidence: "3".repeat(64) },
      rerun: { offline: "dunstan verify record.json", online: "dunstan rerun record.json" },
      assurance: { status: "unsigned", issuer: "self-generated" },
    },
  };
}

/** A claim record's file bytes, pretty-printed as an unsigned record is written. */
export function claimRecordBytes(o: ClaimRecordOptions): Buffer {
  return Buffer.from(`${JSON.stringify(claimRecord(o), null, 2)}\n`, "utf8");
}

/** A release range read in full, with the given merged pull requests (merge commit = commitSha(n)). */
export function readRange(pulls: number[], o: Partial<ReleaseRange> = {}): ReleaseRange {
  const commits = [...pulls.map((n) => commitSha(n)), RELEASE_SHA];
  return {
    repository: REPO,
    release: { ref: "v1.1.0", commitSha: RELEASE_SHA },
    previous: { ref: "v1.0.0", commitSha: PREVIOUS_SHA },
    basis: "previous_flag",
    status: "read",
    commits,
    pullRequests: pulls.map((n) => ({ number: n, mergeCommitSha: commitSha(n), headSha: "d".repeat(40), mergedAt: "2026-12-10T00:00:00Z" })),
    failures: [],
    reads: [{ endpoint: `/repos/${REPO}/compare/${PREVIOUS_SHA}...${RELEASE_SHA}?per_page=100`, state: "read", status: 200, pages: 1 }],
    ...o,
  };
}
