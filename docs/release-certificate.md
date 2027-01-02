# The release certificate (`cejel attest`)

`cejel attest` builds one **release record** from what two other checks found for a release, and
renders it as the **release certificate**:

- the **gate check**, Darz (`@barglabs/darz`): whether the repository's gate holds against coding
  agents, read as a gate record (`darz-record.json` or `darz-record.intoto.json`);
- the **claim check**, Dunstan: whether what a coding agent reported for a pull request matches the
  repository's record, read as one claim record per pull request (an in-toto Statement JSON).

Cejel reads those records. It imports no code from Darz or Dunstan, and neither depends on Cejel.

## Record, never stop

The record always gets written. Every gate row and every claim row is carried byte for byte as
it was given, fail and unverifiable included. Every pull request merged in the release is listed,
including those with no claim record. The record never reports that the release holds while
anything failed or is not known.

## The three results

| Result | When | Exit |
|---|---|---|
| `failed` | any gate row, claim entry or record row failed | 1 |
| `not_known` | none failed, but a row or entry is unverifiable; a merged pull request with no claim record is one of these | 2 |
| `holds` | every row and entry that gives a verdict passed | 0 |

A gate row with status `context` gives no verdict. It is counted, listed under its own heading for
a person to read, and never changes the result. As in
[ADR-0017](adr/0017-three-report-outcomes.md), what was not established is never counted as
holding.

The result is in the record (`summary.result`) and in the exit code. The certificate does not
print it as a line: see [The certificate](#the-certificate).

## Inputs

```
cejel attest <owner>/<repo> --release <tag|sha> --gate <file> --out <dir>
  [--previous <tag|sha>] [--claim <file>]... [--range <file>] [--report <file>] [--api-url <url>]
```

| Flag | What it takes |
|---|---|
| `--release` | the release, a tag or commit SHA (required) |
| `--previous` | the previous release, as the range was read |
| `--gate` | the gate record (required) |
| `--claim` | a claim record; give one per pull request (repeatable) |
| `--range` | the release range (see below) |
| `--report` | Cejel's own `report.json` for the repository at the release commit, for the codebase rating; the record names it by the SHA-256 of its bytes |
| `--api-url` | the GitHub API URL the inputs came from; it names the release commit in the Statement (default `https://api.github.com`) |
| `--out` | the output directory (required) |

The claim check's record predicate types this version reads: `https://barglabs.ai/dunstan/record/v0.1`,
its `v0.2-draft`, and the GitLab profile `v0.1-gitlab` and `v0.1-gitlab-draft`. A GitLab record is
always a record for another forge here.

### The release range is a file

Cejel is offline: it reads only the files it is given, and nothing in it reaches the network. Which
pull requests were merged in a release has to be read from GitHub. So the range comes in as a
file: the JSON that `readReleaseRange` (in `@cejel/cejel/release`) returns. Hosted reads it there,
in a Worker, with its own fetch. The release and previous refs given on the command line must match
the range's, or the command stops with a usage error.

With no `--range`, the record says so (`release_range_not_given`), lists every claim record given,
and the result is at best `not_known`. With a range file, the record names it by file name and the
SHA-256 of its bytes (`range.source`), and the Statement lists it as a subject after the gate
record. A range file is refused when a ref that is a full commit SHA resolves to another commit, or
when its commits leave out the release commit. If `--release` is a full commit SHA, it names the release
commit, so the gate record's commit can still be compared.

A range has a **basis**: `previous_flag` (the previous release was given), `nearest_earlier_tag`
(the nearest tag among the release commit's ancestors, read up to 1,000 commits), or
`release_commit_only` (no earlier tag: the range is the release commit alone). Its **status** is
`read` (every read succeeded), `incomplete` (the commits were read, but the pull requests of some
were not), or `unread`.

## The record's own rows

| Row | Passes when | Otherwise |
|---|---|---|
| `gate_record_repository` | the gate record is for this repository | `gate_record_other_repository` |
| `gate_record_commit` | the gate record was read at the release commit | `gate_record_not_at_release_commit`, or the range reason when the release commit is not known |
| `claim_records_repository` | every claim record is for this repository and forge | `claim_record_other_repository` |
| `release_range` | the range was given and read in full | `release_range_not_given`, `release_range_unreadable`, `rate_limited` |

A row that does not pass is `unverifiable`: it says something is not known, never that something
failed.

## Claim entries: joined on the merged head

A claim record is joined to a merged pull request on the head commit it checked, never on the pull
request number alone. Each entry carries the head commit GitHub merged (`headSha`, from the range).
Only claim records made at that head give a verdict: the entry fails if one of them fails, is
`unverifiable` if one of them could not be checked, and passes if they all pass. A claim record
made at another head says nothing about the merged code. It is carried unchanged and named under
`claim_record_not_at_merged_head`, but it gives no verdict, passing or failing. An entry with no
record at the merged head is `unverifiable`. When the merged head is not known, because there is no
range, the range does not list the pull request, or it lists no head commit, the entry is
`unverifiable` (`merged_head_not_known`) whatever its records say.

Operator ruling, 16 Dec 2026: a failing claim record made at another head, or with no merged head
known, gives no verdict either. The release is then `not_known` (exit 2), not `failed`, because a
failure about code that was never merged is not a finding about the release. It is never `holds`.

### Reason codes

| Code | Meaning |
|---|---|
| `no_claim_record` | No claim record was given for this merged pull request, so what its coding agent reported is unchecked. An entry with no claim record never holds. |
| `claim_record_not_at_merged_head` | A claim record was made at a head commit other than the one GitHub merged. It is carried, but gives no verdict. The records and their heads are the subjects. |
| `merged_head_not_known` | The head commit merged for this pull request is not known, so no claim record gives a verdict. |
| `gate_record_other_repository` | The gate record is for another repository. Its rows are carried, but say nothing about this one. |
| `claim_record_other_repository` | A claim record is for another repository or forge. It is carried, but says nothing about this repository's pull requests. |
| `gate_record_not_at_release_commit` | The gate record was read at another commit, so its rows may not describe the gate at the release. |
| `release_range_unreadable` | The range, or its pull requests, could not be read in full. The failed reads are the subjects. |
| `release_range_not_given` | No range was given, so which pull requests were merged is not known. |
| `rate_limited` | GitHub refused some of the range's reads for rate limiting. |

The gate check's own reason codes stay inside its rows, unchanged.

## The certificate

`certificate.html` is in Cejel's certificate format: the scan certificate's styles (shared through
`src/witan/certificate-css.ts`), its "Read this first" box, the Cejel mark, a meta table with a side
panel, and sections as cards. It opens with four lists, the same four questions Cejel's scan
certificate opens with, fed by the gate and claim rows unchanged:

- **What holds:** gate rows that passed, pull requests whose claim records at the merged head all
  passed, and record rows that passed.
- **What is wrong:** gate rows and claim entries that failed.
- **What is not known:** gate rows that could not be checked, pull requests with no claim record,
  with no claim record at the merged head, with no merged head known, or with claims that could not
  be checked, and record rows that did not pass.
- **What to check next:** one line for each wrong or not-known item.

The first page has **no overall verdict line**. The record's result is in `summary.result` and the
exit code. The side panel beside the title holds counts for the release, not a score.

Below the first page, each section is built only from the record and Cejel's own report:

1. **Gate check:** every gate row, unchanged, with its reasons.
2. **Claim check:** one entry for each merged pull request, with its claim rows or "No claim
   record"; then claim records for pull requests outside the range, and for another repository.
   The record's own rows follow.
3. **Context:** every context row, under a heading that says a person should read it; agent merges
   that touched gate files come first.
4. **Lessons:** the gate record's lessons row and each lesson's details as recorded.
5. **Standards mapping:** each gate check, with the SLSA Source Track requirement it gives evidence
   toward ([requirements](https://slsa.dev/spec/v1.2/source-requirements)). It states evidence
   toward a requirement, never that a requirement is met, and states no SLSA level.
6. **Counts:** rows by status, merged pull requests, and how many have a claim record.
7. **Codebase rating:** Cejel's own rating of the code, from `--report`, in its own section with its
   notice, in the scan certificate's format: the score out of 4.0, Cejel's label (Verified,
   Conditional, At risk or Unverified, exactly as the scan certificate prints them), the code and
   process scores, and each criterion with its score and band. It rates the codebase, not the
   release, and changes nothing above; the label appears nowhere else on the certificate. The
   section says whether the report is for the release commit. With no report it says none was
   given: hosted never reads the code, so the report comes from a Cejel scan run where the code is,
   at the release commit.

The record names the report it was built with, by file name and the SHA-256 of its bytes, in its
`report` field (null when none was given), and the Statement lists it as a subject. The rating is
therefore bound to the record, and to any signature over it. The certificate is rendered only with
that report: a different report, or none when the record names one, is refused. The section shows
the report's name and SHA-256.

The terminal block prints the same four lists, the counts and the rating line. The same record and
report, rendered by the same cejel version, give the same certificate, byte for byte.

## Rendering a stored record again (`--record`)

```bash
npx @cejel/cejel@<version> attest --record release-record.json --report report.json --out again
```

`--record` reads a stored `release-record.json`, one made by a service such as Darz Hosted
included, and writes the same four files from it. It takes only `--report` and `--out`; the
repository, the release and every input are the record's. Give `--report` exactly when the record
names a report (its `report` field), with the same file.

It refuses (exit 64, nothing written) a record that:

- is not a `cejel-release-record-0.1` record, or has a field the format does not have;
- is not byte for byte its own RFC 8785 canonical JSON, so not the bytes that were written and
  hashed (a pretty-printed copy, or one with a trailing newline, is refused);
- does not hold together: built again from what it holds, by the rules that made it, it does not
  give the same bytes. This recomputes the counts, the result and the exit code, each claim entry's
  status from its records and merged head, each of its own rows from the gate record, the release
  commit and the range (not only the row's status from its reasons), where each claim record is
  placed (an entry, outside the range, or another repository), the merged pull request count, the
  sorting, and duplicates.

What it cannot recheck is which pull requests the range listed. The record carries them only as its
entries, so a record with an entry removed, and its counts changed to match, still holds together.
The range file's SHA-256 (`range.source`) names the file that settles it.

It does not check a signature. Hosted signs the Statement; check that signature with the tool it
names, against the `release-record.intoto.json` this writes, which has the same bytes as the
Statement that was signed.

`release-record.json` is written back byte for byte, so its `.sha256` and the Statement are the
same too. The certificate is made by the cejel version that renders it. Run the version the record
names in `tool.version`, and the certificate has the same bytes as the one made with the record.
Another version still renders it, says on stderr which version built the record and that the
certificate may differ, and prints the `npx @cejel/cejel@<version>` command that gives the same
bytes. It prints that command only when the record's version is plain semver, with the paths quoted
as shell words, because the record may come from someone else. The exit code is the record's.

## A certificate produced by a service

The certificate is Cejel's wherever it is made. When a service builds the record with the library
(`@cejel/cejel/release`), for example Darz hosted, it passes its own name as `producer`. The record
then carries `producer`, and the certificate is still titled **Cejel release certificate**, in the
same format. Its header adds a "Produced by" line, and its footer says the certificate was produced
by that service with the cejel library and that Cejel signs nothing in it. The four lists and every
section are the same with or without a producer. The producer is the caller's statement, shown as
the record names it; Cejel does not check it. A record made by `cejel attest` has `producer: null`.

## Standards mapping: SLSA Source Track

Section 5 of the certificate carries this table. It names, for each gate check, the requirement on
SLSA v1.2's [Source Track requirements page](https://slsa.dev/spec/v1.2/source-requirements) that
the check gives evidence toward. It is evidence toward a requirement, read for one release; it does
not say that the requirement is met, and no SLSA level is stated for any repository or anyone. A
gate check whose row failed or could not be checked gives no evidence. The source of the rows is
`src/release/standards.ts`; a test keeps this table and that file the same.

<!-- release-standards-mapping:start -->
| Gate check | Source Track requirement it gives evidence toward |
|---|---|
| `gate_files_owned` | Continuous technical controls |
| `human_review_required` | Continuous technical controls; Two-party review; Two-party review (final revision approved) |
| `writer_not_approver` | Continuous technical controls; Two-party review |
| `agents_cannot_bypass` | Continuous technical controls |
| `required_checks_fail_closed` | Continuous technical controls |
| `agent_merges_touching_gates` | Two-party review; Two-party review (trusted robot contributions) |
| `lessons_hold` | none mapped |
<!-- release-standards-mapping:end -->

What the gate check reads for each requirement:

- **Continuous technical controls:** the rulesets and branch protection in force, and whether the
  control holds against coding agents. It is one reading, at one time; SLSA asks the organization to
  show that the control is enforced continuously, and to document it.
- **Two-party review:** whether a person other than the writer must approve a change. SLSA asks
  for two trusted persons, who are people the organization has authorized; a change written by a
  coding agent and approved by one person has one at most.
- **Two-party review (final revision approved):** whether stale approvals are dismissed and whether the last push must be approved by someone else.
- **Two-party review (trusted robot contributions):** agent merges that touched gate files, leaving
  out dependency bots unless they are declared; an exception for a trusted robot is the
  organization's decision. The gate check does not read what SLSA asks of such a robot: that no one
  person can influence its identity or its code.

## Files

| File | What it is |
|---|---|
| `release-record.json` | the record, `cejel-release-record-0.1`, RFC 8785 canonical JSON |
| `release-record.json.sha256` | its SHA-256, in `sha256sum` format |
| `release-record.intoto.json` | an **unsigned** in-toto Statement v1, predicate type `https://barglabs.ai/cejel/release-record/v0.1`, predicate the record unchanged |
| `certificate.html` | the release certificate |

The Statement's subjects are the release commit (by `gitCommit`, when it is known and the web URL
behind the API URL can be told), the gate record input, each claim record input and, when one was
given, Cejel's report (by the SHA-256 of their bytes). `cejel attest` signs nothing. A signer wraps the Statement in a DSSE envelope with
payload type `application/vnd.in-toto+json`.

## Exit codes

| Exit | Meaning |
|---|---|
| 0 | holds |
| 1 | failed |
| 2 | not known |
| 64 | usage error, or an input that is not what its flag takes; nothing is written |
| 70 | internal error |

## The library: `@cejel/cejel/release`

For hosted and any other caller. Every export is pure, with no file, process or network access:
`parseGateRecord`, `parseClaimRecord`, `parseReleaseRange`, `parseCejelReport`, `readCejelReport`
(the report with the SHA-256 of its bytes, as `buildReleaseRecord` and `renderReleaseCertificate`
take it), `parseReleaseRecord` (a stored record, checked as `--record` checks it), `buildReleaseRecord`,
`serializeReleaseRecord`, `buildReleaseStatement`, `serializeReleaseStatement`,
`renderReleaseCertificate`, `renderReleaseTerminal`, `buildReleaseFirstPage`, and `readReleaseRange`,
which reads GitHub with GET requests only, through the fetch function it is given.

It loads in a Cloudflare Worker with `nodejs_compat`. The only Node built-in it uses is
`node:crypto` (`createHash`, for SHA-256); it also uses the web globals `TextEncoder`,
`TextDecoder` and `URL`. A test bundles the entry and runs it in a context that has no other.
