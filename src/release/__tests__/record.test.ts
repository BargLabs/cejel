// What the release record holds. Ported from BargLabs/darz-dev#108 (head 60ffb5f,
// test/attest-build.test.ts) and changed to the three results (Q attest-overall-result, 14 Dec):
// failed (exit 1), not_known (exit 2), holds (exit 0). The rule is record, never stop: every gate
// row and claim row is carried unchanged, and the record never reports that the release holds while
// anything failed or is not known.

import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { canonicalize } from "../canonical.js";
import { ReleaseInputError } from "../errors.js";
import { RELEASE_REASONS } from "../reasons.js";
import {
  RELEASE_RECORD_FORMAT,
  RELEASE_RECORD_PREDICATE_TYPE,
  buildReleaseRecord,
  buildReleaseStatement,
  parseClaimRecord,
  parseGateRecord,
  serializeReleaseRecord,
  serializeReleaseStatement,
} from "../record.js";
import {
  OTHER_SHA,
  READ_AT,
  RELEASE_SHA,
  REPO,
  claimRecord,
  claimRecordBytes,
  commitSha,
  gateRecord,
  gateRecordBytes,
  gateStatementBytes,
  readRange,
} from "./fixtures/release.js";

const sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");

function build(o: {
  gate?: Buffer;
  claims?: Buffer[];
  range?: ReturnType<typeof readRange> | null;
} = {}) {
  const gateBytes = o.gate ?? gateRecordBytes();
  return buildReleaseRecord({
    repository: REPO,
    apiUrl: "https://api.github.com",
    readAt: READ_AT,
    tool: { name: "cejel", version: "0.0.0-test" },
    release: "v1.1.0",
    previous: "v1.0.0",
    range: o.range === undefined ? readRange([]) : o.range,
    gate: parseGateRecord(gateBytes, "darz-record.json"),
    claims: (o.claims ?? []).map((b, i) => parseClaimRecord(b, `claim-${i}.json`)),
  });
}

const row = (a: ReturnType<typeof build>, id: string) => a.rows.find((r) => r.id === id);

describe("the record carries every gate row unchanged", () => {
  it("a failing gate row still yields a record, the row unchanged, result failed and exit 1", () => {
    const bytes = gateRecordBytes({ statuses: { gate_files_owned: "fail" } });
    const a = build({ gate: bytes });
    const input = gateRecord({ statuses: { gate_files_owned: "fail" } });
    expect(a.gate.rows).toEqual(input.checks);
    expect(a.gate.rows[0]).toMatchObject({ id: "gate_files_owned", status: "fail" });
    expect(a.summary.gate).toEqual({ pass: 6, fail: 1, unverifiable: 0, context: 0 });
    expect(a.summary.result).toBe("failed");
    expect(a.exitCode).toBe(1);
  });

  it("each gate row is byte-for-byte the same as in the input, with the input's SHA-256", () => {
    const bytes = gateRecordBytes({ statuses: { lessons_hold: "unverifiable", agent_merges_touching_gates: "context" } });
    const a = build({ gate: bytes });
    const text = bytes.toString("utf8");
    for (const r of a.gate.rows) expect(text).toContain(canonicalize(r));
    expect(canonicalize(a.gate.rows)).toBe(canonicalize(JSON.parse(text).checks));
    expect(a.gate.sha256).toBe(sha(bytes));
    expect(a.gate.input).toBe("record");
  });

  it("reads the gate record from darz gate's in-toto Statement too, rows unchanged", () => {
    const bytes = gateStatementBytes({ statuses: { writer_not_approver: "fail" } });
    const a = build({ gate: bytes });
    expect(a.gate.input).toBe("statement");
    expect(a.gate.sha256).toBe(sha(bytes));
    expect(a.gate.rows).toEqual(gateRecord({ statuses: { writer_not_approver: "fail" } }).checks);
  });

  it("a gate record whose only non-pass rows are context holds, exit 0: a context row gives no verdict", () => {
    const a = build({ gate: gateRecordBytes({ statuses: { agent_merges_touching_gates: "context", lessons_hold: "context" } }) });
    expect(a.summary.gate.context).toBe(2);
    expect(a.gate.rows.filter((r) => r.status === "context").map((r) => r.id)).toEqual(["agent_merges_touching_gates", "lessons_hold"]);
    expect(a.summary.result).toBe("holds");
    expect(a.exitCode).toBe(0);
  });

  it("a context row never hides a failure or an unverifiable row", () => {
    const f = build({ gate: gateRecordBytes({ statuses: { agent_merges_touching_gates: "context", gate_files_owned: "fail" } }) });
    expect(f.summary.result).toBe("failed");
    const u = build({ gate: gateRecordBytes({ statuses: { agent_merges_touching_gates: "context", lessons_hold: "unverifiable" } }) });
    expect(u.summary.result).toBe("not_known");
  });

  it("an unverifiable row with everything else passing gives not_known, never holds", () => {
    const a = build({
      gate: gateRecordBytes({ statuses: { required_checks_fail_closed: "unverifiable" } }),
      range: readRange([12]),
      claims: [claimRecordBytes({ pullRequest: 12, verdict: "pass" })],
    });
    expect(a.summary.gate).toEqual({ pass: 6, fail: 0, unverifiable: 1, context: 0 });
    expect(a.summary.claim).toEqual({ pass: 1, fail: 0, unverifiable: 0 });
    expect(a.summary.record).toEqual({ pass: 4, fail: 0, unverifiable: 0 });
    expect(a.summary.result).toBe("not_known");
    expect(a.exitCode).toBe(2);
  });
});

describe("one entry per merged pull request", () => {
  it("a merged pull request with no claim record is unverifiable with no_claim_record; not_known, exit 2", () => {
    const a = build({ range: readRange([12]) });
    expect(a.claim.entries).toEqual([
      expect.objectContaining({
        pullRequest: 12,
        mergeCommitSha: commitSha(12),
        inRange: true,
        status: "unverifiable",
        reasons: [expect.objectContaining({ code: "no_claim_record" })],
        records: [],
      }),
    ]);
    expect(a.summary.claim).toEqual({ pass: 0, fail: 0, unverifiable: 1 });
    expect(a.summary.result).toBe("not_known");
    expect(a.exitCode).toBe(2);
  });

  it("a matching claim record's verdict and claim rows are carried unchanged, with its SHA-256", () => {
    const bytes = [claimRecordBytes({ pullRequest: 12, verdict: "pass" }), claimRecordBytes({ pullRequest: 13, verdict: "fail" })];
    const a = build({ range: readRange([12, 13]), claims: bytes });
    const [e12, e13] = a.claim.entries;
    expect(e12?.status).toBe("pass");
    expect(e12?.reasons).toEqual([]);
    expect(e12?.records[0]?.sha256).toBe(sha(bytes[0] as Buffer));
    expect(e12?.records[0]?.verdict).toBe("pass");
    expect(e12?.records[0]?.claims).toEqual(claimRecord({ pullRequest: 12, verdict: "pass" }).predicate.claims);
    expect(e13?.status).toBe("fail");
    expect(e13?.records[0]?.claims).toEqual(claimRecord({ pullRequest: 13, verdict: "fail" }).predicate.claims);
    expect(a.summary.result).toBe("failed");
    expect(a.exitCode).toBe(1);
  });

  it("every claim row in the output deep-equals its input", () => {
    const verdicts = ["pass", "fail", "unverifiable"] as const;
    const bytes = verdicts.map((v, i) => claimRecordBytes({ pullRequest: 20 + i, verdict: v }));
    const a = build({ range: readRange([20, 21, 22]), claims: bytes });
    verdicts.forEach((v, i) => {
      const input = JSON.parse((bytes[i] as Buffer).toString("utf8"));
      expect(a.claim.entries[i]?.records[0]?.claims).toEqual(input.predicate.claims);
      expect(a.claim.entries[i]?.records[0]?.verdict).toBe(v);
    });
  });

  it("a claim record for a pull request outside the range is listed under outsideRange and changes nothing else", () => {
    const inRange = build({ range: readRange([12]), claims: [claimRecordBytes({ pullRequest: 12 })] });
    const withOutside = build({
      range: readRange([12]),
      claims: [claimRecordBytes({ pullRequest: 12 }), claimRecordBytes({ pullRequest: 99, verdict: "fail" })],
    });
    expect(withOutside.claim.outsideRange).toEqual([expect.objectContaining({ pullRequest: 99, verdict: "fail" })]);
    expect(withOutside.claim.entries).toEqual(inRange.claim.entries);
    expect(withOutside.summary).toEqual(inRange.summary);
    expect(withOutside.exitCode).toBe(inRange.exitCode);
    expect(withOutside.exitCode).toBe(0);
  });

  it("zero merged pull requests: the record says 0, and holds only because every gate row and record row passed", () => {
    const a = build({ range: readRange([]) });
    expect(a.claim.pullRequests).toBe(0);
    expect(a.claim.entries).toEqual([]);
    expect(a.summary.result).toBe("holds");
    expect(a.exitCode).toBe(0);
    const b = build({ range: readRange([]), gate: gateRecordBytes({ statuses: { lessons_hold: "unverifiable" } }) });
    expect(b.claim.pullRequests).toBe(0);
    expect(b.summary.result).toBe("not_known");
    expect(b.exitCode).toBe(2);
  });
});

describe("the record's own rows", () => {
  it("every row passes when the inputs are for this repository and the release commit", () => {
    const a = build({ range: readRange([12]), claims: [claimRecordBytes({ pullRequest: 12 })] });
    expect(a.rows.map((r) => [r.id, r.status])).toEqual([
      ["gate_record_repository", "pass"],
      ["gate_record_commit", "pass"],
      ["claim_records_repository", "pass"],
      ["release_range", "pass"],
    ]);
    expect(a.summary.record).toEqual({ pass: 4, fail: 0, unverifiable: 0 });
    expect(a.summary.result).toBe("holds");
    expect(a.exitCode).toBe(0);
  });

  it("a gate record at another commit gives gate_record_not_at_release_commit, and its rows are still recorded", () => {
    const a = build({ gate: gateRecordBytes({ commitSha: OTHER_SHA }) });
    expect(row(a, "gate_record_commit")).toMatchObject({
      status: "unverifiable",
      reasons: [expect.objectContaining({ code: "gate_record_not_at_release_commit", subjects: [OTHER_SHA] })],
    });
    expect(a.gate.rows).toEqual(gateRecord({ commitSha: OTHER_SHA }).checks);
    expect(a.summary.result).toBe("not_known");
    expect(a.exitCode).toBe(2);
  });

  it("a gate record with no commit is not at the release commit", () => {
    const a = build({ gate: gateRecordBytes({ commitSha: null }) });
    expect(row(a, "gate_record_commit")?.reasons[0]?.code).toBe("gate_record_not_at_release_commit");
  });

  it("a gate record for another repository gives gate_record_other_repository, rows still recorded", () => {
    const a = build({ gate: gateRecordBytes({ repository: "other/repo" }) });
    expect(row(a, "gate_record_repository")).toMatchObject({
      status: "unverifiable",
      reasons: [expect.objectContaining({ code: "gate_record_other_repository", subjects: ["other/repo"] })],
    });
    expect(a.gate.rows).toHaveLength(7);
    expect(a.exitCode).toBe(2);
  });

  it("repository names compare as GitHub does, without case", () => {
    const a = build({ gate: gateRecordBytes({ repository: "Acme/Widget" }) });
    expect(row(a, "gate_record_repository")?.status).toBe("pass");
  });

  it("a claim record for another repository gives claim_record_other_repository, and is still recorded", () => {
    const bytes = claimRecordBytes({ pullRequest: 12, repository: "other/repo", verdict: "fail" });
    const a = build({ range: readRange([12]), claims: [bytes] });
    expect(row(a, "claim_records_repository")).toMatchObject({
      status: "unverifiable",
      reasons: [expect.objectContaining({ code: "claim_record_other_repository", subjects: ["other/repo#12"] })],
    });
    expect(a.claim.otherRepository).toEqual([
      expect.objectContaining({ repository: "other/repo", pullRequest: 12, verdict: "fail", sha256: sha(bytes) }),
    ]);
    expect(a.claim.otherRepository[0]?.claims).toEqual(claimRecord({ pullRequest: 12, verdict: "fail" }).predicate.claims);
    // The record is not about this repository, so the entry for the same number still has no claim record.
    expect(a.claim.entries[0]).toMatchObject({ pullRequest: 12, status: "unverifiable", records: [] });
    expect(a.exitCode).toBe(2);
  });

  it("a claim record from another forge is for another repository", () => {
    const bytes = claimRecordBytes({
      pullRequest: 12,
      forge: { kind: "gitlab", host: "gitlab.com" },
      predicateType: "https://barglabs.ai/dunstan/record/v0.1-gitlab",
    });
    const a = build({ range: readRange([12]), claims: [bytes] });
    expect(row(a, "claim_records_repository")?.reasons[0]?.code).toBe("claim_record_other_repository");
    expect(a.claim.otherRepository).toHaveLength(1);
  });

  it("with no claim record given, the claim records row says so in its context", () => {
    const a = build();
    expect(row(a, "claim_records_repository")?.context).toEqual(["No claim record was given."]);
  });

  it("an unread range gives release_range_unreadable, and every claim record is still listed, none dropped", () => {
    const range = readRange([], {
      status: "unread",
      basis: null,
      commits: null,
      pullRequests: [],
      failures: [{ endpoint: `/repos/${REPO}/compare/x...y?per_page=100`, state: "not_permitted", status: 403 }],
    });
    const a = build({ range, claims: [claimRecordBytes({ pullRequest: 12 }), claimRecordBytes({ pullRequest: 13, verdict: "fail" })] });
    expect(row(a, "release_range")).toMatchObject({
      status: "unverifiable",
      reasons: [expect.objectContaining({ code: "release_range_unreadable", subjects: [`/repos/${REPO}/compare/x...y?per_page=100`] })],
    });
    expect(a.claim.pullRequests).toBeNull();
    expect(a.claim.outsideRange).toEqual([]);
    // No merged head is known for either, so neither record gives a verdict (#782): not even the
    // failing one, which may be about code that was never merged.
    expect(a.claim.entries.map((e) => [e.pullRequest, e.inRange, e.status, e.reasons.map((r) => r.code)])).toEqual([
      [12, null, "unverifiable", ["merged_head_not_known"]],
      [13, null, "unverifiable", ["merged_head_not_known"]],
    ]);
    expect(a.claim.entries.flatMap((e) => e.records.map((r) => r.verdict))).toEqual(["pass", "fail"]);
    expect(a.summary.result).toBe("not_known");
    expect(a.exitCode).toBe(2);
  });

  it("an incomplete range keeps every pull request found and every claim record, and names rate limiting", () => {
    const range = readRange([12], {
      status: "incomplete",
      failures: [
        { endpoint: `/repos/${REPO}/commits/${commitSha(13)}/pulls?per_page=100`, state: "error", status: 403, errorKind: "rate_limited" },
      ],
    });
    const a = build({ range, claims: [claimRecordBytes({ pullRequest: 13 })] });
    expect(row(a, "release_range")?.reasons.map((r) => r.code)).toEqual(["release_range_unreadable", "rate_limited"]);
    expect(a.claim.pullRequests).toBe(1);
    expect(a.claim.entries.map((e) => [e.pullRequest, e.inRange, e.status])).toEqual([
      [12, true, "unverifiable"],
      [13, null, "unverifiable"],
    ]);
    expect(a.claim.outsideRange).toEqual([]);
    expect(a.exitCode).toBe(2);
  });

  it("a range with no previous release says so and still passes on its own", () => {
    const a = build({ range: readRange([], { previous: null, basis: "release_commit_only", commits: [RELEASE_SHA] }) });
    expect(a.range.basis).toBe("release_commit_only");
    expect(a.range.previous).toBeNull();
    expect(a.range.commits).toEqual([RELEASE_SHA]);
    expect(row(a, "release_range")?.status).toBe("pass");
  });

  it("every reason code an attest row or entry gives is in the attest reasons list", () => {
    for (const code of [
      "no_claim_record",
      "claim_record_not_at_merged_head",
      "merged_head_not_known",
      "gate_record_other_repository",
      "claim_record_other_repository",
      "gate_record_not_at_release_commit",
      "release_range_unreadable",
      "release_range_not_given",
      "rate_limited",
    ]) {
      expect(RELEASE_REASONS[code], code).toMatch(/\.$/);
    }
  });
});

describe("files", () => {
  it("is cejel-release-record-0.1, and the same inputs and readAt give identical bytes", () => {
    const make = () =>
      build({
        range: readRange([13, 12]),
        claims: [claimRecordBytes({ pullRequest: 13, verdict: "fail" }), claimRecordBytes({ pullRequest: 12 })],
      });
    const one = serializeReleaseRecord(make());
    const two = serializeReleaseRecord(make());
    expect(Buffer.from(one.bytes).equals(Buffer.from(two.bytes))).toBe(true);
    expect(one.sha256).toBe(two.sha256);
    expect(one.sha256).toBe(sha(one.bytes));
    const text = new TextDecoder().decode(one.bytes);
    expect(text).toBe(canonicalize(JSON.parse(text)));
    expect(make().format).toBe(RELEASE_RECORD_FORMAT);
    expect(RELEASE_RECORD_FORMAT).toBe("cejel-release-record-0.1");
  });

  it("claim records given in another order give the same bytes", () => {
    const a = [claimRecordBytes({ pullRequest: 13 }), claimRecordBytes({ pullRequest: 12 }), claimRecordBytes({ pullRequest: 99 })];
    const one = build({ range: readRange([12, 13]), claims: a });
    const two = build({ range: readRange([12, 13]), claims: [...a].reverse() });
    // File names differ with position in this helper, so compare without them.
    const strip = (x: ReturnType<typeof build>) => JSON.parse(JSON.stringify(x, (k, v) => (k === "name" ? undefined : v)));
    expect(strip(one)).toEqual(strip(two));
  });

  it("the Statement is unsigned in-toto v1 with the release record predicate type, subjects the release commit and each input", () => {
    const gate = gateRecordBytes();
    const claims = [claimRecordBytes({ pullRequest: 12 })];
    const a = build({ gate, claims, range: readRange([12]) });
    const s = buildReleaseStatement(a);
    expect(s._type).toBe("https://in-toto.io/Statement/v1");
    expect(s.predicateType).toBe(RELEASE_RECORD_PREDICATE_TYPE);
    expect(RELEASE_RECORD_PREDICATE_TYPE).toBe("https://barglabs.ai/cejel/release-record/v0.1");
    expect(s.predicate).toEqual(a);
    expect(s.subject).toEqual([
      { name: `git+https://github.com/${REPO}`, digest: { gitCommit: RELEASE_SHA } },
      { name: "darz-record.json", digest: { sha256: sha(gate) } },
      { name: "claim-0.json", digest: { sha256: sha(claims[0] as Buffer) } },
    ]);
    const bytes = serializeReleaseStatement(s);
    expect(new TextDecoder().decode(bytes)).toBe(canonicalize(s));
  });
});

describe("inputs that are not records", () => {
  it("refuses a gate file that is not a gate record or its Statement", () => {
    expect(() => parseGateRecord(Buffer.from("not json"), "x")).toThrow(ReleaseInputError);
    expect(() => parseGateRecord(Buffer.from("{}"), "x")).toThrow(ReleaseInputError);
    expect(() => parseGateRecord(claimRecordBytes({ pullRequest: 1 }), "x")).toThrow(ReleaseInputError);
    const noRows = JSON.stringify({ ...gateRecord(), checks: [] });
    expect(() => parseGateRecord(Buffer.from(noRows), "x")).toThrow(/no check rows/);
  });

  it("refuses a claim file that is not a claim record", () => {
    expect(() => parseClaimRecord(Buffer.from("[]"), "x")).toThrow(ReleaseInputError);
    expect(() => parseClaimRecord(gateRecordBytes(), "x")).toThrow(ReleaseInputError);
    const odd = { ...claimRecord({ pullRequest: 1 }), predicateType: "https://example.com/other/v1" };
    expect(() => parseClaimRecord(Buffer.from(JSON.stringify(odd)), "x")).toThrow(ReleaseInputError);
  });
});

describe("no release range given (the cejel CLI reads no network)", () => {
  it("the range is not given: release_range_not_given, every claim record listed, result not_known at best", () => {
    const a = build({ range: null, claims: [claimRecordBytes({ pullRequest: 12 })] });
    expect(a.range.given).toBe(false);
    expect(a.range.status).toBe("unread");
    expect(a.claim.pullRequests).toBeNull();
    expect(a.claim.entries.map((e) => [e.pullRequest, e.inRange, e.status])).toEqual([[12, null, "unverifiable"]]);
    expect(a.claim.entries[0]?.reasons.map((r) => r.code)).toEqual(["merged_head_not_known"]);
    expect(row(a, "release_range")).toMatchObject({ status: "unverifiable", reasons: [expect.objectContaining({ code: "release_range_not_given" })] });
    expect(row(a, "gate_record_commit")?.reasons[0]?.code).toBe("release_range_not_given");
    expect(a.summary.result).toBe("not_known");
    expect(a.exitCode).toBe(2);
  });

  it("a full commit SHA given as the release names the release commit, so the gate record's commit is compared", () => {
    const a = buildReleaseRecord({
      repository: REPO,
      apiUrl: "https://api.github.com",
      readAt: READ_AT,
      tool: { name: "cejel", version: "0.0.0-test" },
      release: RELEASE_SHA,
      previous: null,
      range: null,
      gate: parseGateRecord(gateRecordBytes(), "darz-record.json"),
      claims: [],
    });
    expect(a.release).toEqual({ ref: RELEASE_SHA, commitSha: RELEASE_SHA });
    expect(row(a, "gate_record_commit")?.status).toBe("pass");
    expect(row(a, "release_range")?.status).toBe("unverifiable");
    expect(a.summary.result).toBe("not_known");
  });

  it("a failing row still gives failed with no range", () => {
    const a = build({ range: null, gate: gateRecordBytes({ statuses: { gate_files_owned: "fail" } }) });
    expect(a.summary.result).toBe("failed");
    expect(a.exitCode).toBe(1);
  });
});
