# Cejel rubric changelog

Every change to how Cejel scores a repository is recorded here, with a full before/after
delta across the published corpus — score, verdict, and rank for every repository,
"no repository moved" stated explicitly when that is the result. A rubric version bump
that ships without an entry here is a bug, not a release.

**Two controls enforce that rule, and they see different things.** The first is the
rubric-rescore-protocol regression guard in the source monorepo's test suite, which fails the
build if `WITAN_RUBRIC_VERSION` changes without a matching entry below. It is keyed on an
identifier this project's own authors control, so it cannot see a scoring change made *under an
unchanged identifier* — and that is not a hypothetical, it happened five times in 0.4.9 under the
calibrated public default (see the entry below it, and the 2026-09-16 entry that records the
miss). The second, added on 2026-09-16, does not read the identifier at all:
`src/witan/__tests__/rubric-behaviour-fingerprint.test.ts` scores a committed corpus of synthetic
repositories under every selectable rubric and fails when the measured result moves away from a
committed pin, naming the rubric and the criteria. Every fingerprint it pins is cited in this file,
so re-pinning one requires writing here.

This changelog exists because a public leaderboard that can silently re-score another
repository is not a standard, it is a rumor with a number attached — see this repository's
README, "The public leaderboard: what we redact, what we exclude, and where we were wrong"
section, which this changelog continues.

## 2026-12-21 — rc.5 follow-up: direct pytest targets and bounded Flutter control flow

The post-review rc.5 reader now treats a `conftest.py` explicitly selected by pytest as a test
module, including a file and node selection, while retaining skip and collection-hook safeguards.
In an additional synthetic repository with an asserting selected conftest and one other asserting
test, v27 and the earlier v28 score the non-hollow share at 1/2 and A1 at 2.0; corrected v28
scores the share at 2/2 and A1 at 2.3. A selected skipped test stays hollow. This is a prospective
v28 correction; v27 and the public v17 default do not change.

The Flutter reader also declines registration after an uncertain earlier exit, and assertions
behind unsupported control flow, including an unbraced false conditional. These checks avoid
crediting lexical assertions that cannot execute. The existing review lesson seeds remain on main.
No holdout or calibration ran; these are synthetic regressions, not claims about real cases.

The unchanged whole-rubric driver scored 1,429 synthetic and 32 behaviour fixtures under all
12 selectable rubrics in four disjoint passes per checkout, with zero errors. The comparison
uses the then-current main `d57c3d3630913551a4f3aca55a5af1b76b802ecb`, v0.7.0
`309dae8fb2297653ce009c6aaf0bbce8d5602802`, and the follow-up working tree, with the same
fixture inputs. Against each baseline, v17–v27 have 15,708 matching synthetic hashes
(1,428 fixtures × 11 versions) and 352 matching behaviour hashes, with zero differences. One
symlink-dependent fixture is excluded from cross-checkout comparisons. Compared with that
then-current main, v28 has identical report hashes for all 1,428 comparable synthetic and all 32 behaviour
fixtures: no score, status, composite, finding or evidence changes on that inventory. The direct
pytest-target and Flutter-control-flow examples above are additional synthetic regressions outside
that inventory. No behaviour fingerprint pin or published score moved.

The measured working-tree SHA-256 values for `src/witan/repo-signals.ts`,
`src/witan/rubric-version.ts`, `src/witan/scoring.ts`, the rc.5 fixture file, and the A5 fixture
file were respectively `0a9ce7eb0e1bf3d68a7bf491f3f9b3e388fc58d82c33023c523b890592560012`,
`b80f578a366581947c61facd38e6d313bd504b96b27f366a27f2968cee2b4b33`,
`839f5da66dd1d2bb89fbe8745dfe5052969389e0d68cf52d44a49ca6d73a181c`,
`beead52feb4417701c168beba6ca0f7d91fc5f13300d23c241c47552879369bc`, and
`658353e7e96351e9637caafea113e5688d6eba53a6929a928679f0644116946a`. The driver records the
base commit because the correction was uncommitted during measurement; these hashes identify the
files measured.

## 2026-12-20 (rc.5) — prospective v28 only: Flutter credit needs a real test, a support conftest.py leaves the non-hollow share, B3 reports connected workflows; v17-v27 unchanged; v28 can rise above v27 by the support-file item; no published score moved

**Status.** Prospective, v28 only (goal_cejel_v28_rc5_test_ci_scope_2026-12-19; the operator
directed v28-only corrections with v27 unchanged). No holdout or calibration ran, and this entry
makes no precision, recall or promotion claim. Nothing here is drawn from a development case. The
public default stays v17.

**What changed** (each gated on `usesV28OwnReadings`; the v28 declaration in
`src/witan/rubric-version.ts` states each one, dated 19 Dec 2026):
- **Item A (A1, narrows item D).** A `flutter_test` dev dependency alone earns no credit. A
  repository earns at most one Flutter runner-configuration credit, however many manifests
  qualify. The manifest must not sit beneath a test, example, demo, fixture, sample, mock,
  vendored or CI directory (`isV28NonProductionPath`), nor a template or generated one. Its own
  package (by path: a nested pubspec.yaml starts another package) must hold a tracked, readable
  `test/**/*_test.dart`. Readable means a regular file within the content limit that is not a Git
  LFS pointer. That file must hold a recognised declaration:
  - an uncommented `test(` or `testWidgets(` call with a literal description and a function
    literal;
  - no `skip:` other than `false` on the call or on an enclosing `group(`, and no library-level
    `@Skip(`;
  - a body that reads as asserting under the share's own reading and calls `expect(` on a subject
    that is not a literal.

  Anything else earns nothing: a skipped, commented-out or scaffold-only test, an unreadable file,
  qualified or `.skip` group calls, or any form the bounded lexer cannot place. Parsing refuses
  beyond 64 nested interpolations or
  two million bracket, argument and assertion-scan work units. The manifest and test are cited at their lines. A
  test's existence is not evidence that it ran or passed. Without an eligible test this Flutter
  reading adds no credit, so a dependency alone neither softens v27's no-concrete-test finding nor
  lifts its score, and an unread test fabricates no absence. .NET and react-scripts credit is
  unchanged. Item A narrows existing v28 item D; a qualifying Flutter test can still raise v28
  above v27 by item D. Item B can also raise it.
- **Item B (A1).** A conftest.py that the pytest collection analysis establishes as support leaves
  both the numerator and the denominator of `non_hollow_test_share`. Established means two things:
  no `python_files` in force for a run that collects it may match it, and no such run may read a
  configuration above the repository root. Such a file is cited as support, not as a test, and A1's
  note says how many were left out. Where `python_files` may match it, or collection cannot be ruled
  out, v27's treatment stands. Hook, skip and deselection rules still govern the tests. A
  repository of support files alone keeps v27's zero. `test_to_source_ratio` is unchanged, and A1's
  note says it still counts these files as test surface and that neither metric counts executed
  tests. A genuinely hollow or skipped test stays hollow. **This raises v28 above v27** where v27
  rated an asserting support conftest.py hollow; every synthetic fixture that rises is listed below.
- **Item C (B3, evidence only).** `readV28ConnectedWorkflows` is a bounded (64 workflows, 128 reusable-workflow traversals, 8
  pointers), offline reading of the repository's own GitHub Actions workflows. It resolves a
  `workflow_run` name that exactly one inventoried workflow carries, and a local
  `uses: ./.github/workflows/...` whose tracked path is readable. Each is cited at the referencing line
  with the workflow it resolves to.
  - A `completed` reference is described as a completion trigger only. It is not a successful
    run, a test result, a shared commit or artifact provenance.
  - A call is described as a call, not an additional independent check.
  - An upstream-success requirement is reported only where each recognized publishing job's own `if:` has a
    top-level `&&` term `github.event.workflow_run.conclusion == 'success'`. An `||`, an unknown
    expression or a missing condition does not count.
  - Other triggers (such as `workflow_dispatch`) are named without claiming they reach
    publication; their checks and the overall release gate are not established. An incomplete
    reusable-workflow traversal also prevents a positive guard claim.
  - Unresolved, ambiguous, dynamic, unread, untracked, unplaced and cyclic references are
    disclosed as not resolved, never as absences or successes.

  No B3 metric, finding, note, condition or score moves. #517's release-without-gate rule is
  unchanged, and no workflow is counted because its upstream completed, its name matches, it
  restores cached artifacts or it was dispatched by hand. Where B3 abstains on a Git LFS pointer,
  the abstention is v27's and the reading adds nothing. Not read: a monorepo root's workflows,
  remote reusable workflows, and job conditions inherited through `needs:`.

### rc.5 synthetic measurement — 2026-12-20

The unchanged whole-rubric measurement driver scored the same **1,401 synthetic fixtures and
32 behaviour fixtures** in three checkouts: main at `8a318f99cebf57d72868218e020b3a8dd4669e4b`,
v0.7.0 at `309dae8fb2297653ce009c6aaf0bbce8d5602802`, and the rc.5 recovery working tree.
Each checkout was measured in four disjoint passes with identical fixture inputs, 12 rubric
versions and zero measurement errors. The working tree included the rc.5 corrections not yet
committed at measurement time; its `repo-signals.ts`, `rubric-version.ts`, `scoring.ts`,
and rc.5 fixture SHA-256 values were respectively
`68ea164a3eb33f3656b5df2cee6afaa420c52e5a44ddb204d3756584c3d29eb0`,
`6640ab8874178338c9e743b9dac0bdfb2abd09c22f0b1e88139febe1fc68e70f`,
`839f5da66dd1d2bb89fbe8745dfe5052969389e0d68cf52d44a49ca6d73a181c`, and
`beead52feb4417701c168beba6ca0f7d91fc5f13300d23c241c47552879369bc`.

Against **each** baseline, v17–v27 produced 15,400 identical synthetic report hashes
(1,400 fixtures × 11 versions) and 352 identical behaviour report hashes (32 × 11), with
zero differences. One symlink-dependent synthetic fixture was excluded from cross-checkout
comparison because its result depends on checkout path. Against main's prior v28, 1,095
comparable synthetic reports were identical and 305 differed; all 32 behaviour reports were
identical. Differences include evidence and descriptions, not just scoring. The behaviour
fingerprint test passed without changing its pin. No B3 score, status, native score, metric or
finding changed in the comparable synthetic or behaviour fixtures.

The complete set of 19 synthetic fixtures with a criterion score or status change against prior
v28 is below. Numbers are before → after; A1 status is shown only when changed. Process-trust
scores did not change. The verdict for `a1wh-tox-default-python-files` changed from
`unverified` to `at_risk`; other verdicts did not change.

| Synthetic fixture | A1 score | Overall score | Code-trust score | A1 status |
| --- | --- | --- | --- | --- |
| `a1-fixture-data-control-test-in-fixtures-dir` | 2.2 → 2.3 | 1.4 → 1.4 | 1.5 → 1.5 | — |
| `a1-fixture-data-dunder-fixtures-dir` | 2 → 2.3 | 1.4 → 1.4 | 1.4 → 1.5 | — |
| `a1-fixture-data-named-fixture-outside-fixtures-dir` | 2.2 → 2.3 | 1.4 → 1.4 | 1.5 → 1.5 | — |
| `a1-fixture-data-nine-tests-conftest-auth-fixtures` | 2.2 → 2.3 | 1.4 → 1.4 | 1.5 → 1.5 | — |
| `a1-fixture-data-ten-conftests` | 2 → 2.3 | 1.4 → 1.4 | 1.4 → 1.5 | — |
| `a1rm-conftest-asserting-helper` | 2.1 → 2.3 | 1.4 → 1.4 | 1.4 → 1.5 | — |
| `a1rm-conftest-nonroot-defines-tests` | 2.2 → 2.3 | 1.4 → 1.4 | 1.5 → 1.5 | — |
| `a1wh-tox-default-python-files` | 2.4 → 2.6 | 1.4 → 1.5 | 1.5 → 1.6 | — |
| `review-a1-name-shaped-conftest-rated-hollow` | 2.5 → 2.8 | 1.7 → 1.8 | 1.5 → 1.7 | — |
| `v28rc5a-flutter-comment-only-test` | 2.1 → 1.8 | 1.1 → 0.9 | 2.1 → 1.8 | verified → warning |
| `v28rc5a-flutter-dependency-without-tests` | 0.3 → 0 | 0.2 → 0 | 0.3 → 0 | — |
| `v28rc5a-flutter-duplicate-manifests` | 2.3 → 2.1 | 1.2 → 1.1 | 2.3 → 2.1 | — |
| `v28rc5a-flutter-generated-example-template-manifests` | 2.3 → 1.8 | 1.2 → 0.9 | 2.3 → 1.8 | verified → warning |
| `v28rc5a-flutter-nested-package-boundary` | 2.1 → 1.8 | 1.1 → 0.9 | 2.1 → 1.8 | verified → warning |
| `v28rc5a-flutter-scaffold-only-test` | 2.1 → 1.8 | 1.1 → 0.9 | 2.1 → 1.8 | verified → warning |
| `v28rc5a-flutter-skipped-test` | 2.1 → 1.8 | 1.1 → 0.9 | 2.1 → 1.8 | verified → warning |
| `v28rc5a-flutter-two-independent-packages` | 2.3 → 2.1 | 1.2 → 1.1 | 2.3 → 2.1 | — |
| `v28rc5a-flutter-two-related-packages` | 2.3 → 2.1 | 1.2 → 1.1 | 2.3 → 2.1 | — |
| `v28rc5b-asserting-test-and-support-conftest` | 1.8 → 2.1 | 0.6 → 0.7 | 1.2 → 1.3 | — |

The complete set of synthetic fixtures whose v28 score rises above v27 from the rc.5 support
`conftest.py` denominator correction is: `a1-fixture-data-control-test-in-fixtures-dir`, `a1-fixture-data-dunder-fixtures-dir`, `a1-fixture-data-named-fixture-outside-fixtures-dir`, `a1-fixture-data-nine-tests-conftest-auth-fixtures`, `a1-fixture-data-ten-conftests`, `a1rm-conftest-asserting-helper`, `a1rm-conftest-nonroot-defines-tests`, `a1wh-tox-default-python-files`, `review-a1-name-shaped-conftest-rated-hollow`, `v28rc5b-asserting-test-and-support-conftest`. The table gives their exact
A1 and aggregate changes from prior v28; for these fixtures prior v28 and v27 have the same
listed scores. Other measured v28-over-v27 rises belong to previously recorded v28 items,
including runner recognition and coverage evidence, rather than this denominator correction.
This is synthetic regression evidence, not a population, precision or recall claim.

**Post-review tightening (`6fa179e11`):** tightened Dart registration and assertion reachability
(requiring direct `main()` / unskipped `group()` statement-level registration and depth-0 `expect(`
calls) and preserved v27 treatment whenever a pytest run directly targets `conftest.py` by file
path. These tightenings only narrow credit and were verified by synthetic regression tests.

## 2026-12-20 (v28 A5 claim-status tightening) — under v28, claim-reconciliation credit requires a first-party claim and complete outcome tied to repository-local evidence (named test, recorded result, or implementation guard) with one credit per distinct record; v17-v27 byte-identical to main and to v0.7.0; 0 v28 rises against main; no fingerprint moved; no published score moved

**Status.** Prospective, v28 only. No holdout or calibration ran, and this entry makes no precision
or recall claim. The public default stays v17.

**What changed** (gated on `usesV28OwnReadings`; the v28 declaration in
`src/witan/rubric-version.ts` replaces the 21 Nov A5 sentence with a dated 20 Dec 2026 sentence):
- **Item A (candidates).** Headings, status columns, and status marks find candidate passages only
  and earn no credit on their own.
- **Item B (first-party claim and complete outcome).** Table rows qualify only in a
  `Claim | Outcome | Evidence` table or in the single column whose header normalises to a root
  manifest name, declared bin/script alias, or corroborated root README level-1 heading, with a
  complete outcome cell. Prose passages qualify only where one sentence holds subject, outcome
  phrase, and locator in order.
- **Item C (evidence connections).** A locator must resolve to a tracked non-doc, non-image,
  non-notice, non-changelog, non-CI file and connect through one of three kinds: a named test
  (pytest node id, `#L<n>` test definition, or `#<name>` test function whose name holds every word
  of a subject of at most four words), a recorded JSON result entry (measurement or pass/fail,
  configuration field, and revision that is HEAD or an ancestor via local `git merge-base`), or an
  anchored implementation guard (enforcing statement for a boundary outcome whose string literal
  holds every word of the subject).
- **Item D (records, copies, and translations).** Each claim source's validated entries form one
  record; language-tagged mirrors linking to another claim source in their first ten non-empty lines
  are read after non-mirrors, and later records count only when they add a new language-neutral
  entry identity. `reconciliation_artifact_depth` counts independent records beside Cejel-format
  artifacts (capped at 3).
- **Item E (evidence and finding).** Each counted record is cited once at its first validated entry
  naming the subject and connection; at least one counted record withdraws the claim-reconciliation
  finding.

**How.** `scripts/measure-v28-whole.mts`, unchanged, on its fixture set plus this change's fixtures
(`src/witan/__tests__/fixtures/v28-a5-claim-status-fixtures.ts`): 1,398 synthetic repositories and
32 behaviour-corpus fixtures across all 12 selectable rubrics, 0 errors:
- **Measured:** this branch at `984eea4ac` (the subsequent commit `c03c5561c` adds only an
  unexpected-git-failure scan limitation in `isV28A5AncestorRevision` and a local helper rename,
  leaving all fixture outputs unchanged).
- **Main:** `origin/main` (`8a318f99c`) scoring code, run at this branch's red-tests commit
  `46a3c49c2`.
- **v0.7.0 (item H):** `scripts/compare-v17-v27-against-v070.mts` comparing serialized reports
  from a built `v0.7.0` (`309dae8fb`) worktree against this branch on all 1,397 comparable synthetic
  fixtures and all 32 behaviour-corpus fixtures across v17 to v27.
  `review4-a4-working-directory-through-tracked-symlink` is excluded from cross-checkout comparison
  because its host symlink target differs per build.

**v17 to v27.**
- **Against main:** 15,367 of 15,367 synthetic reports and 352 of 352 corpus reports are
  byte-identical.
- **Against v0.7.0 (item H):** 15,367 of 15,367 synthetic reports and 352 of 352 corpus reports are
  byte-identical. No report fields were normalised (only the temporary scan directory path was
  written as `<scan>`).

**v28 on this branch against v28 on main.**

| Set | Identical | Evidence or findings only | Lower | Higher |
| --- | --- | --- | --- | --- |
| Synthetic (1,397 compared) | 1,365 | 9 | 23 | 0 |
| Behaviour corpus (32) | 32 | 0 | 0 | 0 |

Every fixture whose v28 report moved against `origin/main` (32 total; 23 lower, 9 evidence or
findings only, 0 higher):

| Fixture | A5 on main | A5 on this branch | Overall | Depth | Item |
| --- | --- | --- | --- | --- | --- |
| `v28a5-known-limitations-section` | 1.6 | 1.4 | 0.4 -> 0.4 | 1 -> 0 | A/B/C (lower) |
| `v28a5-feature-status-table` | 1.6 | 1.4 | 0.4 -> 0.4 | 1 -> 0 | A/B/C (lower) |
| `v28a5-status-marks-table` | 1.6 | 1.4 | 0.4 -> 0.4 | 1 -> 0 | A/B/C (lower) |
| `v28a5-known-issues-in-top-level-doc` | 1.6 | 1.4 | 0.4 -> 0.4 | 1 -> 0 | A/B/C (lower) |
| `v28a5fp-comparison-table-ticks` | 1.6 | 1.4 | 0.4 -> 0.3 | 1 -> 0 | A/B/C (lower) |
| `v28a5fp-reference-tables` | 1.6 | 1.4 | 0.4 -> 0.4 | 1 -> 0 | A/B/C (lower) |
| `v28a5fp-catalogue-status-descriptions` | 1.6 | 1.4 | 0.4 -> 0.4 | 1 -> 0 | A/B/C (lower) |
| `v28a5fp-catalogue-status-badges` | 1.6 | 1.4 | 0.4 -> 0.4 | 1 -> 0 | A/B/C (lower) |
| `v28a5fp-status-section-production` | 1.6 | 1.4 | 0.4 -> 0.4 | 1 -> 0 | A/B/C (lower) |
| `v28a5zero-outcome-without-locator` | 1.6 | 1.4 | 0.9 -> 0.8 | 1 -> 0 | B/C (lower) |
| `v28a5zero-locator-to-docs` | 1.6 | 1.4 | 0.9 -> 0.8 | 1 -> 0 | C (lower) |
| `v28a5zero-locator-to-ci-workflow` | 1.6 | 1.4 | 1.5 -> 1.5 | 1 -> 0 | C (lower) |
| `v28a5zero-bare-test-file-link` | 1.6 | 1.4 | 0.9 -> 0.8 | 1 -> 0 | C1 (lower) |
| `v28a5zero-line-anchor-not-a-test` | 1.6 | 1.4 | 0.9 -> 0.8 | 1 -> 0 | C1 (lower) |
| `v28a5zero-named-test-lacks-subject-word` | 1.6 | 1.4 | 0.9 -> 0.8 | 1 -> 0 | C1 (lower) |
| `v28a5zero-guard-anchor-without-enforcing-statement` | 1.9 | 1.7 | 0.5 -> 0.5 | 1 -> 0 | C3 (lower) |
| `v28a5zero-result-without-revision` | 1.6 | 1.4 | 0.4 -> 0.4 | 1 -> 0 | C2 (lower) |
| `v28a5zero-result-revision-outside-history` | 1.6 | 1.4 | 0.4 -> 0.4 | 1 -> 0 | C2 (lower) |
| `v28a5zero-measured-number-differs` | 1.6 | 1.4 | 0.4 -> 0.4 | 1 -> 0 | C2 (lower) |
| `v28a5zero-column-named-by-uncorroborated-heading` | 1.6 | 1.4 | 0.7 -> 0.6 | 1 -> 0 | B (lower) |
| `v28a5zero-cell-tick-see-notes` | 1.6 | 1.4 | 0.9 -> 0.8 | 1 -> 0 | B (lower) |
| `v28a5copy-readme-with-eight-mirrors` | 2.2 | 1.8 | 1.0 -> 0.9 | 9 -> 1 | D (lower) |
| `v28a5copy-mirror-omits-a-row` | 1.8 | 1.6 | 0.9 -> 0.9 | 2 -> 1 | D (lower) |
| `v28a5-genuine-claim-outcome-evidence-table` | 1.6 | 1.6 | 0.9 -> 0.9 | 1 -> 1 | E (evidence only) |
| `v28a5-genuine-project-column` | 1.6 | 1.6 | 0.7 -> 0.7 | 1 -> 1 | E (evidence only) |
| `v28a5-genuine-limitation-guard` | 1.9 | 1.9 | 0.5 -> 0.5 | 1 -> 1 | E (evidence only) |
| `v28a5-genuine-recorded-result` | 1.6 | 1.6 | 0.4 -> 0.4 | 1 -> 1 | E (evidence only) |
| `v28a5-genuine-heading-corroborated-by-origin` | 1.6 | 1.6 | 0.7 -> 0.7 | 1 -> 1 | E (evidence only) |
| `v28a5copy-mirror-adds-a-test` | 1.8 | 1.8 | 0.9 -> 0.9 | 2 -> 2 | D/E (evidence only) |
| `v28a5copy-two-independent-sources` | 1.8 | 1.8 | 0.9 -> 0.9 | 2 -> 2 | D/E (evidence only) |
| `v28a5copy-four-independent-records` | 2.4 | 2.4 | 1.1 -> 1.1 | 4 -> 4 | D/E (evidence only) |
| `v28a5copy-three-independent-records` | 2.4 | 2.4 | 1.1 -> 1.1 | 4 -> 3 | D/E (metric cap, evidence) |

**v28 against v27 on this branch.**

| Set | Identical | Evidence or findings only | Lower | Higher |
| --- | --- | --- | --- | --- |
| Synthetic (1,398) | 1,309 | 53 | 10 | 26 |
| Behaviour corpus (32) | 31 | 1 | 0 | 0 |

"Evidence or findings only" combines `evidence-only` (18) and `surface-moved` (35). Every v28 rise
over v27 is explained by a declared reading (0 unexplained); 11 of the 26 higher synthetic fixtures
are this change's genuine and copy A5 fixtures. No behaviour fingerprint moved
(`rubric-behaviour-fingerprint.test.ts` 45/45).

## 2026-12-19 — review corrections to prospective v28 A3 findings scope

The proposed rollback file-type exception was withdrawn: extensions do not establish whether an
LFS pointer hides rollback text. v28 retains the v27 rollback reader and its abstention guard.
The health-route reading checks bounded candidates rather than letting a mock or unconfigured
entrypoint hide a later configured one. Compose role evidence comes only from service-level commands;
Fly role evidence comes only from `[processes]` commands. Unsupported configuration forms earn no
role evidence. Withdrawing a final capped finding can raise A3 against prior v28 (a synthetic case
moves from 3.4 to 3.5); it does not raise A3 above v27 in that case. The public default remains v17.

The measurement immediately below describes the earlier branch scoring code at `5876859da`, not
this revision. Its rollback and role-evidence counts and its fixture attribution do not establish
this revision's results. A new whole-corpus measurement has not been run for these corrections;
no holdout or calibration ran. The synthetic regression tests cover the corrected cases.

## Historical measurement: 2026-12-19 (v28 A3 findings scope) — under v28, the uncovered-runtime-Dockerfile finding no longer caps A3, the health-route finding needs a run configuration that names the entrypoint, and `rollback_safety_depth` reads a docs/ file only where it can read it as text; v17-v27 byte-identical to main and to v0.7.0; v28 above v27 only by the rollback reading among this card's items; no fingerprint moved; no published score moved

**Status.** Prospective, v28 only. No holdout or calibration ran, and this entry makes no precision
or recall claim. The public default stays v17.

**What changed** (each item gated on `usesV28OwnReadings`; the v28 declaration in
`src/witan/rubric-version.ts` states each one, dated 19 Dec 2026):
- **Item A.** v28's finding "A runtime Dockerfile declares no active HEALTHCHECK instruction." is
  still reported with its evidence, and it no longer caps A3 at 3.4. v20 reports a finding with
  the same text, and v20 keeps its cap.
- **Item B.** The health-route finding fires only where two things hold. The entrypoint's path is
  not one `isV28NonProductionPath` holds for. And a run configuration in the tree names the
  entrypoint as a whole path token, relative to the configuration's directory: a package.json
  `scripts` value, `main`, `start` or `bin`; a Procfile line; a Dockerfile CMD or ENTRYPOINT line;
  a compose `command` or `entrypoint`; or a fly.toml. When it fires, A3 cites that configuration
  at its line.
- **Item C.** `rollback_safety_depth` admits a file under a docs/ directory only where
  `isPotentialContentPath` holds for it. migrations, drizzle, prisma and scripts are admitted as
  before.

**How.** `scripts/measure-v28-whole.mts`, the driver the 2026-11-24 entry used, unchanged. Its
fixture set is that entry's plus this card's 10 fixtures
(`src/witan/__tests__/fixtures/v28-a3-findings-scope-fixtures.ts`): 1,370 synthetic repositories
and the 32 behaviour-corpus fixtures, each scored under all 12 selectable rubrics. There were
three passes, each with this branch's fixtures directory and 0 errors:
- **Measured:** this branch's scoring code (`5876859da`).
- **Main:** main `9e14d0bba`'s scoring code, run at this branch's red-tests commit `f69336b57`,
  which changes only test files.
- **v0.7.0:** `src/witan` outside the fixtures directory checked out at `v0.7.0` (`309dae8fb`).

The driver writes `git rev-parse HEAD` as each output's `commit`. All three outputs name the
branch's last commit, because each pass finished after it. The commits above are the scoring code
each pass loaded. `review4-a4-working-directory-through-tracked-symlink` is not compared: its
symlink target differs on every build.

**v17 to v27.**
- **Against main:** 15,059 of 15,059 synthetic reports and 352 of 352 corpus reports are
  byte-identical.
- **Against v0.7.0 (item F):** 15,059 of 15,059 synthetic reports and 352 of 352 corpus reports
  are byte-identical. Reports were compared exactly as `serializeWitanReport` writes them, with
  the scan directory written as `<scan>`. No field was normalised: no report differed in the
  tool's version or commit.

**v28 on this branch against v28 on main.**

| Set | Identical | Evidence or findings only | Lower | Higher |
| --- | --- | --- | --- | --- |
| Synthetic (1,369 compared) | 1,355 | 9 | 0 | 5 |
| Behaviour corpus (32) | 32 | 0 | 0 | 0 |

Every fixture whose v28 report moved:

| Fixture | A3 on main | A3 on this branch | Item |
| --- | --- | --- | --- |
| `a3-strong-docs-image-pointer` | 0 insufficient data | 2.9 verified | C (higher) |
| `a3-weak-docs-image-pointer` | 0 insufficient data | 1.0 warning | C (higher) |
| `v28-a3scope-c-docs-design-file-pointer` | 0 insufficient data | 1.0 warning | C (higher) |
| `v28-a3scope-c-docs-rollback-note` | 0 insufficient data | 1.2 warning | C (higher) |
| `v28-a3scope-a-uncovered-dockerfile-metrics-3-9` | 3.4 | 3.9 | A (higher) |
| `a3-rollback-at-maximum-docs-image-pointer` | scored, pointer read | scored, pointer not read | C (content-read summary only) |
| `v28-a3scope-b-mock-api-entrypoint` | health-route finding | no finding | B (finding withdrawn) |
| `v28-a3scope-b-no-run-configuration` | health-route finding | no finding | B (finding withdrawn) |
| `v28-a3scope-b-same-name-elsewhere` | health-route finding | no finding | B (finding withdrawn) |
| `v28-a3b-direct-http-no-route` | finding | finding, run configuration cited | B (evidence only) |
| `v28-a3scope-a-health-route-finding-still-caps` | 3.4, finding | 3.4, finding, run configuration cited | B (evidence only) |
| `v28-a3scope-b-root-start-script-names-entrypoint` | finding | finding, run configuration cited | B (evidence only) |
| `v28-a3scope-b-web-package-runs-file-name` | finding | finding, run configuration cited | B (evidence only) |
| `v28-a3scope-b-dockerfile-cmd-names-entrypoint` | finding | finding, run configuration cited | B (evidence only) |

**v28 against v27 on this branch.**

| Set | Identical | Evidence or findings only | Lower | Higher |
| --- | --- | --- | --- | --- |
| Synthetic (1,370) | 1,284 | 53 | 10 | 23 |
| Behaviour corpus (32) | 31 | 1 | 0 | 0 |

"Evidence or findings only" is the driver's `evidence-only` (17) and `surface-moved` (36) together.
`surface-moved` means a scoring-surface field moved but no score did. 4 of the 23 higher fixtures
are this card's item C, all on A3, code trust and the composite: `a3-strong-docs-image-pointer`,
`a3-weak-docs-image-pointer`, `v28-a3scope-c-docs-design-file-pointer` and
`v28-a3scope-c-docs-rollback-note`. v27 abstains on A3 for each one, because it reads the docs/
pointer. The driver lists the two new ones under "v28 above v27 where no v28 reading applies",
because its readers do not include item C; they are named here by hand. It attributes the other
two to A3 item A, because item A's citations are on them too. The other 19 higher fixtures are
the earlier v28 readings', as their entries record. The 10 lower ones break down as:
- 8 are A2 item C's;
- `v28-a3a-skaffold-file-is-lfs-pointer` is item A's pointer abstention;
- `v28-a3scope-a-health-route-finding-still-caps` (A3 3.5 under v27, 3.4 under v28) is capped by the
  health-route finding, as item A's test requires.

Items A and B raise no fixture above v27.

**Fingerprint.** No pin moved. Under every rubric, the behaviour corpus scores byte-identically on
this branch and on main. `witan-rubric-v27-prospective-2026-10-19` and
`witan-rubric-v28-prospective-2026-11-20` are still declared behaviourally identical there.

## 2026-12-16 (prospective v28 A2 PEM key context)

Under v28, a PEM private key at a test, demo, example, vendored or CI path is an informational
finding and does not make A2 applicable. The scan continues to look for other secrets. This change
is prospective; no holdout or calibration ran, and the public default remains v17.

The proposed scored-A2 LFS exception was withdrawn during review: A2 reads files as text regardless
of their asset extension, so a pointer can hide a credential and must continue to cause abstention.
The original branch measurement at `97a0d70fd` included that exception and is not a measurement of
this revised branch. No new whole-corpus measurement has been run for this revision.

## 2026-11-24 (v28 measured whole at `5d32f12e8`) — all three v28 cards measured together at one commit, against v27 on every synthetic fixture and the behaviour corpus; v17-v27 byte-identical to main before v28 (`ce4f3ff99`); every v28 rise is a declared reading's; measurement only, no code or score moved; no published score moved

**Status.** Measurement only. No rubric, criterion or fingerprint changes. This entry is the record
of v28 as a whole at `5d32f12e8` (#765's merge, the last of the three v28 cards). It stands in
place of the three per-card entries below as the account of where v28 differs from v27. v28 stays
prospective and selectable with `--rubric-pin` only; the default stays v17. No holdout or
calibration ran, and this entry makes no precision or recall claim.

**Why.** Each card's entry measured that card against main before the next card merged. #765's
entry (2026-11-21, A3 and A2) predates the A5 reading, and #763's entry (A5) predates #765's
readings. Neither measured the combination.

**How.** `scripts/measure-v28-whole.mts`, committed with this entry. Each run:

- **Fixtures:** every array exported by a `*-fixtures.ts` file of `src/witan/__tests__/fixtures/`, taken by name with duplicates dropped. 0 names carried different content. That gives 1,323 synthetic repositories:
  - 1,128 with `commits`, built by `buildFalseAssuranceFixture`;
  - 193 with `files`, built by the same builder as one commit;
  - 2 with `build`, built by their own function.

  Plus the 32 behaviour-corpus fixtures.
- **Scoring:** each fixture is scored under every selectable rubric, ingesting nothing (`ingestPatterns: []`, `autoDiscoverIngest: false`).
- **Hashing:** each report is hashed as `serializeWitanReport` writes it, with the scan directory written as `<scan>`.
- **v28 against v27:** each fixture's v28 report is compared with its v27 report from the same build, and the comparison records:
  - the v28 readings that apply to the fixture (`readV28A1Readings`, `v28A3A2ItemsReaching`, `readV28A5ClaimStatus`);
  - the scores that rose or fell;
  - which scoring-surface fields moved.

The two passes:

- **Measured:** `--out` at `5d32f12e8`.
- **Baseline:** at `ce4f3ff99`, main before #762, with `5d32f12e8`'s fixtures directory copied in. Only the three v28 fixture files and the fingerprint pins JSON differ there.
- **Compared** with `--compare`. Fields were read for the fixtures that moved with `--out … --only <names>`.
- 0 errors in either pass. Each pass takes about 35 minutes on a laptop. The outputs are not committed; the driver re-creates them.

`files`-shaped fixtures are built here as one commit on `main` with the subject `commit 0`. Their own
tests build them otherwise, so their report hashes differ from what those tests see. Both passes
build them the same way.

**v17 to v27.** Between `ce4f3ff99` and `5d32f12e8`:
- **Synthetic:** 14,542 of 14,542 reports are byte-identical. That is 11 rubrics on 1,322 fixtures. `review4-a4-working-directory-through-tracked-symlink` is not compared, because its symlink target differs on every build.
- **Behaviour corpus:** 352 of 352 reports are byte-identical.

**v28 against v27 at `5d32f12e8`.**

| Set | Identical | Evidence only | Info-finding counts only | Lower | Higher |
| --- | --- | --- | --- | --- | --- |
| Synthetic (1,323) | 1,275 | 18 | 15 | 3 | 12 |
| Behaviour corpus (32) | 31 | 1 | 0 | 0 | 0 |

"Evidence only" means the scoring surface (`projectWitanScoringSurface`) is v27's. "Info-finding
counts only" means the surface moved, but only in a criterion's count of info findings: no
score, status, metric, warning or critical count, or verdict moved.

Every fixture on which a score moves:

| Fixture | Composite v27 / v28 | Code trust v27 / v28 | Criterion v27 / v28 | Verdict v27 / v28 | Reading |
| --- | --- | --- | --- | --- | --- |
| `v28-a2c-key-only-secrets-surface` | 0.5 / 0.6 | 0.4 / 0.7 | A2 not applicable / 1.4 critical | unverified / unverified | A2 item C (the not-applicable exit) |
| `v28-a2c-tracked-key-file` | 0.9 / 0.6 | 1.3 / 0.7 | A2 3.2 verified / 1.4 critical | unverified / unverified | A2 item C |
| `v28-a2c-key-in-history-only` | 0.9 / 0.6 | 1.3 / 0.7 | A2 3.2 verified / 1.4 critical | unverified / unverified | A2 item C |
| `v28-a3a-skaffold-file-is-lfs-pointer` | 0.3 / 0.2 | 0.6 / 0.4 | A3 1.0 warning / 0 insufficient data | unverified / unverified | A3 item A (pointer abstention; see below) |
| `v28a5-known-limitations-section` | 0.4 / 0.4 | 0.7 / 0.8 | A5 1.4 critical / 1.6 warning | unverified / unverified | A5 |
| `v28a5-feature-status-table` | 0.4 / 0.4 | 0.7 / 0.8 | A5 1.4 warning / 1.6 warning | unverified / unverified | A5 |
| `v28a5-status-marks-table` | 0.4 / 0.4 | 0.7 / 0.8 | A5 1.4 warning / 1.6 warning | unverified / unverified | A5 |
| `v28a5-known-issues-in-top-level-doc` | 0.4 / 0.4 | 0.7 / 0.8 | A5 1.4 warning / 1.6 warning | unverified / unverified | A5 |
| `v28d-dotnet-test-project` | 0.9 / 1.1 | 1.8 / 2.1 | A1 1.8 warning / 2.1 verified | unverified / unverified | A1 item D |
| `v28d-flutter-test-project` | 0.9 / 1.1 | 1.8 / 2.1 | A1 1.8 warning / 2.1 verified | unverified / unverified | A1 item D |
| `v28d-react-scripts-test-project` | 1.4 / 1.5 | 2.3 / 2.5 | A1 1.8 warning / 2.1 verified | unverified / at_risk | A1 item D |
| `v28d-react-scripts-no-test-files` | 1.0 / 1.0 | 1.4 / 1.5 | A1 0 critical / 0.3 critical | unverified / unverified | A1 item D |
| `v28d-dotnet-coverlet-collector` | 0.9 / 1.1 | 1.8 / 2.1 | A1 1.8 warning / 2.1 verified | unverified / unverified | A1 item D (and B) |
| `v28b-dotnet-xplat-collect-in-ci` | 1.8 / 2.0 | 2.3 / 2.6 | A1 2.3 verified / 2.6 verified | at_risk / at_risk | A1 item D (and B) |
| `v28b-flutter-test-coverage-in-ci` | 1.5 / 1.6 | 1.8 / 2.1 | A1 1.8 warning / 2.1 verified | at_risk / at_risk | A1 item D (and B) |

- **The 15 with info-finding counts only:**
  - **A3 item A, the healthcheck info finding added (7):** `a3-weak-control`, `v28-a3a-two-runtime-dockerfiles`, `v28-a3a-build-branch-and-uncovered-dockerfile`, `v28-a3a-compose-healthcheck-no-build`, `v28-a3a-compose-healthcheck-interpolated-build`, `v28-a3a-compose-healthcheck-disabled` and `v28-a3a-probe-image-not-linked`.
  - **A3 item B, the health-route info finding added (1):** `v28-a3b-direct-http-no-route`.
  - **A1 item B, the no-coverage info finding withdrawn (6):** `v28b-unreached-script-coverage-flag`, `v28b-jest-json-collect-coverage`, `v28b-pytest-cov-in-tox-commands`, `v28b-pytest-cov-in-addopts`, `v28b-pytest-cov-plugin-in-pyproject` and `v28b-pytest-cov-plugin-in-requirements`.
  - **A1 item C, the no-coverage info finding added (1):** `v28c-node-test-sdk-beside-pytest-suite`.
- **The 18 synthetic fixtures with evidence only:**
  - **A3 item A, the covering sources cited (11):** `a3-five-of-six-control`, `a3-rollback-at-maximum-control`, `a3-rollback-at-maximum-docs-image-pointer`, `a3-strong-control`, `a3-strong-health-route-control`, `a3-strong-helm-icon-pointer`, `a3-strong-web-image-pointer`, `lfs-a3-docker-compose-control`, `v28-a3a-compose-dockerfile-key-covers-second`, `v28-a3a-compose-healthcheck-covers-second` and `v28-a3a-probe-linked-by-compose-image`.
  - **A1 item B, a source cited at its line (6):** `v28b-script-coverage-flag`, `v28b-vitest-coverage-block`, `v28b-jest-collect-coverage`, `v28b-pytest-cov-in-ci`, `a1run-cov-without-value` and `review-a1-name-shaped-conftest-rated-hollow`.
  - **A3 item B, the withheld path's disclosure (1):** `v28-a3b-withheld-route-file`.
- **The corpus fixture with evidence only:** `complete-node-service`, by A1 item B.
- **Two readings the driver's readers cannot see,** both named here by hand:
  - **`v28-a3a-skaffold-file-is-lfs-pointer`.** Item A's reads reach a Git LFS pointer, so A3 abstains and is kept in the composite at 0, as the 2026-11-21 entry records. Once A3 abstains, its report carries no item A finding or citation for `v28A3A2ItemsReaching` to find.
  - **`v28-a3b-withheld-route-file`.** Item B's withheld-path disclosure is not a finding.

**The rise rule, checked across the whole set.**
- **v28 above v27 where no v28 reading applies:** 0 of 1,355.
- **Every rise is inside its reading's reach:**
  - A1 item D raises A1, code trust and the composite;
  - A5 raises A5 and code trust;
  - A2 item C raises A2 only by the not-applicable exit, and then code trust and the composite.
- **One verdict moves:** `v28d-react-scripts-test-project`, unverified to at_risk, by A1 item D. The 2026-11-20 entry lists it.

**Agreement with the per-card entries.** The figures reconcile:
- The 2026-11-21 entry's 33 fixtures "differing in evidence or findings only" are this entry's 18 plus 15.
- Its 2 lower fixtures, plus `v28-a3a-skaffold-file-is-lfs-pointer` (not in its pass), are the 3 here.
- Its 8 higher fixtures, plus the A5 entry's 4, are the 12 here.
- 11 fixtures here were outside that pass: the 8 A5 fixtures, `v28-a3a-skaffold-file-is-lfs-pointer`, and the 2 `build`-shaped settling-budget fixtures, which no earlier entry scored. Of these, 6 are identical (the 4 non-reconciling A5 fixtures and the 2 `build` fixtures), 4 rise (A5) and 1 falls (the pointer). That is why the 1,269 identical there are 1,275 here.

**Fingerprint.** No pin moved. On the behaviour corpus, v28's scoring surface is v27's on all 32 fixtures: 31 are identical and 1 differs in evidence only. That agrees with the committed pin, which declares the two behaviourally identical there.

**After this commit.** Main has since moved to `3525bd666` (#769: ingested finding locations
written relative to the scanned repository). That change touches only scans that ingest scanner
output, and this measurement ingests nothing. If the commit v28 is frozen at differs from
`5d32f12e8` in any code that scores without ingest, this measurement is re-run there with the
same driver.

## 2026-11-21 (v28 A3 health readings and A2 PEM private keys) — under v28, every runtime Dockerfile is checked for a healthcheck, credited by its own HEALTHCHECK, a compose healthcheck or a linked orchestration probe; v20's health-route finding is carried; A2 reads PEM private keys with v23's grammar; the build/typecheck-script finding is not carried; v17-v27 byte-identical; v28 above v27 by these readings only on the one fixture where a PEM key is A2's only surface; no fingerprint moved; no published score moved

**Status.** The second v28 card (operator rulings 35 and 36, 20 Nov;
goal_cejel_v28_a3_health_readings_and_a2_pem_2026-11-20), built on #762. v28 stays prospective and
selectable with `--rubric-pin` only; the default stays v17. No holdout or calibration ran, and this
entry makes no precision or recall claim.

**Why.** v17's closure, which v27 and v28 carry, has none of these readings. The v20 line carries
the first two, with weaknesses: its healthcheck finding checks only the first runtime Dockerfile,
credits no healthcheck declared outside the Dockerfile, and sits in an `else if` after the
build/typecheck finding, so a package with no build or typecheck script is never checked. The PEM
private-key grammar is v23's alone, so under v17's closure a PEM key in a `.key` or `.pem` file is
visited by the history scan but not recognised, and where no other secrets surface exists A2 is not
applicable.

**Change (v28 only, gated on `usesV28OwnReadings`).**

- **A3 item A, every runtime Dockerfile.** `readV28RuntimeHealthcheckCoverage` takes every runtime
  Dockerfile by the definition v20's finding used (`findRuntimeContainerEntrypointFiles`, which
  shares one predicate with `findRuntimeContainerEntrypointFile`). One is covered by:
  - its own active `HEALTHCHECK`;
  - a tracked compose file's active `healthcheck:` (a `test:` that is not NONE, and not
    `disable: true`) for a service whose `build:` resolves to it (the context relative to the
    compose file, `dockerfile:` relative to the context, `Dockerfile` by default);
  - a tracked manifest's `livenessProbe` or `readinessProbe` for a container whose image a tracked
    compose service (`build:` and `image:`) or skaffold artifact builds from it.

  A path with a variable, a URL or a home-directory reference, a value in a flow collection,
  anchor or alias, and an image with a variable or template in it resolve to nothing and credit
  nothing. Each uncovered Dockerfile gets v20's info finding, worded as v20's, citing it; each
  covering source is cited at its line. The check runs after A3's evidence anchor and depends on
  no build/typecheck branch. It reads every authored YAML file outside `.github/workflows/` where a
  runtime Dockerfile exists, and attributes those reads to `dockerfile_healthcheck`, which is no
  metric. So a Git LFS pointer among them makes A3 abstain under v27's pointer gate, which v28
  carries, and the abstained A3 is kept in the composite at 0
  (`v28-a3a-skaffold-file-is-lfs-pointer`: A3 warning under v27, insufficient data under v28,
  composite 0.3 / 0.2). `v27-a3-pointer-floor-guard.test.ts` reviews the new A3 reads as v28 only.
- **A3 item B, the health-route finding.** v20's finding for a production HTTP entrypoint that
  handles requests but declares no health or readiness route, read against v27's server
  entrypoint or v20's direct HTTP one. Where a file the route reading would read was withheld, the
  intersection is disclosed as under every rubric and the finding is withheld; no skip is
  attributed, so no score moves for it.
- **A2 item C, PEM private keys.** The A2 collector gets v23's PEM-grammar flag, so the current-tree
  scan, the history scan and `isCredentialHistoryPath` read a PEM private key exactly as v23
  does, and a key found makes A2 ratable wherever it would under v23. No second grammar.
- **A3 item D, not carried.** v20's build/typecheck-script finding never fires under v28.
- **Item F, card 1's guard gap.** The ten tests that left v28 out beside v27
  (`b3-cites-every-workflow`, `b3-publishing-gates`, `b3-unread-ci-config`,
  `v27-a1-addopts-shapes`, `v27-a1-builtin-copy-withhold`, `v27-a1-fixture-data`,
  `v27-housekeeping-publishing-depth`, `v27-lfs-pointer-citation`, `shallow-a2-applicability-556`,
  `behaviour-corpus-history-622`) now assert, through `v28-equals-v27.ts`, that v28's report
  equals v27's on every fixture they build, the rubric identifier aside, except on a fixture listed
  with the item that reaches it. One is listed: `lfs-a3-docker-compose-control`, item A, which
  gains two citations. This replaces the one-off measurement the 2026-11-20 entry below made for
  those fixtures. `unread-ci-disclosure`, which already held v28's label-free reports to v27's,
  now sets aside the one difference item B makes on its eight fixtures (each `src/main.js` handles
  requests and no file declares a health route, so A3 gains the info finding; no score moves) and
  asserts that finding on each.

v28's applicability gate for A3 is v27's: v20's widened gate (its direct HTTP entrypoint and Node
runtime Dockerfile) is not carried, so the bare v20 fixtures stay not applicable.

**The rise rule.** Items A, B and D only add or withhold an info finding, cite evidence, or abstain
A3 at 0 on a pointer, and change neither A3's applicability nor a metric, so A3 never rises. Item C adds a critical A2
finding, and where the key is A2's only surface it makes A2 scored where v27 kept it not
applicable, which changes which criteria the composite averages. `v28-rises.ts` now counts that
exit; card 1's no-rise test and `v28-a3-a2-readings.test.ts` both use it.

**Measured** on 21 Nov at this branch's code (items A and B at `2ee58ad41`, item C at `c8921c046`,
item F at `87528db8a`) against main `53dd81a61` (#762's merge). The set is every fixture exported
by a `*-fixtures.ts` file of `src/witan/__tests__/fixtures/`, taken by name from this branch: the
2026-11-20 entry's 1,293 and this change's 19, 1,312 synthetic repositories.

- **How the passes ran.** As the 2026-11-20 entry's: one driver, not committed, built each fixture
  with `buildFalseAssuranceFixture`, scored it under each selectable rubric and hashed report.json
  with the scan directory's path replaced. For the main pass, main's `repo-signals.ts` was checked
  out over this branch's and restored after; the branch's other source changes are comments. Report
  JSON only was compared. 0 errors on either side.
- **Not compared.** The symlink fixture, left out of the v17 to v27 count as before (its head SHA
  differs on every build). Its v27 and v28 reports come from one build each pass; its v28 report
  differs between passes for that reason only, and is counted as evidence-only below.
- **v17 to v27:** 14,421 of 14,421 reports byte-identical to main, on the other 1,311 fixtures.
- **v28 at main `53dd81a61` against this branch's v28, all 1,312:**
  - identical: 1,288;
  - differing in evidence or findings only, no score, status or verdict moving: 21;
  - lower: 2, by item C (a critical A2 finding);
  - higher: 1, by item C (A2 scored where it was not applicable).
- **v28 against v27 at this branch, all 1,312:** identical 1,269; evidence or findings only 33;
  lower 2; higher 8 (card 1's seven, each by its item D, as the entry below lists, and the one below).

  Every fixture on which this change moves a score:

  | Fixture | Composite v27 / v28 | Code trust v27 / v28 | A2 v27 / v28 | Verdict v27 / v28 | Item |
  | --- | --- | --- | --- | --- | --- |
  | `v28-a2c-key-only-secrets-surface` | 0.5 / 0.6 | 0.4 / 0.7 | not applicable / 1.4 critical | unverified / unverified | C (the not-applicable exit) |
  | `v28-a2c-tracked-key-file` | 0.9 / 0.6 | 1.3 / 0.7 | 3.2 verified / 1.4 critical | unverified / unverified | C |
  | `v28-a2c-key-in-history-only` | 0.9 / 0.6 | 1.3 / 0.7 | 3.2 verified / 1.4 critical | unverified / unverified | C |

  The 21 that differ from main's v28 in evidence or findings only:
  - item A, the covering sources cited (a Dockerfile `HEALTHCHECK` and a compose healthcheck):
    `a3-five-of-six-control`, `a3-rollback-at-maximum-control`,
    `a3-rollback-at-maximum-docs-image-pointer`, `a3-strong-control`, `a3-strong-helm-icon-pointer`,
    `a3-strong-web-image-pointer` and `lfs-a3-docker-compose-control`; the compose healthcheck
    only: `a3-strong-health-route-control`;
  - item A, the healthcheck finding added: `a3-weak-control`;
  - item A, this change's fixtures: `v28-a3a-two-runtime-dockerfiles`,
    `v28-a3a-compose-healthcheck-covers-second`, `v28-a3a-compose-dockerfile-key-covers-second`,
    `v28-a3a-compose-healthcheck-no-build`, `v28-a3a-compose-healthcheck-interpolated-build`,
    `v28-a3a-compose-healthcheck-disabled`, `v28-a3a-probe-linked-by-compose-image`,
    `v28-a3a-probe-image-not-linked` and `v28-a3a-build-branch-and-uncovered-dockerfile`;
  - item B: `v28-a3b-direct-http-no-route` (the finding added) and `v28-a3b-withheld-route-file`
    (the withheld path's disclosure names the health-route reading; no finding);
  - the symlink fixture, as said above.

  The info findings items A and B add move no score on these fixtures.
- **Not in the pass.** `v28-a3a-skaffold-file-is-lfs-pointer` was added after it, when the full
  run of the touched tests found the A3 content-read inventory unreviewed; its figures above come
  from its own test, not the driver.
- **v28 above v27 on a fixture no named item reaches:** 0. **v27 above v17:** not re-measured here;
  v17 to v27 are byte-identical to main.
- **No holdout or calibration ran.**

**Fingerprint.** No pin moved. v28's was re-measured: no behaviour-corpus specimen's v28 report
shows any of items A to C (`v28-a1-readings.test.ts` pins the corpus's reach as empty), so v28
scores the corpus as v27 does and keeps v27's value,
`sha256:8fa9d87e3047afb80e8e09d08c5cb88a651c8e8b69b6b35184d2ab98ddd3a8fb`; the two stay declared
behaviourally identical on the corpus.

**Fixtures and tests.** Committed red first at `a85e28ea1`: `v28-a3-a2-readings.test.ts`, with 19
synthetic repositories in `fixtures/v28-a3-a2-readings-fixtures.ts` (9 item A, 6 item B, 3 item C,
1 item D), and the shared `v28-rises.ts`; 11 of its 17 tests failed against main. The pointer
fixture and its test came later, with the records (20 fixtures, 18 tests). `v28-declared-scope.test.ts` pins the declaration's four dated
items and its rise rule.

## 2026-11-21 (v28 A5 claim-status reading) — under v28, a limitations, known-issues or status section, or a feature-status table, in a claim source reconciles its claims: A5 makes no claim-reconciliation finding, cites the section or table at its line and counts the source in `reconciliation_artifact_depth`; v17-v27 byte-identical; every v28 rise is this reading's, each listed; v28's fingerprint re-measured and unchanged; no published score moved

**Status.** A change to the prospective rubric `witan-rubric-v28-prospective-2026-11-20` alone
(operator ruling 50, 20 Nov; goal_cejel_v28_a5_claim_status_reading_2026-11-20). It is selectable
with `--rubric-pin` and is never the default; the default stays v17. No holdout or calibration ran,
and this entry makes no precision or recall claim.

**Why.** v17's A5 reading, which v27 and v28 inherit, accepts one reconciliation artifact: a file
named `claim-reality-reconciliation.md`, `.mdx` or `.json` with Cejel's exact heading or
`artifactKind`. Almost no repository has one, so the finding fires wherever A5 measures, and a
limitations or threat-model section only softens it from warning to info. The ruling: under v28 the
defect is that the README or top-level docs describe what the software does and no tracked file says
which of those claims hold. A section or table that says which claims hold reconciles them.

**Change (v28 only, through `usesV28OwnReadings`).**

- **Item A, the reading.** `readV28A5ClaimStatus` in `src/witan/repo-signals.ts` reads each claim
  source (`isClaimSourceFile`: `README.md`, or a `.md` or `.mdx` file directly under `docs/`; which
  files count is unchanged) and finds the first of:
  - an ATX heading matching `NEGATIVE_SPACE_SECTION_PATTERN` (limitations, threat model, non-goals,
    out of scope, known limitations, "what this ... does not"), or whose whole text is known issues,
    status, feature, project or implementation status, support matrix, compatibility (matrix),
    roadmap and/with status, or what works, with at least one non-blank line under it before the
    next heading;
  - a Markdown table (a header row with a delimiter row under it) with at least one body row, whose
    header has a status or support column (Status, State, Supported, Support, Works, Working, Done,
    Implemented, Available, Stability) with a value in some row, or one of whose body cells starts
    with a status mark (✅, ❌, ✔, ✓, ✗, ✖, ⚠, 🚧 or their GitHub shortcodes) or is yes, no,
    partial(ly) or planned.

  Headings and tables inside a fenced code block are not read; a Cejel-format artifact is counted as
  before and is not read here. Each reconciling claim source is cited as `claim_reconciliation`
  evidence at the line of its section's heading or its table's header row, and any one withdraws the
  claim-reconciliation finding. Where none reconciles, the finding fires as before, with the same
  severity rule.
- **Item B, the metric.** `reconciliation_artifact_depth` counted only the named artifact. Under v28
  it counts the named artifacts plus each reconciling claim source, against the same maximum of 3,
  so credit saturates at three as before. A withheld claim source is not read, reconciles nothing
  and adds no abstention to this metric: abstaining would take a metric at 0 out of A5's average, a
  rise on content Cejel did not read.

**What this does to A5's score.** A5's metrics weigh 0.5, 0.35 and 0.15, so each reconciling
claim source adds 0.2 to A5's metric score (one third of 0.15, on the 0-4 scale), up to 0.6 at three.
Withdrawing the finding also lifts its cap: 2.4 where the finding was a warning, 3.4 where it was
info. A5 therefore rises on every repository where a claim source reconciles; it never falls. Where
A5's score is still in the warning or critical band, the metric-derived A5 finding (which says no
single finding drove the score) fires as it did before, now carrying the band of the higher score.

**The rise rule.** `v28-a1-readings.test.ts`'s no-rise test now also builds this change's
fixtures. It fails on a v28 rise over v27 on a fixture not declared with its reading; on an A5 rise
on a fixture not declared with this reading (`'A5'`); on a fixture declared with it where
`readV28A5ClaimStatus` finds nothing, A5 does not rise, or anything other than A5, code trust or the
composite rises; and, on the behaviour corpus and the no-reading fixtures, on any difference in the
scoring surface where neither an item B to D reading nor this reading applies.

**Measured** on 21 Nov at this branch's code (items A and B at `cec21a2f2`) against main
`53dd81a61`. The set is the one the 2026-11-20 (v28 declared) entry names, collected the same way
(every fixture exported by a `*-fixtures.ts` file of `src/witan/__tests__/fixtures/`, each name
once): 1,293 synthetic repositories, and this change's 8 (`v28-a5-claim-status-fixtures.ts`), 1,301.

- **How the passes ran.** One driver, not committed, built each fixture with
  `buildFalseAssuranceFixture`, scored it under each selectable rubric and hashed report.json with
  the scan directory's path replaced. For the main pass, main's `repo-signals.ts` (the one source
  file this change's code touches) was checked out over this branch's, and restored after; the
  other changed source files differ from main in comments only. Report JSON only was compared; HTML
  and Markdown certificates were not. 0 errors on either side.
- **Not compared.** The symlink fixture (`review4-a4-working-directory-through-tracked-symlink`)
  is left out of both counts below, as in the entries before, since its head SHA differs on every
  build. Its report differs between the two passes for that reason alone; no score, status,
  verdict or A5 field of it moved.
- **v17 to v27:** 14,300 of 14,300 reports byte-identical to main, on the other 1,300 fixtures.
- **v28 against v28 before this change, on the same 1,300:**
  - identical: 1,296;
  - differing in evidence or findings only, no score, status or verdict moving: 0;
  - lower: 0;
  - higher: 4, each by this reading (A5 rises by item B's 0.2; code trust follows; no composite
    or verdict moves).

  | Fixture | Composite before / after | Code trust before / after | A5 before / after | Verdict before / after | Reading |
  | --- | --- | --- | --- | --- | --- |
  | `v28a5-known-limitations-section` | 0.4 / 0.4 | 0.7 / 0.8 | 1.4 / 1.6 | unverified / unverified | section, `README.md` line 9 |
  | `v28a5-feature-status-table` | 0.4 / 0.4 | 0.7 / 0.8 | 1.4 / 1.6 | unverified / unverified | table, `README.md` line 11 |
  | `v28a5-status-marks-table` | 0.4 / 0.4 | 0.7 / 0.8 | 1.4 / 1.6 | unverified / unverified | table, `README.md` line 11 |
  | `v28a5-known-issues-in-top-level-doc` | 0.4 / 0.4 | 0.7 / 0.8 | 1.4 / 1.6 | unverified / unverified | section, `docs/known-issues.md` line 1 |

  On each, the claim-reconciliation finding is gone (an info on the first, a warning on the
  others), and the metric-derived A5 finding is a warning at 1.6 (on the first it was critical at
  1.4). The four fixtures this change adds that do not reconcile (`v28a5-status-heading-empty`,
  `v28a5-ordinary-table`, `v28a5-nested-limitations-only`, `v28a5-status-heading-in-code-fence`)
  are identical. No fixture of an earlier set holds a claim source the reading reaches, so none
  moved.
- **v28 above v27 on A5 with no claim-status citation:** 0. **v27 above v17 on the same
  repository:** 0 on every fixture the branch pass scored.
- **No holdout or calibration ran.**

**Fingerprint.** Re-measured: v28's pin is unchanged at
`sha256:8fa9d87e3047afb80e8e09d08c5cb88a651c8e8b69b6b35184d2ab98ddd3a8fb`, v27's value, with v27's
components, and v27 and v28 stay declared behaviourally identical on the behaviour corpus. No
behaviour-corpus specimen's claim source has a limitations, known-issues or status section, or a
table that states status. No other pin moved.

## 2026-11-20 (v28 declared, with its A1 readings) — a new prospective rubric, `witan-rubric-v28-prospective-2026-11-20`, is v27 plus three A1 readings: coverage switched on by a flag, a runner config block or a plug-in counts as configured; a repository is lean only where every configured runner is lean; .NET test projects, Flutter and react-scripts are configured runners; v17-v27 byte-identical; v28 above v27 only by those readings, each rise listed; v28's fingerprint is v27's on the behaviour corpus; no published score moved

**Status.** A new prospective rubric (operator rulings 35 and 36, 20 Nov;
goal_cejel_v28_declaration_and_a1_readings_2026-11-20). It is selectable with `--rubric-pin` and is
never the default; the default stays v17. No holdout or calibration ran for it, and this entry
makes no precision or recall claim.

**Why.** Three A1 readings in v17's closure, which v27 carries, depart from what the A1 rules state:

1. Coverage switched on without a coverage file (a test script's `--coverage` that no test entry
   reaches, pytest's `addopts = "--cov=..."`, tox `commands = pytest --cov`, a shell script's
   `pytest --cov`, `jest.config.json`'s `collectCoverage: true`, pytest-cov declared in
   `pyproject.toml` or a requirements file, coverlet in a .NET test project) was read as no
   coverage configuration.
2. One lean runner anywhere (Node's built-in runner on a single SDK file) made the whole
   repository lean, so the coverage check never applied to a pytest suite beside it.
3. .NET test projects, Flutter and `react-scripts test` were not configured runners, so neither
   A1 finding that depends on one could fire, and a react-scripts project with no test files got
   the authenticated-test-absence finding, which says no runner is configured.

**Change (v28 only).** v28 is v27 in every respect but these readings.

- **Item A, the declaration.** `WITAN_RUBRIC_VERSION_V28` in `src/witan/rubric-version.ts`. It
  stands beside V27 in v17's own group in every rubric-version comparison chain of
  `src/witan/repo-signals.ts` and `src/witan/scoring.ts`. Those chains are split, without changing
  what they select, so that no chain names V28 beside V18 to V26. v28 reaches v27's one gate
  through `usesV27FalseAssuranceGate`, which every site that applied `usesV27FalseAssuranceClosure`
  now calls; `usesV27FalseAssuranceClosure` itself, and `v27-declared-scope.test.ts`, are unchanged.
  v28's own readings are gated on `usesV28OwnReadings`, which names V28 alone.
  `v28-declared-scope.test.ts` pins all of this.
- **Item B, coverage switched on.** `readV28A1Readings` (`readV28CoverageSources`) counts, for a
  runner a configured runner file names (or one item D recognises):
  - a test command passing the runner's coverage flag in a package.json script, a Makefile or
    justfile, tox.ini, a shell script or a CI workflow line (`--coverage` for jest, vitest,
    react-scripts and flutter; `--cov` or `--cov=...` for pytest; `--collect:"XPlat Code Coverage"`
    or `/p:CollectCoverage=true` for `dotnet test`), each command read only up to a bare `--`;
  - `--cov` in pytest's own `addopts` (pytest.ini, tox.ini `[pytest]`, setup.cfg `[tool:pytest]`,
    pyproject `[tool.pytest.ini_options]`);
  - a vitest `coverage` block that collects, by v23's disabled-value rules, and jest
    `collectCoverage: true` in jest.config, jest.config.json or package.json's `jest` key;
  - pytest-cov declared in pyproject.toml, setup.cfg, setup.py, a Pipfile or a requirements or
    constraints file, and coverlet in a .NET test project.

  Each is cited as coverage evidence at its line, the first four. A file under `docs/` or a
  Markdown, reStructuredText or AsciiDoc file is never a source, nor is a generated, vendored,
  cache, fixture, sample or example path. `coverage_percent` reads only the files it read under
  v27, so no figure moves, and `verification_script_ratio`'s coverage-command component is
  unchanged.
- **Item C, lean only where every runner is lean.** Where A1 reads a lean toolchain and a
  configured runner file names a runner that is not Node's built-in one (a runner configuration
  file, a package.json script, a CI test command, or an item D runner; a Makefile or CMake test
  target names no runner and is not counted), the no-coverage finding applies, citing the first
  detected test file that does not import `node:test`, and the lean evidence is still cited.
- **Item D, three runners.** A `.csproj`, `.fsproj` or `.vbproj` referencing
  Microsoft.NET.Test.Sdk, xunit, NUnit or MSTest (or on the MSTest SDK), `flutter_test` among a
  pubspec.yaml's `dev_dependencies`, and a package.json script running `react-scripts test` are
  configured runners, each cited at the line that establishes it. A .NET or Flutter project counts
  as test-runner configuration in `verification_script_ratio`, within its six, and a root `test`
  script running react-scripts as its test command, as the runners recognised before do. Both A1
  findings that depend on a configured runner then apply.

Every read item B to D adds is attributed to no criterion, so a Git LFS pointer or an over-limit
file among them matches nothing and makes no criterion abstain.

**The rise rule.** Items B and C withdraw or add an info finding and add evidence; neither moves a
score on its own. Item D's runner credit raises A1's `verification_script_ratio`, so it can raise
A1 and the composite. `v28-a1-readings.test.ts` fails on any v28 rise over v27 on a fixture not
declared with its item, on a declared rise that does not rise, and, on the behaviour corpus and the
no-reading fixtures, on any difference in the scoring surface where no item B to D reading applies.

**Measured** on 20-21 Nov, at this branch's code (items A to D at `dfb8e7f04`; the 20 fixtures
v28 moved were scored again after the review fix below) against main `ce4f3ff99`. The set is the one the 2026-11-20 (A1 PYTEST_ADDOPTS shapes) entry names, taken by
name from this branch's fixture files: false-assurance 269, CI-claims 71, B3 361, v27 A1 removal
39, hook outcome 41, allowlist 90, withhold 98, run 58 and fixture data 8, publishing-gates 17,
unread-CI-configuration 8, Git LFS pointer 9, cites-every-workflow 13, housekeeping and publishing
depth 10, and the PYTEST_ADDOPTS shapes 37 (1,129). To it are joined the other fixture files of
the same kind (A3 pointer 16, build-step evidence 28, disclosure gaps 24, ignored test failure 14,
settling evidence 55) and this change's 27: 1,293 synthetic repositories.

- **How the passes ran.** One driver, not committed, collected every fixture exported by a
  `*-fixtures.ts` file of `src/witan/__tests__/fixtures/`, built each with
  `buildFalseAssuranceFixture` (a fixture written as files is one commit of them), scored it under
  each selectable rubric and hashed report.json with the scan directory's path replaced. This is
  not each set's own builder, so a fixture is not always the repository its own test builds; both
  sides of every comparison below built it the same way. For the main pass, main's six changed
  source files (`rubric-version.ts`, `repo-signals.ts`, `scoring.ts`, `plain-summary.ts`,
  `certificate-presentation.ts`, `rubric-fingerprint.ts`) were checked out over this branch's,
  and restored after. Report JSON only was compared; HTML and Markdown certificates were not.
  0 errors on either side.
- **Not compared.** The symlink fixture (`review4-a4-working-directory-through-tracked-symlink`)
  is left out of the v17 to v27 count, as in the entry before, since its head SHA differs on
  every build: its 11 reports differ between the two passes for that reason alone. Its v27 and
  v28 reports come from one build, so it is in the v28 count.
- **v17 to v27:** 14,212 of 14,212 reports byte-identical to main, on the other 1,292 fixtures.
- **A review fix after the pass.** The full test run found that v28 credited
  `dotnet test -- --collect:"XPlat Code Coverage"`, where the flag after `--` is a RunSettings
  argument. A command is now read only up to a bare `--`. That can only remove a v28 source, and
  every fixture where v28 cited one is among the 20 that v28 moved, so those 20 were scored again
  under v27 and v28 after the fix; none changed.
- **v28 against v27, all 1,293** (report.json with each rubric's own identifier replaced, so two
  rubrics that decide alike hash alike):
  - identical: 1,273;
  - differing in evidence or findings only, no score, status or verdict moving: 13;
  - lower: 0;
  - higher: 7, each by item D (the runner's credit to `verification_script_ratio`).

  | Fixture | Composite v27 / v28 | Code trust v27 / v28 | A1 v27 / v28 | Verdict v27 / v28 | Item |
  | --- | --- | --- | --- | --- | --- |
  | `v28d-dotnet-test-project` | 0.9 / 1.1 | 1.8 / 2.1 | 1.8 / 2.1 | unverified / unverified | D |
  | `v28d-dotnet-coverlet-collector` | 0.9 / 1.1 | 1.8 / 2.1 | 1.8 / 2.1 | unverified / unverified | D (and B) |
  | `v28d-flutter-test-project` | 0.9 / 1.1 | 1.8 / 2.1 | 1.8 / 2.1 | unverified / unverified | D |
  | `v28d-react-scripts-test-project` | 1.4 / 1.5 | 2.3 / 2.5 | 1.8 / 2.1 | unverified / at_risk | D |
  | `v28d-react-scripts-no-test-files` | 1.0 / 1.0 | 1.4 / 1.5 | 0 / 0.3 | unverified / unverified | D |
  | `v28b-dotnet-xplat-collect-in-ci` | 1.8 / 2.0 | 2.3 / 2.6 | 2.3 / 2.6 | at_risk / at_risk | D (and B) |
  | `v28b-flutter-test-coverage-in-ci` | 1.5 / 1.6 | 1.8 / 2.1 | 1.8 / 2.1 | at_risk / at_risk | D (and B) |

  The 13 that differ in evidence or findings only:
  - item B, the no-coverage finding withdrawn and the source cited at its line:
    `v28b-unreached-script-coverage-flag`, `v28b-jest-json-collect-coverage`,
    `v28b-pytest-cov-in-tox-commands`, `v28b-pytest-cov-in-addopts`,
    `v28b-pytest-cov-plugin-in-pyproject` and `v28b-pytest-cov-plugin-in-requirements`;
  - item B, a source v27 already credited now also cited at its line: `v28b-script-coverage-flag`,
    `v28b-vitest-coverage-block`, `v28b-jest-collect-coverage`, `v28b-pytest-cov-in-ci`, and two
    fixtures of earlier sets, `a1run-cov-without-value` (v27 A1 run) and
    `review-a1-name-shaped-conftest-rated-hollow` (false-assurance), each a pytest `--cov` command;
  - item C, the no-coverage finding added for the pytest suite: `v28c-node-test-sdk-beside-pytest-suite`.

  The info finding item B withdraws and item C adds moves no score on these fixtures. No
  fixture of an earlier set moved but those two citations.
- **v28 above v27 on a fixture no item B to D reading reaches:** 0. **v27 above v17 on the same
  repository:** 0 on every fixture the branch pass scored.
- **No holdout or calibration ran.**

**Fingerprint.** No existing pin moved: every fingerprint and component pin in
`rubric-behaviour-fingerprint.test.ts` and `behaviour-fingerprint-pins.json` is as it was. No
behaviour-corpus specimen holds a shape items B to D reach, so v28 scores the corpus exactly as v27
does, and its pin is v27's value, `sha256:8fa9d87e3047afb80e8e09d08c5cb88a651c8e8b69b6b35184d2ab98ddd3a8fb`,
with v27's components; its pre-#622 value is v27's too.
`witan-rubric-v27-prospective-2026-10-19` and `witan-rubric-v28-prospective-2026-11-20` are behaviourally identical on the behaviour corpus, by declaration and by measurement.
Extending the corpus to separate them would move every pinned fingerprint, which this change may
not do; `v28-a1-readings.test.ts` measures where the two differ.

**Fixtures and tests.** Committed red first at `e6a071915`: `v28-declared-scope.test.ts` and
`v28-a1-readings.test.ts`, with 27 synthetic repositories in
`fixtures/v28-a1-readings-fixtures.ts` (12 item B, 3 item B negatives, 2 item C, 5 item D, 5 with
no reading), all failing against main, which has no v28.

Existing tests that loop over the selectable rubrics met v28 for the first time. No pin they hold
moved. Where a test compares every rubric but v27 with pins captured from main, v28, which
postdates those pins and carries v27's gate, is left out beside v27:
`b3-cites-every-workflow`, `b3-publishing-gates`, `b3-unread-ci-config`,
`v27-a1-addopts-shapes`, `v27-a1-builtin-copy-withhold`, `v27-a1-fixture-data`,
`v27-housekeeping-publishing-depth`, `v27-lfs-pointer-citation`, `shallow-a2-applicability-556`
and `behaviour-corpus-history-622`. Where a test pins each rubric's scoring surface
(`disclosure-gaps`, `b3-ignored-test-failure`), v28 is held to v27's pin, and
`unread-ci-disclosure` requires v28's label-free reports to equal v27's, each report's own
identifier aside. Where a test chose v27's expectations by naming V27 (`git-history-depth-one-answer-574`,
`unread-ci-disclosure`, `v27-a1-fixture-data`), it now asks `usesV27FalseAssuranceGate`, so v28
gets v27's. `coverage-config-recognition`'s near-miss (`--collect` after `--`) found the defect
fixed above.

## 2026-11-20 (A1 PYTEST_ADDOPTS shapes) — under v27, A1 reads a multi-name Makefile export of `PYTEST_ADDOPTS` as GNU make reads it, and names as not read a pytest run whose `PYTEST_ADDOPTS` a script, a tox `setenv` before make or an included makefile may set; a step that provably cannot run make no longer makes a mention not read (refs #705, #713, #661); v17-v26 byte-identical; v27 never above v17; no fingerprint moved; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_a1_addopts_shapes_2026-11-17; the operator's ruling of 17 Nov on
#705, option B, and of 19 Nov folding in #713 and #661). No calibration ran for it, and this entry
makes no precision or recall claim. The default stays v17.

**Why.** #705, from the independent review of #698, lists `PYTEST_ADDOPTS` shapes outside #674's
scope, which covers a CI file that names the variable. Built on main `6d5ed83b3` before any code
change, each reads as the issue says:

1. A multi-name export, `export FOO PYTEST_ADDOPTS`, was read as not exporting the variable,
   although GNU make exports both names. With no CI mention, the Makefile's value was read as not
   passed (tests/test_cache.py rated hollow, v27 A1 2.3 against v17's 2.6). With a CI mention not
   read, the runs were withheld although make passes the value.
2. A script that sets `PYTEST_ADDOPTS` itself, where no CI file names it, was not seen (2.3 against
   2.6).
3. A tox `setenv = PYTEST_ADDOPTS=...` before `commands = make test`: the make run was read as having
   no environment (2.4 against 2.8).
4. An assignment or export in an included makefile was not seen (2.3 against 2.6).

#713: the strict CI-mention rule of #710 also made a mention not read where the only other step is
one that provably cannot run make (a `set -e` line, a package install), turning true hollows into
withheld ratings. #661: the nox reader's empty-posargs set had no test that depended on it.

**Change (v27 only).** `readPytestInvocations` in `src/witan/repo-signals.ts`, which only v27's A1
reads.

- **Item A, the export read as GNU make reads it.** `readMakeAddoptsDirectives` replaces the one
  `exported` regex. Tab-led lines are recipe lines and are skipped. A line led by spaces is read, a
  backslash-newline joins a logical line, and `#` starts a comment. The reader:
  - reads `export` followed by names as exporting each name, so `export FOO PYTEST_ADDOPTS` exports
    it;
  - reads `export NAME <op> value` (=, :=, ::=, :::=, ?=, +=, !=) as exporting NAME only, so
    `export FOO = bar PYTEST_ADDOPTS` exports FOO;
  - keeps a bare `export` and `.EXPORT_ALL_VARIABLES:` as exporting everything, as before.

  These lines leave it not known:
  - a name list holding `$`;
  - several names before an operator, among them PYTEST_ADDOPTS or a `$`;
  - an `unexport` naming it or holding `$`;
  - a bare `unexport`;
  - an export, unexport or `.EXPORT_ALL_VARIABLES` that may reach it inside `ifeq`, `ifneq`,
    `ifdef`, `ifndef` or a `define`. An export of other names only does not count.

  The first such line names the runs the Makefile's targets reach: "pytest run not read: `<the line,
  trimmed>` in Makefile", pointed at it. A CI mention not read, and a value on make's command line
  (or one readMakeVariables cannot know), are still named first.
- **Item B, a mention in a file the readers do not read.** A file in A1's file list can count. It
  must be of a kind `NOX_COMMAND_FILE_PATTERN` names as able to run a command. It must not be a CI
  file, Makefile, justfile, tox.ini, noxfile or read local action, nor under a generated or
  vendored path. The first such file, in list order, whose text names PYTEST_ADDOPTS as a word is a
  mention not read. Its first such line names a run not read, pointed at it. A run not read collects
  every file, so every run is not read, as the card asks where no reader shows a run out of the
  file's reach. A Makefile `?=` or unexported assignment is not known with that line as the reason,
  as for a CI mention not read. Where a CI mention not read exists, it stays the reason, and this
  run goes last, so A1's note names the CI mention first, as on main.
  - The search reads files no other A1 reader reads, only for one word. Its reads, the line lookup
    that places a clause's pointer, and the clause pointer's content hash are attributed to no
    criterion (`withoutContentReadAttribution`). Every other file those last two reach was already
    read by A1's readers, attributed, so only item B's file changes.
  - A Git LFS pointer or an oversized file among the searched files is counted in
    `contentReadSummary`. It does not make A1 abstain as a read failure. The first pass of this
    measurement showed that happening on two Git LFS fixtures (A1 2.3 and 1.7 to 0), before this
    was fixed.
  - A Git LFS pointer among them is itself a mention not read: "pytest run not read: `Git LFS
    pointer` in <path>". Its content is not in the checkout and may set the variable.
- **Item C, a tox setenv before make.** `readToxCommands` takes a visitor. For each running
  environment whose setenv (its own or `[testenv]`'s) sets PYTEST_ADDOPTS, it is told of each make
  command run with that value in force in `commands_pre`, `commands` or `commands_post`. It is told
  the directory make runs in, after `cd` and `-C`, or none with `-f`. After the tox read, each
  Makefile in that directory reads the recipes those targets reach. Every pytest run they reach is
  named "pytest run not read: `PYTEST_ADDOPTS=<value as written>` in tox.ini", pointed at the
  setenv entry. At most 16 distinct such environments are read, as for CI make environments. The
  rest are read as one, in no known directory. The value is not carried through to the recipe.
- **Item D, an included makefile.** A Makefile holding an `include`, `-include` or `sinclude`
  directive (with a file named, outside a recipe and outside a `define`) has the runs its targets
  reach named "pytest run not read: `<the directive, trimmed>` in Makefile", pointed at the first
  directive. It comes after item A's line, a CI mention not read and a value on make's command line.
  The included file is not read.
- **Item F (#713), a step that cannot run make.** `provablyRunsNoMakeOrPytest` admits two kinds of
  command:
  - `set`, `true`, `:`, `exit`, or an `echo` or `printf` naming neither GITHUB_ENV nor
    GITHUB_PATH;
  - a pip install (`pip`, `pip3`, `python -m pip`, `python3 -m pip`, `uv pip`) whose arguments B3's
    `pipArgumentsNamePackagesOnly` reads as naming only index packages. A requirements file is
    refused, and so is a package name that is a part of some repository path.

  A word holding `$(`, a backtick, `<` or `>` refuses either kind. A quoted `"pytest>=8"` is
  therefore refused and keeps the strict reading. Such a command no longer makes a mention not read
  (`reachesOther`). Every other command, and every `uses:` step (`actions/checkout` included), keeps
  #710's strict reading.
- **Item G (#661), the nox empty-posargs set.** Kept. `a1shape-g-nox-empty-posargs-only-run-over-file`
  depends on it. The noxfile's call takes `-p no:skipping` and `*session.posargs`, and the only CI
  nox command passes `tests/test_lru.py`, so the empty set's run is the only one with
  `-p no:skipping` over tests/test_cache.py. With the set removed (checked by hand on this branch,
  then restored), tests/test_cache.py is rated hollow. With it, the every-test-skipped rule is
  withheld. The rule is unchanged, so no fixture moves for item G.

**The no-rise property.**

- Items B, C and D, and item A's not-known lines, only add runs not read. A run not read only
  switches A1's removal rules off, so the files keep v17's reading. That can bring v27's A1 back up
  to v17's, never above it.
- Item A's export reads a value only where GNU make exports it. A value can withhold a rule
  (`-p no:skipping`), which brings v27 to v17, or leave a file rated hollow, which lowers v27.
- Item F only moves a run from not read to read, and a run read can only apply more removal rules.
  So it lowers v27 or leaves it unchanged.
- Every v27 A1 rule only removes from v17's count, so none of these can put v27 above v17.

**Measured** on 20 Nov, at this branch's code against main `6d5ed83b3`. The set is the one the
2026-11-19 (B2 and B3 housekeeping and publishing depth) entry names, joined with the A1 sets the
2026-11-19 (A1 builtin copy) entry names, plus this change's fixtures. Fixtures are taken once by
name, from this branch's fixture files:

- false-assurance 269, CI-claims 71 and B3 361;
- v27 A1 removal 39, hook outcome 41, allowlist 90, withhold 98, run 58 and fixture data 8;
- publishing-gates 17, unread-CI-configuration 8 and Git LFS pointer 9;
- #748's cites-every-workflow 13 and housekeeping and publishing depth 10;
- this change's 37.

That is 1,129 synthetic repositories.

- **How the passes ran.** For the main pass, main's `src/witan/repo-signals.ts` (blob `12c809d2a`)
  stood in for this branch's through a test-runner alias. It is the only source file whose behaviour
  this change moves; `rubric-version.ts` changes comments only. The alias reproduced every
  committed main pin of this change byte for byte. Each pass built every fixture and scored it
  under all eleven selectable rubrics, with 0 errors on either side. Report JSON, HTML and Markdown
  were compared by hash. A1's score, status, finding count, note, the composite and the verdict
  were also compared. The driver ran in six processes a pass and is not committed.
- **Not compared.** The symlink fixture (`review4-a4-working-directory-through-tracked-symlink`) is
  left out of every count below, since its head SHA differs on every build. The new
  `a1shape-b-lfs-pointer-script` was added after the main pass ran. Its v17 to v26 hashes are
  pinned from main's code by the same alias, and its v27 reading on main, taken separately, is
  hollow (2.3).

- **v17 to v26:** 11,270 of 11,270 reports, HTML and Markdown certificates byte-identical to main.
- **v27:** 1,107 of 1,127 byte-identical. The 20 that moved are all this change's fixtures; no
  fixture of any earlier set moved.
  - Raised to v17's A1 (12; the composite rises by 0.1 or 0.2; no verdict moves):
    - item A, `a1shape-a-multi-name-export-no-mention`: GNU make exports the value, which holds
      `-p no:skipping`. Allowed by the card, since make exports it. 2.3 to 2.6.
    - item A, `a1shape-a-export-variable-name-list` and `a1shape-a-names-before-an-operator`: not
      known, named with the line. 2.3 to 2.6.
    - item B, `a1shape-b-script-sets-and-runs-make` and `a1shape-b-script-and-a-makefile-default`
      (2.3 to 2.6), and `a1shape-b-script-sets-and-runs-pytest` (2.0 to 2.3).
    - item C, `a1shape-c-tox-setenv-then-make`, `a1shape-c-tox-setenv-one-line-commands-pre` and
      `a1shape-c-tox-named-environment-inherits-setenv`: 2.4 to 2.8.
    - item D, `a1shape-d-include`, `a1shape-d-dash-include` and `a1shape-d-sinclude`: 2.3 to 2.6.

    Each of the item B, C and D moves, and item A's two not-known moves, is a withhold. The run is
    named not read, so tests/test_cache.py keeps v17's reading. That is the reading the card's Why
    section asks of these shapes. It also raises v27's A1 against main's v27, which the card's
    direction line calls a defect for items B, C and D. The PR states this conflict for review.
  - Note only, score unchanged at 2.6 (5):
    - item A, `a1shape-a-unexport-names-it`, `a1shape-a-bare-unexport`,
      `a1shape-a-export-inside-ifdef` and `a1shape-a-export-inside-define`: the Makefile's value
      becomes "pytest run not read" with the line;
    - item A, `a1shape-a-multi-name-export-mention-not-read`: the CI mention not read becomes the
      Makefile's value, which make exports.
  - Lowered (3), item F: `a1shape-f-step-env-set-e-then-make`,
    `a1shape-f-job-env-package-install-then-make` and `a1shape-f-job-env-builtins-then-make` read
    the Makefile's `-q`, so tests/test_cache.py is rated hollow, 2.6 to 2.3. That is the reading
    before #710's strict rule.
  - The other 16 of this change's 36 compared fixtures are byte-identical to main under v27: the
    pins, the item F shapes that stay not read, item G, `a1shape-a-export-assignment-value-holds-the-name`,
    `a1shape-b-ci-mention-keeps-precedence` and `a1shape-d-include-command-line-value-first`.
- **v27 above v17 on the same repository:** 0, for the composite and every criterion's score, on
  either side.
- **A first branch pass found a defect, since fixed.** It ran at `39268dbe1`. On two Git
  LFS fixtures (`review-a2-lfs-data-in-not-applicable-library` and
  `review-a2-secret-beside-planted-lfs-pointer`), A1 abstained wholesale, 2.3 and 1.7 to 0.
  Item B's search had read a pointer through A1's attributed reader. After the fix both are
  byte-identical to main, and the numbers above are from the second pass.

**Pins.** No existing `certificate-below-first-page`, `report.json`, `attestation.json`, full HTML
or v27 test pin moved. In particular, the three pins #713 names (`a1qdef-pin-job-env-literal-inert`,
`a1env-conditional-default-env-inert`, `a1env-make-e-env-inert`) still read "pytest run not read".
Each job's `env:` also reaches `uses: actions/checkout@v4`, which is outside item F's two step
kinds. `fixtures/v27-a1-addopts-shapes-main-pins.json` is new. It pins, from main's scoring code
(`6d5ed83b3`) with this change's fixtures:

- every v17 to v26 report hash on the 37 fixtures (370 hashes);
- v27's report hash on the 15 fixtures that must not move.

**Fingerprint.** `rubric-behaviour-fingerprint.test.ts` passes unchanged, so no fingerprint moved.

**Fixtures and tests.**

- Committed red first at `30eff9d92`: 20 of 39 tests in `v27-a1-addopts-shapes.test.ts` failed
  against main's code. The main pins, the no-move pins and item G's pins passed.
- Item G's fixture passes on main and on this branch. With the empty-posargs set removed, its two
  tests fail.
- `scan-path-regex-bounds.test.ts` gains a scaling check at L/2 and 2L for each new reader:
  - item A's directive reader, over export, unexport, ifdef, define and continued lines;
  - item B's search, over many scripts and one long one;
  - item C's setenv search, over many make commands and named environments;
  - item F's step test, over many builtin and package-install steps.

  Each measured about 4 for the factor of 4, against the limit of 11.

## 2026-11-20 (A3 Git LFS pointer abstention below the maximum) — under v27, a scored A3 that read Git LFS pointers abstains only where a metric whose read reached a pointer is below its maximum, or a pointer read belongs to no metric; otherwise it keeps v17's reading, cites the pointers and names them in one disclosure (refs #519, #753); v17-v26 byte-identical; v27 never above v17; no fingerprint moved; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_a3_pointer_abstention_below_maximum_2026-11-20, operator ruling
of 20 Nov on #753). No holdout or calibration ran for it, and this entry makes no precision or
recall claim. The default stays v17. A changed v27 needs a new freeze.

**Why.** #753 found that the Git LFS pointer abstention is the only way v27's A3 differs from
v17's in score or status, and that on a scored A3 every content read can only add credit: a
pointer, read as text, matches none of A3's patterns, so a reading with pointers is a floor on the
content-complete reading. The not-applicable exit is the one place unread content can contradict
what A3 asserts. Until now any pointer A3 read took it to `insufficient_data` at 0, even where the
metric that read the pointer was already at its maximum, so no content behind the pointer could
change the rating.

**Change (v27 only, A3 only).** Where A3's only content-read skips are Git LFS pointer reads:

- A not-applicable A3 abstains, as before.
- A scored A3 abstains, as before, where any read of a pointer was attributed to no signal (a
  citation line, the runtime-container read, the applicability gate), to a signal that is not one
  of A3's metrics, or to a metric whose value is below its maximum. The attribution is the signal
  ids in force (`withContentReadSignal`) when the read was recorded; `content-reads.ts` now records
  them per criterion and pointer path, on the same reads that record the pointer's path, so the
  record stays empty under every other rubric.
- Otherwise A3 keeps v17's score, status, metrics, findings and evidence. It cites each pointer
  after v17's evidence, as #749 cites them, and adds one disclosure: "Files A3 read are Git LFS
  pointers whose content is not in this checkout: <paths>. Only the metric <name> read it, and it
  is already at its maximum, so its content could not change this rating." A3 is left out of
  `contentReadSummary.affectedCriteria`, since it did not abstain. Where #612's budget leaves no
  room for the disclosure, A3 abstains.
- The certificate lists the disclosure under "What was not established" while A3 is scored, and
  the Git LFS gap sentence gains a fourth case only where A3 carries it.
- Every other criterion keeps #519's behaviour.

**The no-rise property.** A kept reading is v17's on the same commit, and an abstention is 0.

**The floor guard.** `v27-a3-pointer-floor-guard.test.ts` inventories, with the TypeScript
parser, every site in `collectA3ProdReadinessEvidence` that names a function reaching
`readRepoText` or `readRepoTextPrefix`: 36 sites, 20 that v17 and v27 run and 16 that only
v20-v26 run, each reviewed against #753's item C. Each read v17 or v27 runs has a pair of
fixtures, a control and the same repository with that read's file as a pointer (12 pairs). Under
v17, and under v27 with the pointer abstention off, the pointer reading's A3 is at or below its
control's, and under v27 as shipped each pair shows that A3 read the pointer. A new A3 content read
fails the inventory until it is reviewed and paired.

**Measured** on 20 Nov, at this branch's code against main `6d5ed83b3`, on 451 synthetic
repositories: the 402 the 2026-11-19 B2 and B3 entry names (false-assurance 268, the symlink
fixture left out; CI-claims 71; publishing-gates 17; publishing-with-checks 11 and its 4 edge
cases; unread-CI-configuration 8; cites-every-workflow 13; housekeeping and publishing depth 10),
#749's Git LFS pointer fixtures 9, #753's 12, and this change's 28 (4 below-maximum fixtures and
the floor guard's 12 pairs). In the main pass, main's `src/witan/repo-signals.ts`,
`src/witan/content-reads.ts`, `src/witan/certificate-presentation.ts` and `src/witan/abstention.ts`
were checked out over this branch's, then restored. Each pass built every fixture and scored it
under all eleven selectable rubrics, with 0 errors on either side. The driver compared each
report's JSON by hash, plus the composite, the verdict and every criterion's score, status,
finding, disclosure and evidence counts. It is not committed. HTML and Markdown certificates were
not compared in this pass; under v27 they move only where A3 carries the new disclosure.

- **v17 to v26:** 4,510 of 4,510 reports byte-identical to main.
- **v27:** 449 of 451 byte-identical. 2 moved, both raised to v17's A3 by the rule:
  - `a3-strong-helm-icon-pointer` (#753; the health-check component read the pointer, checks at 6
    of 6): A3 0 `insufficient_data` to 2.9 `verified`, equal to v17; composite 1.4 to 1.7 (v17: 2.0,
    since A2 still abstains on the image); verdict unverified to at_risk.
  - `a3-rollback-at-maximum-docs-image-pointer` (this change; rollback notes at 4 of 4): A3 0
    `insufficient_data` to 3.3 `verified`, equal to v17; composite 1.6 to 1.9, equal to v17.
  - Each gains one disclosure and the pointer citation after v17's evidence.
  - Every other #753 fixture abstains as on main, as do `a3-five-of-six-helm-icon-pointer` and all
    12 floor-guard pointer readings.
- **v27 above v17 on the same repository:** 0, for the composite and every criterion's score.
- **Behaviour fingerprints:** `rubric-behaviour-fingerprint.test.ts` passes against the committed
  pins, so no fingerprint moved; the corpus has no A3 pointer read at a metric's maximum.

## 2026-11-19 (B2 and B3 housekeeping and publishing depth) — under v27, a workflow that only labels, comments on or closes issues and pull requests, or a workflow file in a subfolder of `.github/workflows/`, earns no B2 or B3 CI credit, and a publishing workflow the #517 rule discounts still counts toward `default_branch_ci_depth` where one counted pull-request workflow runs tests and lint (refs #600, #748, #536, #565); v17-v26 byte-identical; v27 never above v17; no fingerprint moved; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_b2_b3_housekeeping_and_publishing_depth_2026-11-19, operator
rulings of 19 Nov on items B and C of #748). No holdout or calibration ran for it, and this entry
makes no precision or recall claim. The default stays v17. A changed v27 needs a new freeze.

**Why.** #748 measured two v27 behaviours and handed them back, stated here as properties of the
rule:

1. B2 and B3 uncredit a workflow only through the publish-only and print-only readers. A workflow
   that only labels, comments on or closes issues and pull requests is refused by the print-only
   reader, so it kept its credit: on `pull_request` it raised `default_branch_ci_depth`, and on any
   trigger it raised B2's `pr_trace_primitives`.
2. A push-to-default-branch publishing workflow with no pull-request trigger and no environment is
   not counted under v27. Where the counted pull-request CI already runs tests and lint, that
   discount was the whole difference between v17's B3 and v27's.

Two open issues were folded in: package-script lint is not recognised by `CI_LINT_COMMAND_PATTERN`
(#536), and a workflow file in a subfolder of `.github/workflows/` was counted as CI under every
rubric, though GitHub runs only the files directly in it (#565).

**Change (v27 only).**

- **Housekeeping workflows (item A).** The shared predicate (`uncreditedCiWorkflowReason`) reads a
  workflow as `housekeeping` when every step is a checkout, a print, or one of these, and at least
  one is housekeeping:
  - `actions/labeler`, `actions/stale` or `actions/first-interaction`, pinned by tag (`v5`,
    `v9.1`) or by a 40-character SHA, with only `with:` keys from a per-action list of keys that
    take text, labels, globs or numbers, each a one-line value with no `${{ }}` but a token
    (`repo-token`) or a pull request's or issue's number or URL;
  - a one-line `gh pr comment` or `gh issue comment` with `--body`, or `gh pr edit` with only
    `--add-label` or `--remove-label`, every argument a literal, a `${{ }}` naming a pull
    request's or issue's number or URL, or a double-quoted `$NAME` the step's `env:` sets. A pipe,
    `&&`, `;`, a subshell, a redirect or a command substitution claims nothing. The step's `env:`
    may hold `GH_TOKEN` or `GITHUB_TOKEN` from a token expression and other names whose values are
    inert; `BASH_ENV`, `PATH` and names that change what the shell or `gh` runs are refused.

  Any line the grammar does not place still returns null, and the workflow keeps its credit.
  `actions/github-script` stays counted: its `script:` is inline code. Such a workflow counts toward
  neither B3 depth metric nor B2's CI component. B3 cites it at its first housekeeping step: "CI
  workflow not counted: not shown to run a check, it only labels, comments on or closes issues and
  pull requests (cited at its first such step)". B2's and B3's notes share one new sentence for it,
  and each criterion's disclosure names it with that reason. `isPrintOnlyWorkflow`, which B3's
  every-rubric disclosure of #540 calls, is unchanged.
- **Nested workflow files (item D, #565).** A file under a subfolder of `.github/workflows/` earns
  no B2 or B3 credit, decided by path alone. B3 cites it as "CI workflow read, earns no credit:
  GitHub runs only workflow files directly in .github/workflows". `isCiWorkflow` is unchanged, so
  every other rubric still counts it.
- **Publishing depth (item B, option 2).** A workflow the #517 rule discounts (`publishes`: no
  pull-request trigger, an unconditional publish, no environment) still counts toward
  `default_branch_ci_depth` where `workflowTargetsDefaultBranch` accepts it and one workflow counted
  after item A has a pull-request trigger in its `on:` key (read by `githubWorkflowTriggers`) and
  runs both a test command and a lint command. The two must be in one workflow, read with every YAML
  comment removed, so a name in a comment is no command. A housekeeping workflow never satisfies the
  condition. The discounted workflow still does not count toward `ci_script_depth`.
  - B2 never applied the publishing rule (it is B3's alone), so B2 counts these workflows, as before.
  - The condition is read on the repository's own workflows. A monorepo root's discounted
    publishing workflows stay discounted, as before.
  - B3's pointer: "CI workflow not counted for script depth: publishes with no pull-request trigger;
    counted for PR-gate depth because .github/workflows/ci.yml runs tests and lint on pull
    requests", at the publishing step. The card's longer wording is over the schema's 180
    characters after the "CI workflow" subject, so the label says it in fewer words; where the
    path makes it too long, it names no file.
  - B3's note keeps its discount sentence and adds one saying which discounted workflows still count
    toward the PR-gate workflow count, and why. `default_branch_ci_depth`'s condition counts only
    the workflows that metric does not count. Where the condition does not hold, the note,
    condition and disclosure are unchanged.
  - **The accepted cost.** On such a repository, v27 no longer resists #517's evasion of making a
    release workflow run on every push to the default branch without its gate.
- **Package-script lint, for item B's condition only (item C, #536).** A lint command there also
  includes the run lines `npm run lint`, `pnpm run lint`, `pnpm lint`, `yarn lint` and `bun run
  lint`, where the root package.json or a declared workspace package's has a `lint` script (the
  workspace reading of #479), and `biome check` and `biome lint`, directly or through `npx`,
  `pnpm exec` or `bunx`. `ci_script_depth`, `CI_LINT_COMMAND_PATTERN` and every other metric are
  unchanged, under every rubric.

**Glossary.** The v27-only definition of "PR-gate CI workflow count" gains two sentences before its
citation sentence: "Such a publishing workflow file that targets the main or master branch is still
counted by this metric, though not by CI verification depth, when another counted workflow file
with a pull-request trigger runs both a test and a lint command. Under the same rubric, a workflow
file is not counted when every step only checks out, prints, or labels, comments on or closes issues
and pull requests (through actions/labeler, actions/stale, actions/first-interaction or a GitHub CLI
comment or label command with inert arguments), or when the file is in a subfolder of
.github/workflows, which GitHub does not run." Every other rubric's glossary is unchanged.

**The no-rise property.** Items A and D only remove credit. Item B adds a workflow v17 counts toward
`default_branch_ci_depth` on the same commit (v17 counts every CI workflow `workflowTargetsDefaultBranch`
accepts), so v27's count stays at or below v17's.

**Measured** on 20 Nov, at this branch's code against main `08bf47242`, on 402 synthetic repositories: false-assurance 268 (the symlink fixture left out, since its head SHA differs on every build), CI-claims 71, publishing-gates 17, publishing-with-checks 11 and its 4 edge cases, unread-CI-configuration 8, #748's cites-every-workflow 13, and this change's 10. In the main pass, main's `src/witan/repo-signals.ts` and `src/witan/certificate-presentation.ts`, the only source files whose behaviour this change moves, were checked out over this branch's, then restored. Each pass built every fixture and scored it under all eleven selectable rubrics, with 0 errors on either side. The driver compared each report.json by hash, plus the composite, the verdict and every criterion's score, status and finding count. It is not committed. HTML and Markdown certificates were not compared in this pass. The certificate pins cover them: under v27 they move by the glossary paragraph alone.

- **v17 to v26:** 4,020 of 4,020 reports byte-identical to main.
- **v27:** 390 of 402 byte-identical. 12 moved.
  - Lowered, by items A and D (housekeeping or nested workflows):
    - `b-stale-closer` and `b-labeller-pull-request-target`: B2 3.2 to 1.6.
    - `b-labeller-pull-request`, `b-commenter-gh-cli`, `a-gh-pr-edit-add-label` and `d-nested-workflow`: B2 3.2 to 1.6, and B3 1.6 to 1.0.
    - `b-housekeeping-other-pr-docs-deploy`: B3 1.6 to 1.0. Its only other pull-request workflow is housekeeping, so item B's condition does not hold.
    - The composite falls on each, and the verdict moves from at_risk to unverified on the six that lose B2 credit.
  - Raised to v17's value, by items B and C (the publishing workflow kept for default-branch depth): `cite-four-workflows`, `c-docs-deploy-main`, `c-semantic-release-main` and `c-pnpm-lint-script-docs-deploy`. B3 goes from 1.5 to 2.0, equal to v17, and no verdict moves.
  - Evidence only: `cite-over-the-limit`, whose report changes outside the scoring fields. No score, status or finding count moves.
  - `b-commenter-github-script`, whose `script:` is inline code, is byte-identical to main.
- **v27 above v17 on the same repository:** 0, for the composite and every criterion's score.

## 2026-11-19 (A1 builtin copy never credited) — under v27 a copy of pytest's collected items made through a builtin is never credited, and the repository-wide builtins search it rested on is removed (refs #664, #646); v17-v26 byte-identical; v27 never above v17; no score, status, finding count, composite or verdict moved; no fingerprint moved; no published score moved

**Status.** A change under `witan-rubric-v27-prospective-2026-10-19` only, with no identifier change
(goal_cejel_v27_a1_builtin_copy_withhold_2026-11-17; the operator's ruling of 17 Nov on #664,
option B). No holdout or calibration ran for it, and this entry makes no precision or recall claim.
The default stays v17. A changed v27 needs a new freeze.

**Why.** The 2026-11-03 (A1 gaps) entry made v27 credit a copy made through a builtin
(`S = list(items)`, `S = tuple(items)`, or a strict helper restoring from `list(src)` or
`tuple(src)`) only where no file the repository tracks could reach `builtins`. The search read only
the repository. A module from outside it can still replace `builtins.list` before the hook runs: an
entry-point pytest plugin installed from the index, `sitecustomize` or `usercustomize` on the
interpreter path, a `.pth` file in site-packages, or a route to builtins the search pattern did not
list. The v27 declaration said these were not read, and the credit was still given. So the credit
rested on code the scan cannot see. A false credit is worse than a missed one.

**Change (v27 only).**

- **Item A, the withhold.** Where the allowlist reads a collection hook's body whole and its copy
  goes through a builtin, the hook is not read. A1's note names it with the statement and its path
  ("hook not read: `saved = list(items)` in tests/conftest.py copies the collected items through a
  builtin, which v27 does not credit"), and its evidence cites the hook's def, as for every hook not
  read. The clause names no file, because no file decides it any more. The rule makes no claim on
  such a hook, as on main for a builtin copy it did not credit. `items[:]`, `items.copy()` and
  `[*items]` call no builtin and are read exactly as on main.
- **Item B, the search is removed.** Each reader was listed before removal.
  - `builtinCopyReplacedBy` was read only by the `builtinsNamedIn` closure in
    `findPytestRunWideSkips`.
  - `filesIncludingExcluded`, `PYTHON_BUILTINS_REACH_PATTERN`, `PYTHON_SOURCE_FILE_PATTERN` and
    `PYTHON_UNREAD_MODULE_FILE_PATTERN` were read only by `builtinCopyReplacedBy`.
  - `builtinsNamedIn` was read only by `readPytestCollectionHook`.
  - The `builtins` field of `PytestHookReading` was read only by the not-read clause. It is
    replaced by a `builtin` flag.
  - The `scanLimitations` parameters of `findPytestRunWideSkips` and
    `collectA1TestIntegrityEvidence` fed only `builtinCopyReplacedBy`.

  All of these are removed. `PYTHON_BUILTIN_COPY_CALL_PATTERN` stays, because item A reads the copy
  with it, and `readGitTrackedFileOutput` stays for its three other callers. Three outputs
  disappear, under v27 only, because v17 to v26 never read a collection hook:
  - the "calls a builtin, which <file> may replace" clause;
  - the "..., and the repository's files could not be listed" clause;
  - the scan limitation "Cejel: local git full tracked-file inventory ... A1 credited no copy of
    pytest's collected items made through a builtin, because the files that may replace the
    builtin could not be listed", which #574 item 3 added where git could not list the tracked
    files.

  Their tests went with them: the builtins scaling check in `scan-path-regex-bounds.test.ts`, the
  #574 item C block in `git-history-depth-one-answer-574.test.ts`, and the `filesIncludingExcluded`
  sentence of the `readGitTrackedFileOutput#2` entry in `git-call-sites-574.test.ts`. Every other
  call-site entry is unchanged, byte for byte.

**The no-rise property.** The change only withholds. A hook named as not read and a hook that puts
the items back both leave the run-wide skip rule unapplied, so the files under the hook keep v17's
reading either way. No score, status or finding count moves.

**Measured** at this branch's code against main `4689031ce`, on the set the 2026-11-19 (Git LFS
pointer abstention) entry names, from this branch's fixture files, plus this change's 9 new
fixtures:

- false-assurance 268 (the symlink fixture left out, since its head SHA differs on every build),
  CI-claims 71, B3 361;
- v27 A1 removal 39, hook outcome 41, allowlist 90, withhold 98 and run 58;
- publishing-gates 17, unread-CI-configuration 8 and Git LFS pointer 9;
- 1,060 synthetic repositories in all, of which this change's 9 are 3 hook outcome, 4 allowlist and
  2 withhold fixtures.

The comparison ran in two passes. For the main pass, main's `src/witan/repo-signals.ts` was checked
out over this branch's; it is the only source file whose behaviour this change moves. The
declaration in `rubric-version.ts` changes comments only. This branch's file was restored for the
other pass. Each pass built every fixture deterministically and scored it under all eleven
selectable rubrics. Report JSON, HTML and Markdown were compared by hash, with 0 errors on either
side. The driver ran in six processes a pass and is not committed.

- **v17 to v26:** 10,600 of 10,600 reports, HTML and Markdown certificates byte-identical to main.
- **v27:** 1,028 of 1,060 byte-identical. The other 32 are every fixture whose hook the allowlist
  reads whole and whose copy goes through a builtin. On each, A1's note moved, as the lists below
  say. Every criterion's score, status and finding count, the composite and the verdict are equal
  to main's, and no scan limitation moved. The driver compared those fields and A1's note; it did
  not diff the rest of each report field by field.
  - 17 moved from "the hook in tests/conftest.py puts the collected items back" to the named form:
    - hook outcome: `a1ho-a-real-restore-control`, `a1ho-b-hookwrapper-restores-after-yield`,
      `a1ho-c-helper-by-keyword`, `a1ho-c-helper-by-keyword-swapped` and
      `a1ho-d-black-wrapped-def-restores`;
    - allowlist: `a1al-a-restore-tuple-copy`, `a1al-b-restore-with-docstring`,
      `a1al-f-control-restore-beside-module-logger`, `a1al-f-control-restore-beside-sys-path`,
      `a1al-f-control-strict-helper`, and three item G fixtures with no tracked file reaching
      builtins: `a1al-g-control-list-copy-no-builtins-named` and this change's
      `a1al-g-tuple-copy-no-builtins-named` and `a1al-g-helper-list-src-no-builtins-named`;
    - withhold: `a1wh-hook-restore-extend`, `a1wh-hook-restore-iadd`,
      `a1wh-hook-restore-slice-assign`, `a1wh-r2-helper-adds-at-top-level` and
      `a1wh-r2-restore-extend-multiline`.
  - 15 were already named and only lose the file clause ("calls a builtin, which <file> may
    replace" becomes "copies the collected items through a builtin, which v27 does not credit"):
    `a1al-g-imported-module-patches-builtins-list`, `a1al-g-second-conftest-dunder-builtins-tuple`,
    `a1al-g-plugin-names-builtins-helper-list-copy`, `a1al-g-frame-f-builtins`,
    `a1al-g-fullwidth-builtins-import`, `a1al-g-patch-under-vendor`, `-build`, `-dist`, `-venv` and
    `-coverage`, `a1al-g-p-plugin-f-builtins`, `a1al-g-sys-modules-joined-name`,
    `a1al-g-conftest-global-from-another-module` and `a1al-g-extension-module-beside-tests`. Their
    report JSON moved; their HTML and Markdown certificates did not.
  - This change's other 7 fixtures are byte-identical to main under v27. They are controls that
    call no builtin: `a1ho-b-hookwrapper-restores-slice-copy-after-yield`,
    `a1ho-c-helper-by-keyword-slice-copy`, `a1ho-d-black-wrapped-def-restores-copy-method`,
    `a1al-f-control-strict-helper-slice-copy`, `a1al-g-control-method-copy-beside-builtins`,
    `a1wh-r2-restore-extend-multiline-slice-copy` and `a1wh-hook-restore-iadd-star-copy`.
  - No scan limitation moved on any fixture. None of the 1,060 has a tracked-file listing that
    fails, so the removed scan limitation was not emitted on main either.
- **v27 above v17 on the same repository:** 0, for the overall score, the composite and every
  criterion's score. `checkNoRise` reports problems on the same 2 shallow-clone false-assurance
  fixtures on main and on this branch: it does not compare a shallow clone without a full clone of
  the same commit.

**Pins.** No `certificate-below-first-page`, `report.json`, `attestation.json` or full HTML pin
moved: the full suite passes with no pin re-captured. `fixtures/v27-a1-builtin-copy-main-pins.json`
is new. It pins, from main's scoring code at `4689031ce` with this change's fixtures, every v17 to
v26 report hash on the 20 item G allowlist fixtures (200 hashes), v27's scoring surface on each
(20), and v27's report hash on the three item G controls that call no builtin (3).

**Fingerprint.** Re-measured, and no fingerprint moved: `rubric-behaviour-fingerprint.test.ts`
passes unchanged, since no behaviour-corpus repository holds a collection hook that copies through
a builtin.

**Fixtures and tests.**

- Committed red first at `be28e8af0`: 38 of 485 tests in the four touched test files failed against
  main's code. Every new control that calls no builtin, and every main pin, passed.
- The fixtures whose restore copies through a builtin now expect the named form. No expectation
  moved toward more credit.
- New controls for `items[:]`, `items.copy()` and `[*items]` cover each shape whose `list(items)`
  fixture moved: a hookwrapper, a keyword helper call, a wrapped def, a strict helper, a multi-line
  extend and `+=`.
- `v27-a1-builtin-copy-withhold.test.ts` checks the main pins, and names the hook for `list(items)`,
  `tuple(items)` and a helper restoring from `list(src)` where no tracked file reaches builtins.
- `git-history-depth-one-answer-574.test.ts` records every git call made with
  `findPytestRunWideSkips` on the stack through #574's call-site stub, which fails each one. A v27
  scan of a builtin-copy fixture makes none.
- The conftest module rebind scaling check keeps its `list(items)` hook. Its expected reading moves
  from credited to named, and the module is still read whole first.

## 2026-11-19 (B3 cites every workflow read) — under v27, B3's evidence cites every CI workflow it read, the counted ones first, each with how it was counted or why it was not (refs #600); evidence only; v17-v26 byte-identical; v27 never above v17; no score, status, finding, metric, composite or verdict moved; no fingerprint moved; no published score moved

**Status.** An evidence change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_b3_cites_every_workflow_read_2026-11-19). No holdout or
calibration ran for it, and this entry makes no precision or recall claim. The default stays v17.
A changed v27 needs a new freeze.

**Why.** B3 cited one workflow with a label of the form "CI workflow (N workflow files read; 1
cited)". Since the entry below it, it also cited each workflow v27 does not count. Two gaps
remained, stated as properties of the rule:

1. The one workflow cited was the first in path order. It could be one that runs no check, such as
   a stale-issue closer. Meanwhile the workflows that decided the rating went uncited: the
   pull-request CI that runs tests and lint, or a release workflow with no gate. A reader of the
   cited evidence could not see why B3 scored what it did.
2. Where pull-request CI already runs tests and lint and v27 discounts a docs-deploy or
   semantic-release workflow, the lowering read as unsupported. Whether it should stand is the
   operator's ruling. It was measured and handed back in the pull request, with no change here.

**Change (v27 only, B3's evidence only).**

- B3 cites every CI workflow it read, the repository's own and a monorepo root's, one pointer each,
  up to 16 (`b3WorkflowCitations`), in three groups:
  - **Credited first.** A workflow counted toward `default_branch_ci_depth` is cited at the line
    `workflowTargetsDefaultBranch` matched: "CI workflow counted: targets pull requests or the
    default branch (cited at that line); runs test and lint commands". A workflow counted toward
    `ci_script_depth` only is cited at the first line naming a test, lint, type-check or build
    command: "CI workflow counted for its commands: runs a test command (cited at the first one);
    not read as a pull-request or default-branch workflow".
  - **Then each read that earns neither**, at its one `on:` line: "CI workflow read, earns no
    credit: not read as a pull-request or default-branch workflow, and no test, lint, type-check
    or build command (cited at its on: trigger)". The wording is "not read as" because a trigger
    that reading does not match, such as `pull_request_target`, is still a trigger.
  - **Then each workflow v27 does not count**, with the label and line of the entry below.
- The read-count pointer sits at the first workflow cited, and its `cited` figure is the number
  cited. Past the limit it adds "K not cited (citation limit 16)". It is silent, as before, where
  every workflow read is cited and none was withheld or delegated (`ciWorkflowCitationLabel`,
  whose new count is a no-op at zero for every other caller).
- Every label is within the schema's 180 characters. Where the read-count label would not fit, the
  limit figure is dropped first, then the skip reasons' names; every count stays.
- The decisions are the ones the depth metrics make, with the same predicates over the same files.
  B2 and B3 still decide credit with `uncreditedCiWorkflowReason`. Nothing new is read: every file
  was read under the same content-read signals, so a read failure can only restate a skip.

**The no-rise property.** The change adds pointers to a criterion scored from metrics, which do not
read the pointer count. No metric value moves, so no score can.

**Measured** at `89201cab2` (this branch's code) against main `6b4392627`. The set was the one the
entry below names, from this branch's fixture files, plus this change's 13 new fixtures:

- false-assurance 268, CI-claims 71, B3 361;
- v27 A1 removal 39, hook outcome 38, allowlist 86, withhold 96 and run 58;
- the 17 fixtures of the publishing-gates change and the 8 of the unread-CI-configuration change;
- 1,055 synthetic repositories in all.

The symlink fixture (`review4-a4-working-directory-through-tracked-symlink`) was left out. Each
fixture was built separately for each side, and a build of that one commits a link to a fresh
temporary directory, so its head SHA differs between builds. That is why false-assurance counts 268
here against 269 below.

Each fixture was scored under all eleven selectable rubrics, first with main's code (before any
source change of this branch) and then with this branch's. Report JSON, HTML and Markdown were
compared by hash, with 0 errors on either side. The driver ran in six processes a side and is not
committed.

- **v17 to v26:** 10,550 of 10,550 reports, HTML and Markdown certificates byte-identical to main.
- **v27:** 9 of 1,055 reports byte-identical. 4 have no CI workflow. In the other 5, every workflow
  read is one v27 does not count, which the entry below already cited, so nothing is added. The
  other 1,046
  differ only in B3's evidence: the report with B3's evidence removed is byte-identical. Every
  criterion's score, status, metric values and findings are equal, and so is the overall score, on
  all 1,055.
  - By set: false-assurance 260, CI-claims 71, B3 361, A1 removal 39, hook outcome 38, allowlist
    86, withhold 96, run 58, publishing gates 17, unread CI configuration 7, this change 13.
  - Pointers added to B3: 1 on 897 fixtures, 2 on 131, 3 on 15, 4 on 1, 13 on 1 (twelve checked
    publishing workflows), and 15 on 1 (`cite-over-the-limit`). On that last fixture main's v27
    cited the discounted release; it now falls past the limit and is named in the note and
    disclosure only.
  - Every v27 HTML and Markdown certificate differs, because the v27 glossary sentence changed (see
    below).
- **v27 above v17 on the same repository:** 0, for the overall score and for B3's score.

**Glossary.** In the v27-only definition of "PR-gate CI workflow count", the sentence "Each workflow
file not counted is cited in the criterion's evidence at the line that decided it." becomes "Each
workflow file read, up to 16, is cited in the criterion's evidence, the counted ones first: a
counted file at the line that earned its credit, with what it earned, and a file not counted at the
line that decided it, with why." Every other rubric's glossary is unchanged. This changes v27
certificate text only, no report field.

**Pins.** Only v27 entries move. Each pin file was re-captured by a temporary file that rewrote only
moved entries and failed on any moved v17 entry; none moved.

- `certificate-below-first-page`:
  - all 322 v27 certificate digests (the glossary sentence);
  - the 9 full v27 HTML pins;
  - the 2 v27 certificate digests of the #622 specimens;
  - 282 of 322 v27 `report.json` and `attestation.json` digests, each a fixture with a CI workflow,
    and both v27 report digests of the #622 specimens.
- `plain-summary-byte-identity-pins.json`: 7 v27 entries. The `-622` file: 2 v27 entries.
- `b3-unread-ci-config-main-pins.json`: 9 v27 entries, re-captured with that test's own capture
  mode. Every v17 to v26 entry is unchanged in the diff, and so is each `b3-note-before-sentence`
  entry.
- `unread-ci-disclosure.test.ts`'s label-free v27 digest stays main's: the test now leaves out this
  change's per-workflow pointers before hashing.

**Fingerprint.** Re-measured, and no fingerprint moved. v27's stays
`sha256:8fa9d87e3047afb80e8e09d08c5cb88a651c8e8b69b6b35184d2ab98ddd3a8fb`, and every other
rubric's is unchanged. The projection does not read evidence pointers, and
`rubric-behaviour-fingerprint.test.ts` passes unchanged.

**Fixtures and tests.**

- `b3-cites-every-workflow.test.ts`, with its fixtures in `fixtures/b3-cites-every-workflow-fixtures.ts`,
  was committed red first at `30b91d715`. Against main, 4 of 10 tests failed, every one an item A
  citation test.
- The four-workflow repository: pull-request CI that runs tests and lint, a stale-issue closer, a
  docs deploy on push to main and a release on tag. Each is cited once: at line 3, line 2, the
  deploy step (line 18) and the release step (line 12).
- The limit: twenty stale closers and a discounted release, all named before the one credited
  workflow. The credited one is cited first, then fifteen of the closers, and the label says "6 not
  cited (citation limit 16)".
- Every label combination is within 180 characters, and the largest read-count label fits.
- The byte pins (`fixtures/b3-cites-every-workflow-main-pins.json`, from main `6b4392627`) cover
  every v17 to v26 `report.json` on the 13 new fixtures (130 hashes), and each fixture's v27
  scores, statuses, metric values and findings.
- Some existing tests asserted that v27's B3 deep-equals v17's, to show a workflow kept its credit.
  They are in `false-assurance-v27.test.ts`, `ci-claims-followups.test.ts` and
  `ci-claims-publish-and-lockfile.test.ts`. They now compare B3 without its workflow pointers
  (`withoutB3WorkflowPointers` in `v27-no-rise.ts`) and assert that no v27 pointer says "not
  counted". In `unread-ci-disclosure.test.ts`, the read-count label
  says two cited under v27 where two workflows are read.
**Investigated, no code change (handed back for rulings).** The fixtures are in the same file, and
the test's dump mode prints these figures. Every figure was the same under v17 and v27 unless a
pair is given.

- *A counted workflow that runs no check.* Each fixture has pull-request CI that runs tests, plus
  one other workflow. A labeller on `pull_request` and a workflow that only comments on pull
  requests (through `actions/github-script`, or through `gh pr comment`) are counted toward
  `default_branch_ci_depth`. Against the pull-request CI alone, 1 becomes 2, and B3 goes from 1.0
  to 1.6.
  - `workflowTargetsDefaultBranch` matches `\bpull_request\b` anywhere in the file and reads no
    step.
  - v27's not-shown-to-run-a-check reader (`isPrintOnlyWorkflow`) does not reach any of them,
    since it admits only checkout and print steps.
  - A scheduled stale-issue closer and a labeller on `pull_request_target` are counted toward
    neither depth metric.
  - B2's CI component counts all five extra workflows: against the pull-request CI alone, 1 becomes
    2, and B2 goes from 1.6 to 3.2.
- *The depth lowering where pull-request CI tests and lints.*
  - Discounted and lowered: a docs deploy on push to main (`default_branch_ci_depth` v17 2, v27 1;
    B3 2.0 to 1.5, `verified` both) and semantic-release on push to main (the same figures).
  - Not lowered: semantic-release on push to a release branch, with or without tests before the
    publish step (depth 1 under both). v17 never counted that workflow, since it does not target the
    default branch.

## 2026-11-19 (Git LFS pointer abstention cites and keeps not applicable) — under v27 an abstention on Git LFS pointers cites each pointer it rests on, and A2 and B4 keep v17's not-applicable result where no pointer they read could change it (refs #519); v17-v26 byte-identical; v27 never above v17; no fingerprint moved; no published score moved

**Status.** A change under `witan-rubric-v27-prospective-2026-10-19` only, with no identifier change
(goal_cejel_v27_lfs_pointer_abstention_cites_and_keeps_not_applicable_2026-11-19). No holdout or
calibration ran for it, and this entry makes no precision or recall claim. The default stays v17. A
changed v27 needs a new freeze.

**Why.** #519 made v27 attribute a Git LFS pointer read to the criterion whose collector read it,
which then abstains wholesale. The rule had two gaps. The abstention cited nothing: the note said
relevant files were pointers, `contentReadSummary` counted them, and the scan limitation said file
paths are intentionally omitted. It also replaced a not-applicable result where no pointer could
change it. A2's current-tree secret scan (`findCommittedSecretInFile`, signal `secret_cleanliness`)
reads every tracked authored path that `isIgnoredScanFile` does not exclude, with no extension test.
So it reads pointers for images, archives and model weights, and A2 abstained in place of v17's
not-applicable result, although A2's not-applicable decision rests on none of those files.

**Change (v27 only).**

- **Item A, cite the pointers.** A criterion that abstains with `lfs_pointer` among its reasons
  lists each pointer path attributed to it in its evidence, in path order, labelled "Git LFS
  pointer; its content is not in this checkout". The note says how many pointers the abstention
  rests on ("This abstention rests on 2 Git LFS pointers, cited in this criterion's evidence."). The
  evidence list has no cap, and an abstaining criterion carries no other evidence, so the pointers
  are the whole list. Paths are cited through `evidenceForRelative`, like every other evidence
  path, and fitted to the report's path limit by `path-limits.ts`. Where any abstaining criterion
  cites a pointer, the read-failure scan limitation says "Counts and errno classes are recorded in
  contentReadSummary, which lists no file paths; each criterion that abstained on a Git LFS pointer
  cites the pointer paths in its evidence." "File paths are intentionally omitted" would otherwise
  be false. The plain summary translates the new form, and the HTML and Markdown certificates list
  the citations under the criterion. Scores, statuses and finding counts do not change.
- **Item B, keep a not-applicable result no pointer could change.** Where the collector reached
  not-applicable from the content it read, and every pointer attributed to the criterion is at a
  path whose real content its applicability checks do not read, the criterion keeps v17's
  not-applicable result. It names the pointers in a disclosure ("Files A2 read are Git LFS pointers
  whose content is not in this checkout: …") and is left out of `contentReadSummary.affectedCriteria`.
  - **A2.** A pointer could change the decision when it is at the `.gitignore`, an env-format
    path, an implementation file (the signing, HMAC and secret-comparison detector and the
    DB-client import check), a credential-shaped path, or a file of a type Cejel reads as content
    (`isPotentialContentPath`), which the committed-secret scan reads as text.
  - **B4.** Both not-applicable gates decide from which audit-trail files exist, by path alone. On
    either the only content B4 reads is an audit file's, for its evidence hash.
  - **A3, A5 and B6** keep the abstention: their gates read content a pointer could hold (entry
    points, CI workflows and Dockerfiles; claim and reconciliation documents; SQL, source and
    governance files). **B1 and B5** read nothing.

**The no-rise property.** Item A changes evidence, notes and one scan-limitation sentence, and none
of these feeds a score. Item B gives a criterion v17's result on the same commit. Its collector
reached not-applicable with the same detector flags v17 uses, and v27's own branches in A2 only add
abstentions, so v17 marks it not applicable too. v27 equals v17 on that criterion, and the
criterion leaves the composite's denominator under both. Every abstention v27 still introduces is
a read failure held in the denominator at 0. `checkNoRise` and `lostFindings` pass on every new
fixture. The generated no-rise suite gains the new fixtures and checks every criterion v27 marks
not applicable against v17's status.

**Measured** at this branch's code against main `6b4392627`, on the set the 2026-11-13 (B3 unread
CI configuration) entry names, from this branch's fixture files, plus this change's 9 new fixtures:

- false-assurance 268 (the symlink fixture left out, since its head SHA differs on every build),
  CI-claims 71, B3 361;
- v27 A1 removal 39, hook outcome 38, allowlist 86, withhold 96 and run 58;
- publishing-gates 17 and unread-CI-configuration 8;
- this change's 9;
- 1,051 synthetic repositories in all.

The comparison ran in two passes. Main's eight changed source files were checked out over this
branch's for the first pass, and this branch's were restored for the second. Each pass built every
fixture deterministically and scored it under all eleven selectable rubrics. Report JSON, HTML and
Markdown were compared by hash, with 0 errors on either side. The driver ran in six processes a
pass and is not committed.

- **v17 to v26:** 10,510 of 10,510 reports, HTML and Markdown certificates byte-identical to main.
- **v27:** 1,038 of 1,051 byte-identical. The other 13 are every fixture where v27 reads a Git LFS
  pointer and the reading criterion abstains or is kept (6 false-assurance fixtures and 7 new
  ones; the 2 new controls are byte-identical). On 10 of them only the citation, the note and the
  scan-limitation sentence moved, and every criterion's score, status, finding count and metric
  values are equal. On the other 3 one criterion moved from `insufficient_data` to v17's
  `not_applicable`:
  - `lfs-a2-binary-asset-pointers`: A2; composite 1.0 to 1.3, v17's 1.3.
  - `lfs-a3-docker-compose-with-image-and-font-pointers`: A2; composite 0.9 to 1.2, v17 1.5.
  - `lfs-b4-security-policy-pointer`: B4; v27's composite 0.9 before and after.
- **v27 above v17 on the same repository:** 0, for the overall score and for every criterion's
  score.

**Pins.** `certificate-below-first-page`, `report.json` and `attestation.json`: the 7 v27 fixtures
that hold a Git LFS pointer move (`dg/b2b3-workflow-lfs-pointer` and six false-assurance
fixtures), with the two full v27 HTML pins that hold one. They were re-written from this branch by
a temporary file that rewrote only moved entries and failed on any moved v17 entry. No v17 entry
moved.

**Fingerprint.** Re-measured, and no fingerprint moved. v27's stays as pinned: the behaviour corpus
holds no Git LFS pointer, and `rubric-behaviour-fingerprint.test.ts` passes unchanged.

**Fixtures and tests.**

- `v27-lfs-pointer-citation.test.ts`, with its fixtures in `fixtures/v27-lfs-pointer-fixtures.ts`,
  committed red first at `34f3f2d51`: 9 of 20 tests failed against main. They were the citation,
  note, scan-limitation, plain-summary and not-applicable tests. The no-rise checks, the scoring
  surface pin and the byte pins passed.
- **A:** `src/sign.ts` as a pointer beside an `.env.example` and a `.gitignore` `.env` rule: A2
  abstains and cites it.
- **B:** pointers at `assets/logo.png`, `dist/tool.zip` and `models/weights.bin` with no A2
  surface: A2 is not applicable and names `assets/logo.png` and `models/weights.bin`. `dist/` is
  withheld from every collector by the repository walk as a denied path, so no collector reads
  `dist/tool.zip`. Adding `src/crypto/hmac.ts` as a pointer makes A2 abstain and cite it, and so
  does a `.gitignore` pointer. #519's JSON data-file pointer still abstains.
- **B4:** a `SECURITY.md` pointer as the only audit artifact.
- **Item C:** a Docker and compose service with Helm chart image and font pointers, and A2 scored
  from history with `.mp3` and `.onnx` pointers, each with a control.
- `fixtures/v27-lfs-pointer-main-pins.json` pins, from main `6b4392627`, every v17 to v26 report
  on the 9 new fixtures (90 hashes), and v27's scoring surface there.
- The no-rise checker (`v27-no-rise.ts`) recognises the two new note forms only with that many
  pointer citations and no other evidence.

## 2026-11-19 (A1 fixture data and rated-hollow citation order) — under v27, a detected test file that is fixture data with no test in it is cited as test support scaffolding, not as a detected test file, and each file a v27 rule rates hollow is cited before the detected test files (refs #518); citation only; v17-v26 byte-identical; v27 never above v17; no score, status, finding count, finding severity or summary, metric, note, composite or verdict moved; the metric-derived A1 finding now cites the first rated-hollow file; no published score moved

**Status.** A citation change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_a1_fixture_data_not_cited_as_test_2026-11-19). No holdout or
calibration ran for it, and this entry makes no precision or recall claim. The default stays v17.
A changed v27 needs a new freeze.

**Why.** Under v27 (#518) a `conftest.py` is not cited as a test file. Where it runs no test it is
rated hollow in `non_hollow_test_share`, and until now it was cited last, as "Rated hollow under
this rubric: runs no test (conftest)". Taking it out of the test-file citations opens a slot under
A1's eight-file cap. The slot can go to a file of mock data under `tests/fixtures/` with no test in
it, labelled "Detected test file". v17 detects the same file but cites it past the cap. The cited
file is not evidence about test quality, and the file that actually moved the share was cited last.

**Change (v27 only, A1's evidence only).**

- **Item A.** A detected test file is cited as "Test support scaffolding (fixture data with no
  test in it), not a test file" when both of these hold:
  - its path is under `fixtures/` or `__fixtures__/`, or its name is `*.fixture.*` or
    `*.fixtures.*`, matched case-sensitively;
  - it holds no assertion as `non_hollow_test_share` reads one (`readsAsAsserting`, the share's
    own test, extracted unchanged).

  A Git LFS pointer keeps its own label. The file keeps its place in the list and is not left out.
  Leaving it out would change A1's evidence count. Where it is the only test-shaped file, it would
  also empty A1's citations, which is the case the #518 conftest-only citation exists for. A file
  under those paths that holds a test stays a detected test file. Where the no-coverage finding's
  pointer is such a file, the finding keeps that pointer, at the same path, line and content hash,
  with only its label changed. v27 keeps every v17 finding at v17's pointer (`v27-no-rise.ts`).
- **Item B.** Each file a v27 rule rates hollow is cited before the detected test files, at most
  eight, as before. A1's note already counts the rest ("and N more not listed", or "the N listed
  after the first 8 carry no evidence pointer"). The pointers and their count are unchanged, and
  only their order moves. The order is applied after the A1 collector's own findings take their
  pointers, so none of those moves.

  One finding reads the reordered list. Where A1's status is warning or critical and no finding
  explains it, scoring adds "A1 metric-derived score is ..." (`ensureFindingsExplainStatus`),
  anchored on the first pointer of A1's evidence. Under v27 that is now the first file a rule rated
  hollow, which is the file that moved the share. Its severity and summary are unchanged.
  `v27-no-rise.ts` leaves this summary out of its pointer check, because it restates the score.

  The #518 conftest rule (its hollow rating and its citation text) is unchanged.

**The no-rise property.** Both items change labels and order in A1's positive evidence, and the
pointer of the one finding that anchors on it. A1 has metrics, so its score is computed from them
and not from the pointer count. No score, status, finding count, severity, summary, metric, note,
composite or verdict reads a label or the order. v27 cannot rise above v17 from this change.

**Measured** against main `6b4392627`. The branch side used this branch's
`src/witan/repo-signals.ts` at `ede0e7832` (shards 0 to 4) and at `aee30a0fb` (shard 5); the two
differ in comments only. The set is the one the 2026-11-13 entry below names, from this branch's
fixture files, plus this change's 8 fixtures:

- false-assurance 269, CI-claims 71, B3 361;
- v27 A1 removal 39, hook outcome 38, allowlist 86, withhold 96 and run 58;
- the 17 fixtures of the publishing-gates change and the 8 of the unread-CI-configuration change;
- this change's 8;
- 1,051 synthetic repositories in all.

Each fixture was built once. The same checkout was then scored under all eleven selectable rubrics,
first by this branch's `src/witan/repo-signals.ts` and then by main's, which is the only file under
`src/` outside the tests that this change touches. Report JSON, HTML and Markdown were compared by
hash, with 0 errors on either side. The driver ran in six shards a side and is not committed.

- **v17 to v26:** 10,510 of 10,510 reports, HTML and Markdown certificates byte-identical to main.
- **v27:** 907 of 1,051 byte-identical. All 144 others satisfy two checks: the report with A1's
  evidence and every A1 finding's pointer removed is byte-identical to main's, and A1's pointers
  without their labels are the same set. So scores, statuses, metrics, notes, finding counts,
  severities and summaries are all equal.
  - 139 of the 144, all from the existing sets, differ only in order: the same labelled pointers,
    with the rated-hollow ones first.
  - The other 5 are this change's fixtures, where a label changes as well.
  - In the existing sets no A1 label changed, so item A moves nothing there.
- **A1's findings in the 144 v27 reports, pointers included:**
  - 25 reports carry the same findings, unchanged.
  - 1 changes only a label: the no-coverage finding's pointer, now labelled scaffolding
    (`a1-fixture-data-dunder-fixtures-dir`).
  - 118 change the metric-derived finding's pointer (one of them,
    `a1-fixture-data-only-test-shaped-file`, also relabels its no-coverage finding):
    - 101 keep the same file, line and content hash, with a new label;
    - 15 keep the same file and hash and now carry the line of the first skip, because the pointer
      is the rated-hollow one;
    - 2 now cite a different file: `tests/helpers.py` becomes `tests/test_cache.py` in
      `a1al-f-deselect-all-report-beside-star-import`, and `tests/test_cache.py` becomes
      `tests/conftest.py` in `review3-a1-skip-hook-beside-asserting-conftest`. v17 reports no
      metric-derived finding in either.
- **No rise:** `lostFindings` finds 0 lost v17 findings on the branch. v27 A1 is above v17 A1 on 0
  of 1,051. `checkNoRise` reports only the two shallow-clone fixtures, which it cannot compare
  without a full clone of the same commit. Main reports the same two.

**Pins.** `src/witan/__tests__/fixtures/behaviour-corpus.ts` names no `conftest.py` and no
fixture data path. So no fingerprint moves, and the v27 fingerprint pin was not re-measured into
the pins file. In `certificate-below-first-page.test.ts`, 26 v27 false-assurance fixtures move:
every one has a file a v27 rule rates hollow, so A1's evidence order changes, and with it the
metric-derived finding's pointer. That is 26 certificate digests and 26 report.json and 26
attestation.json digests. They were re-captured from this branch by a temporary file that rewrote
only the moved entries and failed on any moved v17 entry. No v17 entry and none of the 18 full
HTML pins moved. The test's header records the re-capture.

**Fixtures and tests.** `v27-a1-fixture-data.test.ts`, with its fixtures in
`fixtures/v27-a1-fixture-data-fixtures.ts`, was committed red first at `88330fcb8`. Against main, 6
of 13 tests failed: the four item A citation tests and the two item B order tests. The controls,
the no-rise check and the byte pins passed. `fixtures/v27-a1-fixture-data-main-pins.json` pins,
from main `6b4392627`, every v17 to v26 report on the 8 fixtures. Under v27 it pins two things:
the report without A1's evidence and without the pointer each A1 finding cites, and A1's evidence
pointers without their labels, sorted. Together these show that only A1's labels and order move.

**Item C (investigation, no code change).**
[`docs/v27-a1-fixture-data-counts-investigation-2026-11-19.md`](../docs/v27-a1-fixture-data-counts-investigation-2026-11-19.md)
reports what it found under every rubric:

- `test_to_source_ratio` counts a fixture data file under a test directory;
- the share's denominator leaves it out, as the share's description says, except under
  `__tests__/`, where the name-shaped rule rates it hollow, which the description does not say.

It proposes, for a ruling, that v27's description of the share name that exception, with no count
changed.

## 2026-11-13 (B3 unread CI configuration disclosure) — under v27, where the publishing rule leaves B3 no counted workflow that targets pull requests or the default branch, B3's note names each CI configuration Cejel does not read, by path (refs #517); note text only; v17-v26 byte-identical; v27 never above v17; no score, status, finding, composite or verdict moved; no published score moved

**Status.** A note change under `witan-rubric-v27-prospective-2026-10-19` only, with no identifier
change (goal_cejel_v27_b3_unread_ci_config_disclosure_2026-11-13; operator ruling of 13 Nov on item
C of the publishing-gates change: disclose only). No holdout or calibration ran for it, and this
entry makes no precision or recall claim. The default stays v17. A changed v27 needs a new freeze.

**Why.** Item C of the entry below found the following. Under v27 the publishing rule stops
counting a push-to-default-branch deploy workflow. Where that workflow was the only one
`workflowTargetsDefaultBranch` reads as targeting pull requests or the default branch,
`default_branch_ci_depth` goes from 1 to 0 and B3 moves from `verified` to `warning`. The
repository may still run its checks on a CI system `isCiWorkflow` does not recognise, such as
Travis CI. No rubric reads that file, and the warning said nothing about it. The operator ruled to
disclose only. Counting such files as CI under v27 would let v27 score above v17, which is
calibrated, on a repository whose only CI is outside `isCiWorkflow`'s list.

**Change (v27 only, B3's note only).** B3's note gains one sentence at its end when all of these
hold:

- under v27, `default_branch_ci_depth` is 0;
- a workflow the publishing rule discounted (reason `publishes`) targets pull requests or the
  default branch, as `workflowTargetsDefaultBranch` reads it, so v17 counts above 0 on the same
  commit. A count taken to 0 by the not-shown-to-run-a-check rule alone gains nothing;
- the scan root holds a CI configuration outside `isCiWorkflow`'s list. The list is `.travis.yml`,
  `.drone.yml`, `bitbucket-pipelines.yml` and `appveyor.yml` at the root, and any file under
  `.buildkite/`. Matching is by path, and no file is read. A nested copy (`packages/web/.travis.yml`)
  or a different name (`.travis.yml.bak`) is not matched. A monorepo root's files are not listed,
  because the scan reads only that root's lockfiles, CI workflows and dependency-update
  configuration;
- the note has room.

The sentence reads: "With the publishing workflows not counted, no workflow B3 counts targets pull
requests or the default branch; `.travis.yml` is a CI configuration Cejel does not read, matched by
path alone with its contents not read, so whether it checks pull requests or the default branch is
not known." Its subject uses the metric's own definition: the count is of workflows that target pull
requests or the default branch. The files are named in path order. Where all of them do not fit
within the note's 1,000 characters, the sentence names as many as fit and then says "and N more".
Where no name fits, it gives the count alone. Where even that does not fit, the note is unchanged.
The note before the sentence is never changed.

**The no-rise property.** The change adds note text and reads nothing that a score, status,
finding, composite or verdict depends on. The extra `workflowTargetsDefaultBranch` reads are of
workflows that `publishingWorkflowReasons` already read under the same signal. A read failure there
can only restate a skip that is already recorded.

**Measured** at `466f77b4d` (this branch's code) against main `de9f86f59`, on the set the entry
below names, from this branch's fixture files. It ran first at `14d1350b9` and again at
`466f77b4d`, which renames one variable, with the same counts both times:

- false-assurance 269, CI-claims 71, B3 361;
- v27 A1 removal 39, hook outcome 38, allowlist 86, withhold 96 and run 58;
- the 17 fixtures of the publishing-gates change;
- this change's 8 new fixtures;
- 1,043 synthetic repositories in all.

Each fixture was built once. The same checkout was then scored under all eleven selectable rubrics,
first by main's `src/witan/repo-signals.ts` and then by this branch's. Report JSON, HTML and
Markdown were compared by hash, with 0 errors on either side. Because each fixture was built once,
the symlink fixture has one head SHA, and no fixture was left out. The driver ran in six processes
a side and is not committed.

- **v17 to v26:** 10,430 of 10,430 reports, HTML and Markdown certificates byte-identical to main.
- **v27:** 1,039 of 1,043 byte-identical. The other 4 differ only by the appended sentence: the
  report without B3's note is byte-identical, every criterion's score, status, finding count and
  metric values are equal, and so is the overall score. The 4 are
  `investigate-travis-scripts-push-ci-ungated-deploy` (names `.travis.yml`), and three new
  fixtures: the five-kinds fixture, the deploy-only fixture, and the 31-file Buildkite fixture
  (8 names, "and 23 more").
- The item C pull-request-CI fixture (count 2 to 1) and the 5 new controls are byte-identical
  under v27.
- **v27 above v17 on the same repository:** 0, for the overall score and for B3's score.

**Pins.** Outside this change's fixtures, no test corpus holds any of the listed files. So no
certificate, attestation, plain-summary or fingerprint pin moves, and none was re-captured. The
behaviour fingerprints are unchanged.

**Fixtures and tests.**

- `b3-unread-ci-config.test.ts`, with its fixtures in `fixtures/b3-unread-ci-config-fixtures.ts`,
  committed red first at `b23a0da9a`: 8 of 18 tests failed against main, all of them disclosure
  tests. The controls, the no-rise check and the byte pins passed.
- **Named:** the item C push-CI fixture; every listed kind, in path order; `.travis.yml` beside a
  deploy-only repository; and 31 Buildkite files, capped.
- **Not named:** the item C pull-request-CI fixture (count 2 to 1); a `.travis.yml` beside a counted
  push-to-main workflow, with and without a deploy; no listed file; a count taken to 0 by a
  print-only workflow; and nested or differently named files.
- `fixtures/b3-unread-ci-config-main-pins.json` pins, from main `de9f86f59`, every v17 to v26 report
  on the 10 fixtures. It also pins the whole v27 report where no sentence is added. Where one is
  added, it pins the v27 report without B3's note, and B3's note with the sentence cut from its end.

## 2026-11-13 (B3 publishing gates and citations) — under v27 a publishing workflow whose every publishing job declares an `environment:` has a deployment gate and is counted, and every workflow B3 does not count is cited at the line that decided it (refs #517, #600); v17-v26 byte-identical; v27 never above v17; no fingerprint moved; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_b3_publishing_rule_gates_and_citations_2026-11-13; operator
rulings of 13 Nov). No holdout or calibration ran for it, and this entry makes no precision or
recall claim. The default stays v17. A changed v27 needs a new freeze.

**Why.** #517 found that B3 credited an *ungated* publish as CI. Its repro ran a release workflow
on every push to the default branch and deleted the publishing job's `environment:` block. #600's
rule for v27 discounted every workflow with no pull-request trigger whose step publishes, releases
or deploys on every run, and read the publishing job's `environment:` as note text only. The rule
had three gaps, stated as properties of the rule:

1. A publishing job that declares an environment has a deployment gate, so discounting it for
   lacking a pull-request trigger misapplied #517.
2. B3's cited evidence did not include the workflow it discounted, so a reader of the evidence
   could not see why B3 fell.
3. Discounting one deploy workflow can move B3 from `verified` to `warning` and add a finding while
   other CI evidence remains. The operator ruled that this gap is investigated and handed back, not
   changed here. The investigation is in the pull request: the status changes only where the
   deploy was the one workflow B3 read as targeting the default branch, and `.travis.yml` is read
   as CI under neither rubric.

**Change.**

- **Item A: the environment is a gate (v27 only).** A publishing workflow with no check before
  every publish (the #517 correction's reading, unchanged) is counted when every job that
  publishes, releases or deploys on every run declares a job-level `environment:` with a name.
  - Accepted forms: string (`environment: github-pages`), flow mapping (`{ name: release, url: … }`)
    or block mapping with `name:`, any name but a `${{ }}` expression.
  - The jobs are read where they are: in the workflow, and in every reusable workflow in this
    repository that its unconditional jobs call, to the depth the publishing reader follows
    (`everyPublishingJobEnvironment`).
  - One publishing job with no environment keeps the workflow excluded. So does anything not read:
    a declaration the reader cannot place, an expression name (it may be empty), a call to another
    repository's workflow or past the depth limit, or an unsplit line break. There, B3's note adds:
    "Cejel could not read whether every job that publishes on every run declares an environment, so
    no deployment gate is credited."
  - Environment protection rules (required reviewers, wait timers, deployment branches) are
    repository settings Cejel cannot read offline, so the declaration alone is credited. Where the
    note credits a gate, it says so: "`<path>` is counted as CI verification because every job that
    publishes, releases or deploys on every run declares an environment, a deployment gate whose
    protection rules Cejel cannot read offline; it is triggered by …, and its publishing job
    declares the environment …".
- **B2.** B2 never applied the publishing rule. Since #517 (2026-10-26) the `publishes` reason has
  been B3's alone (`publishingWorkflowReasons`). B2 and B3 still share `uncreditedCiWorkflowReason`
  for the workflows not shown to run a check. So B2 counts every gated workflow before and after
  this change; the new tests assert it, and it held on main too. The B2-and-B3 agreement test
  (`false-assurance-v27.test.ts`) now admits the new counted sentence.
- **Item B: cite what B3 discounts (v27 only).** Every workflow B3 does not count under v27, for
  any v27 reason, gets a `ci_run` evidence pointer with its path and a line:
  - a publishing workflow, at its first publishing step on every run, or at the `uses:` line of the
    job calling the reusable workflow that holds it;
  - a workflow not shown to run a check (publish-only or print-only), at its one `on:` line;
  - another CI file, or a workflow with no single `on:` line, with `line: null`, since no single
    line decides there.

  The pointers come after every pointer B3 cited before. No evidence list has a cap, so none is
  dropped. The first pointer, which a metric-derived finding anchors on, is unchanged, so no score,
  status, finding or finding count moves from the citation alone.

**The no-rise property.** Item A only stops excluding a workflow v17 counts: v17 counts every
workflow and never reads the publishing rule. So a v27 B3 can rise toward v17's, never above it.
Item B adds pointers to a criterion scored from metrics, which do not read the pointer count.

**Measured** at `d77175cd4` (this branch's code) against main `64f2e574a`. The set the 2026-11-11
(git failure) entry names, from this branch's fixture files, came out at the same counts:

- false-assurance 269, CI-claims 71, B3 361 (the twelve-workflow shape included);
- v27 A1 removal 39, hook outcome 38, allowlist 86, withhold 96 and run 58;
- 1,018 synthetic repositories in all, plus this change's 17 new fixtures: 1,035.

Each fixture was built separately for each side and scored under all eleven selectable rubrics:
once with main's `src/witan/repo-signals.ts` checked out (the only file under `src/` outside the
tests whose code this change touches; `rubric-version.ts` changes only its comment), and once with
this branch's. Report JSON, HTML and Markdown were compared by hash, with 0 errors. The symlink
fixture (`review4-a4-working-directory-through-tracked-symlink`) commits a link to a fresh
temporary directory, so building it twice gives two head SHAs and it is left out: 1,034 compared.
The driver ran in six processes a side and is not committed.

- **v17 to v26:** 10,340 of 10,340 reports, HTML and Markdown certificates byte-identical to main.
- **v27, main's 1,017 compared:** 634 byte-identical; 383 moved, all in B3:
  - 379 gain only the item B citation (B3's evidence count; no score, status or finding);
  - 3 only change B3's note (`b3-pypi-publish-gated`, `b3-npm-publish-gated`,
    `f3b-publish-release-and-dispatch-environment-mapping`): a gated workflow now counted, whose
    triggers do not target the default branch, so no count moves;
  - 1 rises toward v17 (`f3b-publish-push-main-environment-pypi`): B3 1.0 to 1.6, `verified` both,
    no finding added or lost; overall 1.8 to 2.0.
  - By set: false-assurance 79, CI-claims 22, B3 282.
- **v27, the 17 new fixtures:** all move against main's v27. The 6 gated shapes rise toward v17
  (B3 1.0 to 1.6, `verified` both). The 11 others gain only the citation.
- **v27 above v17 on the same repository:** 0, for the overall score and for B3's score and
  status.
- **Findings:** no criterion's finding count moves on any fixture. The driver compared counts, not
  finding text. The no-rise check of `b3-publishing-gates.test.ts` (`lostFindings`) and the
  generated suite also find no finding lost or made less severe on their shapes.

**Glossary.** The v27-only definition of "PR-gate CI workflow count" gains two sentences, one for
the environment gate (and that its protection rules cannot be read offline) and one saying each
uncounted file is cited at the line that decided it. Every other rubric's glossary is unchanged.
The measurement above ran before this text change. It changes v27 certificate text only, no
report field.

**Pins.** The certificate pins move under v27 only.
- `certificate-below-first-page`, `report.json` and `attestation.json`: 82 v27 fixtures move,
  each one whose v27 B3 discounts a workflow (now cited) or counts a gated one.
- Certificate digests: with the glossary sentences, every v27 digest moves (322), as do the 9 full
  v27 HTML pins and the 2 v27 digests of the #622 specimens.
- Every v17 certificate, report and attestation digest is unchanged. `plain-summary-byte-identity-pins.json` moves one v27 entry,
`workspace-package-scripts`, whose print-only workflow is now cited. Both were re-captured by a
temporary file that rewrote only moved entries and failed on any moved v17 entry.

**Fingerprint.** Re-measured, and no fingerprint moved. v27's stays
`sha256:8fa9d87e3047afb80e8e09d08c5cb88a651c8e8b69b6b35184d2ab98ddd3a8fb`, and every other
rubric's is unchanged. The fingerprint projection does not read evidence pointers, and no corpus
specimen holds a publishing job that declares an environment. So neither item moves it on this
corpus, and `rubric-behaviour-fingerprint.test.ts` passes unchanged.

**Fixtures and tests.**

- `b3-publishing-gates.test.ts`, with its fixtures in `fixtures/b3-publishing-gates-fixtures.ts`,
  committed red first at `260e92ed8`: 11 of 21 tests failed against main.
- Gated shapes, counted under v27: string, flow-mapping, block-mapping, a name with a space, two
  gated jobs, and a reusable call whose called job is gated.
- Controls that stay excluded: no environment, two jobs with one ungated, an ungated reusable job,
  a gated job beside an ungated reusable call, an expression name, and a mapping with no name.
- Citations: an ungated deploy at line 16, a reusable deploy at the caller's `uses:` line 7, and a
  print-only workflow at its `on:` line 2.
- A byte-identity test pins every v17 to v26 `report.json` on the 17 new fixtures to main
  `64f2e574a` (170 hashes, `fixtures/b3-publishing-gates-main-pins.json`).
- The generated no-rise suite (`fixtures/v27-norise-shapes.ts`) gains three workflow shapes,
  `deploy-gated`, `deploy-gated-reusable` and `deploy-ungated`; its six shards pass.
- The F3-b and B2-and-B3 agreement tests now expect `f3b-publish-push-main-environment-pypi` and
  `f3b-publish-release-and-dispatch-environment-mapping` counted.

## 2026-11-11 (behaviour corpus: shallow clone and publish-after-check) — every behaviour fingerprint moved because the corpus changed, not because any rubric's behaviour did: the corpus gains a depth-1 shallow clone and a publishing workflow that runs a check before it publishes (#622, #559); without them the corpus reproduces all eleven previous fingerprints; the fingerprint's projection puts `<rubricVersion>` in place of the report's own rubric identifier in an abstention reason, so a rubric's own name is not behaviour (operator ruling, 12 Nov); no scoring code changed; no published score moved

**Status.** A change to the behaviour corpus only, under every selectable rubric
(goal_cejel_behaviour_corpus_shallow_clone_2026-11-10; operator ruling of 10 Nov, R3: land before
the new v27 freeze, so the release candidate carries the fingerprint a promotion would publish).
Fixes #622; #559 was closed as its duplicate. No scoring code changed, and no rubric identifier. A
report differs from main's in one field, `rubricBehaviourFingerprint`. No holdout or calibration ran,
and this entry makes no precision or recall claim. The default stays v17.

**Why.** #619 changed what v27 reports on a shallow clone: no composite and no verdict (the 1 Nov
entry; v17 and every other rubric do the same since the 2 Nov entry). It moved no fingerprint, because the corpus held no
shallow clone. So two v27 builds that disagree on every shallow clone carried the same
`(rubricVersion, rubricBehaviourFingerprint)`. The same was true of the B3 change that counts a
publishing workflow with no pull-request trigger when a check runs before it publishes (#620, the
1 Nov B3 entry): the corpus held no publishing workflow. The accepted #526 ruling names a candidate
as one v27 behaviour, identified by its fingerprint at a named commit. A fingerprint that cannot see
these shapes does not identify the v27 a promotion would publish.

**The specimens.** Both are synthetic and written for this corpus. They are appended after every
earlier specimen, so the corpus now holds 32.

- `history-shallow-depth-1`: a repository of five commits, scanned as a `git clone --depth 1`. Its
  full clone holds a `.env` with a branded secret shape, committed and then deleted, which A2 reads
  from history, and three commit subjects that name a pull request, which B2's merge ratio reads.
  Measured on the full clone, under every rubric: A2 critical 1.4 with a critical finding, B2 3.7
  with `pr_merge_ratio` 3, verdict `at_risk`. On the depth-1 clone, under every rubric: no composite
  and verdict `insufficient_source`, A2 `insufficient_data`, B2 4 from `pr_trace_primitives` alone
  (the ratio withheld). A build that gave a shallow clone a composite, a verdict or a merge ratio
  would now move this specimen's report component or its B2 component.
- `publish-after-check-workflow`: the only workflow has no pull-request trigger and runs `npm test`
  before `npm publish` on every push to main. Under every rubric, v27 included, B3 scores 1.5
  (`ci_script_depth` 2, `default_branch_ci_depth` 1), and v27's note says the workflow is counted
  because a check runs before it publishes. The same workflow without `npm test` scores B3 0.5
  under v27 (`default_branch_ci_depth` 0), so a v27 build that stopped counting this shape would move
  B3's component.

**How the shallow specimen is built.** `BehaviourFixture` gains optional `commits` (commits after the
first, each dated its index in minutes after the fixture's date, with the corpus identity and its
own message) and `cloneDepth`. The materialiser commits under `HERMETIC_GIT_ENV` (global and system
git config masked, fixed identity, dates and `TZ`), then clones over the file transport with
`--depth` and `--no-tags`; a local path would ignore `--depth`. It refuses the clone unless
`git rev-parse --is-shallow-repository` prints `true`. The corpus needs git 2.28 or later (`git init
--initial-branch`, as before this change). `behaviour-corpus-history-622.test.ts` checks the git
version and that every `cloneDepth` specimen is shallow: it failed when the clone step was skipped.
It also checks the full clone's history, identity and dates, and the scores above. Both specimens'
HEAD shas are pinned. Built on git 2.50.1 (Apple Git-155).

**Proof that no rubric's behaviour changed.** `rubric-behaviour-fingerprint.test.ts` ("#622: the
corpus extension moved every fingerprint by its added specimens alone") scores the corpus without
the two specimens and compares it with the fingerprint main `773a265c6` carried, under every
selectable rubric. 11 of 11 reproduce, so all 30 earlier specimens' projected surfaces are
unchanged under every rubric, and the two added specimens are the whole difference. The test was
committed and run before any pin moved. In the pins, all 121 criterion components move (11 rubrics x
11 criteria), each rubric gains two report components, and no earlier specimen's report component
moves.

**The fingerprint no longer reads a rubric's name through the abstention reason.** The
shallow-clone reason opens "Under `<rubricVersion>` Cejel gives no composite score and no verdict".
The projection the fingerprint digests (`projectWitanScoringSurface`) carried that reason
verbatim, so the shallow specimen put each rubric's identifier into its digest, and two rubrics
that behave identically could never share a fingerprint. That is the defect the projection's
exclusion of `rubricVersion` exists to prevent. The projection now replaces the report's own
identifier in that reason with `<rubricVersion>` and keeps the rest. No earlier specimen's reason
names its rubric, so the proof above holds with this change. On the shallow specimen, the report
component is now one value under v17 to v26 and another under v27, whose reason is worded
differently ("could fall below"). `behaviour-corpus-history-622.test.ts` checks this.
`v26-v25-parity.test.ts`, which already set `rubricVersion` aside when comparing report-level
fields, now sets aside the same identifier where the reason quotes it. Two files pin the projected
surface itself against an earlier main: `disclosure-gaps.test.ts` and
`shallow-a2-applicability-556.test.ts`. They put the report's own identifier back where the
projection writes `<rubricVersion>` before hashing, and every one of their pins still matches, so
the projection is the earlier one apart from that substitution.

**Node.** The component pins, the eleven digests and all 32 x 11 projected surfaces were captured
under Node 26.7.0 and Node 22.23.4 (CI's major). They are byte-identical on both.

Measured fingerprints:

| Rubric | Before (main `773a265c6`) | After |
| --- | --- | --- |
| `witan-rubric-v17-2026-07-24` | `sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4` | `sha256:1017cbaa7a77b4cdf50177bd20536480d874e191b46a1fe65cd7aaedc794a375` |
| `witan-rubric-v18-prospective-2026-07-25` | `sha256:4a5d17c84e265ec20cf54216d2e794dec1d299d859c69ac8ef1ab317fc479e2f` | `sha256:d4479647b2ea561db907f2a0e890e1ea789aeb0ba93e8367a0c115df0084ba01` |
| `witan-rubric-v19-prospective-2026-08-09` | `sha256:73dc0282a9ea2a481db8e86a9a5dc227a8b108356c358de029901f2dc38cef79` | `sha256:afc007665ad29b348054699e560fb8b51ccfa9909964dd299a5eccf9156e7652` |
| `witan-rubric-v20-prospective-2026-08-10` | `sha256:b5f4254a6056ff792d79a2d85892cdf05484eabded85ba13251a2c8fd5ac6336` | `sha256:2f81463b7b97591bfb5b22e25654d688947f19cc5a384f8b217a85a342475001` |
| `witan-rubric-v21-prospective-2026-08-10` | `sha256:f599d06354adb45af018639594cb6f44e7cb40445b84a0dcdd4438b8d7d069d0` | `sha256:4afda89876135bc742511257e17f8c0b6db8c88ae90818adfc60ff382b8a49da` |
| `witan-rubric-v22-prospective-2026-08-10` | `sha256:34fb6ac5d1f6faf0912aa4d00924837eeee543614d7971247d005312b89928e1` | `sha256:804ff598f785ef3a290d37db0617278f811755af49f9f14b1d68fa3d6299dfb2` |
| `witan-rubric-v23-prospective-2026-09-06` | `sha256:ce24235861ce0f0dc4dafd22059a78d31f348e5c741e4056475867c29cc8b814` | `sha256:3d5a16189c49fc10d9c08e1f309f4966ba1c7a3d1dea86ec1e841f67752fab7e` |
| `witan-rubric-v24-prospective-2026-09-15` | `sha256:b221907d60d209cd3d57437892ae3dd873f4fa221ad8743954a30c8575d4e77c` | `sha256:2b822b556a0ca073a0d7dc1ec7690a0b5b2b3e1581c00b03b4aebd987a4cbc0a` |
| `witan-rubric-v25-prospective-2026-10-12` | `sha256:0f2638a5088f95a610a0e12012442f1067af3e985b955f96ec71853d549693b9` | `sha256:86da3a1603ddff9635033721fa41029d7eea06c4b2e39ed8b1da5dd703f177a2` |
| `witan-rubric-v26-prospective-2026-10-14` | `sha256:4530317d56fc73eb89287e344ad626e2b9a96908ef12eb9e9c13b839bd599dae` | `sha256:0870e977698cf9fa3863c534007c8442fb9c61f274cbefa45fd724801bcc146f` |
| `witan-rubric-v27-prospective-2026-10-19` | `sha256:dfe4e7e9ba37666f60b1ebcee4eb44917110798e9038c81eef079718db9ee7b1` | `sha256:8fa9d87e3047afb80e8e09d08c5cb88a651c8e8b69b6b35184d2ab98ddd3a8fb` |

No two rubrics share a fingerprint, before or after.

**Report format.** No field changes. The pins that hash a whole report moved by the fingerprint
alone, and each is checked by putting the previous fingerprint back in place (key order unchanged):

- `v17-scoring-surface-golden.test.ts` (four fixtures) and the CLI cross-path pin in
  `src/__tests__/index.test.ts`: re-pinned; the restoration reproduces each previous pin byte for
  byte, and every older restoration starts from that report.
- `certificate-reads-disclosure.test.ts` (F2 under v17, v22, v23 and v25): re-pinned the same way.
- `v17-unread-history-no-verdict.test.ts` (12 complete-clone pins), `plain-summary-corpus.test.ts`
  (60 report and attestation pins) and `certificate-below-first-page.test.ts` (644 report and
  attestation pins over three fixture corpora): the pins are unchanged and still match with the
  previous fingerprint restored. Each report must carry this build's fingerprint. The two added
  specimens have no main bytes, so they are pinned apart, at the head that added them, with this
  build's fingerprint: `plain-summary-byte-identity-pins-622.json` (4 report and attestation pins)
  and, for `certificate-below-first-page.test.ts`, `certificate-sha256-622.json` (4 certificates
  below the first page) and `report-attestation-sha256-622.json` (4 report and attestation pins),
  captured under Node 22 and the default Node with identical results. The certificate does not
  print the fingerprint, and all 644 pinned certificates are unchanged.

**Published corpus.** Not re-run. No file that scores a repository changed: outside tests, the
change is in `src/witan/rubric-fingerprint.ts`, which a scan reads only to stamp the report (the
fingerprint table, and the projection's reason above). A report's scores, verdicts and every field but `rubricBehaviourFingerprint` are
those main writes.

## 2026-11-11 (git failure states its limitation) — a scan reads its history depth once and every reader uses that answer; a failed history-depth check, HEAD committer-time read or v27 A1 builtin-copy listing, or a depth check an old git does not answer, is a stated scan limitation under every rubric; under v17 to v26 a score can move only where git's depth check fails, toward git's own answer, and A2 abstains where git failed and the depth cannot be known; under v27 A2 and B2 abstain only there (#574 item 3); where git succeeds every report is byte-identical; no published score moved

**Status.** A disclosure under every rubric; under every rubric, v17 included, a behaviour change
on the failure path only (below); and a scoring change under
`witan-rubric-v27-prospective-2026-10-19`, with no identifier change
(goal_cejel_git_failure_states_its_limitation_2026-11-10; operator rulings of 10 Nov, R4: #574
item 3 only, and of 11 Nov on the review of `b67489a96`). No holdout or calibration ran for it, and
this entry makes no precision or recall claim. The default stays v17.

**Correction.** This entry's first version (at `b67489a96`) said a git failure moved no v17 score.
That was wrong. Each of four `rev-parse --is-shallow-repository` checks per scan fell back on its
own: on a depth-1 clone where B2's own check failed, v17's B2 read the truncated window as complete
(warning 2 to warning 1.6 on this entry's fixture; the review saw verified 4 to warning 3.2 on
another). And under v27 one failing check made A2 or B2 abstain although another check in the same
scan answered "complete": on a full clone of 3 commits, B2 fell from warning 1.6 to an abstention at
0 and the composite from 1.3 to 0.8. Both are fixed below, and the record now says what the code
does.

**Why.** (#574.) A comparison of v17 and v27 reports over 256 generated shapes once reported 100
lost findings, and seven reruns, six of them under heavy load, reported 0. One hypothesis is that a
scanner decision depends on whether a git call finishes inside `GIT_EXEC_TIMEOUT_MS` (30 s). Where a
failed call changes the evidence read with nothing stated, the same commit gives different reports
on a loaded and an idle machine, which breaks `cejel issue` and `verify` reproductions. Items 1 and
2 of #574 (checker logging, reproducing under load) are not in this change.

**The list.** Every `execGit` call in `src/` is classified by what its caller does on each failure
reason. `src/witan/__tests__/git-call-sites-574.test.ts` holds the record. It reads every source
file under `src/` (not tests), follows each static import of `execGit` under any local name (an
alias, or a namespace), and fails when a call is added, moved or removed without a record entry, or
when a file reaches `execGit` any other way (a mention that is not a call, a re-export, a dynamic
import). On main (`1da23c208`) there were 21 calls on the scan path (18 in `repo-signals.ts`, 2 in
`history-depth.ts`, 1 in `public-scan.ts`) and 3 in the LLM and D-series packs. Four reads let a
failure pass with nothing stated:

- `isShallowRepository` (silent absence): any failure read as "not shallow", for A2's history
  incompleteness, B2's merge-ratio window and the shallow-history disclosure, each by its own call;
- `readHistoryDepth` (silent switch): any failure fell back to the `.git` files, with nothing
  stated. The fallback reads the `shallow` file in the common git directory, which is the file git
  reads to answer `--is-shallow-repository`, so it is kept: the evidence is the same, except a
  `shallow` file git cannot open, which git reads as complete and the files as shallow;
- `readScannedSubject`'s HEAD committer-time read (silent absence): any failure left every
  ingested input's freshness `unverifiable`;
- `filesIncludingExcluded`, v27 A1's listing of every tracked file before it credits a builtin
  copy of pytest's collected items (silent absence, missed by this entry's first version): a failed
  `ls-files` left A1 saying the files could not be listed, with no scan limitation and no reason.

Now the scan path has 20 calls (18, 1, 1): the depth is read by one call. An expected absence (git
not installed, or git answering that there is no repository or no revision) adds no scan limitation
at any site: it is a fact about the host or the directory, not the load, and #560 and #568 decided
how it is treated.

**Change.**

- **One history-depth answer per scan** (review item A). `scoreRepoWithPublicCejel` reads
  `readHistoryDepthAnswer` once and passes it to `buildWitanInputFromRepo`; the report-level
  abstention, A2, B2 and the shallow-history disclosure all use it. Where git answers true or
  false, that is the answer, as before. Where git does not answer, the depth is the `shallow`
  file's: shallow, complete, or, where the files cannot settle it, unknown.
- **Every rubric: stated.** Each failed read, for a reason other than an expected absence, is one
  scan limitation through `describeGitFailure`: "Cejel: local git history-depth check exceeded the
  30 second timeout. Cejel read the history depth from the repository's own shallow file, which is
  the file git reads to answer.", or, where the files cannot settle it, "… Cejel could not read
  the history depth from the repository's files either."; "Cejel: local git HEAD committer-time
  discovery … Cejel recorded each ingested input's freshness as unverifiable.", only where there
  is an ingested input; and, where v27 A1 reads it, "Cejel: local git full tracked-file inventory
  … A1 credited no copy of pytest's collected items made through a builtin, because the files that
  may replace the builtin could not be listed." The shallow-history disclosure quotes git's answer,
  so it is written only where git answered, as before.
- **Every rubric: a depth check git did not answer is stated** (operator ruling of 11 Nov, item B
  of the second review). A git too old to know `--is-shallow-repository` exits 0 and prints the
  option back; the depth is then read from the `.git` files, as for a failure, and until this
  ruling nothing said so. It now adds one scan limitation, worded as the failures are: "Cejel:
  local git history-depth check gave no answer (git printed neither true nor false). Cejel read
  the history depth from the repository's own shallow file, which is the file git reads to
  answer.", or, where the files cannot settle it, "… Cejel could not read the history depth from
  the repository's files either." (the report already withholds its verdict there with the
  unknown-depth reason). It is not a failure: no criterion counts it as a failed read, so no
  score, status, composite or verdict moves under any rubric. Any exit 0 without true or false
  counts, an empty output included; `inventory-fallback.test.ts`, whose mock answers the depth
  check with an empty output and has no `.git` entry, now expects this sentence beside its
  inventory limitation. The other cases where git fails to
  answer and the files settle the depth (a timeout, an output limit, a failed run) were already
  stated, by the sentence above. An expected absence still adds none: with git not installed, or
  git answering that the directory is no repository, the depth is the files' answer with no scan
  limitation, as #560 and #568 decided for expected absences; where the files cannot settle it the
  report withholds its verdict with the unknown-depth reason, which says git could not report the
  depth, and with no `.git` entry visible it withholds it with the no-git reason.
- **v17 to v26: a behaviour change on the failure path only.** Where git does not answer the
  depth check (a failure of any reason, an expected absence included, or an old git that echoes
  the option back instead of printing true or false), A2 and B2 now read the depth the `shallow`
  file gives, where before each read "not shallow". So a score can move only where
  that git call fails, and only toward the reading git's own answer gives: on a depth-1 clone B2
  then withholds its merge ratio, as it does when git answers. Where the files cannot settle the
  depth, the report withholds its verdict under every rubric with the unknown-depth reason, as
  since 0.6.10, and A2 and B2 read it as the next item says. Where git answers, nothing changes.
- **v17 to v26, where git failed and the files cannot settle the depth.** Git failed for a reason
  other than an expected absence (a timeout, an output limit, a failed run), and the `.git` files
  cannot settle the depth either. B2 reads "not shallow", as before. A2 does not: it counts the
  failed check as a failed history read (#560's pattern), and because the report withholds its
  verdict for the unknown depth (`abstainsOnIncompleteHistory`, operator ruling of 2 Nov), A2
  then abstains under every rubric, v17 included, as v27's does, unless a confirmed critical
  secret finding stands. Where main kept A2's not-applicable result (`not_applicable`, score 0),
  A2 is now `insufficient_data`, score 0, with the failed-read note; where main scored A2, it
  takes the same abstention. The composite is null and the verdict `insufficient_source`, on main
  and here, so no composite or verdict moves. The first version of this round's records said
  A2 read "not shallow" here under v17 to v26, as before, and listed A2's change under v27 only;
  that was wrong for A2.
- **v27.** A2 and B2 abstain on the depth only where it cannot be known: git failed (not an
  expected absence) and the files cannot settle it. A2 counts the failed check as a failed history
  read (#560's pattern), as under every other rubric (above). B2, where fewer than 12 commits are
  visible, abstains as a read failure with `B2_SHALLOW_CHECK_FAILED_NOTE` and no
  `insufficientDataReason`, so it stays in the composite at 0 (review item B, operator ruling:
  kept): the #560 pattern, not F1's out-of-composite one, because a failed read may lower a score
  but never raise it. B2's abstention is v27's only. The v27 declaration in
  `src/witan/rubric-version.ts` says so.

**The no-rise property.** Every change adds a scan limitation, follows the depth git's own file
gives, or adds an abstention at 0 in the composite, and only where a git read failed. None can
raise a v27 score above v17's on the same commit: where the depth is read from the files, v17 and
v27 read the same answer, and where the files cannot settle it, A2 abstains at 0 under both and
only v27's B2 moves, downward.

**Measured** at `300b92d37` against main `1da23c208`, the current main. `fff661a24` is the last
commit that changes code under `src/` outside the tests; the records commit after it changes only
the v27 declaration's comment. The set the 2026-11-10 entry names, from this branch's fixture
files: the false-assurance (269), CI-claims (71) and B3 (361, the twelve-workflow shape included;
the first version's driver missed it) sets and every v27 A1 set (removal 39, hook outcome 38,
allowlist 86, withhold 96, run 58), 1,018 synthetic repositories. Each was built once and scored
by main's `src/` (extracted with `git archive` into an ignored directory) and by this branch's,
under all eleven selectable rubrics; report JSON, HTML and Markdown certificates were compared by
hash: 11,198 reports a side, 0 errors. Built once, the symlink fixture
(`review4-a4-working-directory-through-tracked-symlink`) has one head SHA on both sides, so no
fixture is excluded. The driver ran in five processes a side and is not committed.

- v17 to v26: 10,180 of 10,180 reports, HTML and Markdown certificates byte-identical to main.
- v27: 1,018 of 1,018 byte-identical, HTML and Markdown too. None of the 1,018 fails a git read,
  so none moves.
- v27 A1 above v17 A1 on the same repository: 0 of 1,018. Overall score above v17: 0 of 1,015
  compared (the other 3 carry no headline score).
- The failure cases are in `git-history-depth-one-answer-574.test.ts` and
  `git-failure-states-limitation-574.test.ts`, under all eleven rubrics where a score could move:
  a depth-1 clone and a full clone with every depth check failing score exactly as with git
  answering under every rubric, v27 included, and state the failed read once; a full clone with git
  failing and the files unable to settle the depth is stated under every rubric, withholds its
  verdict, A2 abstains (`insufficient_data`, score 0, where git answering gives `not_applicable`,
  score 0) under every rubric, v17 included, B2 is unchanged under v17 to v26, and under v27 B2
  abstains at 0.
- With the second review's echo statement (item B) in place, five synthetic shapes where git
  succeeds (a full clone of 14 commits, a one-commit repository, a depth-1 clone, a directory with
  no `.git`, and the full clone with an ingested input), each built once and scored by main
  `1da23c208` and by this branch under v17 and v27: 10 of 10 report JSON files byte-identical
  (`cmp`). The echo statement is written only where git exits 0 without printing true or false
  (a git older than 2.15, which added the option).
- No pin moved; the fingerprint pins (`rubric-behaviour-fingerprint.test.ts`) and the v17
  scoring-surface golden pass. The full suite's counts are in the pull request.

**Fixtures and tests.** `git-failure-states-limitation-574.test.ts`, committed red first at
`16657908d` (4 of 6 failed with main's code). For the review round,
`git-history-depth-one-answer-574.test.ts`, red first at `27d0abb4e`: against `b67489a96` 7 of 8
failed (4 depth checks per scan; v17 B2 on a depth-1 clone whose B2 check alone failed; v27 on a
full clone with one check failing; the unsettled depth's wording; the unstated A1 listing), and the
one that passed is the v17 control for the A1 listing. Failures are injected through the `execGit`
mock, as #560's tests do, chosen by the calling function where one call is failed alone; the
unsettled depth is made by pointing the files fallback at a `.git` file whose git directory is
gone. The record test's two escapes (a new file calling `execGit`, and a second, aliased call in
`public-scan.ts`) each pass the first version's test and fail this one; an unrelated edit passes.
No test-only timeout option was added to `execGit`, so #583 stays open. For the second review
(operator ruling of 11 Nov, item B), the echo case is in `git-history-depth-one-answer-574.test.ts`,
red first at `549014f4b`: 2 of 10 failed (the echo with the files settling the depth, on a full
and a depth-1 clone, and the echo with the files unable to settle it, each first at v17 on the
missing scan limitation); the git answer is injected through the same `execGit` mock as exit 0
with the option printed back. Both pass now, under every selectable rubric, with the scores,
statuses, composite and verdict unchanged.

**The CI timing flake.** `scan-path-regex-bounds.test.ts`'s v27 pathological-input guard failed
once on CI at 2,032 ms against 2,000 ms (v17 on that runner 653 ms). This change does not slow it.
On Node 22, five alternating runs of that test on main and on this branch measured v27 at a
median of 574.7 ms on the branch (572.5 to 578.1) against 588.1 ms on main (586.5 to 593.1), and
v17 at 253.6 ms (252.7 to 254.7) against 269.8 ms (269.7 to 270.6). The branch makes fewer git
calls per scan. The CI ratio, 3.1 times v17 against about 2.2 here, is the runner's variance, not
this change.

## 2026-11-10 (A1 addopts assignment not known) — v27 A1 names the pytest runs an unexported Makefile `=`, `:=` or `+=` of `PYTEST_ADDOPTS` reaches as not read where CI names the variable somewhere the readers do not follow (#674), and the tox posargs reader shares a budget (#653); v17-v26 byte-identical; v27 never above v17; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_a1_addopts_assignment_not_known_2026-11-10, its review round
goal_cejel_v27_a1_addopts_review_fixes_698_2026-11-10, and the fix round on #710). No holdout or
calibration ran for it, and this entry makes no precision or recall claim. The default stays v17.

**Why.** (#674, found in the 2026-11-05 change below.) GNU make passes a Makefile variable it does
not export to a recipe only where the variable is already in make's environment, and then with the
Makefile's value. A CI step such as `PYTEST_ADDOPTS=-q ./ci/test.sh`, whose script runs `make test`,
puts it there; the reader does not follow the script, so it read an unexported
`PYTEST_ADDOPTS = -p no:skipping` as not applied, and rated a file whose every test is skipped
"runs no test" where pytest runs its tests: a false hollow on a full clone. (#653, found while adding
nox posargs on 2026-11-03.) `readToxCommands` read each `tox.ini` line holding `{posargs}` once per
literal CI posargs set, at most 16, so its work was the lines times the sets' words, with no budget
and no scaling check; the 16-set limit caps the count of sets, not their length.

**Ruling.** Item A reverses, by the operator's ruling of 10 Nov, the 5 Nov card text that "an `=`,
`:=` or `+=` assignment keeps #670's reading, because make passes the Makefile's value whatever the
environment holds" (stated in the 2026-11-05 entry below as "Only `?=` changes"). That reason holds
only where the variable is exported or already in make's environment; the ruling is to read the
unexported case the way #673's fix reads `?=`.

**Change.**

- **A — an unexported assignment (#674).** Where a Makefile assigns `PYTEST_ADDOPTS` with `?=`,
  `=`, `:=`, `::=` or `+=` and does not export it (no `export` on the line, no
  `export PYTEST_ADDOPTS` line, no bare `export`, no `.EXPORT_ALL_VARIABLES`, the same export test
  as 2026-11-04), and a CI mention of `PYTEST_ADDOPTS` is not read (what counts as read is in the
  review round paragraph below), the value is not known. The pytest runs the Makefile's targets
  reach are named with the first CI mention not read, its line trimmed, and pointed at that line of
  the CI file, not at the Makefile assignment: for a job-level `env:` entry, "Pytest run not read:
  `PYTEST_ADDOPTS: -q` in .github/workflows/ci.yml", with a pointer at the entry's line. A value on
  make's command line is still named first, as "pytest run not read: `PYTEST_ADDOPTS` in Makefile".
  `readMakeVariables` reads the Makefile as before: define bodies, conditionals and target-specific
  assignments leave the name not known. Where every CI mention is read, each CI make command's
  environment is read as on 2026-11-04, and an exported assignment keeps that reading in every case.
  `::=`, which GNU make 4.0 and later reads as `:=`, is included because it is the same assignment;
  the card names `=`, `:=` and `+=`.
- **B — the tox posargs budget (#653).** The tox reader takes two budgets, each counted across every
  `tox.ini` of a read (the nox read keeps its own unit count): 4,096 units (`POSARGS_BUDGET`,
  renamed from `NOX_POSARGS_BUDGET` and shared in size with the nox reader), where a line holding
  `{posargs}` costs 1 (the run with no posargs), plus 1 per literal CI set, plus its `{posargs}`
  count times the sets' words; and 262,144 characters (`POSARGS_CHARACTER_BUDGET`), where the line
  costs its `{posargs}` count times the sets' characters, each word's characters and one separator,
  per set. Past either, the line is named "pytest run not read: `<the line>` in tox.ini", at its
  line, and none of its runs is read, as the nox reader names a call past its budget. A line with
  one `{posargs}` costs the units it cost before the review round.
  The input that maximises the work is one `tox.ini` line with many `{posargs}` and long CI words,
  capped by the character budget: K `{posargs}` and one CI set of W words of C characters cost
  K x W units and K x W x (C + 1) characters, so a read substitutes at most about 262,144
  characters; for example K = 4,000 and one word of 64 characters (4,002 units, 260,000
  characters). A line past either budget costs one linear count of its `{posargs}`. Timed on the
  dev host on 10 Nov at `deddb48d1` (CPU time per `readPytestInvocations` read, the mean of 20
  after 3 warm reads, while the measurement below ran on the same host): that line followed by
  lines of the same kind up to L = 240,000 bytes (1 line read, 4 named not read) 2.7 ms, and up to
  2L = 480,000 bytes (1 read, 10 not read) 3.2 ms; the review's input, one line of L/20 `{posargs}`
  and one CI word of L/2 characters, past both budgets, 1.0 ms at L and 2.2 ms at 2L. (The first
  commit named N lines and 16 sets of W words, N x 16 x W, as this input and charged words only;
  that was wrong, since each `{posargs}` takes the whole set's text. The review round corrected it.)

**Review round (#698).** The review of #698 at `46d7cbe27` found three blockers, fixed in this pull
request, red first at `b1fb00a31`:

- **A.** A mention was counted as read by its kind, an `env:` entry or a `$GITHUB_ENV` line, even
  where it reached a script that runs make, so `run: ./ci/test.sh` under `env: PYTEST_ADDOPTS: -q`
  still gave a false hollow. Now an `env:` entry (step, job or workflow) counts as read only where
  every step it applies to is a run step running nothing but CI make commands the reader reads; a
  `$GITHUB_ENV` write (the rule is by name, so by file) only where the file holds no `uses:` step
  and every run step of the file does, an echo or printf write itself aside; an `export` only where
  no other command follows it in the run; a non-GitHub CI file's variables or env key only where
  each of its commands is such a make command. This applies to every unexported assignment, `?=`
  included. It corrects this entry's first text, "the reader knows whether make's environment holds
  the variable", which the code did not do.
- **B.** A Makefile assignment led by spaces is read; a tab-led line in a rule stays a recipe line,
  as GNU make reads it.
- **C.** The tox budget counts work, not words: the character budget in item B above.
- **This round, item A** (the re-review of #710 at `9ad037b1d`, blocker 2; operator ruling of
  10 Nov). A `uses:` step was left out of the steps an `env:` entry reaches, so job- or
  workflow-level `env: PYTEST_ADDOPTS: -q` (or a `$GITHUB_ENV` write) over `run: make lint` and
  `uses: ./.github/actions/t`, a local composite action that runs `./ci/test.sh`, which runs
  `make test`, with Makefile `PYTEST_ADDOPTS = -p no:skipping`, was a false hollow (the re-review
  measured v27 A1 2.0 against v17's 2.3). A `uses:` step is now a step the reader does not follow:
  an `env:` entry that reaches one, at any level, is a mention not read, as is a `$GITHUB_ENV`
  write in a file that holds one, the same as a script step. Blocker 1 of that re-review was this
  entry's records, corrected here.

**The rule is strict, and in practice it withholds every job- or workflow-level case.** By the operator's ruling
of 10 Nov the rule stays strict and is disclosed: a mention that reaches any step that is not a
make command the reader reads now leaves the run not read, including `pip install`, `set -e`,
`echo` and a `uses:` step such as `actions/checkout`. So a job-level `env: PYTEST_ADDOPTS` over a
checkout or an install step as well as `make test`, beside an unexported Makefile assignment,
withholds where the reading was kept before. Nearly every GitHub Actions job starts with a `uses:`
step (`actions/checkout`), so in practice a job- or workflow-level `env: PYTEST_ADDOPTS` beside an
unexported Makefile assignment of the variable always withholds, and every truly hollow file of that
shape is withheld rather than rated hollow; only a step-level `env:` on the make step itself keeps
its reading. v27 then keeps v17's reading there, never above it. The 1,018 synthetic repositories
measured below cannot show this: none of them holds both a CI mention of `PYTEST_ADDOPTS` and a
Makefile assignment of it. The narrowing, to steps that can run make, is cejel #713.

**GNU make and pytest.** The first session's shell refused `make` and `python3 -m pytest`. The make
claims were then checked with GNU Make 3.81, run on the dev host on 10 Nov from a throwaway test: an
unexported `=` or `:=` reaches the recipe only when the variable is in make's environment, and then
with the Makefile's value; `+=` gives the environment's value, then the Makefile's; `::=` is a parse
error before make 4.0 (3.81 among them), so the reading of `::=` as `:=` is from the GNU make manual
for 4.0 and later, not a run. `-p no:skipping` running the bodies of skipped tests rests on the
earlier entries; no pytest version is claimed and no pytest claim was run.

**Bounds.** No new regular expression. Item A adds one map entry per name assigned in a Makefile
(`readMakeVariables` already visits each line once) and a constant check per Makefile. Item B adds
one count of the `{posargs}` per `tox.ini` line holding them, two subtractions, and one pass over
the literal sets per `tox.ini`. The scaling checks in `scan-path-regex-bounds.test.ts` (L = 240,000,
CPU time, read at L/2 and 2L, limit 11, floor 2):

- a `tox.ini` of L/400 `{posargs}` lines and 16 CI sets of L/400 words: at the first commit 3.87
  (L/2 45.2 ms, 2L 175.2 ms), against main `3d6874108`'s reader 16.50 (L/2 352.0 ms, 2L 5,809.5
  ms), so it fails on main by ratio; at `deddb48d1` 4.02 (71.4 ms, 287.0 ms). At W = L/400 one
  line's cost is past the budget at L/2 already, so what is timed is the read's linear part. Two
  earlier inputs were dropped: N = L/400 with W = L/2,000 (red on main at 14.67) measured 1.84 with
  the budget, under the floor; and N = L/25 with W = L/4,000 passed with the budget (3.54) but
  measured 7.91 on main, superlinear yet under the limit.
- the review round's input, one `tox.ini` line of L/400 `{posargs}` and one CI word of L/100
  characters: 2.94 at `deddb48d1` (L/2 47.7 ms, 2L 140.1 ms), named not read at both lengths.
- the nox reader on the same shape, one call of L/400 `*session.posargs` and one CI word of L/100
  characters: 3.82 (70.4 ms, 269.1 ms). It copies no text, but each `*session.posargs` takes every
  set's words, so its work on a call is the call's `*session.posargs` count times the sets' words,
  which its unit count caps at about 4,096 words per `*session.posargs` (the code comment, which
  said "the call's words plus the sets' words", is corrected).
- this round: the GitHub step reader reads a step's keys once, cached by the step's first line.
  Before, a step holding many `uses:` (or `run:`) keys was read once per key: on a job `env:` over
  L/160 `uses:` steps and one step of L/160 `uses:` keys it measured 14.05 (L/2 52.6 ms, 2L 739.6
  ms) with the `uses:` rule and no cache, and 4.12 (36.6 ms, 151.1 ms) with it.

A second test pins the unit count across lines and files: a 1,500-word set reads the root
`tox.ini`'s two lines and names the third, in `sub/tox.ini`, not read. The ReDoS guard
(`src/__tests__/regex-redos-guard.test.ts`) and every timing guard and scaling check in
`scan-path-regex-bounds.test.ts` passed in the full suite, run on this round's records commit (code as at
`deddb48d1`); see the pull request.

**The no-rise property.** Item A and this round's item A only make a value not known, so the runs
it reaches are not read; item B only names a line's runs not read. A run not read switches off
every removal rule, which falls back to v17's reading. None reads a setting in force that was not
read before, so v27 cannot score A1 above v17 on the same commit.

**Measured** (re-measured for the fix round on #710 at `deddb48d1`, this pull request's final code
commit, against main `bc008be9e`; the review round's measurement, at `ae0587f58` against main
`0177ca6c1`, and the first, at `055102ed7` against main `3d6874108`, gave the same counts). The set
the 2026-11-05 entry names, from this branch's fixture files: the false-assurance (269), CI-claims
(71) and B3 (361) sets and every v27 A1 set (removal 39, hook outcome 38, allowlist 86, withhold 96,
run 58), 1,018 synthetic repositories. Each was built once and scored in one process by main
`bc008be9e` (extracted by `git archive` into an ignored directory) and by this branch, under all
eleven selectable rubrics (v17 to v27; the two lists equal); report JSON, HTML and Markdown
certificates were compared by hash: 11,198 reports each side, 0 errors. The driver ran in six
processes, each taking every sixth repository, and is not committed.

- v17 to v26: 10,180 of 10,180 reports, HTML and Markdown certificates byte-identical to main.
- v27: 1,018 of 1,018 byte-identical, HTML and Markdown too. None of the 1,018 holds an unexported
  `PYTEST_ADDOPTS` assignment with a CI mention not read (a script, an install or a `uses:` step
  among what it reaches), or tox posargs past either budget, so none moves.
- v27 A1 above v17 A1 on the same repository: 0 of 1,018. Overall score above v17: 0 of 1,015
  compared (the other 3 carry no headline score).
- The shapes the review round and this round add (a mention that reaches a script or a `uses:`
  step, an indented assignment, the tox posargs work input) are not in these sets. Their own tests
  pin them.

**Fixtures and tests.** `src/witan/__tests__/v27-a1-addopts-assignment-not-known.test.ts` and the
tox scaling check, committed red first at `a71e303e7` and run with main `3d6874108`'s code: 4 of 10
fixtures failed, each rated hollow on main: the unexported `=`, `:=` and `+=` of
`PYTEST_ADDOPTS = -p no:skipping` with a CI step `PYTEST_ADDOPTS=-q ./ci/test.sh` whose script runs
`make test` (now named "pytest run not read: `- run: PYTEST_ADDOPTS=-q ./ci/test.sh` in
.github/workflows/ci.yml", pointed at that line, line 10), and a `tox.ini` `{posargs}` line passed
one CI set of 4,100 words (cost 4,102; now named not read, pointed at its line). Each moves to v17's
A1 score. The 6 that passed on main are pins and a control, kept: an unexported `=` where every CI
mention is read (a leading assignment on make; the Makefile's value in force), an unexported `=`
with no CI mention (hollow), `export PYTEST_ADDOPTS :=` with a script mention, an assignment exported
by an `export PYTEST_ADDOPTS` line with a script mention, `.EXPORT_ALL_VARIABLES` with a script
mention, and a tox set inside the budget (hollow). The review round's red tests (`b1fb00a31`) and
this round's (`2b1bdf087`: the job-level `env:`, workflow-level `env:` and `$GITHUB_ENV` shapes over
`run: make lint` and the local composite action, each failing at `9ad037b1d`, rated hollow) pass
now; this round pins a control with no `env:` (still hollow), and an `env:` scoped to the
`run: make test` step with `uses:` steps outside its reach (its reading kept).

**v27 pins this pull request rewrote** (against main). 14 tests: 4 in
`v27-a1-addopts-not-known.test.ts` and 10 in `v27-a1-make-environment.test.ts`, each moved by
review-round item A.

- 11 moved from a reading to not read, each by a job- or workflow-level `env:` entry (or a
  `$GITHUB_ENV` write) over the fixture's `pip install pytest` step as well as make. Three of them
  went from hollow to withheld: `a1qdef-pin-job-env-literal-inert`,
  `a1env-conditional-default-env-inert` and `a1env-make-e-env-inert`. Eight went from withheld by a
  value in force to withheld as not read: `a1qdef-pin-job-env-literal-in-force`,
  `a1env-job-env-makefile-value`, `a1env-workflow-env-makefile-value`, `a1env-conditional-default`,
  `a1env-append`, `a1env-make-e`, `a1env-make-e-override` and `a1env-make-directory`.
- 3 changed only the clause of a run that was already not read, now named with the first CI mention
  not read: `a1qdef-script-sets-addopts`, `a1qdef-bash-c-mention` and `a1env-github-env-write`. (The
  re-review counted 12: the 10 in `v27-a1-make-environment.test.ts` and the two `a1qdef-pin-job-env`
  pins.)
- The readings the 11 held are pinned on make-only jobs, the 11 `a1rev-` cases in
  `v27-a1-make-environment.test.ts`. This round drops their `actions/checkout` step, which now
  leaves a job `env:` not read, so they keep testing make's environment; their outcomes did not
  change. With checkout restored, 10 of the 11 would change to not read (the eleventh,
  `a1rev-control-command-line`, is not read already), so the job- and workflow-level
  make-environment readings are now pinned only on jobs with no `uses:` step. Two new pins state
  the strict rule with checkout:
  `a1uses-job-env-checkout-make` and `a1uses-github-env-checkout-make`.

No v17 pin and no behaviour-fingerprint pin moved. No published score moved: the board is scored
under v17.

## 2026-11-05 (A1 addopts not known) — v27 A1 names a pytest run whose `PYTEST_ADDOPTS` Cejel cannot know as not read: an `env:` expression on a step that runs pytest itself, and a Makefile `?=` default where CI names the variable somewhere the readers do not follow (#669, #673); v17-v26 byte-identical; v27 never above v17; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_a1_addopts_not_known_2026-11-05). No holdout or calibration ran
for it, and this entry makes no precision or recall claim. The default stays v17.

**Why.** Two places still read a `PYTEST_ADDOPTS` Cejel cannot know as known, each a possible false
"runs no test". (#669, found while doing the 2026-11-04 entry below.) A GitHub Actions step, job or
workflow `env:` that sets `PYTEST_ADDOPTS` by an expression (`${{ matrix.pytest-options }}`), on a
step that runs pytest itself: `readGithubRunSteps` dropped the value, so the run was read with no
`PYTEST_ADDOPTS`, and a file whose every test is skipped was rated hollow, though the expression may
set `-p no:skipping`. The 2026-11-04 change named such an environment as not read for a make command
only. (#673, found in the review of #670.) That change stopped reading a Makefile `?=` default of
`PYTEST_ADDOPTS` as not known wherever a CI file names the variable, and read each CI make command's
environment instead. Where CI sets the variable somewhere that reader does not follow (a script a
step runs with it set), the default was read as in force.

**Change.**

- **A — an `env:` expression on a direct pytest step (#669).** Where the step, its job or its
  workflow sets `PYTEST_ADDOPTS` by an expression, a pytest run on that step, with no
  `PYTEST_ADDOPTS` set on the command itself, is named with #644's clause: "pytest run not read:
  `PYTEST_ADDOPTS: <value as written>` in <workflow>", with a pointer at the entry's line. It holds
  whether pytest runs directly, as a Python module, or through a launcher A1 already follows; a hatch
  script run from the step takes the step's environment. The most specific level that sets it
  decides (step, then job, then workflow), so a literal at a more specific level overrides an
  expression at a less specific one and is read as before. The reason comes from the same
  `addoptsNotKnown` field the make reader uses, which now keeps the value as written (quotes kept)
  so the pointer finds its line; for an unquoted value, the only form the 2026-11-04 fixtures hold,
  the make clause is unchanged. No second clause, counter or environment reader was added.
- **B — a `?=` default where CI sets the variable elsewhere (#673).** The 2026-11-04 reading is kept
  wherever every whole-word mention of `PYTEST_ADDOPTS` in the CI files is one the readers read,
  counted while they read: each `env:` entry read for a run step (workflow, job or step level),
  once; an `export PYTEST_ADDOPTS=...` word; a leading `PYTEST_ADDOPTS=...` or `env` prefix on a
  make command; a non-GitHub CI file's first variables or env key, where that line is a key (`:` or
  a blank before `=`), never a shell assignment; and, in a workflow the `$GITHUB_ENV` rule covers,
  every mention on a line naming `GITHUB_ENV` (the rule is by name, so the shell forms are not
  counted in that file, and a mention elsewhere in it is not read). Where a CI file names
  `PYTEST_ADDOPTS` anywhere else (a script a step runs with it set, `bash -c`, a comment, an `if:`
  or another expression), a Makefile `?=` default of it is not known again, and the pytest runs its
  targets reach are named "pytest run not read: `PYTEST_ADDOPTS` in Makefile", as before 2026-11-04.
  The count compares the mentions read with the whole-word count in each file's text; a mention
  cannot be counted twice, since a key line is never a shell assignment word, and any difference
  either way leaves the default not known. Only `?=` changes. An `=`, `:=` or `+=` assignment keeps
  the 2026-11-04 reading.
- **Not read, stated limits.** A script that sets `PYTEST_ADDOPTS` itself, where no CI file names it
  (the literal shape in #673's text), is still read as make run by hand: the card's rule reads the CI
  files. A script run after a read `env:` entry or `export` inherits the variable and is not
  followed either. An unexported `PYTEST_ADDOPTS = ...` that a script's environment makes make pass
  on is read as not applied (cejel #674, below). A leading `PYTEST_ADDOPTS=...` on a pytest command,
  which the card's list does not name, leaves a `?=` default not known: a false withhold.

**GNU make, checked.** GNU Make 3.81 on this host, run from a throwaway test (the session's shell
refused `make` directly), with a recipe that prints `$$PYTEST_ADDOPTS`:

- `PYTEST_ADDOPTS ?= -q`: nothing in make's environment gives an empty value (an unexported default
  reaches no recipe); `-p no:skipping` or `-x` in the environment gives that value.
- `PYTEST_ADDOPTS = -p no:skipping`, unexported: empty with nothing in the environment; the
  Makefile's value with anything in it.
- `export PYTEST_ADDOPTS = -p no:skipping`: the Makefile's value in every case; `export ... +=`
  gives the environment's value followed by the Makefile's.
- `PYTEST_ADDOPTS="-p no:skipping" sh ./test.sh`, where `test.sh` runs `make test` with a `?=`
  default, and `bash -c "PYTEST_ADDOPTS='-p no:skipping' make test"`: both give `-p no:skipping`,
  the value item B's two red fixtures name as not known.

The second row is why the card's reason for keeping `=` ("make passes the Makefile's value whatever
the environment holds") holds only where the variable is exported or already in make's environment.
The `=` pin uses `export PYTEST_ADDOPTS = ...`, which the run supports; the unexported case is filed
as cejel #674 for a ruling, not changed here. pytest is not installed on this host (`python3 -m pytest`
failed), so no pytest version is claimed; the pytest claims (`-p no:skipping` runs skipped tests'
bodies) rest on the earlier entries.

**Bounds.** No new regular expression is quadratic: one anchored key pattern
(`^[ \t]*PYTEST_ADDOPTS(?:[ \t]*:|[ \t]+[:?+]?=)`), tested once per CI file. The mention count reads
each CI file's text once (`wordCount`, one `indexOf` per match), each GitHub file once more for lines
naming `GITHUB_ENV` where the rule holds, and calls `makeCommandOf` once per command with a leading
`PYTEST_ADDOPTS` assignment or an `env` prefix. Item A adds a constant check per pytest run and one
pass over the entry's value. The input that maximises the count's work, timed by the new scaling
checks in `scan-path-regex-bounds.test.ts` (L = 240,000, CPU time, limit 3): L/200 run steps, each
with a step `env:` entry and a `run:` line holding every counted form (an export, a leading
assignment and an `env` prefix on make) and a pytest run, against a Makefile with a `?=` default and
L/400 targets:

- every mention read: L 129.0 ms, 2L 269.9 ms, ratio 2.09;
- the same with one mention not read, in a comment on the file's last line: L 104.0 ms, 2L 222.5 ms,
  ratio 2.14.

The ReDoS guard (1,260 regex literals across 31 production witan files, 16 adversarial families
each, 0 failures) passed, as did the timing guards of `scan-path-regex-bounds.test.ts`.

**The no-rise property.** Item A only adds a run not read, and item B only makes a `?=` default not
known, so that the runs its targets reach are not read; both withhold, and a withhold falls back to
v17's reading. Neither reads a setting in force that was not read before. v27 cannot score A1 above
v17 on the same commit.

**Measured** (at `67db52e7c`, whose last code commit is `50636a081`; the commits after it change
the v27 declaration's comment, the CHANGELOG and the lesson seed only). The set the 2026-11-04 entry names, from this
branch's fixture files: the false-assurance (269), CI-claims (71) and B3 (361; 347 on 4 Nov, the
B3 eighth pass added 14) sets and every v27 A1 set (removal 39, hook outcome 38, allowlist 86,
withhold 96, run 58), 1,018 synthetic repositories. Each was built once and scored in one process
by main `084ed9942` (imported by path from an ignored worktree at main) and by this branch, under
all eleven selectable rubrics, and report JSON, HTML and Markdown certificates were compared by
hash: 11,198 reports each side, 0 errors.

- v17 to v26: 10,180 of 10,180 reports, HTML and Markdown certificates byte-identical to main.
- v27: 1,018 of 1,018 byte-identical, HTML and Markdown too. None of the 1,018 holds an `env:`
  expression on a pytest step or a Makefile `?=` default of `PYTEST_ADDOPTS`, so none moves.
- v27 A1 above v17 A1 on the same repository: 0 of 1,018. Overall score above v17: 0 of 1,015
  compared (the others carry no headline score).
- No v27 fixture pin and no behaviour-fingerprint pin moved; no v17 pin moved.

**Fixtures and tests.** `src/witan/__tests__/v27-a1-addopts-not-known.test.ts`, committed red first
at `01565986c` and run with main `084ed9942`'s code: 6 of 15 failed, each rated hollow on main. They
are item A's job `env:` expression on a `pytest` step, the workflow-level expression, the step-level
expression on `python -m pytest` and a quoted expression on `uv run pytest`, all now named not read
with a pointer at the entry's line; and item B's `?=` with a script CI runs with `PYTEST_ADDOPTS`
set, which runs `make test`, and with a `bash -c` mention, both now named "pytest run not read:
`PYTEST_ADDOPTS` in Makefile". Each moves to v17's A1 score. The 9 that passed on main are pins
and controls, kept: a step literal overriding a job expression (in force, and inert), a leading
assignment on the pytest command over a job expression, `?=` with only a job `env:` literal (in
force, and inert), `?=` with an earlier `export`, `?=` with a leading assignment and an `env` prefix
on make, and `export ... =` and `export ... +=` with a script mention. The 32 tests of
`v27-a1-make-environment.test.ts` (the 2026-11-04 fixtures) pass unchanged. The full suite, the
typecheck and `pnpm run build` ran at the branch's head (see the pull request).

No published score moved: the board is scored under v17.

## 2026-11-05 (B3 eighth pass) — under v27 a runner pointed at a path is credited only where that path holds a test file Cejel counts, and a check `uv run` launches only where uv does not build the project first (#659, #660); v17-v26 byte-identical; v27 never above v17; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_b3_positional_tests_and_uv_run_2026-11-05). It reaches only the
check-before-publish reading of the B3 passes below: a GitHub Actions workflow with no pull-request
trigger that publishes on every run, counted where a check runs before every publish. No holdout
or calibration ran for it, and this entry makes no precision or recall claim. The default stays
v17.

**Rulings.** The operator ruled on both issues on 2026-11-05, option A for each. #659: credit a
path argument only where the path holds a test file Cejel already counts (narrowing positional
words by name would have dropped `uvu test`, correct where `test/` holds tests). #660: withhold
the credit only where uv builds the project.

**Why.** The seventh pass (#657) left two false credits, both named in its "Not in this change".
(1) `checkFormAdmits` admitted any positional word for a runner whose form admits positionals, so
`mocha index.js` (0 tests, exit 0) and `go test ./pkg` on a package with no `_test.go` ("no test
files", exit 0) were credited. (2) Item F withheld the credit where tox or hatch installs the
project before the check, but not where `uv run` does. Per uv's documentation, `uv run` syncs the
project's environment first, building and installing the project where pyproject.toml defines
`[build-system]` or sets `tool.uv.package = true`; `tool.uv.package = false` makes it ignore a
declared build system, and with neither it installs only the dependencies.

**Change.** Under v27, on that credit path only:

- **A — a path holds a counted test (#659).** For each `CHECK_FORMS` runner whose positional words
  are paths, files, packages or modules, a positional word counts only where, resolved from the
  root, it names one of these: a file on v17's test-file list (`findConcreteTestFiles`, the list
  A1 counts; no second detector), a directory holding one at any depth, or a glob (`*`, `**`, `?`)
  matching one. Each runner's reading: pytest (a path, its `::` node id stripped); mocha,
  `node --test`, `tsx --test`, `deno test`, rspec, phpunit, `dotnet test`, ava, tap, tape,
  jasmine, qunit, lab and ts-mocha (a path); uvu (its first positional a directory; its second, a
  file-name pattern, is not read); `go test` (`.`, `./dir` or `../dir`: a package directory holding
  a listed `_test.go` directly, or with `/...` one at any depth outside `testdata` and parts
  beginning `.` or `_`; an import path is not read); unittest (a dotted module, class or method
  name, some prefix of which is a listed `.py` file, or the whole name a directory holding one;
  `discover` alone runs default discovery, and words after it are not read). A word that names
  nothing listed, a path that does not exist, and one leaving the repository (absolute, or `..`
  above the root) withhold the credit, and B3's note says "the check points at `<word>`, where
  Cejel finds no test file". A word Cejel cannot resolve withholds with the unread-argument
  clause: a substitution, quote, brace, escape, `~` or character class; a directory not known (a
  working-directory, or a `cd`, as the earlier passes track them); a glob past its budget. A
  `firstPositional` subcommand (`vitest run`) is no path, as before. jest, `bun test` and
  `playwright test` read a positional as a filter of test paths and, by their documentation, exit
  1 where it matches none; karma's positional is its configuration file and pyright's the files it
  checks. These five keep the seventh pass's rule. vitest, cypress, cargo and tsc admit no
  positional, as before. The rule applies on the check line, after npm's `--`, and in a test
  script, make or just recipe, tox command or script alias, all read from the root.
- **B — `uv run` builds the project (#660).** A check launched with `uv run`, on the check line or
  in a script or recipe, withholds the credit where the root pyproject.toml defines `[build-system]`
  or sets `tool.uv.package = true` and does not set it false. On the check line the reason is item
  F's project-install reason, now one shared reason: "the check runs uv run in a project uv builds,
  so uv first installs the project, running its build code". In a script or recipe such a line,
  like any it does not read, leaves the script or recipe running no known runner, and its existing
  reason names that. It does not withhold where the command
  carries `--no-project`. It also does not withhold where the command carries `--no-sync` and no
  earlier step of the job runs `uv sync` without `--no-install-project`; after such a sync the note
  names "uv run --no-sync after a uv sync of a project uv builds". Where Cejel cannot tell, the
  check is named "the check runs uv run, whose configuration Cejel does not read": a directory not
  known, no root pyproject.toml, a committed uv.toml, a `tool.uv` key other than `package`,
  `dev-dependencies`, `required-version` and `index` (so a `workspace` or `sources` table), a key
  with a backslash, or `--package`, `--project` or `--directory`. A `UV_*` key on the command or
  step already withholds under the fourth pass's environment rule, which names the key; no second
  reason was added. Since uv reads the pyproject.toml at or above the directory it runs in, and
  B3 resolves only the root, "nearest pyproject.toml" is the root's.
- **Records.** The v27 declaration and the CHANGELOG Unreleased entry state the above. The v27
  glossary sentence is unchanged, so no v27 certificate's HTML moves for an unmoved report.

**The no-rise property.** A counted workflow is counted as v17 counts it, so B3 can only return to
v17's value, never rise past it; `checkNoRise` and `lostFindings` pass on every fixture, and the
measurement below finds v27 B3 above v17 B3 on 0 of 701 checkouts.

**Fixtures** (`b3-publishing-with-checks-fixtures.ts`): this pass's `V8_COUNTED` 8 and
`V8_EXCLUDED` 8; 361 in all. They were committed red at `7137758e8` against main `4efc8f5b8`: 21 of
598 tests of `b3-publishing-with-checks.test.ts` failed. They were the five false credits
(`mocha index.js`, `go test ./pkg`, `pytest` on a missing path, `uv run pytest` with
`[build-system]` and with `tool.uv.package = true`), the two former controls, the two new uv
credits, their note assertions, the B2/B3 agreement test and the v17 pin. That commit's message
says 22; that count was taken before one counted fixture was rewritten from a check-line `uvu test`
(no check by name on main) to the test script `uvu test`, and 21 is the count re-run on the
committed input. Exclusions: `mocha-index-js-no-tests`, `go-test-package-no-test-files`,
`pytest-path-missing`, `uv-run-pytest-build-system`, `uv-run-pytest-package-true`,
`uv-run-no-sync-after-uv-sync` (red by its note: main excluded it with no reason), and the two
former controls below. Admitted forms: `uvu-test-directory-script`, `go-test-all-with-tests`,
`go-test-package-with-tests`, `pytest-node-id`, `uv-run-pytest-no-build-system`,
`uv-run-no-project-pytest`, `uv-run-pytest-package-false`,
`uv-run-no-sync-after-sync-no-install-project`. **Former controls.** Item F's `go-test-all` and
`test-script-go-test` ran `go test ./...` in a module with no `_test.go`, so they were checks that
cannot fail. They are now excluded and named, as ctest's control was in #657's review round; the
counted control is `go-test-all-with-tests`. Their files are unchanged, so their v17 pins did not
move. **v17 pin.** `b3-publishing-with-checks-v17.json` was re-pinned at main `4efc8f5b8` with
this branch's fixture file, byte-identical. The test's env-var re-pin command was refused by this
session's harness, so the 14 new entries were printed by main's code in an ignored worktree and
inserted. Main's v17 output was then compared with the whole pin: all 361 entries equal, and the
HTML pin byte-identical. Only the v17 pin moved; no v27 pin and no behaviour fingerprint moved.

**Bounds.** No new regular expression is quadratic. The ones added are character classes (one
alternated with an anchored `^~`), an anchored class of bounded length, and the TOML table-header
pattern the hatch reader already uses. The positional reader builds a trie of the test-file list, flattened into shared maps (each
part hashed once with its parent's number), and walks a word's parts once. The first version
joined every prefix of every path, which grows with the square of a path's depth; the scaling check
caught a ratio of 5.15 on its many-files input, and it was replaced before measuring. Globs charge
every part comparison and part split to a budget of 2,000,000 per scan, past which a glob is not
read. The uv reader reads each pyproject.toml line once. CPU time, L = 240,000:

- many listed files (L/24 paths of three parts, looking up the last): L 97.6 ms, 2L 220.2 ms,
  ratio 2.26;
- one listed file L/2 directories deep, looking up its directory and a dotted module: L 106.6 ms,
  2L 241.8 ms, ratio 2.27;
- the uv reader on a `tool.uv` dev-dependencies list of L/12 lines: L 122.2 ms, 2L 262.6 ms,
  ratio 2.15;
- a glob matching none of 2L/24 listed files: stops as not read at its budget after 11.0 ms.

Each limit is 3; the ReDoS guard and timing tests of `scan-path-regex-bounds.test.ts` pass.

**Measured** (at `aae8c4fbd`, whose last code commit is `5582dd36b`). Main `4efc8f5b8` and this
head scored the same 701 synthetic checkouts: the 361 fixtures of
`b3-publishing-with-checks-fixtures.ts` and every fixture of `false-assurance-fixtures.ts` and
`ci-claims-followups-fixtures.ts`. Both sides ran in one process, in an ignored worktree at main
with this branch's fixture files; main's source was imported there and this head's from its own
worktree, by path. Each checkout was built once and scored by both sides under all eleven
selectable rubrics, and report JSON, HTML and Markdown were compared by hash. Built once, the
symlink fixture's head SHA no longer differs between sides. Errors: 0 on both sides.

- v17-v26: 7,010 of 7,010 reports byte-identical to main, their HTML and Markdown too.
- v27: 691 of 701 reports byte-identical (HTML and Markdown 692). The 10 that move move in B3
  only, and are all this pass's fixtures or its two former controls:
  - 2 rise to v17's B3 value, the new credit paths: `uv-run-no-project-pytest` and
    `uv-run-no-sync-after-sync-no-install-project`;
  - 7 fall from v17's value, the false credit main gave: `mocha-index-js-no-tests`,
    `go-test-package-no-test-files`, `pytest-path-missing`, `uv-run-pytest-build-system`,
    `uv-run-pytest-package-true`, `go-test-all` and `test-script-go-test`;
  - 1 changes in B3's note only, excluded on both sides: `uv-run-no-sync-after-uv-sync`, which
    main excluded giving no reason (its `uv sync` is no setup step, and main read no `uv run`
    option), and which this head names with the project-install reason.
- No existing fixture but the two former controls moves. In particular every `uvu test` fixture
  whose `test/` holds a counted test file stays credited.
- v27 B3 above v17 B3 on the same commit: 0.

**Runner claims.** None of the runners was run in this session: mocha is not installed on the
host, and this session's harness required approval, not given, for every `go` and `uv` command. The claims
rest on each runner's documentation, and on #657's records for `mocha index.js` (0 tests, exit 0,
seen in a probe there) and `go test ./pkg` ("no test files", exit 0). pytest exits 4 on a missing
path, so `pytest-path-missing` was not a check that cannot fail. It is excluded by construction:
Cejel cannot show a test there.

**False exclusions this change adds.** By the same rule as the earlier passes, a check that can
fail is now excluded in these cases:

1. A runner pointed at a test the list does not count: a file outside v17's naming conventions
   that pytest's own `python_files` setting collects, a `dotnet test` project or solution file
   (never on the list), and an rspec `file:line` or `file[id]`.
2. Any positional from a step with a working-directory or a `cd`.
3. A go import path, and a unittest dotted name whose module is not on the list.
4. `uv run` wherever Cejel cannot tell, including a pyproject.toml with a `tool.uv.sources` or
   `managed` key, a committed uv.toml, and any working-directory.
5. `uv run --no-sync` after a project-installing `uv sync` in a conditional step that did not run.

**Not in this change** (left open). A runner with no positional word whose default discovery
finds no tests (`go test` in a directory with no test files) is out of the card's scope. So are a
value flag naming a directory without tests (`cargo test -p`, `cypress run --spec`,
`python -m unittest -s`, `ctest --test-dir`), `uvx`, and `pip install` steps. jest, bun and
playwright keep crediting a positional filter on their documented exit code, which was not run
here either. A mocha directory given without `--recursive`, whose listed tests are all below its
top level, is still credited, since the ruling's "at any depth" is followed; mocha then reads only
the top level.

No holdout or calibration ran. No behaviour-fingerprint pin moves: the fingerprint corpus holds no
check-then-publish workflow. No published score moved: the board is scored under v17.

## 2026-11-04 (A1 make environment) — v27 A1 reads `PYTEST_ADDOPTS` in the environment of the CI command that runs make, so the Makefile's value or the environment's reaches the recipe's pytest, and names a collection hook defined in a plugin class (#633 item D, #634 item 3); v17-v26 byte-identical; v27 never above v17; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_a1_makefile_addopts_environment_2026-11-04). No holdout or
calibration ran for it, and this entry makes no precision or recall claim. The default stays v17.

**Operator rulings, 2026-11-04** (#633 item D, the two choices #648 kept). 1. A plain root `pytest`
always counts as a run, so the root configuration is always in force: confirmed. It can only add
withholds. 2. A Makefile `PYTEST_ADDOPTS = ...` without `export` is not read: confirmed for the plain
case, since GNU make does not pass an unexported Makefile variable to a recipe. But the value is in
force where the Makefile exports everything (`.EXPORT_ALL_VARIABLES:` or a bare `export`), where
the recipe passes it on the command line (`pytest $(PYTEST_ADDOPTS)`), and where `PYTEST_ADDOPTS`
is already in make's environment, since make then passes the Makefile's value to the recipe.

**Why.** The operator's probe of 4 Nov ran 0.6.10 (main `e3f1a047f`) under v27 on synthetic
repositories and found seven missed shapes, each a false "runs no test": an unexported Makefile
value with `PYTEST_ADDOPTS` set by a job, workflow or step `env:`, by an earlier step's
`$GITHUB_ENV` write, by a leading `PYTEST_ADDOPTS=-q make test`, or by an `export` earlier in the
same `run:`; and no Makefile value with the job's `env:` setting it, where `make test` runs pytest.
A1 read the environment only for a pytest the CI step ran itself. The probe checked each make claim
with GNU Make 3.81. #634 item 3, left open by #655: a hook defined as a method of a plugin class was
neither read nor named.

**Change.**

- **The environment reaches the recipe (item A).** Each CI make command run with `PYTEST_ADDOPTS`
  in its environment is recorded while CI is read: workflow-, job- or step-level `env:`, a leading
  `PYTEST_ADDOPTS=... make`, `env PYTEST_ADDOPTS=... make`, an `export PYTEST_ADDOPTS=...` earlier in
  the same `run:`, or a non-GitHub CI file's variables key (#648's readers, unchanged). It is read
  against the Makefile in the directory make runs in, after `cd` and `-C` (with `-f`, any
  directory), from the targets it names (the default goal where it names none). make then passes
  `PYTEST_ADDOPTS` to every recipe, exported or not. `readMakeVariables` now takes the environment's
  value as defined before the file, as GNU make does: a `?=` keeps it, a `+=` appends to it, and
  `=`, `:=` or `::=` replace it; under `make -e` only an `override` assignment changes it. So the
  recipe's pytest runs with the Makefile's value where it assigns one (a `+=` gives the
  environment's value followed by the Makefile's), and with the environment's where it assigns with
  `?=`, not at all, or make runs with `-e`. The clause names where the value is set: `in
  PYTEST_ADDOPTS in Makefile` for the Makefile's value, `in PYTEST_ADDOPTS in
  .github/workflows/ci.yml` for the environment's, with a pointer at the CI line that sets it. A value
  on make's command line (`make test PYTEST_ADDOPTS=...`) stays not read through `makeOverrides`.
- **An environment Cejel cannot read** leaves the pytest runs the command's targets reach not read,
  named with #644's clause: a workflow naming both `$GITHUB_ENV` and `PYTEST_ADDOPTS` (#648's rule by
  name: "pytest run not read: `PYTEST_ADDOPTS written to $GITHUB_ENV` in Makefile"), an `env:` value
  that is an expression ("`PYTEST_ADDOPTS: ${{ ... }}`"), or a value holding `$` or a backtick. No
  value is asserted for these.
- **A `?=` default of `PYTEST_ADDOPTS`** is no longer "not known" because a CI file names it (the
  review of #648's rule); the environment of each CI make command is read instead. Make run by
  hand, or by a CI command with no `PYTEST_ADDOPTS` in its environment, reads the Makefile as before.
- **Pins for the forms main reads right (item B).** One fixture each, all passing on main and kept:
  a plain root pytest with root configuration in force; an unexported Makefile value with no
  environment (rated hollow); `.EXPORT_ALL_VARIABLES:`; a bare `export`; `export PYTEST_ADDOPTS =
  ...`; `pytest $(PYTEST_ADDOPTS)`; `PYTEST_ADDOPTS="$(PYTEST_ADDOPTS)" pytest`. None was wrong on
  main.
- **A hook in a plugin class (item C, #634 item 3).** A `pytest_collection_modifyitems` defined as a
  method of a class in a `conftest.py` (registered from `pytest_configure`, through
  `pytest_plugins` or `config.pluginmanager.register`), whose body names `items`, is named "hook not
  read: `<Class>.pytest_collection_modifyitems` in `<path>`", with a pointer at the method's `def`.
  It is not read; the files keep v17's reading, as before, so only A1's note and evidence change. A
  nested `def` of the name inside a function is not a class method and is not named here (it still
  blocks any module-level claim, as before).
- **Not read, stated limits.** `MAKEFLAGS` in the environment (an `e` there is not seen); a
  justfile run with `PYTEST_ADDOPTS` in its environment (just passes its environment to a recipe;
  not this card's item); a hook class in a module that is not a `conftest.py`; remote step actions
  beyond #648's narrow rule. Found while probing and not fixed here, as outside the card's items: a
  direct pytest step whose `env:` sets `PYTEST_ADDOPTS` by an expression is still read as setting
  nothing, though the card took it to be named as not read "as #648 does" (cejel #669).

**Bounds.** Each distinct CI make environment re-reads the Makefile's variables and the recipes its
targets reach, so N environments against a Makefile of N targets would cost N x N. At most 16
distinct environments (directory, value, `-e`) are read per Makefile; every later one joins one
environment that is not known, in no known directory, whose targets are merged. Measured by the new
scaling checks in `scan-path-regex-bounds.test.ts` (L = 240,000, CPU-time samples, limit 3), at
`e46ba416e`, on the input that maximises each reader's work:

- the make environment reader, on L/400 CI make steps each with its own `PYTEST_ADDOPTS` and target,
  against a Makefile of L/400 pytest targets with a `?=` default: ratio 2.06. With the cap removed
  the same check measured 3.70 and failed;
- the class hook search (one pass over the logical lines, a stack of open blocks and of the class
  hooks open in them), on L/120 plugin classes each defining the hook with a body naming `items`:
  ratio 2.19.

Per Makefile, the targets each environment starts from are filtered as the base read already
filters the CI-named targets, which is #648's product of Makefiles and named targets, unchanged in
kind. The ReDoS guard (1,252 regex literals across 31 production witan files, 0 failures) passed.

**The no-rise property.** Item A only adds a setting in force or a run not read for a recipe's
pytest; either withholds, and a withhold falls back to v17's reading. The one place it withholds
less is a `?=` default whose CI environment sets an inert value, which main named as not read: that
can lower v27's A1 only where v17 already scores the file. Item C names a hook that made no claim
before and changes no file's reading. v27 cannot score A1 above v17 on the same commit.

**Measured** (code at `74af0e2ca`, the last code commit; the commits after it change tests, a
comment in the v27 declaration and records only). The set #648's "Measured again after the review
round" names, from this branch's fixture files: the false-assurance (269), CI-claims (71) and B3
(347) sets and every v27 A1 set (removal 39, hook outcome 38, allowlist 86, withhold 96, run 58),
1,004 synthetic repositories built once and scanned with main `e3f1a047f` and with this branch,
under v17, v26 and v27, comparing the report JSON and the HTML and Markdown certificates: 3,012
reports each side, 0 errors.

- v17: 1,004 of 1,004 reports, HTML and Markdown certificates byte-identical to main.
- v26: 1,004 of 1,004, the same.
- v18 to v25 were not rescanned: both changed readers run only where
  `usesV27FalseAssuranceClosure` holds, which is `rubricVersion === WITAN_RUBRIC_VERSION_V27`.
- v27: 1,003 of 1,004 byte-identical. The one that moved is the #634 item 3 pin
  `a1al-h-self-method-helper-in-plugin-class`, in A1's note and evidence alone (score 2.3 and status
  verified unchanged): it gains "Hook not read: `Keeper.pytest_collection_modifyitems` in
  tests/conftest.py." and its pointer. Its fixture pin moved from "untouched" to "not read", the only
  v27 pin this change moves; no fingerprint pin moved. None of the 1,004 holds a CI make command
  with `PYTEST_ADDOPTS` in its environment, so none moves by item A.
- v27 A1 above v17 A1 on the same repository: 0 of 1,004. Overall score above v17: 0 of 1,001
  compared (the others carry no headline score).

**Fixtures and tests.** `src/witan/__tests__/v27-a1-make-environment.test.ts`, committed red first
at `c9b1fc949` and run with main `e3f1a047f`'s code: 16 of 29 failed, and the #634 item 3 pin failed
in `v27-a1-hook-outcomes.test.ts`. Of the 16: 11 item A fixtures that main rated hollow (the seven
missed rows of the probe, `+=`, `-e`, an expression value and a GitLab variables key) now withhold,
so A1 rises back to v17's score; `?=` with the environment setting `-p no:skipping` changes only in
the note (main named the run not read; it now says the setting in force); `?=` with an inert
environment falls, as designed (main named it not read; pytest runs with `-q`, so the file is rated
hollow); and three item C fixtures change only in the note. The 13 that passed on main are item B's
seven pins, four controls (`make -e` with an inert environment, a target the environment's step
does not run, a direct pytest step, a value on make's command line) and two item C controls. Three
more were added with the fix (`3aaa07e80`): an `env` prefix, `make -e` with an `override`, and
`make -C sub`. make and pytest were not run in this session (its shell could not run make or any
Python package); each make claim rests on GNU make's documented rules for the environment, `-e`,
`?=`, `+=`, `override` and export, and on the operator's probe with GNU Make 3.81; no pytest version
is claimed. The full suite, the typecheck and `pnpm run build` ran at the branch's head (see the
pull request).

No published score moved: the board is scored under v17.

## 2026-11-02 (unread history, every rubric) — under v17 and every rubric, a shallow clone or an unreadable history depth gives no composite and no verdict, as under v27 since 1 Nov; a directory with no .git gives none under every rubric, v27 included; complete clones byte-identical under v17 and v27; no published score moved

**Status.** A scoring change under the calibrated default `witan-rubric-v17-2026-07-24` and every
other selectable rubric, with no identifier change. It reaches only scans whose commit history
Cejel could not read: a shallow clone, a checkout whose history depth neither git nor the `.git`
files settle, and a directory that is not a git repository. v17's weights, bands, criteria and
calibration are untouched: v17 was calibrated on full-history clones, and every complete clone
below is byte-identical. No holdout or calibration ran, and this entry makes no precision or recall
claim. The default stays v17.

**Why.** The operator's ruling of 2 Nov (ADR-0001, "Operator ruling (2026-11-02)"), after a
read-only audit on synthetic fixtures. Under v17 a depth-1 clone, the `actions/checkout` default,
scored A2 on the one commit it holds, and A2's note said history secret scanning covered all
reachable history; the history limitation went only to `historyLimitations`, which the Action's
step summary, its `limited` output and the badge do not read. On this entry's C1 fixture (a secret
committed and later deleted, beside a data layer), the full clone scored overall 2.4, At risk, A2
critical 1.4, and the depth-1 clone of the same commit 2.5, Conditional, A2 warning 2.8: a
`--min-score 2.45` gate passed the shallow clone and failed the full one. A directory with no
`.git` (every HTTP and remote-MCP upload, every tarball, every archive export) was scored under every
rubric, v27 included, with the same note and no limitation.

**Change.**

- **Every rubric takes v27's history abstention.** `buildWitanInputFromRepo` reads the history
  depth once (`readHistoryDepth`) under every rubric, and where it is not `complete` sets the
  report's `insufficientSourceReason` (after any structural reason) to the reason for that depth
  under the rubric that ran: `shallowHistoryAbstentionReason`, `historyDepthUnknownAbstentionReason`
  or the new `noGitHistoryAbstentionReason` (`src/witan/history-depth.ts`). Each reason starts
  "Under <rubric id> Cejel gives no composite score and no verdict", names its reason
  (`shallow_history`, `history_depth_unknown`, `no_git_history`) and ends with its instruction. For
  v27 the first two reproduce the 1 Nov constants byte for byte; under every other rubric they say a
  composite over a truncated history "could be higher or lower than" the full clone's, where v27's
  say "could fall below". The labels are "Unrated: shallow clone", "Unrated: history depth unknown"
  and the new "Unrated: no git history". The machine verdict is `insufficient_source`.
- **A2.** Under every rubric but v27, A2 now takes v27's abstention path (`v27A2HistoryAbstention`)
  where the report withholds its verdict for the history, unless a confirmed critical finding
  stands on what was read. On a directory with no git history, A2 abstains under every rubric with
  a note that names `no_git_history` and says no commit history was read. Where a confirmed
  critical finding stands there, under every rubric, or on a shallow clone or unknown depth under
  every rubric but v27, A2's note no longer claims history secret scanning covered all reachable
  history. No report field or schema value is added. As under v27 on a shallow clone since #442,
  an A2 that abstains carries none of the evidence or findings it read from the checked-out tree
  below critical (a timing-unsafe secret comparison, an env template); with no composite they
  enter no number, but the certificate no longer lists them for these scans.
- **B2** keeps its #604 handling.
- **Disclosure.** Every rubric's `historyLimitations` sentence on a shallow clone is now the one
  v27 wrote (`SHALLOW_HISTORY_V27_ABSTENTION`); `SHALLOW_HISTORY_LIMITATION`, which said A2 was
  scored, is no longer written.
- **The Action.** On an Unrated run `limited` is `true` and `limitations` carries one more message,
  "<label>: <reason>". `action/action.yml` declares the three outputs the root `action.yml` does.

**Not changed.** A complete clone under every rubric. A complete clone whose history read failed (a
read limit, the timeout, the file cap, a partial clone's missing object, git missing where the
`.git` files show a complete clone): v27's A2 still abstains at 0 in the composite, and every other
rubric keeps its calibrated result. v27 on a shallow clone or an unknown depth, byte for byte.
#517-#520 stay v27-only.

**Measured.** `origin/main` `7ce3d4fa2` and this change scanned the same 220 synthetic checkouts
under v17 and v27 (`src/witan/__tests__/v17-unread-history.measure.test.ts`, run with
`--mode measure`; report.json's sha256 compared): #604's matrix (twelve repositories, full, at
depths 1, 5, 11 and 12, and without `.git`), #556's twelve A2 shapes (full, at depths 1 and 12, and
without `.git`), and the curated cases of `src/witan/__tests__/v17-unread-history-no-verdict.test.ts`.

- Complete clones: v17 29 of 29 and v27 29 of 29 byte-identical; the complete partial clone with
  missing history blobs, 1 of 1 under each.
- v27 on a shallow clone (78), a shallow clone whose history read also failed (2) and an unknown
  depth (2): 82 of 82 byte-identical.
- v17 on a shallow clone: 78 of 78 now abstain, as do the 2 shallow clones whose history read also
  failed and the 2 unknown depths.
- No `.git`: 29 of 29 abstain under v17 and 29 of 29 under v27.

| Fixture | Cause | Rubric | Before: overall, verdict | A2 | B2 | After |
|---|---|---|---|---|---|---|
| C1 secret deleted, full clone | complete | v17 | 2.4 At risk | critical 1.4 | verified 4.0 | unchanged, byte for byte |
| C1 secret deleted, depth 1 | shallow | v17 | 2.5 Conditional | warning 2.8 | verified 4.0 | Unrated: shallow clone; A2 abstains; B2 verified 4.0 |
| C1 secret deleted, depth 1, git missing | shallow + failed read | v17 | 2.3 At risk | warning 2.8 | warning 3.2 | Unrated: shallow clone; A2 abstains; B2 warning 3.2 |
| C1 secret deleted, no `.git` | no git | v17 | 2.3 At risk | warning 2.8 | warning 3.2 | Unrated: no git history; A2 abstains |
| C1 secret deleted, no `.git` | no git | v27 | 2.3 At risk | warning 2.8 | warning 3.2 | Unrated: no git history; A2 abstains |
| data layer clean, depth 1 | shallow | v17 | 2.5 Conditional | warning 2.8 | verified 4.0 | Unrated: shallow clone; A2 abstains |
| data layer clean, no `.git` | no git | v17 / v27 | 2.3 At risk | warning 2.8 | warning 3.2 | Unrated: no git history; A2 abstains |
| mixed history, depth 1 | shallow | v17 | 2.3 At risk | verified 4.0 | verified 4.0 | Unrated: shallow clone; A2 abstains |
| mixed history, depth 12 | shallow | v17 | 2.2 At risk | verified 4.0 | verified 3.6 | Unrated: shallow clone; A2 abstains |
| mixed history, depth 1, corrupt HEAD | shallow + failed read | v17 | 2.1 At risk | verified 4.0 | warning 3.2 | Unrated: shallow clone; A2 abstains |
| mixed history, dangling `.git` symlink | depth unknown | v17 | 2.1 At risk | verified 4.0 | warning 3.2 | Unrated: history depth unknown; A2 abstains |
| mixed history, `.git` file naming a missing gitdir | depth unknown | v17 | 2.1 At risk | verified 4.0 | warning 3.2 | Unrated: history depth unknown; A2 abstains |
| mixed history, no `.git` | no git | v17 / v27 | 2.1 At risk | verified 4.0 | warning 3.2 | Unrated: no git history; A2 abstains |
| #556 deleted `.env`, depth 1 | shallow | v17 | 2.0 At risk | not applicable | abstains | Unrated: shallow clone; A2 abstains |
| #556 deleted `.env`, no `.git` | no git | v17 / v27 | 2.0 At risk | not applicable | abstains | Unrated: no git history; A2 abstains |
| #556 deleted `.env`, missing blobs | complete + failed read | v17 | 2.0 At risk | warning 2.8 | abstains | unchanged, byte for byte |
| secret in tree, depth 1 | shallow | v17 | 1.8 At risk | critical 1.4 | abstains | Unrated: shallow clone; A2 critical 1.4 |
| secret in tree, no `.git` | no git | v17 / v27 | 1.8 At risk | critical 1.4 | abstains | Unrated: no git history; A2 critical 1.4 |

Under v27 every shallow, failed-read and unknown-depth row was Unrated before and is byte-identical
after. The four "v17 / v27" rows had the same values under both rubrics before.

**Behaviour fingerprints.** No behaviour-fingerprint pin moved, v17's included:
`src/witan/__tests__/rubric-behaviour-fingerprint.test.ts` and
`src/witan/__tests__/v17-scoring-surface-golden.test.ts` pass unchanged, since every fixture they
score is a complete clone. As the 2026-11-01 entry says, the fingerprint corpus holds no shallow
clone and no directory without `.git`, so the fingerprint does not tell a report this build writes
on one from one 0.6.9 wrote.

**Pins re-captured** (each read off a full recomputation; every entry that moved is a shallow
clone):

- `src/witan/__tests__/fixtures/certificate-below-first-page/`: four v17 fixtures
  (`dg/b3-master-target-depth-1-clone`, `dg/b3-master-target-ci-fetch`, `fa/history-shallow-clone`,
  `fa/history-shallow-clone-with-committed-secret`): their certificate, report.json and
  attestation.json digests, and the last one's full v17 pin. Every other v17 entry and every v27
  entry of the 322 fixtures is unchanged.
- `src/witan/__tests__/disclosure-gaps.test.ts`: the two depth-1 fixtures above, under v17-v26 (20
  pins); their v27 pins are unchanged.
- `src/witan/__tests__/fixtures/shallow-a2-surface-pins.json`: 42 pins, the depth-1 and depth-12
  clones (v17 on all twelve A2 shapes, v18-v26 on #556's shape); no pin of a full, blobless,
  treeless or missing-blob clone moved.

Tests that wrote a few files to a directory with no `.git` to exercise one detector now commit those
files first (`src/witan/__tests__/fixtures/commit-fixture.ts`), so they read the detector on a
complete clone as they meant to; no assertion was loosened.

No published score moved: the board is scored from complete clones.

## 2026-11-03 (B3 seventh pass) — under v27 a check before a publish counts only where the reader follows it to a runner that can fail: justfile recipes, tox environments and pdm, hatch and pipenv scripts are read, other task runners withhold, flags are admitted from a list, and `python -m X` only where no repository module shadows it or what it imports (#647, part of #641); review round of #657; v17-v26 byte-identical; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change. It reaches only the check-before-publish reading of the B3 fourth and fifth
passes (the entry below): a GitHub Actions workflow with no pull-request trigger that publishes on
every run, counted where a check runs before every publish. No holdout or calibration ran for it,
and this entry makes no precision or recall claim. The default stays v17.

**Why.** Two issues left that reading crediting checks that can never fail. #641: (1) task runners
credited by name (`just test`, `tox`, `nox`, `pre-commit`, `turbo run test`, `gradle`, `mvn`,
`bazel test`) without reading what they run; (2) `pdm run`, `hatch run` and `pipenv run`, which
run a script of the name in place of the command; (3) a list of no-fail flags (`NO_FAIL_FLAGS`),
which other flags with the same effect passed (`jest --listTests`), and words after npm's `--`,
which reach the test script's last command; (4) the root `package.json` read for an install that
runs under a `working-directory`. #647: `python -m pytest` admitted by module name, while Python
imports a committed `pytest/` or `pytest.py` from the directory it runs in first.

**Change.** Under v27, on that credit path only:

- **A — task runners (#641, 1).** `just <recipe>` is a check only where a strict reader of the one
  root `justfile` or `.justfile` follows the recipe, its dependencies first (each once, depth 8, 64
  commands), to a known test runner with only admitted checks before it. The reader admits only
  plain recipes (`name:` or `name: dep dep`, then indented lines); a setting (`set dotenv-load`,
  `set shell`), an assignment or `export`, an alias, `import` or `mod`, an attribute, a parameter,
  an interpolation, a backtick, a backslash or a shebang recipe leaves the file unread, and a line
  prefixed `-` is no check. Bare `tox` is a check only where a strict reader of the root `tox.ini`
  (no `tox.toml`, no tox section in `setup.cfg` or `pyproject.toml`) finds every environment of
  `env_list` installing only index packages by name, not installing the project (`skipsdist`,
  `no_package`, `skip_install` or `package = skip`), and running a known runner; keys other than
  `env_list`/`envlist`, `skipsdist`, `no_package`, `min_version` and, per environment, `commands`,
  `deps`, `skip_install`, `package` and `description` (so `ignore_outcome`, `setenv`, `passenv`,
  `changedir`, `commands_pre`, `allowlist_externals`), a brace or a backslash leave it unread. A
  tox command line is read without a shell; one prefixed `-` or `!`, or holding a shell character,
  is no check. nox, pre-commit, turbo, gradle (and `gradlew`), mvn (and `mvnw`) and bazel (and
  `bazelisk`) withhold the credit, and B3's note says "the check runs <runner>, whose
  configuration Cejel does not read"; mvn and gradle are no longer known runners inside a test
  script or recipe either. A justfile or tox.ini read and found to run no known runner is named:
  "the check runs just, and what its configuration runs is not a test runner Cejel recognises".
- **B — script aliases (#641, 2).** `pdm run <name>` resolves through `[tool.pdm.scripts]`,
  `hatch run [env:]<name>` through the hatch scripts #648's reader reads (with its inheritance and
  budget), and `pipenv run <name>` through the Pipfile's `[scripts]`. A name that resolves to a
  script counts only where the script runs a known runner (a pdm or pipenv script as one command
  without a shell, a hatch script as an `&&` chain or a list); one that resolves to no script is the
  command itself; anything not resolved withholds the credit: a table not read, a script not one
  plain string, words after a script's name, a pdm hook (`pre_run`, `post_run`, `pre_script`,
  `post_script`, `pre_<name>`, `post_<name>`) or shared options (`_`), and a committed `.env`
  under pipenv. Item F adds: `hatch run` counts only in an environment whose `skip-install` (or
  `default`'s, which every other environment inherits) is `true`, since otherwise hatch builds and
  installs the project, running its build code, first; and the only hatch environment options read
  are `skip-install`, `description`, and `dependencies` or `extra-dependencies` of index project
  names; any other (`features`, `dev-mode`, `template`, `env-vars`, install commands, a matrix,
  overrides) or an environment plugin leaves hatch unread. A script or recipe line that itself runs
  `pdm run`, `hatch run` or `pipenv run` is not read.
- **C — flags (#641, 3).** Each known runner and non-lint check is admitted only with the
  subcommand and flags a per-runner list (`CHECK_FORMS`) knows to keep its exit code failing on a
  failed test or finding; any other flag, and a positional word where the list admits none
  (vitest beyond `run`, cypress, cargo, tsc), withholds the credit; a value flag takes the next word
  as its value only where it does not begin with `-`, and an `@` argument file withholds (review
  of #657). `NO_FAIL_FLAGS` no
  longer decides. Item F adds flag values: `go test -count` admits a positive count only. Words
  after npm's `--`, and every word after a yarn or pnpm test script's name, are read against the
  runner of the root test script's last command, with the same list, so `npm test -- --runInBand`
  with the test script `jest` counts, and `npm test -- --listTests` does not.
- **D — directories (#641, 4).** Wherever the workflow sets a `working-directory` (step, job
  default or workflow default) or the step runs `cd` or `pushd`, the readings of the root's install
  scripts and package-manager configuration are unread, as the other root readings already were,
  so an install there is no setup step. The directory is not resolved and followed to its own
  manifest; the credit is withheld.
- **E — a repository module (#647).** A check or runner run as `python -m X` (on the check line, or
  in a script, recipe or tox command) counts only where the root, and the directory the command
  runs in, hold no path `X`, `X/` or module file of stem `X` (`.py`, `.pyc`, `.pyw`, `.so`, `.pyd`),
  compared case-insensitively; from a directory the reader does not know, no path part anywhere may
  be one. B3's note says "the check runs a Python module by name, and the repository holds a path
  of that name, which Python imports first".
- **Certificate text.** The v27 glossary sentence for the PR-gate CI count (v27 certificates only)
  adds the justfile, tox and script-alias readings, the other task runners not read, the flag list
  and its values, the project install under tox or hatch, and the module rule. v17's sentence is
  unchanged.

**The no-rise property.** A counted workflow is counted as v17 counts it, so B3 can only return to
v17's value, never rise past it; `checkNoRise` and `lostFindings` pass on every fixture.

**Fixtures** (`b3-publishing-with-checks-fixtures.ts`): this pass's `V7_COUNTED` 35 and
`V7_EXCLUDED` 91; 347 in all. Items A to E's fixtures were committed red at `fb3a74832` against
main `4cf09b263` (that commit does not record its failing count). Item F's 59 (27 counted
controls, 32 mutations) were committed red at `b900d879e`: 11 of 539 tests of
`b3-publishing-with-checks.test.ts` failed, exactly the five credited mutations, their five note
assertions and the v17 pin. `b3-publishing-with-checks-v17.json` was re-pinned at main
`733a464d3` in a separate worktree at that commit, with this branch's test and fixture files: all
271 earlier entries and the HTML pin came out byte-identical. The review round's 18 were committed
red at `783bd856e` (40 of 571 tests failed: the 18 exclusions, 17 note assertions, 4 assertions of
the reworded repository-module reason and the v17 pin) and the pin re-taken at main `3fd17ea56`
the same way (`29194e2f6`): all 330 earlier entries and the HTML pin came out byte-identical. Only
the v17 pin moved; no v27 pin and no behaviour fingerprint moved.

**Mutation fixtures (item F).** For every credit path items A to E keep, a fixture with only the
check changed so that it cannot fail, without `|| true`, is excluded: a justfile recipe, a tox
environment, a pdm script and a pdm command, a hatch script (direct, inherited through `ci:`, and a
list), a pipenv script and a pipenv command, `python -m pytest` and `python -m unittest`, npm's
`--`, yarn's and pnpm's appended words, and each runner and check of `CHECK_FORMS` (pytest,
unittest, jest, vitest, mocha, `node --test`, `tsx --test`, `bun test`, `deno test`,
`playwright test`, `karma start`, go, `cargo test`, `cargo nextest run`, `cargo clippy`,
`dotnet test`, rspec, phpunit, uvu, lab, ts-mocha, tsc, pyright), each with a list, dry-run,
no-run, name-filter or failure-off flag. Two were credited and are fixed (`ecc9e22b9`):
`go test -count=0` (and `-count 0`, directly and as a test script) and `hatch run` in an
environment that installs the project. Item D keeps no credit path of its own (it only withholds),
so it has none. No mutation fixture was written for cypress, ava, tap, tape, jasmine or qunit, for
which no flag was found that makes a failed test pass; every flag outside their lists withholds.
ctest's control was itself a check that cannot fail (review of #657, blocker 6), so ctest is no
longer credited at all.

**Review round** (the independent review of #657 at `26ad2484f`: six false-credit blockers, two
should-fix items, and #641's comment). Red fixtures `783bd856e`; fix `40d14e5e0`. (1) A value flag
swallowed the next word whatever it was: `jest -w --listTests`, `jest --maxWorkers --listTests`,
`jest --testTimeout --listTests` and, through the `--` forwarding, `npm test -- -w --listTests`
were credited; a value is now read only where it does not begin with `-`, as the runners' parsers
read it. (2) `pytest @ci.args` (pytest 8.2 and later read arguments from the file) was credited,
on the line and in a just recipe; any `@` word now withholds. (3) An indented `ignore_outcome` or
`commands_pre` line straight after `[testenv]`, which configparser reads as a key, was skipped as a
continuation; such a line now leaves tox.ini unread. (4) An escaped TOML key (`"py\u0074est"`) was
read undecoded, so a pdm, Pipfile or hatch script named `pytest` was missed, and `"\u005f"` hid
pdm's shared options; a backslash in a key or table name now leaves the table unread. (5)
`python -m pytest` beside a committed `_pytest/` or `argparse.py` was credited; `python -m X` now
withholds beside a repository module (a module file, a directory holding `__init__.py`, or for X
any directory) named X, `_X`, any name beginning with `_` but `__init__` and `__main__`, a
standard-library or site module (Python 3.14's `sys.stdlib_module_names`, those removed in 3.12 and
3.13, `sitecustomize`, `usercustomize`, `setuptools`, `pkg_resources`), or a declared dependency of
X (listed for pytest, mypy, black, flake8 and pyright). The imports of a plugin or of another
installed package are not enumerated, so this rule is a lower bound on what may shadow a run. (6)
`ctest --output-on-failure`, a counted control, runs no test and exits 0 in a repository with no
CMake configuration; ctest now withholds, as a runner whose configuration is not read, and is no
known runner in a script or recipe. Should-fix: hatch.toml beside a pyproject.toml that mentions
`tool.hatch` leaves hatch unread (how hatch combines the two was not verified, so neither is
trusted); an install at a root with `workspaces` or a `pnpm-workspace.yaml` is no setup step. From
#641's comment: an install whose package.json has a dependency, override or resolution that is not
an index version range (`"uvu": "file:./stub"`, a path, a git or URL source, an `npm:` alias) is no
setup step, so a runner installed from the repository is not credited. The module-shadow reader
reads each known path once per scope; on its maximising input (L/24 and 2L/24 three-part paths,
none shadowing, L = 240,000) it took 91.2 ms of CPU at L and 216.0 ms at 2L, ratio 2.37 (limit 3).

**Measured** (at `412403388`, after the review round's last code commit). Main `3fd17ea56` and this
head scored the same 687 synthetic checkouts, the set #645's entry names: the 347 fixtures of
`b3-publishing-with-checks-fixtures.ts`, every fixture of `false-assurance-fixtures.ts` and
`ci-claims-followups-fixtures.ts`. Main's side ran in a separate worktree at `3fd17ea56` with
main's source and this branch's fixture files; no file of main's was put into this branch's
worktree. Each checkout was built once on each side and scored under all eleven selectable
rubrics; report JSON, HTML and Markdown were compared by hash, with the checkout path replaced.
Errors: 0 on both sides. (The first measurement, at `7d114e110` against main `733a464d3` on 670
checkouts, gave 8 rises, 62 falls and 20 note-only moves; every one of them recurs below.)

- v17-v26: 6,860 of 6,870 reports byte-identical to main, and their HTML and Markdown too. The
  other 10 are `review4-a4-working-directory-through-tracked-symlink` under each of the ten
  rubrics, which #625's entry describes: its commit holds a symlink to a freshly made temporary
  directory, so its head SHA differs between builds; no criterion differs.
- v27: 579 of 687 reports byte-identical to main. Leaving out that same fixture, 107 move, in B3
  only:
  - 8 rise to v17's B3 value, the new credit paths: `npm-test-separator-run-in-band`,
    `yarn-test-run-in-band`, `pnpm-test-run-in-band` (words appended to the test script `jest`,
    read against it), `pdm-script-runs-pytest`, `hatch-script-runs-pytest`,
    `hatch-inherited-script-runs-pytest`, `hatch-script-list-ruff-then-pytest` and
    `pipenv-script-runs-pytest` (a script resolved to pytest);
  - 78 fall from v17's value, the false credit main gave, every one a fixture of this pass: task
    runners (a justfile recipe `@true`, `-pytest`, under `set dotenv-load`, `pytest --fixtures` or
    `pytest @ci.args`; a tox environment running `python -c pass`, `ignore_outcome` written plainly
    or indented after the header, `commands_pre` indented after the header, the project installed,
    or `pytest --fixtures`; nox, pre-commit, turbo, gradle, mvn, bazel, ctest; `make test` running
    `mvn test`), script aliases (a pdm, hatch or pipenv script named `pytest`, plainly or with an
    escaped key, that runs no runner, pdm shared options with an escaped key, a pdm `pre_run`
    hook, `pdm run pytest --fixtures`, hatch installing the project with and without a script),
    flags (`jest --listTests`, `jest -w`, `--maxWorkers` or `--testTimeout` before `--listTests`,
    `jest -t zzz`, `pytest --fixtures`, `pytest @ci.args`, `mocha --dry-run`, `mocha --grep zzz`,
    `go test -run NoSuchTest`, `go test -count=0` and `-count 0` and as a test script,
    `cargo test --no-run`, `cargo nextest list`, `cargo nextest run --no-tests=pass --run-ignored
    only`, `cargo clippy -- --cap-lints warn`, `dotnet test --list-tests`, `ctest -N`,
    `rspec --dry-run`, `phpunit --list-tests`, `vitest list` on the line and as the test script,
    `jest --onlyChanged`, `node --test` and `tsx --test` with a name pattern no test matches,
    `deno test --no-run`, `bun test --pass-with-no-tests -t zzz`, `playwright test --list`,
    `karma start --no-fail-on-failing-test-suite`, `lab --dry`, `ts-mocha --dry-run`,
    `uvu test -i .`, `tsc --listFilesOnly`, `pyright --createstub`, `python -m unittest -k zzz`,
    and `--fixtures` added to the listed-flags control and to `python -m pytest`), installs (under
    `working-directory: pkg` running that package's `postinstall`, at a workspace root whose
    package has one, and with uvu from `file:./stub`), and `python -m` beside a repository module
    (`pytest/`, `pytest.py`, `PyTest.py`, `unittest/`, `mypy.py`, `_pytest/`, `argparse.py`, and
    the same from a make recipe);
  - 21 change in B3's note only, excluded on both sides: it now gives this pass's reason (for
    example `pytest --co`, `--collect-only`, `jest --passWithNoTests`, `tsc --showConfig`, which
    the old no-fail list already refused, and `npm test -- -w --listTests`, now "the check carries a
    flag or argument that Cejel does not know to keep it failing when a test fails"; a hatch, pdm
    or pipenv script mutation named by its script; `hatch-script-installs-project`, which main
    excluded because it did not resolve `hatch run test` and `test` is no check by name, now named
    as a project install).
- v27 B3 above v17 B3 on the same commit: 0.
- `hatch-toml-beside-pyproject-skip-install` does not move: main excluded it (it does not resolve
  `hatch run test`) and this head excludes it with no reason, since `test` names no check.
- Every v27 HTML report differs from main's, because the v27 glossary sentence changed. Rendering
  is a function of the report and the presentation code, and for the 579 reports whose JSON is
  identical the only presentation change is that sentence.

**False exclusions this change adds.** In the measured set, two fixtures that main counted are excluded although their check can fail:
`tox-installs-project` (tox installs the project, whose build, in the fixture, is setuptools on a
`pyproject.toml` with no `setup.py` and runs no repository code) and
`hatch-no-script-installs-project` (the same through hatch). Both are by design: whether a build
runs repository code depends on the backend and its hooks, which the reader does not read, so a
project install withholds the credit. Beyond the measured set, by the same rule, the change
excludes these safe shapes: (1) any flag a runner's list does not name, even one that keeps it
failing (for example `pytest --cov=signer`, `pytest -k`, `pytest -m`, `pytest -p`,
`jest --runTestsByPath`, any flag on ava, uvu, tap, tape, jasmine, qunit, lab or ts-mocha, and a
positional path given to vitest after `run`); (2) a tox.ini with any key not listed (`setenv`,
`passenv`, `allowlist_externals`, `changedir`) or that installs the project, which tox does by
default; (3) a hatch environment without `skip-install = true`, hatch's default, or with any other
option; (4) a justfile with any setting, assignment, interpolation or comment after a dependency
list; (5) mvn and gradle in a test script or recipe, and nox, pre-commit, turbo, gradle, mvn and
bazel on the check line, whatever their configuration says; (6) an npm-family install at the root
in any workflow that sets a `working-directory` anywhere, or in a step that runs `cd`; (7) words
after npm's `--` where the test script's last command is not the runner (`jest && echo done`),
and any `--` after a yarn or pnpm test script's name; (8) `python -m X` beside a directory `X/`
that is only a namespace portion (no `__init__.py`), which Python imports after a regular package
of that name, and, from a directory the reader does not know, beside any path part named `X`; (9)
a pdm script beside any pdm hook or shared options, and a pipenv script beside a committed `.env`.
The review round adds, by the same rule: (10) a value flag whose value begins with `-` (such as
`--testTimeout -1`) and any word beginning with `@`, even where the runner does not read argument
files; (11) `python -m X` beside a root module (a `.py` file or a package) whose name is a
standard-library or site module, begins with `_` (a root `_version.py`), or is a dependency of X,
whatever it holds, and, from a directory the reader does not know, beside any such module anywhere
in the repository (a `src/pkg/types.py` or `utils/logging.py` is enough); (12) every ctest run,
including one in a configured CMake build directory with tests; (13) hatch wherever hatch.toml sits
beside a pyproject.toml that mentions `tool.hatch`; (14) any install at an npm, yarn or pnpm
workspace root, and any install whose package.json names a dependency, override or resolution
that is not an index version range, including `workspace:` and `npm:` aliases and git or tarball
sources that run no repository code; (15) a TOML key or table name with a backslash in a pdm,
Pipfile or hatch table, even one that decodes to an unrelated name.

**Not in this change** (left open; so this change is part of #641, not its fix). (1) A positional word that narrows a runner to a file, package or directory holding no test is
admitted wherever the runner's list admits positional words: `mocha index.js` (0 tests, exit 0)
was credited in a probe during this round (the positional rule is unchanged at `7d114e110`), and `go test ./pkg` on a package with no test files exits 0
the same way, as can `cargo test -p`, `cypress run --spec`, `ctest --test-dir` and
`python -m unittest -s` on a directory without tests. No fixture pins it; it is the same class as
item C, and restricting positional words would exclude `uvu test`, the fixtures' base package,
so it was left for a card of its own. (2) A test runner's own configuration (`addopts = --co` in
pytest.ini or pyproject.toml, `"jest": {"passWithNoTests": true}`) is not read, as the glossary
says. (3) `uv run`, a launcher since the fourth pass, also installs the project before the command
unless told not to; item F applies the project-install rule to tox and hatch only. (4) From #641's
comment, the runner configuration items: `"jest": {"passWithNoTests": true}` in package.json and
`addopts = "--co"` in pytest's configuration are still credited, being configuration the reader
does not read (2, above); and its two false-exclusion nits (`NODE_OPTIONS=--experimental-vm-modules`
before jest, `eslint . && vitest`) are not changed by this pass.

No holdout or calibration ran. No behaviour-fingerprint pin moves: the fingerprint corpus holds no
check-then-publish workflow. No published score moved: the board is scored under v17.

## 2026-11-03 (A1 gaps) — v27 A1 stops crediting a builtin copy that a tracked file may replace, reads nox posargs and the options a conftest.py declares, and pins #634's remaining shapes (part of #646; #649, #634); v17-v26 byte-identical; v27 never above v17; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_a1_gaps_2026-11-03). No holdout or calibration ran for it, and
this entry makes no precision or recall claim. The default stays v17.

**Why.** Three issues stayed open after #644 and #648. #646: outcome 2 ("puts the collected items
back") read only the hook's own `conftest.py` for a rebinding of `list` or `tuple`, so a module it
imports, a second `conftest.py` or a plugin could patch the builtin at import time while A1 said
the items were put back. #649: two over-withholds in the safe direction, both common. Every
`*session.posargs` run was named "pytest run not read", which switched off every removal rule in
almost every nox repository. `pytest --runslow tests` was not read while `pytest tests --runslow`
was, so the result depended on argument order. #634: shapes deferred from #626, before #644's
allowlist, that nobody had checked since.

**Change.**

- **A builtin copy (item A, part of #646).** A copy that calls a builtin is credited only where no
  file the repository tracks may replace the builtin. That covers `S = list(items)` or
  `tuple(items)` in the hook, and a strict helper restoring from `list(src)` or `tuple(src)`. The
  first round searched A1's file list for the word `builtins`; the #655 review showed four ways
  past it (`sys._getframe(0).f_builtins`, a fullwidth `ｂuiltins` that Python folds under NFKC, a
  patch under vendor/, build/, dist/, venv/ or coverage/, which A1's file list leaves out, and a
  `-p` plugin using `f_builtins`). The search now reads every tracked file in any directory (git
  ls-files; outside Git, every file but .git). A Python source (`.py`, `.pyw`, `.pyx`, `.pxd`,
  `.pxi`), read under NFKC in code, strings and comments alike, withholds the credit where it names
  `builtins` anywhere, reaches a module, frame or namespace by a computed name (`modules`,
  `__dict__`, `__globals__`, `__getattr__`, `__import__`, `importlib`, `setattr`, `getattr`,
  `attrgetter`, `_getframe`, `currentframe`, `f_globals`, `tb_frame`, `gc`, `ctypes`, `pickle`,
  `marshal`, `runpy` and the rest listed in the v27 declaration), calls Python's own `exec`,
  `eval`, `compile`, `globals`, `vars` or `locals`, or names an attribute `list` or `tuple` that is
  not called (`conftest.list = ...`). So does a tracked `.pyc`, `.pyo`, `.so`, `.pyd`, `.egg`,
  `.whl`, `.zip` or `.pth` file, a source Cejel cannot read, and files it cannot list. The hook is
  then named: "hook not read: `saved = list(items)` in tests/conftest.py calls a builtin, which
  tests/helpers.py may replace". `items[:]`, `items.copy()` and `[*items]` call no builtin, so they
  stay credited: built-in types cannot be patched. The files are read only where a credit rests on
  a builtin copy. Not read, and why #646 stays open: a module installed from outside the
  repository (an entry-point plugin, a `sitecustomize`, a `.pth` file in site-packages), and any
  route to builtins the list does not name. In a real repository almost every builtin copy will
  now be named rather than credited; that is a miss in the note, never a false credit.
- **nox posargs (item B, #649).** `*session.posargs` is read as the words after `--` on each CI,
  recipe or tox nox command, through #648's tox posargs code, which the two readers now share
  (`partitionPosargs`). The commands read are `nox`, `python -m nox`, `uvx nox`, `uv run nox` and
  `pipx run nox`. A nox command with no `--` passes none, but the #655 review showed that "none" was
  assumed for every nox command the reader did not read (`poetry run nox`, `env CI=1 nox`, `hatch
  run nox`, `pdm run nox`, `uv run --with nox nox`, `uvx --python 3.12 nox`, nox in a script),
  which rated files hollow that main named as not read. "None" now holds only where every nox
  command in the repository is one the reader reads. Each nox command run another way is named as
  not read, as is the first line of any other file in A1's file list that can run nox (a script, a
  Python module, a configuration file, a file with no extension) and names nox as it would be run.
  Documentation, dependency shapes (`"nox"`, `nox>=2024`, `nox = ...`), `import nox` and install
  commands are not read as nox commands. The noxfiles are now read after tox's commands too. At
  most 16 distinct literal sets are read; a word holding `$`, a backtick or braces, or a set past
  the 16th, is a run not read, named with that nox command. Each call taking posargs is read once
  per set, so a budget of 4,096 (one per run read, plus the words put in) bounds the product of
  calls and sets. The posargs not read were said once per noxfile, so 400 noxfiles and 400 unread
  CI steps made 160,000 runs and spreading them into one call overflowed the stack; they are now
  said once per read and each counts against the budget. The empty set is still read beside every
  literal set, but it is inert: the reader always adds a plain pytest run at the root, which
  collects everything it adds, and removing it fails none of the 151 run tests.
- **Options a conftest.py declares (item C, #649).** An unknown long option before a word is now
  looked up in the repository's `conftest.py` files, in `.addoption("--name", ...)` or
  `._addoption(...)` on the parser or an option group, read from code: every such call on a line,
  and CRLF text as LF (the first round's offsets drifted one character per CRLF line, so a CRLF
  declaration was never recorded). `action` set to `store_true`, `store_false`, `count`,
  `store_const` or `append_const` takes no value, so the word is a path. Any other literal action,
  or none, takes the word as its value. The run stays not read in these cases: the option is
  declared nowhere or with `**kwargs`; its action is not a literal; it sets `nargs=`; two
  declarations disagree; or any `conftest.py` declares an option through a name or `*args`, which
  may be this option (the review found a literal `store_true` in docs/conftest.py deciding an
  option the root conftest.py declared through a name). A declaration in a module that is not a
  `conftest.py` is not read.
- **#634 (item D).** Six fixtures were committed (`8332f4d6f`, sized in `be493b44a`) and run with
  origin/main's `repo-signals.ts` (`4cf09b263`). All six passed, so none is a false hollow, and
  each is kept as a pin:
  1. a restoring lambda bound after the clear, then called, is named as not read;
  2. the strict helper called with `**{...}`, or with `items, *[saved]`, is named as not read;
  3. `self.refill(items, saved)` in a plugin class registered from `pytest_configure` gets no
     claim, since the reader reads no hook in a class, and the files keep v17's reading;
  4. a hanging-indent `def` with `items` on the next line is read as the hook (it deselects);
  5. paths holding `, ` and ` (` listed 10th and 11th, past the first eight pointers, are quoted.

  For item 5, the note lists at most what fits. With 13 rated files it listed 11 and counted 2,
  so a path past the listing is counted, never written unquoted. The hook-outcome fixtures'
  items C, D and E already pin the first shape of each #634 item.

**Bounds.** Each new reader was timed at L and 2L (L = 240,000) on the input that maximises its
work, by the scaling checks in `scan-path-regex-bounds.test.ts` (interleaved CPU-time samples from
`process.cpuUsage`, limit 3). Measured at `c40da18eb`, run alone on a host shared with two other
sessions:

- the builtins search, on a helper module of L bytes holding near misses of every alternative and
  naming builtins only at its end: ratio 1.12 (each read spawns git once, a fixed cost);
- the nox reader, on L/400 calls taking posargs and 16 CI sets of L/2,000 words: ratio 1.89 (the
  first round measured 3.37 with the budget removed);
- the nox reader, on L/2,000 noxfiles taking posargs and L/2,000 CI steps passing a variable:
  ratio 1.99. Before the fix it said each unread step L/2,000 times, and 400 of each threw;
- the nox command search, on a script of L bytes of nox installs and dependency shapes ending in
  one nox command, and one line of L/8 bytes of installs: ratio 2.05;
- the conftest option reader, on L/60 CRLF declarations, one call left open to the end of a file
  of L bytes, one line of L/50 calls and one line of L/16 quoted calls: ratio 2.15.

No `push(...x)` or `splice(i, 0, ...x)` on an input-sized list remains in this change.

The tox posargs reader has the same product as the nox reader and no budget. It is unchanged here,
was not timed, and is filed as cejel #653.

**The no-rise property.** Item A moves a hook from outcome 2 to outcome 3. Both keep v17's reading,
so item A changes only the sentence in A1's note. Items B and C read runs that were named as not
read before. A read run can only withhold less than a run not read, so it can lower v27's A1 only
where v17 already scores the file. v27 cannot score A1 above v17 on the same commit.

**Measured, first round.** Code at `2fe6e4e1f`, on the set #648's "Measured again after the
review round" names (B3, false-assurance, CI-claims and every v27 A1 set): 851 synthetic
repositories built once, scanned with main `4cf09b263` and that commit, reports and HTML and
Markdown certificates compared. v17 851 of 851 and v18 to v26 290 of 290 each were byte-identical,
and v27 A1 rose above v17 on 0 of 851. That entry's per-fixture split of this change's fixtures
was wrong: measured fixture by fixture, 5 fell (two nox fixtures and three option fixtures, not
"three nox fixtures") and 8 changed only in the note, not 6 and 7.

**Measured again after the #655 review.** Code at `c40da18eb`, the last code commit; the records
and lesson commits after it change no code. Scope: the five v27 A1 sets (removal, hook outcome,
allowlist, withhold, run), 317 synthetic repositories built once from this branch's fixture files,
each scanned in one process with main `733a464d3` (whose `src/` is identical to `4cf09b263`) and
with this branch, under v17, v26 and v27, comparing the full report JSON. Certificates were not
rendered, v18 to v25 were not rescanned, and the B3, false-assurance and CI-claims sets were not
compared with main this round; their pinned v27 tests pass (2,540 tests). 0 errors.

- v17 and v26: 317 of 317 reports identical to main.
- v27, the 265 repositories from main's fixture files: 264 identical. The one that moved is
  `a1run-nox-posargs`, the pin item B moves, in A1 alone, from 2.3 (verified, "pytest run not
  read") to 1.7 (critical): no nox command passes posargs, so the session runs plain pytest and its
  clear hook rates both files hollow.
- v27, this change's 52 fixtures (25 from the first round, 27 from the review round): 16
  identical (three item A controls, six #634 pins, seven item C controls). 36 move, in A1 alone:
  - 8 fall to critical, because main named a run not read that pytest runs and that loads the
    clear hook: three nox fixtures (none passed, a path passed, nox named only as a dependency;
    2.3 to 1.7, and 2.1 to 1.5 for the last) and five option fixtures (store_true, count in a
    group, an option taking a value, a CRLF declaration, a second call on a line; 2.3 to 1.7);
  - 28 change only in A1's note: fourteen item A hooks, now named as not read; thirteen nox
    fixtures whose posargs are now said as settings in force or whose run is named with the nox
    command (including the eight unread-invocation fixtures and the tox fixture); one option fixture,
    `-p no:skipping` after a store_false option.
- v27 A1 above v17 A1 on the same repository: 0 of 317; overall score above v17: 0, wherever both
  reports carry a headline score.

**Fixtures and tests.** The fixtures are in `src/witan/__tests__/fixtures/v27-a1-allowlist-fixtures.ts`
(items G, A of this card, and H, #634) and `src/witan/__tests__/fixtures/v27-a1-run-fixtures.ts` (items F
and G, B and C of this card). First round, each committed red first: item A at `fb1e17939` (3 of 6
failed), item B at `3e4548490` (6 of 6 failed) and item C at `84561e2f3` (4 of 7 failed). Review
round, each red commit followed by its fix: blocker 1 at `2343f0c28` (9 of 10 failed; fix
`9e49c704a`), blocker 2 at `0cc256dbd` (2 failed, one a RangeError; fix `f81d0bd8a`), blocker 3 at
`cc32c0121` (11 of 11 credited; fix `d1c802a7b`), should-fix 5 and 6 and the two-calls nit at
`ab6a12c62` (4 failed; fix `285ffc3ed`). Blocker 4's three refusal fixtures (`16bab1f03`) pass on
the code; removing each refusal alone fails its own fixture, 1 of 10 each, and the redundant
`*args` branch was dropped (`3ff079341`). Under v27 only, one pin moved (`a1run-nox-posargs`, in
`f45c6bd41`); no fingerprint pin moved (`rubric-behaviour-fingerprint` passes). pytest, nox and
pytest-cov were not run on any fixture: no Python package could be run in these sessions. Each
claim rests on reading Python's name lookup and NFKC folding, nox's documented posargs and
argparse's actions, not on a run. The full suite was not run in the review round; the targeted
files (the five v27 A1 test files, `scan-path-regex-bounds` alone, and every test that reads a
changed file) and the typecheck passed.

No published score moved: the board is scored under v17.

## 2026-11-03 — v27 A1 reads the pytest runs, options and configuration search pytest itself uses, names a run it cannot read instead of rating its files hollow, and points each setting clause at its line (#633, #643); v17-v26 byte-identical; v27 never above v17; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_a1_pytest_runs_and_config_2026-11-02). No holdout or
calibration ran for it, and this entry makes no precision or recall claim. The default stays v17.

**Why.** #626 (the 2026-11-02 entry below, "v27 A1 names every file it rates hollow…") withholds a
removal rule only where a setting is in force for a pytest run that collects the file. #633 lists
where its reading of runs, options and configuration falls short. Each gap is a setting really in
force that the reader did not see, so the withhold did not happen and the certificate said a file
pytest runs "runs no test": the safe direction for credit, but a false assertion. The root cause
was one shape: a run the reader could not read whole (a variable in a path, an expression as its
working directory, `-c` outside the repository, `--pyargs`, Jenkins `dir()`) was dropped from the
list of runs, which reads its files under pytest's defaults. #643: the files the withhold clauses
name carried no evidence pointer.

**Change.**

- **Runs read whole** (item A). A noxfile's `session.run("pytest", ...)` whose arguments are
  string literals (in the noxfile's directory; every session counts); `tox -- <args>` from CI or a
  recipe, put where `{posargs}` is (at most 16 distinct sets, past that not read); a tox
  factor-conditional command line (`fast: pytest ...`, `a,b:`, `a-b:`, `!a:`) for an environment
  in envlist, or one a `tox -e` names, whose factors meet it, a condition with braces being read
  as met; `$(NAME)` and `${NAME}` the same Makefile defines (`=`, `:=`, `::=`, `?=`, `+=`),
  expanded a few levels, a `:=` value where it is assigned, as make does (see the review round
  below for the names not known); a justfile's literal `name := "..."` variables; a
  justfile recipe with parameters (`test *ARGS:`), which the shared recipe reader did not see;
  `hatch run [env:]script`, resolved through `[envs.<env>.scripts]` in `hatch.toml` or
  `[tool.hatch.envs.<env>.scripts]` in `pyproject.toml` (string or array, `{args}` and
  `{args:default}` substituted, a script naming another followed, one an environment inherits from
  `default` read where no `template` is named), run in that file's directory;
  and a local composite action's `run:` steps (`uses: ./path` with `path/action.yml`). A local
  reusable workflow is a file under `.github/workflows/` and was already read.
- **Runs named as not read** (item A). Where a run's arguments or directory cannot be known from the
  repository, any option may be in force for it and it may collect any file, so it switches off
  every removal rule (conftest, run-wide skip, every test skipped) for every file, and A1's note
  names it with #644's not-read clause, for a run: "pytest run not read: `<reason>` in `<path>`".
  The forms: a nox call with any other argument (`*session.posargs`, a name, an f-string, `env=`)
  or a noxfile that calls `session.chdir`; `tox -- ` with a word holding `$`, a backtick or braces;
  a Makefile variable it does not define (make expands it to the environment's or the command
  line's value), or one a CI or recipe `make NAME=...` sets; a just recipe parameter; a `${{ }}`
  expression or other variable in a path argument (so a local reusable workflow passing its
  caller's input); a `cd` to a path the reader cannot resolve; `-c` or `--config-file` outside the
  repository or naming no file in it; `--pyargs`; a `--rootdir` or `--confcutdir` it cannot
  resolve; a `working-directory` set by an expression; a pytest command in a Jenkinsfile holding
  `dir(...)`; and a job-level reusable workflow in another repository (`uses:
  owner/repo/.github/workflows/...@ref`). The review round below adds forms, and the narrow rule
  for remote step actions the operator chose; any other remote step action (`uses:
  owner/action@ref`) is read as running no pytest, since nearly every workflow uses one (checkout,
  setup-python) and naming each would withhold every rule in almost every repository. That is a
  known limit.
- **Options** (item B). A long option the reader does not know, followed by a word that does not
  start with `-`, makes the word's role unknown (a value or a path), so the run is not read, named
  with the option and the word. A table of long options pytest and common plugins define with no
  value (`--strict-markers`, `--doctest-modules`, `--lf`, `--no-cov`, `--reuse-db`, and the rest)
  keeps those runs read; `--setup-plan` moved there from the with-value table. `--cov`, `--debug`
  and `--cache-show` take an optional value (argparse `nargs="?"`): the next word is the value only
  where it does not start with `-`. pytest-cov declares `--cov` with `nargs="?"` and `const=True`;
  pytest-cov was not run in this session (no Python package could be installed), so this rests on
  reading its option declaration, not on a run, and no version is claimed. `testpaths` entries are
  expanded as `glob.glob(..., recursive=True)` expands them from the root (`*`, `?`, `[...]` per
  path part, `**` recursive, no match for a name starting with `.` unless the part does), not read
  as the directory before their first glob character.
- **Configuration search** (item C). pytest 9's `determine_setup`: with no `-c`, `locate_config`
  from the common ancestor of the run's paths, then a `setup.py` at or above the ancestor as the
  root, and only then, where the paths' directories are not just the ancestor, `locate_config` from
  each of them (the per-argument fallback), else the common ancestor of the invocation directory and
  the ancestor. #626 ran the per-argument search before the `setup.py` check and whenever a
  `--rootdir` was given, so a configuration file in one argument's directory could be read where
  pytest reads none. The search cannot see above the repository's root, and `locate_config` looks
  there before it falls back to a `pyproject.toml` without a pytest table. Where a run that collects
  a rated file finds no file holding pytest's configuration in the repository, A1's note says once:
  "A pytest run that finds no configuration file in the repository may read one above its root,
  which the scan cannot see; no rule is rated on what it might hold." The rating stands as the
  repository shows it.
- **Two choices kept, for the operator to confirm** (item D).
  - A plain `pytest` at the repository's root always counts as a run, so the root configuration is
    always in force. Reason: it is pytest's documented default invocation, the one a contributor
    runs without reading CI.
  - A Makefile `PYTEST_ADDOPTS = ...` without `export` is not read. Reason: make passes to a
    recipe's environment only exported variables (and those the environment already set), so pytest
    never sees it. This changes #626's first pass (`892a95a40`), whose line reader read such a line
    as in force; the later passes of #626 already read only `export PYTEST_ADDOPTS = ...`. This
    change adds the other ways make exports it: an `export PYTEST_ADDOPTS` line, a bare `export`
    line, or `.EXPORT_ALL_VARIABLES:`.
- **Evidence pointers for setting clauses** (item E, #643). Each withhold clause carries an evidence
  pointer: a setting from a configuration file at the line of its key (`addopts`, `python_files`,
  `norecursedirs`, ...); a flag on a command line at the first line, from the command's own step,
  target or tox line onward, holding its word (else the command's line, else the line in the file
  that holds the word); a `PYTEST_ADDOPTS` setting at the line that sets it; a reason that names
  the pytest command line at that line; a run not read at the line holding its reason; a hook at
  its `def`, as before. The pointers share the one limit of eight, in the note's order, and the
  withhold sentence counts the clauses named past it ("the N named after the first 8 carry no
  evidence pointer"; it said "the N hooks named" before). The note stays within its 1,000-character
  limit. The v27 glossary's non-hollow sentence names "pytest run not read" and the shared
  pointers, so every v27 certificate changes by that sentence.

**Review round** (the adversarial review of #648 at `b9762e0a3`; red fixtures `8bc381385`, fix
`33cd9508b`; ground truth pytest 9.2.0 and `make -n` on the dev host, hatch, tox and just from
their documentation). Each of these was a crash, a false hollow or a read that could not end:

1. A run not read named a long command in its evidence pointer's label, past the schema's 180
   characters, so the scan threw. The label is now cut at 180 and marked cut.
2. Make variables were read with values make does not use. A `:=` value is now expanded where it is
   assigned. A name is not known where it is set by `!=`, `define` or `:::=`, inside a conditional
   (`ifeq`, `ifneq`, `ifdef`, `ifndef`), for one target (`test: OPTS = ...`), or by a `?=` default
   whose name a CI file holds (a CI command may set it in make's environment). A recipe command
   whose expansion is not known, and that mentions pytest itself or through a variable, is a run not
   read; an exported `PYTEST_ADDOPTS` not known leaves the Makefile's pytest runs not read.
3. Forms recognised but not resolved were dropped. `hatch test` is now a run not read; a script an
   environment inherits from `default` is read where no `template` is named, and not read where one
   may be; `python -m tox`, `uvx tox`, `uv run tox` and `pipx run tox` are read as tox; a CI
   `TOXENV` names the environments tox runs, and one Cejel cannot resolve leaves every
   factor-conditional pytest line not read; a justfile's `set export` exports `PYTEST_ADDOPTS`.
4. The narrow rule for remote steps, chosen by the operator on 2026-11-03: a step action one of
   whose `with:` inputs runs pytest (a retry or display wrapper) is a run not read, and a workflow
   that names both `$GITHUB_ENV` and `PYTEST_ADDOPTS` (so may write the one to the other, for the
   later steps of a job), or checks out into a `path:`, leaves each of its pytest runs not read. The
   first test is by name, not by reading the write, so it also withholds for a workflow that sets
   `PYTEST_ADDOPTS` in an `env:` mapping and writes something else to `$GITHUB_ENV`: a false
   exclusion, in the safe direction. A remote action whose inputs run no pytest changes nothing.
5. A `PYTEST_ADDOPTS` set in an `env:` mapping was cited at the first later line holding the name,
   which could be another job's. It is now cited at its own mapping's line.
6. The hatch script reader and the make expansion grew far past linear on small crafted files (a
   328-byte `hatch.toml` took 15 s; a 4.8 KB Makefile 1.8 s). Make expansion now shares a budget of
   4,096 substitutions per Makefile, and hatch one of 256 script expansions per scan; past either
   the run is not read. The earlier "run readers stay linear" wording did not hold for these two.

**The no-rise property.** A run not read only withholds, and a withhold falls back to v17's reading;
the narrower `testpaths` reading and the corrected configuration search can withhold less than
#626 did, which can lower v27's A1 only where v17 already scores it. v27 cannot score A1 above v17
on the same commit.

**Measured** (code at `d5ff81601`, the last code commit; the records commits beside this entry
change comments and records only). The same 393 synthetic repositories #626's entry names, built
once from the fixture files at `26a7d4795` (269 false-assurance, 39 removal and 85 withhold
fixtures), scanned with main `6f116b110` and with this branch. v17 and v27 scanned all 393, v18 to
v26 the 124 v27 A1 fixtures: 1,902 reports each side, 0 errors. Each report was rendered as HTML
and Markdown with the code that scanned it.

- v17: 393 of 393 reports, HTML and Markdown certificates byte-identical to main.
- v18 to v26: 124 of 124 each, reports and certificates byte-identical.
- v27 against main: 367 of 393 reports byte-identical. All 26 that moved moved in A1 alone, and no
  A1 score or status changed. 25 gain only the new evidence pointer of the setting clause their
  note already held, at the line holding the setting (for example `pyproject.toml:8` for
  `addopts = "-p no:skipping"`, `tox.ini:5` for `[pytest]`'s `addopts`, `Makefile:2` for the
  recipe's pytest line, `.github/workflows/ci.yml:10` for a job's `PYTEST_ADDOPTS`), or at the
  pytest command line for the three "does not load the hook" reasons. One,
  `a1wh-r2-subdir-pyproject-root-run` (the root run finds no configuration file in the repository),
  gains only the above-root sentence, its two rated files unchanged. None of the 393 holds a run
  form this change newly reads or names as not read, so none moves by item A or B. Every v27 HTML and
  Markdown certificate changes, by the glossary sentence.
- v27 A1 above v17 A1 on the same repository: 0 of 393. Headline scores (code trust, process trust,
  overall) above v17: 0 of 1,170 compared.

**Measured again after the review round**, by the reviewing session. Code at `33cd9508b` (the
commits after it change comments and records only), against main `6f116b110`, on 803 synthetic
repositories built from the fixture files of this branch: the B3, false-assurance and CI-claims
sets, and every v27 A1 set (removal, hook outcome, allowlist, withhold and this change's 29 run
fixtures). Every selectable rubric was scanned, 8,833 reports per side, with 0 errors.

- v17 to v26: 8,020 of 8,030 reports, with their HTML and Markdown certificates, byte-identical. The
  other 10 are the symlink fixture `review4-a4-working-directory-through-tracked-symlink`, whose
  commit SHA differs per build; no criterion differs.
- v27: 749 of 803 reports byte-identical. Of the 54 that differ:
  - 28 change only in a note, with no score or status change. 26 of them are the same 26 corpus
    repositories as the measurement above, so the review round moved none of them. One is an
    allowlist fixture, `a1al-e-nested-not-loaded-by-a-run`, which gains its pointer. One is the
    symlink fixture.
  - 26 are this change's own run fixtures; the other 3 run fixtures are identical. 22 move in A1's
    score: 20 rise towards v17, because main rated a file hollow that pytest runs, and 2 fall as
    designed, because main withheld where pytest does not (`a1run-setup-py-before-per-argument-fallback`
    and `a1run-testpaths-glob`). 4 change only in a note.
- v27 A1 above v17 A1: 0 of 803. Overall score above v17: 0 of 800 compared.
- The review round's own fixtures are in `src/witan/__tests__/v27-a1-runs-review.test.ts` and are
  not in this count.

The 29 run fixtures (`src/witan/__tests__/fixtures/v27-a1-run-fixtures.ts`, run by
`src/witan/__tests__/v27-a1-runs.test.ts`) are not in the 393. 28 were committed red-first
(`9cc0fae49`), checked against main: 35 of 70 checks failed there, in 25 fixtures covering every run
form of item A, the option readings of item B, the configuration search of item C and the pointers
of item E (with the pointer-count check); the other three are controls and passed (a tox factor no
environment has, a Makefile `PYTEST_ADDOPTS` without `export`, a known flag before a path). The 29th,
`a1run-make-export-all-variables`, was added with the fix (`d5ff81601`) and pins the
`.EXPORT_ALL_VARIABLES` reading. pytest, tox, nox, hatch and pytest-cov were not run on any
fixture: no Python package could be installed in this session, so each fixture's claim rests on
reading pytest 9's `findpaths.determine_setup` and `locate_config`, tox's posargs and factor rules,
make's export rule, just's parameters, hatch's scripts and pytest-cov's option declaration, not on
a run. The ReDoS guard (1,180 regex literals, 0 failures), the scan timing guards and the full suite
(178 files, 7,000 tests passed, 2 skipped) ran at `d5ff81601`. No holdout or calibration ran.

No published score moved: the board is scored under v17.

## 2026-11-02 (B3 fourth and fifth passes) — under v27 a check before a publish is credited only where the reader reads a known test runner, a lint form that fails on a finding, and an environment and package it admits, and safe check-then-publish shapes are read (#627, #628, #629, #630; the fifth pass from the review of #640, which this supersedes); v17-v26 byte-identical; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change. It reaches only GitHub Actions workflows with no pull-request trigger that
publish, release or deploy on every run, which #625's entry (2026-11-01, below) counts when a check
runs before every publish. No holdout or calibration ran for it, and this entry makes no precision
or recall claim. The default stays v17.

**Why.** The review of #625 left four follow-ups. Two were false credit, confirmed on main
`5600f75c8` with a synthetic checkout: B3 said "counted as CI verification because a check runs
before it publishes" where no real check ran. #627: a root test script `/bin/true`, `node -e 0` or
`printf ok`, or a `make test` recipe `@true`, before `run: npm publish`; only a refusal list (`true`,
`:`, `echo`, `exit 0`) stood in the way. #628: `NODE_OPTIONS: --require ./x.cjs` on the job, or
`PATH: ./fake-bin` on the check step; `PYTHONPATH`, `LD_PRELOAD` and similar keys were not refused
either. Two were false exclusions of safe shapes: #629 (setup refused more broadly than its risk:
`pip install -r`, `pipenv install`, any root `prepare` script) and #630 (C1 step items at the key's
indent, C2 a build before the check, C3 a `needs:` list at the key's indent, C4 the check and publish
in one step, C5 `ruff check .`, whose `.` was read as the `source` builtin). #625's lesson applies
throughout: a refusal list of spellings is evaded by any other spelling with the same effect, so
this pass admits what the reader proves rather than refusing spellings.

**Why a fifth pass.** The fourth pass was opened as #640 and held by its adversarial review for six
false-credit blockers, each confirmed on #640's head merged with main `bfd4d5965` (the fixtures
below were committed red there, `0a5272474`): (1) a requirements line, or a name given to
`pip install`, naming a local archive (`stub.tar.gz`, `stub.zip` through `-r more.txt`,
`stub-1.0-py3-none-any.whl` through `python -m pip`), which pip installs from the file, running its
build code or a `.pth` file before the check; (2) C5 crediting lint and format commands that cannot
fail on a finding (`ruff check -e .`, `ruff check --fix .`, `eslint --fix .`, `black .`,
`ruff format .`); (3) the v27 glossary sentence, which said no environment setting on the check's
path can change what it runs, which was not true; (4) environment the reader did not read: an
assignment on the check's own line (`NODE_OPTIONS=--require=./x.cjs npm test`,
`PATH=./fake-bin:/usr/bin npm test`, `PYTEST_ADDOPTS=--co pytest`), a job `container:` (with or
without its own `env:`), a `services:` container with `env:`, and `npm test --node-options=...`;
(5) a test command that runs another package's script (`npm test --prefix stub`, `--workspaces`,
`-w packages/a`, `yarn test --cwd stub`, `pnpm test --filter a`), while the reader read the root's;
(6) make targets whose recipe never runs: `test:` without `.PHONY` beside a `test/` directory, a
prerequisite named after an existing file, and `PATH := fake-bin:$(PATH)` in the Makefile. #640
closes unmerged; its commits are this branch's base, so this entry replaces its entry.

**Change.** Under v27, on the credit path of #625's reading only:

- **A — a test script or make target is a check only when it runs a known test runner (#627).**
  An npm, pnpm or yarn run of the root `test` script, and `make test` or `make check` written
  exactly so, is a check only when the reader proves the script or target runs a runner from a
  fixed vocabulary: jest, vitest, mocha, ava, uvu, tap, tape, jasmine, qunit, lab, ts-mocha, pytest,
  rspec, phpunit, ctest; `node --test`, `tsx --test`, `bun test`, `deno test`, `playwright test`,
  `cypress run`, `karma start`, `go test`, `cargo test` or `cargo nextest`, `dotnet test`, `mvn test`
  or `mvn verify`, `gradle test` or `gradle check`; `python -m pytest` or `python -m unittest`. The
  vocabulary was widened first, so no runner the fixtures already used (uvu, in the fixtures' base
  package) is excluded. The reader follows `npm run` chains and the `pre` and `post` scripts npm
  runs around each, and make prerequisites (each once) and `$(MAKE) <target>` lines, to a depth of 8
  and 64 commands. Launchers it reads: `npx`, `pnpx`, `bunx`, `pnpm exec`, `env` and `cross-env`,
  the coverage wrappers `c8`, `nyc` and `coverage run`, `uv`, `poetry`, `pdm`, `pipenv` or `hatch`
  then `run`, `bundle exec`, and `NAME=value` assignments of the inert keys of item B. Every command
  must be joined by `&&` alone, with no background `&`, substitution, subshell, group or line break,
  and nothing may run before the runner but tsc, pyright, ruff or black, whose configuration is not
  code (eslint, mypy, pylint and flake8 can load repository code, so are not admitted before it). A
  recipe line with make's `-` prefix is not a runner. The Makefile is read only when it is the one
  make reads (no `GNUmakefile` or `makefile`) and every line is placed: a rule, an assignment, a
  recipe line, a comment or a blank; a line continuation, a setting that changes how recipes run or
  fail (`.ONESHELL`, `.IGNORE`, `SHELL`, `.SHELLFLAGS`, `MAKEFLAGS`, ...), a `$`, `%`, `|` or `=` in a
  target or prerequisite, a double-colon rule or two recipes for one target leave it unread, and a
  directive (`include`, `export`, `define`, a conditional) is no placed line. Where the script or
  target is read and runs no known runner, B3's note names it: "A check in it was not counted: the
  test script in package.json does not run a test runner Cejel recognises." (or "the Makefile's
  test target ..."), never quoting its text. `just test`, `tox`, `nox`, `turbo run test`, gradle and
  maven still count by name; their configuration is not read (left open, see the PR).
- **B — the check's environment cannot change what runs (#628).** A check is credited only when
  every `env:` key on its path is admitted: the workflow's, its job's, and every step item's of its
  job up to and including the check's (a setup step run with `NODE_OPTIONS` runs repository code
  before the check). Admitted: `CI`, `NODE_ENV`, `TZ`, `LANG`, `LANGUAGE`, `LC_ALL`, `FORCE_COLOR`,
  `NO_COLOR`, `TERM`, `COLUMNS`, `PYTHONUNBUFFERED`, `PYTHONDONTWRITEBYTECODE`, `PYTHONHASHSEED`,
  `PYTHONIOENCODING`, `PYTHONUTF8`, `RUST_BACKTRACE`, `CARGO_TERM_COLOR`, `CARGO_INCREMENTAL`,
  `DEBIAN_FRONTEND`, `HUSKY`; and `NODE_AUTH_TOKEN`, `NPM_TOKEN`, `GITHUB_TOKEN` and `TWINE_*` only
  when set to one `${{ secrets.NAME }}` or `${{ github.token }}` expression. Any other key, an
  `env:` mapping the reader cannot place, and a `run:` step before the check's that writes to
  `$GITHUB_PATH`, or writes to `$GITHUB_ENV` a key that is not admitted (or one it cannot read),
  withholds the credit, and the note names the key ("the environment key NODE_OPTIONS may change
  what the check runs", "the environment key NPM_TOKEN is not set from a secret"), at most three
  reasons then a count.
- **C — setup refusals narrowed (#629).** (1) `pip install -r <file>` (also `--requirement`, with
  `pip`, `python -m pip` or `uv pip`) is a setup step when the file, from the root, is scanned and
  every line is a plain index requirement: a name, optional extras and an optional version
  specifier, then only `--hash=<algorithm>:<hex>`; a comment or blank is passed over, and an include
  (`-r`, `-c`) of another scanned file inside the repository is read the same way. A URL, a path,
  `-e`, an index or any other option, an environment marker, a backslash or an include outside the
  repository refuses. (2) `pipenv install` (with `--dev`, `-d`, `--deploy` or `--system` only) is a
  setup step when the root Pipfile is scanned and its entries are only in `[[source]]` (the PyPI
  index), `[packages]` and `[dev-packages]` (each `"*"`, a version specifier or `{version = "..."}`),
  `[requires]` and `[pipenv]` (`allow_prereleases`); never `[scripts]`, whose names `pipenv run`
  runs in place of the command; and Pipfile.lock, when present, is scanned, lists only that index,
  and every entry carries only `hashes`, `index` ("pypi"), `version`, `markers` and `extras`. A root
  `.env`, which pipenv loads, refuses. (3) A root `prepare` script exactly `husky` or `husky install`
  no longer stops an npm-family install being a setup step; every other install lifecycle script
  still does. (4) `yarnPath` stays refused, by design: a committed yarn release cannot be verified
  offline. (5) A package-manager configuration that is present but not read (here an `.npmrc` too
  large to scan) now has a fixture, and refuses, as on main.
- **D — safe shapes read (#630).** C1: step items written at the `steps:` key's own indent are read
  as YAML reads them, while the lines at that indent are `- ` items. C3: a `needs:` block list at
  the key's own indent is read. C2: `npm run build`, `pnpm run build`, `pnpm build`, `yarn build` or
  `yarn run build`, written exactly so, is a setup step when the root `build` script (with its pre
  and post scripts) runs only `tsc` and `tsconfig.json` is scanned; a vite, webpack or rollup build
  runs its code configuration before the check, so stays excluded. C4: a publish on the check's own
  line counts as after it when the two are one `&&` chain, in a one-line step (separate lines under
  bash -e were already read); no publish can precede the check on its line, since only setup
  commands may. C5: in a check's step, `.` is read as the `source` builtin only as a command's first
  word or after `builtin` or `command`, so `ruff check .` and `mypy .` are checks; A4's reading of
  the same words is unchanged.
- **Root readings.** Every reading of a root file (the test script, the Makefile, the build script,
  requirements files, the Pipfile) holds only where the workflow sets no `working-directory` and the
  check's step changes no directory, as item E already required of the test script.
- **Fifth pass A — requirements (blocker 1).** A requirements line (and each line of an included
  file) or a name given directly to `pip install` on the credit path is admitted only as a PEP 508
  project name (beginning and ending with a letter or digit), with optional extras, a version
  specifier and, in a file, `--hash` options. A name ending in an archive or wheel suffix (`.tar.gz`,
  `.tgz`, `.tar`, `.zip`, `.whl`, `.egg`, and pip's other archive extensions, in any case) is
  refused whether or not the file exists, and so is a name that is a path in the repository: from
  the root, or from the requirements file's own directory; under a `working-directory` or after a
  `cd`, any path part of that name. Environment markers stay refused, as in the fourth pass.
- **Fifth pass B — lint and format (blocker 2).** A lint or format command is a check only as
  `ruff check` (no `--fix`, `--fix-only`, `--exit-zero` or `-e`), `ruff format --check`,
  `black --check`, `eslint` (no `--fix` or `--fix-dry-run`), `mypy` or `flake8`, each with only
  flags from a list known to keep the exit code (for example `--quiet`, `--no-cache`,
  `--output-format`, `--diff`, `--max-warnings`, `--strict`, `--count`); any other flag, any other
  subcommand, and pylint, which is not listed, are not a check. Paths and C5's `.` are arguments.
- **Fifth pass C — environment on every path (blocker 4).** The workflow-line reader applies the
  script reader's assignment rule: an assignment before a check command, or before a setup command,
  is admitted only for an inert key of item B, and B3's note names the key. A job with a
  `container:` (any image, with or without `env:`), or a `services:` container that sets `env:`,
  withholds the credit of its checks, and the note says so. After the name of an npm, pnpm or yarn
  test script, only npm's `--silent` and `-s` are admitted (yarn and pnpm pass any later word to the
  script), so `npm test --node-options=...` and any other word withhold the credit.
- **Fifth pass D — which package runs (blocker 5).** `--prefix`, `-C`, `--dir`, `--cwd`, `-w`,
  `--workspace`, `--workspaces` and `--filter` (and `-F`, `--recursive`, `-r`) after the script's
  name withhold the credit; the reader does not follow them to the named package's `package.json`.
  The note says the test command runs another package's script.
- **Fifth pass E — a make recipe that runs (blocker 6).** `make test` or `make check` is a check
  only when the target and every target on its path (each prerequisite, each `$(MAKE) <target>`)
  is declared `.PHONY` or has no file or directory of its name in the repository; otherwise make may
  report it up to date and run nothing, and the note says so. A Makefile that assigns `PATH` is not
  read (`SHELL` and `.SHELLFLAGS` already were not).
- **Certificate text (blocker 3).** The PR-gate CI count's v27 glossary sentence (v27 certificates
  only) now lists the conditions as what Cejel reads: a test script or make target the check runs
  reaches a test runner from a fixed list; a lint or format command is in a form that fails on a
  finding; every environment key it reads on the check's path (in `env:` mappings, in an assignment
  on a command's line, or written to `GITHUB_ENV`) is from a fixed list of keys that do not choose
  what runs; no earlier step writes to `GITHUB_PATH`; the job runs in no container and has no
  service container that sets `env:`. It then says that this is not a proof that the check can
  fail, since Cejel does not read a test runner's or linter's own configuration. #640's wording
  ("no environment setting on its path can change what it runs") is gone. v17's sentence is
  unchanged.
- **Not in this change** (cejel #641): no-fail flags that still list tests (a runner's list or
  dry-run modes) and runners that are repository code (a runner installed from a path, `tsc`
  writing into `node_modules`); and two false exclusions, `NODE_OPTIONS=--experimental-vm-modules`
  before jest and `eslint . && vitest`.

**The no-rise property** (`src/witan/__tests__/v27-no-rise.ts`). A counted workflow is counted as
v17 counts it, so B3 can only return to v17's value, never rise past it. `checkNoRise` and
`lostFindings` pass on every fixture of `b3-publishing-with-checks.test.ts`, and the generated
shards pass.

**Fixtures** (`b3-publishing-with-checks-fixtures.ts`; counts re-derived from the file at this
entry's last commit: the fourth pass's `V4_COUNTED` 16 and `V4_EXCLUDED` 42, the fifth pass's
`V5_COUNTED` 7 and `V5_EXCLUDED` 36, the sixth pass's `V6_COUNTED` 3 and `V6_EXCLUDED` 20; 221 in
all, with the 155 of #625 and earlier). The fourth pass's 53 written first were committed red against main
`d2d178233` (`46326b381`): 55 of 202 tests of
`b3-publishing-with-checks.test.ts` failed, exactly the new credit paths, the false-credit fixtures
and the note assertions. One of those 55, a mutation fixture (`npm test || true` then `npm publish`
in one block), was invalid: a `||` in the step makes its publish conditional, so main does not read
the workflow as publishing at all. It was replaced by a backgrounded check before the commit, and
its own test was re-run and passes on main; the commit's "54 of 202" is that count less one, not a
whole-suite re-run. Five more fixtures were added after the red run, from the mutation runs below.
The fifth pass's fixtures were committed red at `0a5272474`, and the sixth pass's at `78e1e536e`
(42 of 322 tests failed at `5b3a622d5`, exactly its new fixtures, note assertions and the pin
check). `b3-publishing-with-checks-v17.json` pins v17's projection of all 221 fixtures, written with
main `bfd4d5965`'s code (the scoring source swapped in for the run); the fourth pass first pinned
its 155 with `d2d178233`, and each later re-pin left every earlier entry and the HTML pin
byte-identical. The sixth pass changed three counted controls whose `env:` or line assignment used
`CI` or `NODE_ENV` (`job-level-keys-written-plainly`, `env-inert-keys-and-secret-token`,
`check-line-assignment-inert`) to keys that stay inert (`TZ`, `LANG`, `FORCE_COLOR`); their v17
projections match the pin unchanged.

**Measured** (at the sixth pass's final code `690bd8ee3`, after its last code commit). Main
`bfd4d5965` and this head scored the same 561 synthetic checkouts: the 221 fixtures of
`b3-publishing-with-checks-fixtures.ts` (fourth, fifth and sixth passes included), every fixture of
`false-assurance-fixtures.ts` and `ci-claims-followups-fixtures.ts`. Each checkout was built once
on each side and scored under all eleven selectable rubrics; report JSON, HTML and Markdown were
compared by hash, with the checkout path replaced. Errors: 0 on both sides. For main's side, the
three source files this branch changes (`repo-signals.ts`, `certificate-presentation.ts`,
`rubric-version.ts`) were main's.

- v17-v26: 5,600 of 5,610 reports byte-identical to main, and their HTML and Markdown too. The
  other 10 are `review4-a4-working-directory-through-tracked-symlink` under each of the ten rubrics,
  which #625's entry describes: its commit holds a symlink to a freshly made temporary directory, so
  its head SHA differs between builds; no criterion differs.
- v27: 477 of 561 reports byte-identical to main. Leaving out that same fixture, 83 move, in B3
  only:
  - 14 rise to v17's B3 value, the new credit paths: `pip-install-requirements-plain`,
    `pip-install-requirements-hashed-and-included`, `pipenv-install-plain-pipfile`,
    `prepare-husky-before-check`, `steps-at-key-indent`, `build-tsc-before-check`,
    `build-tsc-outdir-fresh-lib`, `needs-block-list-at-key-indent`, `check-and-publish-one-line`,
    `ruff-check-dot`, `ruff-format-check`, `black-check`, `eslint-dot-max-warnings` and `mypy-dot`;
  - 48 fall from v17's value, the false credit main gave: 14 test commands (scripts that run
    `/bin/true`, `node -e 0`, `printf ok`, a chain to a no-op, a runner `|| true`, a `pretest` that
    runs repository code or a `NODE_OPTIONS=` assignment, a `tsc` before the runner writing into
    `node_modules/uvu`; `npm test --node-options=...`, `--prefix`, `-w`, `--workspaces`,
    `pnpm test --filter`, `yarn test --cwd`), 15 make targets (an `@true` recipe, a no-op
    prerequisite, a `-` line, a prerequisite that runs repository code first, `.ONESHELL`, an
    `export`, a target that is not `.PHONY` beside a `test/` or `Test/` directory or a `CHECK` file,
    a prerequisite named after a file, a committed `GNUMAKEFILE`, and four Makefile assignments:
    `PATH`, `HOME`, `PYTEST_ADDOPTS` and an unreferenced `VERSION`), 15 environments (an assignment
    on the check's or a setup command's line, including `CI=false`; `NODE_OPTIONS`, `PATH`,
    `LD_PRELOAD`, `PYTHONPATH` or `NODE_ENV` in an `env:` mapping; a job `container:` with or
    without `env:`; a `services:` container with `env:`; a credential key without a secret), 3
    commands written as a path that main credited through the `./` it stripped (`./pytest`,
    `./make test`, `./jest` run by npx) and 1 local archive given to `pip install`;
  - 21 change in B3's note only: it now says why a check was not counted (no-op and help or version
    test scripts, `npm test --if-present`, `github-path-write-before-check`, five tsc builds whose
    output is not admitted, three commands written as a path that main already excluded), or, for
    `flake8-src`, which main also counted, that the lint configuration is not read.
- v27 B3 above v17 B3 on the same commit: 0.
- Every v27 HTML and Markdown report differs from main's, because the v27 glossary sentence
  changed. Rendering is a function of the report and the presentation code, and for the 477
  reports whose JSON is identical the only presentation change is that sentence.
- The Makefile assignment rule (blocker 3) moves 3 checkouts beyond what the fifth pass's `PATH`
  refusal already moved: `make-home-assignment-pth`, `make-pytest-addopts-assignment` and
  `make-unreferenced-assignment`, all added by this round; none of the 538 checkouts measured
  before it moves. `make-unreferenced-assignment` is the false exclusion it causes by design: a
  Makefile whose only assignment (`VERSION = 1.0`) is never exported and never read by a runner is
  no longer credited. An exception for such variables was not made: make exports any variable the
  environment also sets, and which names a runner or tool reads from the environment is no fixed
  list, so the exception would itself be a list of names.

**This round** (the adversarial review of #645 at `5b3a622d5`, four false-credit blockers and three
should-fix items). Red fixtures `78e1e536e`; fix `690bd8ee3`. (1) A command word holding a `/`
(`./ruff format .`, `./eslint --fix .`, `./make test`, `./jest` run by npx, `bin/pytest`) runs that file,
so it is no check, runner, lint form or setup step; `isCheckCommand` stripped a leading `./` before
its vocabulary match, while its lint gate read the word unstripped, so the gate was skipped and the
match succeeded. B3's note says such a command runs a file in the repository or on the runner. The
script, recipe and setup readers already matched words exactly; each now refuses a path word
explicitly. (2) Make targets are compared with repository paths case-insensitively on every runner,
as macOS resolves them (`test:` beside `Test/`, `check:` beside `CHECK`), and no Makefile is read
beside a `GNUmakefile` or `makefile` in any case; pip path lookups on the credit path compare the
same way. `.PHONY` stays exact, as make matches it. (3) Any Makefile assignment withholds the credit
of every target, with a note; see the last Measured item for its false exclusion. (4) A tsc build,
or tsc before a runner in a test script or recipe, is admitted only as `tsc` or `tsc --noEmit`
where every place it writes (`outDir`, `declarationDir`, `outFile`'s directory) holds no tracked
file, is no tracked path, has none above it, and has no `node_modules` part, compared
case-insensitively; a tsconfig.json with `extends`, a build-info file (`incremental`, `composite`,
`tsBuildInfoFile`), the deprecated `out`, an output option spelled in another case, or no `outDir`
or `outFile`, refuses. (5) `CI` and `NODE_ENV` left the inert keys; three counted controls moved to
`TZ`, `LANG` and `FORCE_COLOR`. (6) B3's note adds "(a lint or format check, whose configuration
Cejel does not read)" to a counted workflow whose credited check is one, in its long and short
sentence and, as "some on ...", in the closing count; the note's 1,000-character budget is
unchanged. (7) The Fixtures paragraph above was corrected. Left open: `python -m pytest` with a
committed `pytest/` package runs the repository's module, not the runner (cejel #647), and #641's items.

**Mutation runs.** Each refusal was disabled alone and the fourth pass's fixtures scored under v27;
each run below failed the fixtures named. The runner vocabulary read as "runs anything" (9
fixtures); pre and post scripts not read (1); a separator other than `&&` admitted in a script (1);
any assignment admitted before a runner (1); make's `-` prefix not read (1); make prerequisites not
read (2, one counted fixture lost); the make settings list (1, `.ONESHELL`); environment problems
ignored (6); a credential without a secret admitted (1); earlier steps' `env:` not read (1); a
requirements include outside the repository admitted (1); requirements option lines admitted (2);
any Pipfile package value admitted (1); Pipfile `[scripts]` entries admitted (1); any `prepare`
script admitted (1); any build command admitted (1, after the vite fixture was given the
`tsconfig.json` its counted twin has, which before then excluded it); the `&&` bound on a publish on
the check's line (1, `npm test | npm publish` after pipefail); `.` read as `source` anywhere (1).
Three refusals no fixture could make load-bearing were dropped, each already enforced by a broader
rule: a Makefile directive list (no directive line is a placed line), a Pipfile section list (an
unknown section's entries refuse), and an order test for a publish before the check on its line
(only setup commands may precede the check, and none publishes). Two readings have no fixture of
their own: a `$GITHUB_ENV` write of a named key, and an `env:` mapping the reader cannot place.

No holdout or calibration ran. No behaviour-fingerprint pin moves: the fingerprint corpus holds no
check-then-publish workflow. No published score moved: the board is scored under v17.

## 2026-11-02 (allowlist) — v27 A1 says a collection hook puts the items back only when every statement of its body is on an allowlist; a deselect-everything hook in any conftest.py reaches every collected test; v17-v26 byte-identical, certificate text included; v27 never above v17; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_a1_restore_proof_v2_2026-11-02, which supersedes #638; #638
closed unmerged, and its change is carried here). It revises the three-outcomes entry below, which
never reached main; that entry is kept as #638's record, with its rebinding sentence corrected. No
holdout or calibration ran, and this entry makes no precision or recall claim. The default stays
v17.

**Why.** An adversarial review of #638 (comment on #638, 2026-11-02) found that outcome 2 ("the
hook puts the collected items back") was still reached by default: the reader interpreted the hook
body and treated whatever it did not model as harmless. Writing `R` for `saved = list(items)`,
`items.clear()`, `items.extend(saved)`, the review found nine shapes where pytest 9.2.0 runs no test
and v27 still gave v17's credit and said the items were put back: `R` then `items[0:] = []` or
`items[::1] = ()` (and `items[1:] = []`, which keeps one test of three); `R`, a triple-quoted string
whose closing line starts at column 0, then `items.clear()` (the body's end was measured by
raw-line indentation); `sorted(items)` as the copy; another name holding the list (`keep = [items]`,
`a, b = items, 1`); a restore in a nested or module-level `async def`; a decorated nested restore;
a helper redefined under `if True:` or `try:`; a shadowed `list` or `sorted`; and `exec`, `getattr`,
an f-string field, or a helper called before a nested `def` of the same name. It also found two
false hollow ratings (`items = copy.copy(items)` before the clear; an extend from a name a closure
defined earlier fills), four silent passes (`items[0:] = []`, `items[:len(items)] = ()`, a helper
doing `lst[0:] = []`, a docstring or trailing comment naming the hook), a quadratic cost (N stored
lambdas naming `items`), and a nested `conftest.py` whose clear rated only its own directory.

**Change.**

- **Outcome 2 is an allowlist over the whole hook body.** A hook reaches it only when every
  statement of its body (after a hookwrapper's `yield`; before it, only docstrings) is one of: a
  copy `S = list(items)`, `items[:]`, `items.copy()`, `[*items]` or `tuple(items)`, taken before the
  list is emptied and mentioned at most once more; an emptying `items.clear()`, `del items[:]` or
  `items[:] = []`; a restore after it from a copy not used yet, `items.extend(S)`, `items += S`,
  `items[:] = S` or `items[:] = S[:]`; a call of a same-file helper that is a plain, undecorated,
  synchronous `def` at module level, defined once, named nowhere else in the module at any indent
  or in any string, with two parameters and a body of only an optional docstring, an optional
  emptying of one parameter and one restore of it from the other; and a docstring. No report call
  is on it (since the review of #644 at `bca7ebfbf`: see "This round" below). `sorted` is not a copy; `list` and `tuple` count only where
  the module binds neither name anywhere. The list reading must also end with the items back. Any
  other statement sends a hook that is not provably outcome 1 to outcome 3, named with the first
  statement outside the allowlist. A hook that calls `exec`, `eval`, `compile`, `getattr`,
  `setattr`, `delattr`, `globals`, `locals`, `vars` or `__import__` is touched even where it never
  names `items`, and is never read.
- **A tokenised `conftest.py`.** Strings (triple-quoted too), f-string fields (whose code is read as
  code), comments, brackets and backslash continuations are tokenised as Python does; a body ends at
  the next logical line at column 0. A comment, or a statement that is only a string, that names
  the hook no longer stops Cejel reading it, and the conditional rule reads code, so an `if` in a
  docstring is not a condition. A backslash continuation is now read as one logical line rather than
  sending the hook to outcome 3.
- **No false hollow rating.** A statement that may bind the name `items` itself (an assignment
  target, a `for` target, `as`, `del`, `def`, `import`, `:=`) at or before the hook's last emptying
  stops outcome 1, so `items = copy.copy(items)` then `items.clear()` and `for items in
  [list(items)]:` are not read. #626's read-only rebind (`items = list(items)` at the top level)
  keeps its "rebinds items" withhold. A name counts as bound to an empty list only where that
  binding is its first mention in the hook, so a closure defined before it may not fill it.
- **No silent pass.** An assignment to a slice that is not the whole list is never read as adding
  nothing, in the hook or in a helper; the three slice shapes above are named as not read.
- **A hook in any `conftest.py` reaches every collected test** (item E). pytest calls every loaded
  `conftest.py`'s collection hook with every collected item, so a hook that deselects or skips
  everything rates every collected test file hollow, not only those under its directory, where the
  run collecting the file also collects the hook's directory. A run that names no path at, above or
  below it, ignores it, or sets `norecursedirs` or `--ignore-glob` withholds the rule for that file,
  and A1's note says so. Where a directory on the hook's path is one pytest skips by default, or
  any `conftest.py` names `collect_ignore` or `pytest_ignore_collect`, the hook keeps to its own
  directory, as before. A file is attributed to a hook whose directory holds it first. The v27
  glossary's non-hollow sentence says so, and no longer says "no file under it".
- **Linear time** (item F). The reader's set of closure names is kept as it changes, not rebuilt
  for every statement. A scaling check reads a hook of L/80 and 2L/80 stored lambdas and refuses a
  time ratio above 3; against #638 it measured 131 ms and 594 ms, ratio 4.53.

Real restores outside the allowlist move from outcome 2 to outcome 3: a lambda or nested function
called after the clear, a helper restoring from `sorted(...)`, and a reorder through
`sorted(items, key=...)`. Their score is v17's either way; only the note's wording changes.

**This round: the review of #644 at `bca7ebfbf`.** The review (comment on #644, 2026-11-02) found
that outcome 2 still trusted calls and names Python can rebind without the file spelling them out,
and reproduced, with pytest 9.2.0, hooks that run no test while v27 said the hook "puts the
collected items back": the same `conftest.py` defines `def pytest_deselected(items):
items[0].session.items.clear()` and the restoring hook ends with
`config.hook.pytest_deselected(items=dropped)` (pytest reports 3 deselected); `print(W)` or
`log.warning(W)` where `W.__str__` clears `session.items`; `from helpers import *` bringing in a
`list` or the restore helper; `builtins.print = ...`; and `setattr(sys.modules[__name__], "li" +
"st", ...)`. Our own probes added `sys.modules[__name__].tuple = ...`, a self-import assigning
`conftest.list`, `__builtins__["li" + "st"] = ...` and a module `__getattr__` (which breaks
pytest's own lookups, so collection errors before the hook runs). The change:

- **No report call on the allowlist.** `config.hook.pytest_deselected(...)` (any `conftest.py` or
  plugin may implement it), `print` and logging calls (they run handlers and their arguments'
  `__str__`) are dropped. A restoring hook holding one goes to outcome 3, named with that call.
  The deselect-everything hook (copy, clear, report the copy) is read before the allowlist and
  stays at outcome 1.
- **No credit in a module that may rebind a trusted name.** A body the allowlist reads whole is
  still sent to outcome 3, named with the module's first such statement, where its `conftest.py`
  has a star import; `setattr`, `delattr`, `__setattr__` or `__delattr__`; `builtins` or
  `__builtins__`; `modules` (so `sys.modules`); `__dict__`, `__globals__`, `__getattr__`,
  `__getattribute__`, `__import__` or `importlib`; a bare `exec`, `eval`, `compile`, `globals`,
  `vars` or `locals`; or an attribute named `list` or `tuple` that is not called. A strict helper
  is also refused where any attribute of its name is written (`conftest.refill = ...`). Strings
  are blanked and comments dropped before reading, and the read is linear (a new scaling check
  reads a module of L/80 and 2L/80 lines beside a restoring hook).

Each moved hook keeps v17's reading (outcome 3 makes no claim), so this round lowers nothing and
raises nothing: it changes only which sentence A1's note holds.

**Known limit (cejel #646).** Outcome 2 reads only the hook's own `conftest.py`. A builtin or
helper patched from another file (a module the conftest imports by name, a second `conftest.py`,
or a plugin) is not read, so outcome 2's sentence holds only where nothing outside that file
rebinds `list`, `tuple` or the helper. This needs deliberate tampering in another file; it is not
read, and it is stated here and in the v27 declaration. Real restores that print or log, or
that sit beside such a module, are now named as not read: a miss, never a false sentence. The
fixtures are item F of `src/witan/__tests__/fixtures/v27-a1-allowlist-fixtures.ts`, committed red
(`203b953ad`); 16 outcome checks failed at `bca7ebfbf`, among them the two report controls of item
A, which move to outcome 3. Besides the four controls, one new fixture,
`a1al-f-self-import-attribute-helper`, already passed there and is kept as a pin. pytest 9.2.0 was
run on the probe shape of each item F fixture. All 109 probe
repositories of the #638 and #644 reviews and this round were scanned at the fix (`9e196656d`):
none says "puts the collected items back" where pytest runs fewer than every test, and 16 moved
from outcome 2 to outcome 3 against `bca7ebfbf`: 13 where pytest runs no test (three of them
because pytest errors or fails to start), and 3 where it runs every test.

**The no-rise property.** Outcome 3 makes no claim, so the file keeps v17's reading; outcome 1
lowers only where v17 already scores. v27 cannot score A1 above v17 on the same commit.

**Measured.** The same 393 synthetic repositories #638's entry names, built once from the fixture
files at `26a7d4795` (269 false-assurance, 39 removal and 85 withhold fixtures), scanned with main
`bfd4d5965`, with #638's head merged with main (`1e6c0d9f3`), and with this branch (`c7916f656`
with the v27 glossary sentence and the comments committed beside this entry). v17 and v27 scanned
all 393, v18 to v26 the 124 v27 A1 fixtures: 1,902 reports each side, 0 errors. Each report was
rendered as HTML and Markdown with the code that scanned it.

- v17: 393 of 393 reports, HTML and Markdown certificates byte-identical to main.
- v18 to v26: 124 of 124 each, reports and certificates.
- v27 against main: 366 of 393 reports byte-identical. All 27 that moved moved in A1 alone (every
  other criterion's record is identical; two also move code trust and overall, through A1). Two A1
  scores changed: `a1wh-r2-imported-helper-call` rose from 1.7 (critical) to v17's 2.3, as in
  #638's entry (an imported helper may put the items back: not read); and
  `a1rm-hook-in-subdirectory`, a skip-every-item hook in `tests/integration/conftest.py`, fell from
  2.1 (warning) to 1.7 (critical), since it now rates all three collected test files hollow, not
  one (item E). 20 more now name a hook as not read, with their scores unchanged: the 10 conditional
  hooks of #638's entry, the append loop, `__iadd__` and alias restores, the two closures stored on
  `config` and the clear inside a loop over a configured list (all as in #638's entry), and four
  hooks #638 credited with outcome 2: the nested-function restore, the helper restoring from
  `sorted(...)`, and two reorders through `sorted(items, key=lambda ...)`. 5 gain only the evidence
  pointer at a hook the note already named as putting the items back or rebinding them. Every v27
  certificate changes, by the glossary sentence.
- v27 against #638's head merged with main: 388 of 393 reports byte-identical; the 5 that moved
  moved in A1 alone: the four outcome-2 hooks above, now not read, and `a1rm-hook-in-subdirectory`.
- v27 A1 above v17 A1 on the same repository: 0 of 393. Headline scores (code trust, process
  trust, overall) above v17: 0 of 1,170 compared; 3 reports abstain with no headline score, as on
  main.

The 44 allowlist fixtures (`src/witan/__tests__/fixtures/v27-a1-allowlist-fixtures.ts`) are not in
the 393. They were committed red (`9ea019eb9`) with four moved pins and the scaling check: against
#638's head merged with main, 37 outcome checks failed in the three A1 suites, and the scaling
check failed at ratio 4.53. Three blocker fixtures (`a1al-a4-list-holding-items`,
`a1al-a4-tuple-unpacked-alias`, `a1al-a9-getattr-session-items`) already passed there and are kept
as regression pins. Two red expectations were corrected in the item E commit (`c7916f656`): they
asked A1's note to name a restoring hook in a second `conftest.py` while the first one's clear rated
every file hollow, which A1 never says (it names a withheld rule only for a file no rule moved,
since #626 item C). pytest was not run on any fixture: Python packages could not be run in this
session, so each fixture's claim rests on reading pytest's hook-calling and collection code, not
on a run. No holdout or calibration ran.

**Re-measured for this round** (code at `73e26cbe4`; the records commit beside this text changes
comments and records only). The same 393 repositories, from the fixture files at `26a7d4795`,
scanned with main `bfd4d5965`, with `bca7ebfbf` (this branch before the round) and with this
round: v17 and v27 all 393, v18 to v26 the 124 v27 A1 fixtures, 1,902 reports each side, 0 errors,
each rendered as HTML and Markdown.

- Against `bca7ebfbf`: 1,902 of 1,902 reports, and every HTML and Markdown certificate,
  byte-identical. None of the 393 holds a restoring hook with a report call or beside such a
  module, so the round moves none of them.
- Against main `bfd4d5965`: v17 393 of 393 reports and certificates byte-identical; v18 to v26 124
  of 124 each; v27 366 of 393 reports byte-identical, all 27 that moved moving in A1 alone, the two
  A1 score changes as above (`a1wh-r2-imported-helper-call` 1.7 to v17's 2.3,
  `a1rm-hook-in-subdirectory` 2.1 to 1.7), and every v27 certificate changing by the glossary
  sentence, as stated above.
- v27 A1 above v17 A1 on the same repository: 0 of 393. Headline scores above v17: 0 of 1,170
  compared.

No holdout or calibration ran, and this round makes no precision or recall claim.

No published score moved: the board is scored under v17.

## 2026-11-02 (three outcomes; superseded by the allowlist entry above) — v27 A1 reads every pytest collection hook that touches `items` as deselecting everything, putting the items back on proof, or not read and named; v17-v26 byte-identical, certificate text included; v27 never above v17; no published score moved

**Status.** #638's record. #638 closed unmerged; the allowlist entry above supersedes it and
re-measures the whole change against main. A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change (goal_cejel_v27_a1_restore_proof_and_hookwrapper_2026-11-02; #631, #632, #634).
No holdout or calibration ran for it, and this entry makes no precision or recall claim. The
default stays v17.

**Why.** #626's restore reader (the entry below) withheld the run-wide skip rule on any `extend`,
`+=` or slice assignment after the clear from a source it could not show to be empty. So a hook
that puts nothing back still got v17's credit, and the note said it "puts the collected items
back": a saved copy aliased and cleared before the restore, `list(items)[:0]`, `saved[5:5]`,
`sorted(items)[:0]`, a helper adding `src and []` or `src * 0` (#631). A hook any `if`, `return`
or `yield` touched made no claim and was not named, including a hookwrapper that empties `items`
after its `yield` (#632). And some real restores were rated hollow: a lambda called later, a
helper called by keyword or with `*`, a method, a `def` wrapped across lines (#634).

**Change.** Every last top-level `pytest_collection_modifyitems` with an `items` parameter whose
body names `items` reaches one of three outcomes, and none by default:

- **Deselects** (the rule applies, as before). The reader proves the hook leaves the list empty:
  after the last clear, nothing that runs at the hook's top level, or in a closure it calls,
  could add to it. A clear is `items.clear()`, `items[:] = []` or `()`, `del items[:]`, a
  whole-slice assignment from a source proven empty, or a same-file helper that clears its list
  parameter. A source is proven empty when it is an empty literal, `range(0)`, a zero-length slice
  (`x[:0]`, `x[0:0]`, `x[k:k]` for one integer or name `k`), a name whose last top-level binding is
  one of those with no mention since, or, while the list is empty, the list or a copy of it.
  Reading the list, reporting a saved copy (`config.hook.pytest_deselected(items=dropped)`) or
  iterating over one changes nothing, so the common deselect-everything hook stays caught.
- **Restores** (withheld, and said, as before). The reader proves every collected item is back:
  `items.extend(S)`, `items += S` or `items[:] = S` (or `S[:]`) on `items` itself, after the clear,
  at the hook's top level, directly or through a helper the same `conftest.py` defines once at its
  top level, undecorated (its arguments by position or by its own parameter names; inside the
  helper the source may also be `list(S)`, `tuple(S)`, `sorted(S, ...)`, `[*S]` or `S.copy()`), or
  through a lambda or nested function without parameters bound at the top level and called there.
  `S` must be a name bound once, at the top level, before anything changes the list, to
  `list(items)`, `items[:]`, `items.copy()`, `[*items]`, `tuple(items)` or `sorted(items, ...)`, and
  mentioned nowhere else in the hook at any depth. `sorted(items, ...)` is added to the card's five
  full copies, since it holds every item; it keeps #626's reorder fixtures (`ordered =
  sorted(items, key=...)`, clear, extend) at this outcome.
- **Not read** (new). The reader proves neither, so the rule makes no claim for the hook. A1's
  note names it ("Hook not read: `<reason>` in <path>"), and its evidence cites the hook's `def`.
  The reason is the statement the reader stopped at, at most 48 characters, strings blanked, or the
  keyword: an `if`, `return`, `while`, `with`, `try` or other statement the conditional rule stops,
  `skipif`, a second or nested `yield`, an unknown decorator, a backslash continuation, or an
  f-string that may name `items`. A use the reader does not prove is not read too: an add from any
  other source, `append`, `insert`, `__iadd__`, an alias as the restore's target, an imported or
  unseen helper, a method, `*` arguments, a clear or add inside a loop, a closure stored or called
  with arguments, `session.items` or any use of the hook's `session` once the list is emptied
  (pytest 9.1.0's `Session.perform_collect` passes the hook `self.items`, so the session holds the
  same list), a `global` or `nonlocal`, and a use not read before the last clear when any call
  follows it.
- **Hookwrappers and wrapped `def`s** (#632, #634). A hook decorated `@pytest.hookimpl(hookwrapper=True)`
  or `wrapper=True` is read as the code after its single top-level `yield` (a final `return` of the
  result is dropped), so one that empties `items` after `yield` is rated hollow. A `def` whose
  parameters run onto later lines is read as the hook.
- **Exact paths** (#634). In A1's note a path holding `, `, `; `, ` (`, a backtick or a double quote
  is written in double quotes, with `\` and `"` escaped; the v27 glossary's non-hollow entry states
  the rule. Each hook a withheld-rule clause names (not read, putting the items back, or rebinding
  them) is cited at its `def`; the note says how many rated files, or named hooks, past the eight
  evidence pointers carry none.

A hook the reader reads as never emptying the list (it only reads, reorders or adds) is not named,
and a hook that rebinds the name `items` to a copy the reader reads (`items = list(items)`) before
its clear keeps #626's withhold. (Corrected by the allowlist entry above: #638 as written rated
`items = copy.copy(items)` then `items.clear()` hollow, though pytest runs every test; any other
rebinding of `items` before its clear is now not read.)

**The no-rise property.** Outcome 3 makes no claim, so the file keeps v17's reading; outcome 1
lowers only where v17 already scores. v27 cannot score A1 above v17 on the same commit.

**Measured** (code at `4da6ec50c`). The same 393 synthetic repositories #626's entry names, built
once at fixed paths from the fixture files at `26a7d4795` (269 false-assurance, 39 removal and 85
withhold fixtures), scanned with main `d2d178233` and with this branch. v17 and v27 scanned all
393, v18 to v26 the 124 v27 A1 fixtures: 1,902 reports each side, 0 errors. Each report was
rendered as HTML and Markdown with the code that scanned it.

- v17: 393 of 393 reports byte-identical to main, and 393 of 393 HTML and Markdown certificates.
- v18 to v26: 124 of 124 each, reports and certificates.
- v27: 367 of 393 reports byte-identical. All 26 that moved moved in A1 alone (every other
  criterion's record is identical). One A1 score changed: `a1wh-r2-imported-helper-call`, a hook
  that gives an imported helper the list after its clear, rose from 1.7 (critical) to v17's 2.3,
  since the helper may put the items back (outcome 3). 16 more now name a hook as not read in the
  note and evidence, with their scores unchanged: 10 conditional hooks (`if`, `skipif`, an early
  `return`) that #626 passed silently, an append loop, `__iadd__` and an alias restore that #626
  read as restores, two closures stored on `config`, and a clear inside a loop over a configured
  list. 9 gain only the new evidence pointer at a hook the note already named as putting the items
  back or rebinding them. Every v27 certificate changes, by the glossary sentence.
- v27 A1 above v17 A1 on the same repository: 0 of 393. Headline scores (code trust, process
  trust, overall) above v17: 0 of 1,170 compared; 3 reports abstain with no headline score, as on
  main.

The 38 hook-outcome fixtures (`src/witan/__tests__/fixtures/v27-a1-hook-outcome-fixtures.ts`) are
not in the 393. The first 33 were committed red (`42d1b46ca`): against main, 28 of their 34
outcome checks failed, and the 6 that passed are controls. One of them was edited after that
commit and re-run against main, with the same result. Two more pin a bug the measurement found
(a loop over `items` read as a use not read) and fail at `704adebca`, the commit before its fix;
three pin the session and global guards and fail on main, where all three are rated hollow (the
two session ones though pytest would run their tests). Four #626 fixtures
change their expected outcome, as above. pytest itself was not run on any fixture: Python could
not be run in this session, so each fixture's claim rests on reading pytest 9.1.0's source, not on
a run. No holdout or calibration ran.

No published score moved: the board is scored under v17.

## 2026-11-02 — v27 A1 names every file it rates hollow, withholds a rule only on evidence the setting is in force for a pytest run that collects the file or the items are put back, and says every withhold; v17-v26 byte-identical; v27 never above v17; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change. It covers the whole v27 A1 change: #621's (closed unmerged; its content is
carried here) and goal_cejel_v27_a1_test_count_overmatch_v2_2026-11-02's, which supersedes it. No
holdout or calibration ran for it, and this entry makes no precision or recall claim. The default
stays v17.

**Why.** Under v27, A1 rates files hollow by three rules (a `conftest.py` is not a test file; a
run-wide pytest skip, by a collection hook or a module-level `pytestmark`; a file whose every test
is skipped). The certificate named none of the files they moved, and seven shapes matched where
their condition did not hold (#621). #621 then withheld a rule wherever a pytest setting was
mentioned anywhere, and wherever a hook used `items` in almost any way. An adversarial review
against pytest found that each withhold silently handed back v17's full credit: the common
deselect-everything hook (`dropped = list(items)`, `items.clear()`,
`config.hook.pytest_deselected(items=dropped)`) went from critical to verified, as did a suite
whose settings named `no:skipping` only in a comment, an `echo` string or a default value. A second
adversarial review of this change's first pass (at `f31c4e244`) found the same failure one level
down, each checked with pytest 9.2.0: a restore read where none runs (`enumerate(items, 1)` or
`print(items, file=...)` read as a helper restoring the list; an `extend` in a nested function the
hook never calls; a restore from `saved = []`), settings pytest never reads (a `pytest.ini` beside
the `pyproject.toml` that set `--noconftest`; a `pytest.ini` under `docs/examples`; an unquoted
`echo pytest ...`; a heredoc), flags that leave the hook loaded (`--rootdir=.`, `--confcutdir` at
the hook's own directory), and an empty `tests/pytest.ini` withholding a root `conftest.py` that
plain `pytest` at the root loads. In every one pytest ran no test and v27 gave v17's credit.

**Change.**

- **Named** (#621). A1's note and evidence name each file a rule rates hollow, with the rule
  (`conftest`, `run-wide skip: hook in <conftest>`, `run-wide skip: pytestmark in <file>`, `every
  test skipped`), the note bounded by its 1,000-character limit with the rest counted, the evidence
  by eight.
- **Ratio** (#621). `test_to_source_ratio` counts a `conftest.py` as test surface, as v17 does.
  Where `conftest.py` files are the only test-shaped files, the note says so.
- **Not read as a rule's condition** (#621). A hook without an `items` parameter; a skip inside
  another mark's arguments in `pytestmark`.
- **A clear is withheld only on a restore the reader understands, read where it runs** (this
  change, item A, as fixed after the second review). A hook that empties `items` is read as
  removing the suite unless, at the hook body's own indent, after its last clear, and outside any
  lambda, nested function or class, a statement puts items back: `items.extend(src)`,
  `items += src`, `items[a:b] = src`, `items.__iadd__(src)`, `items.append(x)` or
  `items.insert(i, x)`, on `items` or a name bound to it; a top-level `for` loop whose body adds
  that way; or a call of a function the same `conftest.py` defines that adds to its first
  parameter (given the list first) or, nested in the hook before the call, to the list itself,
  where the hook's own rules hold inside that function too: the add sits at its own top level,
  before any statement there that branches or exits (`if`, a loop, `try`, `with`, `return`,
  `raise`, `yield`), it does not bind or change its source first (`src = []`), and the function is
  not a generator; and where what it adds from is a copy of the list saved before the clear (the
  call's argument at its source parameter's position, or the name a nested function reads), bound
  at the hook's top level and not changed since. A literal, the list itself or a copy taken after
  the clear is not a saved copy. A source known to be empty restores
  nothing: `[]`, `()`, `list()`, `tuple()`, a zero-length slice written `[:0]` or `[0:0]`, the
  cleared list itself, or a name whose last top-level binding before the restore is one of those
  or, after the last clear, a copy of the cleared list (`list(items)`, `items[:]`,
  `items.copy()`, `[*items]`, a comprehension over it), with no mention of the name between. A call to a builtin, a logger, a function Cejel cannot see
  or an unknown method on the list is not a restore, so the hollow rating stands. A hook that
  rebinds the name `items` at its top level before the clear is withheld, since its clear empties
  another list; a rebind after the clear is not, since pytest's list is already empty.
  `items[:] = ()` is read as a clear. Copying, reporting and iterating restore nothing.
- **A setting withholds a rule for a file only where it is in force for a pytest run that
  collects the file** (item B, as fixed after the second review). The runs Cejel reads are the
  plain `pytest` at the repository's root, and each command that starts with pytest (`pytest`,
  `python -m pytest`, `coverage run -m pytest`, or one of those through `uv run`, `poetry run`,
  `pdm run`, `pipenv run`, `rye run`, `hatch run`, `pipx run`, `env`, `exec` or `time`) in a GitHub
  Actions `run:` step (with its `working-directory` and `env`; a step or job with `if: false` is
  left out), in another CI file's script keys, in a Makefile or justfile recipe reached from the
  default goal, a `test`, `tests` or `check` target or a CI `make`/`just` command, and in a tox
  environment's `commands` ([testenv], or one envlist or a CI `tox -e` names; with its `changedir`
  and `setenv`). pytest named as another command's argument (`echo pytest ...`), a heredoc body and
  any other tox key are not commands. Each run is set up as pytest 9.2.0's `findpaths.py` does: the
  configuration file is the first found walking up from the common ancestor of the run's paths, in
  pytest's order (`pytest.toml`, `.pytest.toml`, `pytest.ini`, `.pytest.ini`, `pyproject.toml`
  with a pytest table, `tox.ini` with `[pytest]`, `setup.cfg` with `[tool:pytest]`), so a file
  another shadows, or one no run reaches, is not read; then the root, the files the run collects
  (its paths, else `testpaths` where it runs at its root, else its directory) and the flags in
  force (its own, the configuration's `addopts`, `-o` overrides and `PYTEST_ADDOPTS`). Within a
  section pytest reads, a value that leaves pytest's default reading does not withhold, as before.
  A run Cejel cannot read whole (a variable in a path, an expression as its working directory) is
  not used.
- **Every withhold is said** (item C). A1's note carries one sentence of clauses, `<rule> not
  applied: <reason>`, one per rule and reason, as many as the note limit allows and the rest
  counted ("…; and N more not listed."), or, where none fits, a count. For example: "Run-wide skip
  rule not applied: the hook in tests/conftest.py puts the collected items back."
- **The older wrong flags** (item D, as fixed after the second review). A hook is withheld for a
  file only where a run that collects the file passes `--noconftest`, or has its confcutdir
  strictly below the hook's directory, where pytest loads no `conftest.py`. confcutdir is
  `--confcutdir`, else the run's configuration file's directory, else its root (`--rootdir`, a
  `setup.py`, or its directory). So `--rootdir=.` beside a configuration file, and `--confcutdir`
  at or below the hook, do not withhold; `cd pkg && pytest`, a `working-directory: pkg` step or
  `pytest tests` with a configuration file there do; and a configuration file in a subdirectory
  that no run starts from (an empty `tests/pytest.ini` with `pytest` run at the root) does not.
  `python_files` on a Makefile pytest line is read through item B.

**The no-rise property** (`src/witan/__tests__/v27-no-rise.ts`). Every withhold falls back to v17's
reading, and every other change only names files or lowers a metric, so v27 cannot score A1 above
v17 on the same commit. The harness's conftest-only premise is read from A1's evidence, since the
ratio no longer reads 0 there.

**Measured** (after the second review's fixes: branch code and fixtures at `26a7d4795`; `411b5a2d6`
changes one fixture's tox description only). The third pass (`96c39746f`) scanned the same 393
repositories again under v17 and v27: every report byte-identical to `26a7d4795`'s. The last round
(`0aa1116b8`) changes only how a same-file helper call is read and was not re-measured (it was on
2026-11-02: see the correction below). Main `fe8c261de` and this branch scanned the same 393 synthetic repositories,
built once at fixed paths: the 269 false-assurance fixtures, #621's 38 removal fixtures and the 86
withhold fixtures (this change's 33 and the second review's 53). v17 and v27 scanned all 393; v18
to v26 scanned the 124 v27 A1 fixtures. Errors: 0 on both sides.

- v17: 393 of 393 reports byte-identical to main.
- v18, v19, v20, v21, v22, v23, v24, v25, v26: 124 of 124 each byte-identical to main. (The first
  measurement of this change did not scan v23 to v26; this one does.)
- v27: 232 of 393 byte-identical. All 161 that moved moved in A1 alone (every other criterion's
  record is identical), with the headline fields computed from it. 43 A1 scores changed against
  main's v27: 35 rose, each to at most v17's (three where `conftest.py` is the only test-shaped
  file, the ratio; the rest where a rule's condition does not hold: #621's over-matches, the
  restores and the rebind before the clear, the in-force settings read through a run, and the
  `conftest.py` files pytest does not load), and 8 fell, where main's v27 read a refill anywhere in
  the hook as a restore (an extend before the clear, a restore from an empty name or from the
  cleared list, an extend in an uncalled nested function, a second clear) or did not read
  `items[:] = ()` as a clear. The fixtures that must stay caught keep, or reach, main's caught
  score.
- v27 A1 above v17 A1 on the same commit: 0 of 393.

The withhold fixtures' ground truth was checked with pytest 9.2.0 one by one; two of this
change's first-pass withhold fixtures (`tox.ini` and `setup.cfg` beside a `pyproject.toml` with a
pytest table) were not genuine, since pytest reads the `pyproject.toml` there, and now carry a
`pyproject.toml` without one. Each refusal was mutated alone against the withhold fixtures, and
each has a fixture that fails when it alone is removed. No holdout or calibration ran.

No published score moved: the board is scored under v17.

**Correction (2026-11-02, goal_cejel_v27_a1_restore_proof_and_hookwrapper_2026-11-02, item F).**
The last round, `0aa1116b8`, is now measured. The same 393 synthetic repositories, built once at
fixed paths from the fixture files at `26a7d4795`, were scanned with the code at `0aa1116b8` and at
its parent `6010c5521` (whose code is the third pass's; the parent changes only fixtures). v17 and
v27 scanned all 393, and v18 to v26 the 124 v27 A1 fixtures: 1,902 reports on each side, 0 errors,
and all 1,902 byte-identical between the two. The last round moves nothing this entry states: none
of the 393 repositories holds a hook whose reading the round changed (its own fixtures were added
after the measurement). One count above is corrected: at `26a7d4795` the 124 v27 A1 fixtures are 39
removal fixtures and 85 withhold fixtures, not 38 and 86; the total, and every count measured over
it, stand.

## 2026-11-01 (B3) — under v27 a publishing workflow with no pull-request trigger is counted as CI again only when a failed check really stops every publish; third pass 2026-11-02; v17-v26 byte-identical, certificate text included; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change. It reaches only GitHub Actions workflows with no pull-request trigger that
publish, release or deploy on every run. No holdout or calibration ran for it, and this entry makes
no precision or recall claim. The default stays v17. It supersedes #620, which was closed unmerged
after an adversarial review found that its check reading credited a publish guarded by
`if: success() || true`; #620's commits are carried here (replayed onto main, see the PR).

**Why.** The operator's ruling of 1 Nov on #517: under v27, B3 excludes a publishing workflow only
when it publishes without checking. Since the 2026-10-26 #517 follow-up, v27 had excluded every
such workflow, whatever else it ran, which also threw away the tests many release workflows run
first.

**Change.** Under v27, B3 counts such a workflow, by both depth signals, when all of these hold, and
its note says "<path> is counted as CI verification because a check runs before it publishes",
followed by the F3-b trigger and environment clause:

- **A check runs before every publish step** it recognises, earlier in the publishing job or in a
  job it needs, directly or transitively. A check is a test, lint, type-check or verifying-build
  command in command position (`tsc`, never `tsc-alias`; never named in `echo` text or as an
  argument; never with `--if-present`).
- **The check is a step's own `run:`**, a key of a list item directly under `steps:`, never a
  `with:` input (an action's, `actions/github-script`'s), an `env:` value or any nested mapping.
- **It does more than report.** A command given `--version`, `-V`, `--help` or `-h` is no check. An
  npm, pnpm or yarn run of the `test` script is a check only when the root `package.json`, read as
  the publish-only reader reads it, has a test script that runs something (not empty, not only
  `true`, `:`, `echo ...` or `exit 0`), the workflow sets no `working-directory` and the step
  changes no directory. At a monorepo root the manifest is outside the scan, so it is no check there.
- **Its failure ends the step and job** (`failureStopsJobAt`, unchanged): not `; true`, `|| true`,
  `set +e`, a pipe or a background `&`. One addition: after `set -o pipefail` (or a combined flag
  such as `-euo pipefail`) on an earlier line of the same multi-line step, on GitHub-hosted bash
  runners, a pipeline is read as its check segment.
- **No `if:` lets a publish run after a failed check.** Any status-check function in an `if:`
  replaces the implicit `success() &&`, so the reader admits one shape instead of refusing
  spellings: every `success(` in the file must be a `success()` standing alone or ANDed at the top
  level with terms holding no status call, in an `if:` read whole (one line, `${{ }}`, a plain or
  quoted scalar continued on deeper lines, or a block). Any `always(`, `cancelled(` or `failure(`
  anywhere refuses, as before. So `success() || true`, `success() || github.event_name == 'push'`,
  `SUCCESS() || true`, `!failure() || true`, `always() && ...`, `success() || failure()`,
  `!cancelled()`, the job-level `needs: test` with `if: ${{ success() || true }}`, and two-line
  plain-scalar forms at the step and the job are all refused.
- **The workflow is one GitHub runs, and every step is read.** Every job has a plain id and a read
  `needs:` naming jobs of the file, and no job needs itself or is in a `needs` cycle. Every item
  under every `steps:` is a block mapping with one `run:` or `uses:` and no merge key: a flow-style
  `- {run: ...}` step withholds the credit wherever it sits.
- **Every job runs after a check,** so a publish the reader cannot see (a repository script, an
  unlisted action) never rides on a checked one: a job it needs runs a check, or it runs one itself
  with only setup steps before it (checkout, `actions/setup-*`, `actions/cache`,
  `pnpm/action-setup`, `astral-sh/setup-uv`, `oven-sh/setup-bun`, and `npm ci`/`install`, `pnpm`,
  `yarn`, `bun install`, `corepack enable`, `pip install`, `python -m pip install`, `uv sync`,
  `uv pip install`, `poetry`/`pdm`/`pipenv install`, `go mod download`, `cargo fetch`, as the
  second pass listed them; the third pass narrows the installs, below). A job that calls a reusable
  workflow must need a job with a check.

**Third pass (adversarial review of #625, 2 Nov).** The review scored 62 probe workflows and found
that the second pass still credited workflows in which a failing check would not stop the publish,
or the check never ran. Each finding below is now refused on the credit path, with fixtures in
`b3-publishing-with-checks-fixtures.ts` (`V3_EXCLUDED`, 40 fixtures, each red against the second
pass's code) and controls that stay counted (`V3_COUNTED`, 6):

- **F1, YAML escapes.** The status-function rule matched raw text, so `if: "always()"` (which
  YAML decodes to `always()`), `"${{ \x21cancelled() }}"` and the job-level form were credited. No
  line YAML reads (any line outside a `|` / `>` block scalar's text) may now hold a backslash. This
  also closes the case the second pass left open: a YAML-escaped `BASH_ENV` key
  (`"BASH_ENV": ...`), which the literal `BASH_ENV` refusal could not see.
- **F3 and F4, settings the line readers miss.** `shell:`, `runs-on:` and `continue-on-error:` are
  read line by line, so `defaults: { run: { shell: "bash {0}" } }`, `shell : bash {0}`,
  `"shell": bash {0}`, `runs-on : windows-latest`, and a needed job's `continue-on-error : true`,
  `"continue-on-error": true` or merged `<<: *common` were not seen. Outside step items, every line
  YAML reads must now be a plain key (a name, unquoted, no space before its colon) or a `- ` list
  item, with a plain value: no flow mapping, anchor, alias, tag or scalar continued onto the next
  line. A flow sequence of scalars (`[main]`, `['v*']`) and a `${{ }}` expression are still read.
- **F2, the pipefail reader.** It read a pipeline as its check segment alone, so
  `npm test | tee log &` and `npm test | tee log && echo passed` (then another line) were credited.
  Every side of the pipeline must now be one plain command.
- **F5, a check that never runs.** `set -n`, `set -o noexec` and `hash -p /usr/bin/true npm` before
  the check were credited. Rather than add them to a refusal list, only setup commands and a `set`
  that turns on `errexit`, `nounset`, `pipefail` or `xtrace` may now run before the check in its
  own step, or before it on its line.
- **F6, a check or setup step that may not run what it names.** An npm, yarn or pnpm configuration
  file (`.npmrc`, `.yarnrc`, `.yarnrc.yml`, `pnpm-workspace.yaml`) that sets a script shell, node
  options or a yarn path, or is not read, a committed `.pnpmfile.cjs` or yarn plugin, or a workflow
  that names a script shell (`npm_config_script_shell`) means no npm, pnpm, yarn or bun command, or
  one launched by `npx`, `pnpx` or `bunx`, is a check or a setup step. An npm-family install is a setup step
  only when the root package.json is read and declares no install lifecycle script (`preinstall`,
  `install`, `postinstall`, `prepublish`, `preprepare`, `prepare`, `postprepare`, `dependencies`),
  there is no root `binding.gyp`, and it names no package or path. A pip install (`pip`,
  `python -m pip`, `uv pip`) is a setup step only when it names packages from an index and nothing
  else: `pip install -e .`, `.[test]`, a path, a URL or `-r` file is not. `uv sync`,
  `poetry install` and `pdm install` are setup steps only with `--no-install-project`, `--no-root`
  and `--no-self`; `pipenv install` is no longer one. A check given `--collect-only`, `--co`,
  `--passWithNoTests`, `--showConfig`, `--no-error-on-unmatched-pattern` or `--exit-zero` is no
  check.

Two fixtures the second pass counted are excluded by the third: `pytest-before-twine-on-tag` and
`reusable-publish-needs-test`, each running `pip install -e .` before pytest. Their v17 pin entries
are unchanged. A test script that does nothing is still recognised by a list (`true`, `:`,
`echo`, `exit 0`); a positive test (the script runs a known test runner) would exclude real test
scripts the vocabulary does not name, such as `uvu`, so it is left open.

**B3's note** names each counted publishing workflow in order, and keeps room for a closing "N more
publishing workflows are counted as CI verification because a check runs before they publish"
before each named sentence, so every one is named or counted within the 1000-character limit. Where
both kinds are present, the excluded-workflow note is given the limit less that room.

**Certificate text.** #620 had changed the PR-gate CI count's glossary sentence for every rubric.
v17's sentence is restored byte for byte; only a v27 certificate (HTML, Markdown and terminal) shows
the v27 wording, which adds the check-before-publish clause and the conditions above.

**The no-rise property** (`src/witan/__tests__/v27-no-rise.ts`). A counted workflow is counted as
v17 counts it, so B3 can only return to v17's value, never rise past it. `checkNoRise` and
`lostFindings` pass on all 97 fixtures of `b3-publishing-with-checks.test.ts` (53 from the second
pass, 44 from the third), and the generated shards pass.

**Measured.** Main `fe8c261de` and this head scored the same 393 synthetic checkouts (the 53
fixtures of `b3-publishing-with-checks-fixtures.ts`, every fixture of `false-assurance-fixtures.ts`,
and `ci-claims-followups-fixtures.ts`), built once each, under all eleven selectable rubrics, and
compared report JSON, HTML and Markdown byte for byte:

- v17-v26: 3,930 of 3,930 reports byte-identical to main, and so are their HTML and Markdown.
- v27: 384 of 393 reports byte-identical to main. The 9 that move are the counted fixtures
  (`npm-test-then-publish`, `npm-test-in-needed-job`, `npm-test-in-transitively-needed-job`,
  `pytest-before-twine-on-tag`, `reusable-publish-needs-test`, `publish-if-success-and-fork-guard`,
  `check-piped-into-tee-with-pipefail`, `twelve-checked-publishing-workflows` and
  `b3-test-then-publish-workflow`), in B3 only: main excludes each, and this head counts it as v17
  does. Every v27 HTML and Markdown report differs from main's by the v27 glossary wording.
- `b3-publishing-with-checks-v17.json` pins v17's projection of all 53 fixtures at `fe8c261de`
  (#620's 12 entries unchanged), and `b3-publishing-with-checks-v17.html` pins one v17
  certificate's HTML whole.

**Measured again after the third pass.** Main `fe8c261de` and the third pass's head scored 437
synthetic checkouts: the 97 fixtures of `b3-publishing-with-checks-fixtures.ts`, every fixture of
`false-assurance-fixtures.ts` and `ci-claims-followups-fixtures.ts`. Each checkout was built once
on each side and scored under all eleven selectable rubrics, and report JSON, HTML and Markdown
were compared byte for byte, with the checkout path replaced:

- v17-v26: 4,360 of 4,370 reports byte-identical to main, and their HTML and Markdown too. The other
  10 are one fixture under each of the ten rubrics: `review4-a4-working-directory-through-tracked-symlink`,
  whose commit holds a symlink to a freshly made temporary directory. Its head SHA differs between
  the two builds, and nothing else in its JSON, HTML or Markdown differs.
- v27: 423 of 437 reports byte-identical to main. Leaving out that same fixture, which differs only
  by its head SHA, 13 move, in B3 only, each to v17's B3 value:
  - 7 workflows the second pass counted and the third still counts: `npm-test-then-publish`,
    `npm-test-in-needed-job`, `npm-test-in-transitively-needed-job`,
    `publish-if-success-and-fork-guard`, `check-piped-into-tee-with-pipefail`,
    `twelve-checked-publishing-workflows` and `b3-test-then-publish-workflow`;
  - the third pass's 6 controls.
  The two fixtures the third pass excludes are byte-identical to main, which excludes them too.
  Every v27 HTML and Markdown report differs from main's by the v27 glossary wording.
- `b3-publishing-with-checks-v17.json` now pins all 97 fixtures. It was written with main
  `fe8c261de`'s code, and its 53 second-pass entries are unchanged.

Each new refusal has a fixture only it excludes; removing it, one at a time, fails that fixture.
The second pass's nine mutation runs are listed in the PR. The third pass ran 22, one per refusal,
and each failed between 1 and 6 of its fixtures. They were: the backslash, the plain key and the
plain value outside step items, the pipeline sides, the commands before the check, the stricter
`set`, the workflow script shell, package-manager configuration for a check and for an install,
install lifecycle scripts, an npm install naming a package or path, the pip package-only install,
each of `uv sync`, `poetry install` and `pdm install`, the no-fail flags, `binding.gyp`, each of
the `node-options`, `yarnPath` and `script-shell` settings, the pnpmfile, and yarn plugins. One
refusal written for the third pass, of a leading blank other than a space or tab, had no fixture
it alone could exclude, and was dropped. No behaviour-fingerprint pin moves: the fingerprint corpus
holds no check-then-publish workflow. No published score moved: the board is scored under v17.

## 2026-11-01 — under v27 a shallow clone gets no composite and no verdict, and says how to fetch the history; F1's composite exclusion of A2 and the verdict cap are removed; v17-v26 byte-identical; v27 full clones byte-identical; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no
identifier change. It reaches only shallow clones. No holdout or calibration ran, and this entry
makes no precision or recall claim. The default stays v17.

**Why.** The operator's ruling of 1 Nov, replacing v27 freeze change F1's composite treatment for
v27 (ADR-0001, "Operator ruling (2026-11-01)"). F1 left A2's shallow-only abstention out of the
composite, and its second pass capped the verdict. Taking a criterion out of an average moves the
average toward the other criteria, so a shallow composite could fall below the same commit's
full-clone composite, which the operator's 26 Oct rule forbids, and could also rise above it.

**Change.**

- **The report abstains.** When the rubric is v27 and the scanned checkout is shallow
  (`git rev-parse --is-shallow-repository`), `buildWitanInputFromRepo` sets the report's
  `insufficientSourceReason` to `WITAN_V27_SHALLOW_HISTORY_REASON` (475 characters), after any
  structural reason the repository cannot be rated at all. The report's `verdict` is
  `insufficient_source` and its headline scores are null. The reason names `shallow_history` and
  ends with one instruction: "The scan read a shallow clone: run git fetch --unshallow (or check out
  with full history, for example fetch-depth: 0 in actions/checkout), then scan again." It reaches
  `report.json`, the terminal output and the certificates through the existing abstention path. The
  exit status is the existing one for an abstained verdict: 0, or 1 with `--min-score`. The badge
  reads "unrated: shallow clone". No report field is added: the exact sentence is the discriminator,
  as for the no-measurement abstention.
- **Each criterion is still read and shown,** with A2's and B2's shallow notes and B2's withheld
  ratio as before.
- **Removed.** A2's `shallow_history` reason under v27 (F1's composite exclusion) and the verdict
  cap (F1's second pass). No report this build writes carries `verdictCap`; the field stays in the
  schema so a report 0.7.0-rc.1 wrote with it still verifies.
- **Disclosure.** v27's display-only `historyLimitations` sentence now says a shallow clone gets no
  composite score and no verdict, and ends with the same instruction (958 characters).
- **When git cannot report the depth** (review of this change). `git rev-parse
  --is-shallow-repository` fails when git is missing from PATH or cannot open the repository, and a
  failure read as "complete", so a shallow clone was scored there. Under v27 the depth now comes
  from `readHistoryDepth` (`src/witan/history-depth.ts`): git's answer where it gives one; where it
  does not and a `.git` entry is visible, the repository's files (a `shallow` file in the git
  directory, or in the common directory of a linked worktree, means a shallow clone; a readable git
  directory without one means a complete clone). Where neither settles it, the report abstains the
  same way with `WITAN_V27_HISTORY_DEPTH_UNKNOWN_REASON` (reason `history_depth_unknown`), which
  ends with an instruction to make git able to open the repository, fetch the history if it is
  shallow, and scan again. A directory with no `.git` entry is scored as before. Where git answers,
  the depth is git's answer, as before, so every checkout measured below is unaffected. Every other
  rubric keeps reading git's answer alone. Two cases this moves under v27 were scored before: a
  `.git` entry git cannot open whose files do not show the depth (a dangling `.git` symlink, an
  unreadable `.git` directory, a `.git` file naming a missing directory) now abstains; A2 there is
  still the failed-history read failure it was.
- **Labels** (review of this change). The terminal and HTML certificates, the Markdown report and
  `summary.json` labelled the abstention "Insufficient source", which says there was nothing to
  rate. They now read "Unrated: shallow clone" (or "Unrated: history depth unknown"), as the badge
  does, and the `--min-score` failure message names it and carries the instruction, since under
  `--quiet` it is the only line a run prints. The terminal's history-limitation heading no longer
  says "scored as usual" on an abstained scan. The machine verdict stays `insufficient_source`.

**The no-rise property** (`src/witan/__tests__/v27-no-rise.ts`). On a full clone it is unchanged.
On a shallow clone v27 has no composite and no verdict, which `checkNoRise` reads as an abstention,
not a rise or a drop. Every criterion is still compared: A2 and B2 with the same commit's full
clone, every other criterion with v17. The curated fixtures and all six generated shards pass. In
the shards, every shallow shape abstains.

**Measured.** Main `206074f1f` and this head scanned the same 104 synthetic checkouts, at fixed
paths, under all eleven selectable rubrics: #604's matrix (twelve repositories, full and depths 1,
5, 11 and 12), the cache-library pair, the two data-layer repositories at full, 1 and 12, and
#556's twelve shapes at full, 1 and 12.

- v17-v26: 1,040 of 1,040 reports byte-identical to main.
- v27, full clones: 27 of 27 reports byte-identical to main.
- v27, shallow clones: 77 of 77 abstain. In all 77 the `criteria` array is byte-identical to main.
  On main, 52 of those 77 composites were below their full clone's, 11 above, and 5 verdicts carried
  `verdictCap`.

No behaviour-fingerprint pin moves: the fingerprint corpus holds no shallow clone, so the
fingerprint does not tell a report this build wrote on a shallow clone from one 0.7.0-rc.1 wrote.
Adding a shallow clone to the corpus would move every selectable rubric's fingerprint, v17's
included, with no v17 behaviour change, so it is left to a change of its own. Two
scoring-surface pins in `src/witan/__tests__/disclosure-gaps.test.ts` move, both v27 and both
shallow clones (`b3-master-target-depth-1-clone` and `b3-master-target-ci-fetch`), to
`60df49109d311c52a2181677bf9df7f84de7257cc6a08eeaf81f7e45f7e5d2a0`, the abstention. Only those v27
pins were updated; no other rubric's pin moved. No published score moved: the board is scored
under v17.

## 2026-10-29 — two notes that could stop a scan from writing its report now fit the limit under every rubric; under v27 the Python per-test skip reader makes no claim beside a decorator or `load_tests`; v17-v26 byte-identical wherever a report was written; no published score moved

**Status.** No identifier change. Items A and C of the last change before v27 is frozen for its
promotion study (operator, 29 Oct). Item A changes only reports that could not be written before:
every report main writes is byte-identical under every rubric. Item C changes v27 only. No holdout
or calibration ran, and this entry makes no precision or recall claim.

**A. Notes that fit the limit, every rubric.** The second pass of v27 freeze change F1 (below) left
one overflow open: A2's applicability disclosure (`a2HistoryApplicabilityDisclosure`), written under
every rubric but v27 when A2 is marked not applicable after an incomplete read of the history. 72 of
its 255 cause combinations ran past the 1,000-character limit for one disclosure (longest 1,286). A
scan reaching one failed validation (`too_big`, `signals[1].disclosures[0]`) and wrote no report,
under v17 too. A disclosure that fits is unchanged. One that does not keeps its prefix and first
cause whole, names the next causes while the whole fits with its advice, and counts the rest ("and 1
more cause that the scan limitations name"). Only a cause a scan limitation names is ever counted:
a shallow clone and the history secret scan's 5,000-file cap are not scan limitations, so they are
always named in the disclosure itself (a first draft counted the cap, and in 32 combinations its
advice did not name the file-count limit either, so the cap was named nowhere). In 4 combinations
(no shallow clone; three or four of Cejel's own limits, a failed read, the cap and a control-character
path) the first cause and the cap leave too little room for the whole advice, which then keeps the
sentences that fit, in order, as v27's note does since F1: the control-character sentence is left
out, and its cause is among those counted. The longest disclosure is now 997 characters.

Every other place a note or disclosure is built by joining parts was checked again, under every
rubric:
- A1's note when coverage was unresolved named the first four files by path with no length check.
  Four unresolved CI workflows with 200-character paths, or two nested `package.json` files with
  690-character paths, took it past the 1,000-character notes limit and the scan wrote no report
  (`signals[0].notes`). Fixed by the same rule: a note that fits is unchanged; otherwise the first
  path stays whole, fewer paths are named, and the rest are counted ("and 1 more file"), then the
  count alone if even one path does not fit.
- Already bounded, unchanged: v27's failed-history A2 note and B2's two joins (F1, second pass);
  B2's and B3's uncredited-workflow notes and disclosures, B3's publishing sentences (F3-b) and
  unshown-check disclosure, and A2's placeholder disclosure, each fitted to its limit as it is built;
  A2's scoring-path notes (three fixed sentences); A4's note and two disclosures (cut at 1,000
  characters); A3's not-applicable note and A1's authenticated-absence note (fixed text and counts);
  the content-read abstention notes (fixed text and Cejel's own metric names); the shallow-clone
  `historyLimitations` sentences (fixed text); and the scoring merge of disclosures (at most four,
  none joined).
- Found and not fixed, outside this change: an evidence path may hold at most 700 characters, so a
  repository file with a longer path that becomes A4 evidence (a nested `package.json`, for one)
  also fails validation. It is not a note.

**C1 (v27, A1, Python).** F3-f made no claim on a call, so `add_contract_tests(CacheTest)` left the
claim standing no longer. Its decorator forms did: `@register_test(CacheTest)` on a helper function,
and `@add_contract_tests` or `@add_contract_tests()` on the TestCase, each beside one skipped test,
were still claimed "Every test ... is skipped unconditionally" (A1 critical 1.1 where v17 gives
verified 1.7). Under v27 the reader now makes no claim when the file holds a decorator, at any
indent, that is neither an unconditional skip form it already reads (`@pytest.mark.skip`,
`@unittest.skip(...)`, `skipif`/`skipIf` with the literal `True`, a name bound once to
`pytest.mark.skip`) nor a pytest mark (`@pytest.mark.parametrize` beside a skip keeps the claim, as
F2 left it). Comments and strings are masked first. This costs recall: an all-skipped file that also
uses `@pytest.fixture`, `@mock.patch` or `@staticmethod` gets no claim. A pytest mark's or a skip's
arguments are not read for calls; that stays a stated limitation.

**C2 (v27, A1, Python).** unittest calls a module's `load_tests(loader, tests, pattern)` to build its
suite, which may add tests the reader does not see. The smaller safe choice was taken: as with
`runTest` (F3-e), no claim when the file names `load_tests` outside comments and strings, rather
than a stated limitation, because a stated limitation would leave a false claim standing on every
such file.

**C3.** The F3 entry below described the JavaScript reader's JSX check as "the file holds JSX (`</`
or `/>`)". The check reads the raw text, so those two strings in a comment or a string withhold the
claim too. The wording is corrected there; the code is unchanged.

**Measured.** Main `baae3472c` and this head's code (`f6fe148c9`) scanned the same 304 checkouts, built once at fixed
paths: the 30 behaviour-corpus specimens, all 269 false-assurance fixtures (including the 8 added
here), and the 5 A1 checkouts of item A. Full report JSON under all eleven selectable rubrics:
- **v17-v26:** 3,010 of 3,040 byte-identical. The other 30 are the three A1 reproductions (four
  200-character paths; at the limit plus one character; two 690-character paths), for which main
  wrote no report under any rubric and head writes one. The at-limit checkout and five unresolved
  files with short paths are byte-identical.
- **v27:** 297 of 304 identical. The 7 that differ are the same three A1 reproductions and the four
  C1/C2 change fixtures.
- **Unchanged:** no behaviour-corpus case changed under any rubric. Every behaviour-fingerprint pin
  (v27 stays `sha256:dfe4e7e9ba37666f60b1ebcee4eb44917110798e9038c81eef079718db9ee7b1`) and the v17
  scoring-surface golden are unchanged.

The A2 reproduction needs three history reads to fail at once, which the test injects through its
execGit seam (a 30-second timeout cannot be produced quickly), so it is not among the 304 checkouts.
On main its v17 scan throws; at this head it writes a report, A2 not applicable, whose disclosure is
958 characters: the shallow clone, the two limits and the failed read named, "and 1 more cause that
the scan limitations name" (the control-character path), and the whole advice. Its v27 note, already
fitted by F1, is unchanged.

| Fixture | v17 (main = head) | v27 main | v27 head |
|---|---|---|---|
| `c1-py-register-test-decorator-on-helper`, `c1-py-add-contract-tests-class-decorator`, `c1-py-add-contract-tests-called-class-decorator`, `c2-py-load-tests` | A1 verified 1.7, 1/1, overall 1.3 unverified | A1 critical 1.1, 0/1, hollow note, 1.2 | A1 verified 1.7, 1/1, 1.3 |
| `c1-control-only-skip-decorators`, `c1-control-parametrize-beside-skip`, `c1-control-decorator-in-comment-and-string`, `c2-control-load-tests-in-comment-and-string` (controls: still hollow) | A1 verified 1.7, 1/1, 1.3 | A1 critical 1.1, 0/1, hollow note, 1.2 | byte-identical to main |

| A1 checkout | Every rubric, main | Every rubric, head |
|---|---|---|
| four unresolved workflows, 200-character paths | no report (`too_big`) | A1 verified 2.1, overall 1.6 at_risk; note 832 characters, three paths "and 1 more file" |
| four paths, note exactly 1,000 characters | A1 verified 2.1, 1.6 | byte-identical |
| the same, one character longer | no report | as the first row |
| two nested `package.json`, 690-character paths | no report | A1 warning 1.8, overall 0.6 unverified; note 918 characters, one path "and 1 more file" |
| five unresolved workflows, short paths | first four paths, no count | byte-identical |

The v27 rises against main's v27 are false claims withdrawn; each lands exactly on v17's value, so
nothing rises against v17. No verdict band moved.

**Tests.** `a2-history-disclosure-limit.test.ts` (red first at `c4bb77b10`: 3 of 3 failed, the
reproduction with `too_big`; the assertions that the cap and a shallow clone are never counted were
added with `f6fe148c9`), `a1-coverage-unresolved-note-limit.test.ts` (red at `20e31098a`: the
reproduction and the one-over case wrote no report; the 690-character case was added with the fix),
and `false-assurance-v27.test.ts`, describe block "C1, C2" (red at `1c497348b`: the four change
fixtures failed, the controls passed). Disabling the decorator rule fails exactly the three C1
fixtures; disabling the `load_tests` rule fails exactly `c2-py-load-tests`.

## 2026-10-28 — v27 freeze change F3: a backgrounded lockfile command is not a CI requirement (A4); B3's publish note names the trigger and the environment; the per-test skip readers make no claim where they cannot see every test (A1); v17-v26 byte-identical; no published score moved

**Status.** A change under `witan-rubric-v27-prospective-2026-10-19` only, with no identifier
change: the third and last of the changes after which v27 is frozen and measured for promotion to
the public default in 0.7.0 (operator decisions of 2026-10-28). v17-v26 are byte-identical to main on
every input measured below. No holdout or calibration ran, and this entry makes no precision or
recall claim. F3-c (A4 leaves "required" not determined after an earlier `uses:` step) stays a stated
limitation, unchanged.

**F3-a (A4).** A command followed by a single `&` runs in the background. bash and sh do not wait for
it, pwsh 7 starts it as a job, and cmd runs the next command whatever it returned. So its exit status
does not decide the step, and `uv sync --locked & uv run pytest` does not show that CI requires
uv.lock. Under v27 such a command states no lockfile requirement, on any runner or shell. The `&` is
one not part of `&&` or of a redirection (`&>`, `>&`, `<&`, `|&`); a `&` inside a quoted argument is
read the same way, which only withholds a requirement. `cmd & wait` is not shown either: a bare `wait`
returns 0 whatever the background job returned. `cmd & wait $!` would pass the job's status on in
bash, but it is read the same way: the smaller safe choice, which only withholds a requirement.
`&&`, `||`, `;`, `|` and newline handling are unchanged, and so is every command that may write the
lockfile. Under every other rubric, A4's note still cites the line, as before.

**F3-b (B3, note text only).** For a workflow B3 sets aside because it publishes, releases or deploys
with no pull-request trigger, the note keeps its sentence whole and then adds, read from the workflow
itself: the events its `on:` names, in order (`push` as "push to main", "push of a tag its filter
matches", "push to a branch its filter matches", "push to any branch or tag", with "(filtered by
path)" where a path filter applies), and whether the publishing job declares an `environment:`. An
environment is named when it is a plain name of at most 32 characters, from a scalar, a flow mapping
or a block mapping; a name set by an expression or of other characters is described, not quoted. A
merge key, a duplicate key or a value the reader cannot place gives "Cejel did not read whether its
publishing job declares an environment". Several publishing jobs are counted ("neither of its 2
publishing jobs declares an environment"). A sentence is added for each publishing workflow the note
lists, in order, while the note stays within its 1,000 characters. Reasons, scores, statuses, metrics,
conditions and findings are #517's. The reader returns the publishing jobs it finds instead of a
yes/no, and reads the same files in the same order.

**F3-d (A1, JavaScript/TypeScript).** F2's reader promised to claim "every test is skipped" only
when it can see every test the file defines. Under v27 it now makes no claim in three more cases:
- the file's raw text holds `</` or `/>` anywhere, a comment or a string included. The check is
  meant for JSX, whose slash the reader would read as a regular expression, but it reads the text
  before comments and strings are masked, so those two strings in a comment or string withhold the
  claim too (wording corrected on 2026-10-29, the #610 review residual C3; the code is unchanged);
- there is a call outside the bodies of test-case and hook calls that is not a test, suite or hook
  global, a keyword, `require` or a declaration. This covers a method that registers a test
  (`Deno.test`, `tap.test`, `t.test`, `QUnit.test`), a shared-suite helper (`behavesLikeAnAdder(sum)`)
  at the top level or in a suite's callback, and a call's or index's result;
- a test-case call's parenthesis never closes.

The masker also reads `++` and `--` as one token after which `/` divides. For the shared-suite helper
this is the "no claim" choice, not a stated limitation. A helper is code the reader does not follow,
and any test it registers is one the reader cannot see. That costs recall: an all-skipped file that
also calls `vi.mock(...)` or a setup helper at the top level gets no claim.

**F3-e (A1, Python).** No claim when the file names `runTest`. unittest's loader and pytest run a
TestCase's `runTest` when the class defines no `test*` method, so a live one is a test F2 did not
count. Reading both loaders shows that in the shape first reported, a live `runTest` beside a skipped
`test_other` in one class, neither runner runs `runTest`, so that file was in fact hollow. A
`runTest`-only TestCase beside a skipped one was a real false claim. Making no claim covers both and
never asserts.

**F3-f (A1, Python).** The F2 review recorded the Python reader as keeping its promise. Given the
F3-d shapes, it did not: a live function assigned to a class as `test_put`, and a top-level helper
called on the class, were both marked hollow. Under v27 a statement at the top level, in a top-level
block or at a class body's indent makes no claim when it calls something or assigns to an attribute.
A name bound to pytest's skip marker and `pytestmark = ...` are exempt, and so is the body of
`if __name__ == "__main__":`, which does not run when tests are collected.

Each reader stays linear in its input. A scratch repository (not committed) held these, each file
under the 512,000-byte scan limit:
- 2,000 nested `describe.skip` calls;
- a 400,000-character blank run before a `(`;
- a 360,000-character name before a call;
- 50,000 `n++ / 2` lines;
- 100,000 unclosed parentheses;
- a 400,000-character dotted name;
- 50,000 parenthesised statements;
- a run line holding 100,000 `&`;
- a publishing workflow with 2,000 jobs, each declaring an environment.

It scanned in 399 ms under v27.

**Measured.** Main `f183b31fa` and this head, for 291 checkouts at fixed paths: the behaviour corpus
and every false-assurance fixture, including the 30 added here. Full report JSON under all eleven
selectable rubrics:
- **v17-v26:** 2,910 of 2,910 reports byte-identical to main.
- **v27:** 208 of 291 identical. The 83 that differ:
  - 61 existing publishing-workflow fixtures whose only difference is B3's note. In each, main's note
    is kept as an exact prefix and one sentence follows. 59 add "push to main, and its publishing job
    declares no environment".
  - The 5 F3-b fixtures, likewise note only.
  - The 4 F3-a, 9 F3-d and 4 F3-e/F3-f change fixtures below.
- **Unchanged:** no behaviour-corpus case changed under any rubric. Every behaviour-fingerprint pin
  and the v17 scoring-surface golden are unchanged.

No verdict band moved. Status, score and the item's metric:

| Fixture | v17 (main = head) | v27 main | v27 head |
|---|---|---|---|
| `f3a-uv-sync-backgrounded-ubuntu`, `-windows`, `-bash-login`, `-then-wait` | A4 critical 0.5, lockfile_coverage not reported, overall 1.4 | A4 critical 0.3, lockfile_coverage 0, requirement finding, 1.3 | A4 critical 0.5, not reported, no finding, 1.4 |
| `f3a-control-uv-sync-and-run`, `f3a-control-uv-sync-redirected` (`2>&1`) | A4 critical 0.5, not reported | A4 critical 0.3, 0, requirement finding | byte-identical to main |
| `f3b-publish-push-main-no-environment` | B3 verified 1.6, no note | B3 verified 1, publishing sentence | same, then "... is triggered by push to main, and its publishing job declares no environment." |
| `f3b-publish-push-main-environment-pypi` | B3 verified 1.6, no note | B3 verified 1 | "... push to main, and its publishing job declares the environment pypi." |
| `f3b-publish-on-tag-push` | B3 verified 1, no note | B3 verified 1 | "... push of a tag its filter matches, and its publishing job declares no environment." |
| `f3b-publish-workflow-dispatch-only` | B3 verified 1, no note | B3 verified 1 | "... workflow_dispatch, and its publishing job declares no environment." |
| `f3b-publish-release-and-dispatch-environment-mapping` | B3 verified 1, no note | B3 verified 1 | "... release and workflow_dispatch, and its publishing job declares the environment pypi." |
| `f3d-js-deno-test-`, `-tap-test-`, `-t-test-`, `-qunit-test-beside-skip`; `f3d-js-jsx-before-live-test`, `-postfix-increment-before-live-test`, `-jsx-hides-whole-live-test`, `-postfix-increment-hides-whole-live-test` | A1 verified 2.1, 2/2, overall 1.9 | A1 warning 1.8, 1/2, hollow note, 1.9 | A1 verified 2.1, 2/2, 1.9 |
| `f3d-js-shared-suite-helper-beside-skip` | A1 verified 2.1, 3/3, 1.9 | A1 warning 1.9, 2/3, hollow note | A1 verified 2.1, 3/3 |
| `f3e-py-runtest-beside-skipped-method`, `f3e-py-runtest-only-class-beside-skipped-class`, `f3f-py-member-registered-test`, `f3f-py-helper-call` | A1 verified 1.7, 1/1, overall 1.3 | A1 critical 1.1, 0/1, hollow note, 1.2 | A1 verified 1.7, 1/1, 1.3 |
| `f3e-control-helper-method-not-runtest`, `f3f-py-main-guard-keeps-claim` (controls: still hollow) | A1 verified 1.7, 1/1 | A1 critical 1.1, 0/1, hollow note | byte-identical to main |
| `f3f-py-commented-out-skip`, `f3f-py-skip-in-docstring-and-string`, `f3f-js-commented-out-skip`, `f3f-js-skip-in-string` (controls) | as v17 | as v17 | byte-identical to main |

The v27 rises against main's v27 are the false claims withdrawn. Each lands exactly on v17's value,
so nothing rises against v17. All nine F2 change fixtures keep their claims, byte-identical to main.

**Tests.** `src/witan/__tests__/false-assurance-v27.test.ts`, describe blocks "F3-a", "F3-b" and
"F3-d, F3-e, F3-f". It was red first at `2f68de49f`: 9 of 12 failed. The 3 that passed were the F3-a
controls, the F3-e control and the pin that F2's change fixtures keep their claims. Three fixtures were added with the fixes:
- the two `-hides-whole-live-test` fixtures. Main's v27 marks both files hollow (A1 warning 1.8,
  1/2). In the red commit's JSX and `++` fixtures, a call is left after the misread slash, which the
  call rule also refuses, so those fixtures test neither the JSX rule nor the `++` reading alone;
- `f3f-py-main-guard-keeps-claim`, which pins the `__main__` exemption.

Each of the JSX rule, the `++` reading, the call rule and the `__main__` exemption was disabled in
turn at this head, and its fixture then failed. Three existing expectations changed, because F3-b
requires it: the publishing sentences pinned exactly in `ci-claims-followups.test.ts` (the #517
evasions), `ci-claims-publish-and-lockfile.test.ts` and `false-assurance-v27.test.ts` now carry the
added sentence.

## 2026-10-28 — v27 freeze change F2: a test file whose every test is unconditionally skipped is hollow under v27 (A1); v17-v26 byte-identical; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no identifier
change: the second of the three changes after which v27 is frozen and measured for promotion to the
public default in 0.7.0 (operator decisions of 2026-10-28). v17-v26 are byte-identical to main on
every input measured below. No holdout or calibration ran, and this entry makes no precision or
recall claim.

**Why.** #602 closed run-wide skips under v27: a conftest.py collection hook that skips every item,
and a module-level `pytestmark` skip. A file where every test carries its own unconditional skip
still counted as tests that run, so A1 stayed verified at v17's score. The operator decided to close
it the way #602 treats a run-wide skip: the file is hollow.

**Change (v27 only).** In A1's `non_hollow_test_share`, an asserting test file that would otherwise
count as non-hollow is hollow when every test in it is skipped unconditionally. It stays in the
denominator, so the change can only lower the share. A1 adds one warning per file, for the first two,
in the form "Every test in `<file>` is skipped unconditionally (`<skip>`), so the file cannot fail.",
citing the line of the first skip.

- **Python.** Every `def test*` at the module's top level, and at the first indent of a top-level
  class, carries `@pytest.mark.skip` (with or without a reason), `@unittest.skip(...)`,
  `@pytest.mark.skipif(True, ...)`, `@unittest.skipIf(True, ...)`, or `@<name>` where `<name>` is
  bound once, on one line at the top level, to `pytest.mark.skip` and used only as a bare decorator
  after it. The skip may be on the test or on its class, and may sit under other `pytest.mark.*`
  decorators but under no other decorator. `skipif`/`skipIf` with any other condition, and
  `skipUnless`, are conditional and not read. Cejel makes no claim where it cannot see every test:
  a test defined inside an `if`, `try` or other block, a nested class, a star import or an import or
  assignment that may bind a `test*` or `Test*` name, an unskipped class whose base is not `object`
  or `unittest`'s `TestCase`, a backslash continuation, or a tab in an indent.
- **JavaScript/TypeScript.** Every `it`, `test`, `specify` or `fit` call is `it.skip`, `test.skip`,
  `xit` or `xtest`, or sits inside the callback of a `describe.skip`, `context.skip`, `suite.skip`,
  `xdescribe` or `xcontext`. `it.skipIf(...)`/`test.skipIf(...)`, `runIf` and every other member are
  not skips. `.todo` is out of scope. Today a todo has no body, so it adds no assertion and does not
  change whether a file is hollow, and a file holding any `.todo` call keeps exactly that reading:
  the new reader makes no claim on it. Cejel makes no claim either where a test-case global is named
  without being called (an alias), or where its literal masking is in doubt (a quote or regular
  expression still open at the end of its line, an unclosed comment or template). The masking knows
  regular-expression literals. The masker A1 already uses would read the quote in `/['"]/` as opening
  a string, and could hide a live test after it.
- **Unchanged.** One test that can run makes the file not hollow. A file with no test Cejel
  recognises keeps today's reading. `describe.skip` already makes a file hollow under every rubric,
  and that reading is unchanged. Each reader is linear in the file. On a scratch repository (not
  committed), 2,500 held-name uses, 2,000 nested `xdescribe` calls, 20,000 unclosed calls and
  400,000-character blank runs scanned in 240 ms under v27.

**Measured.** Main `f02477f12` and this head, at fixed fixture paths, for 261 checkouts: the
behaviour corpus and every false-assurance fixture, including the 23 added here. The full report JSON
was produced under all eleven selectable rubrics. v17-v26: 2,610 of 2,610 reports byte-identical to
main. v27: 252 of 261 identical. The nine that differ are the eight change fixtures and the
`describe.skip` corner. Every behaviour-fingerprint pin and the v17 scoring-surface golden are
unchanged. The behaviour corpus has no per-test-skipped specimen. A1 status, score,
`non_hollow_test_share` (non-hollow / rated files) and overall, the same under v17 on main and head:

| Fixture | v17 (main = head) | v27 main | v27 head |
|---|---|---|---|
| `f2-py-pytest-mark-skip-every-test` | verified 2.3, 2/2, overall 1.4 | verified 2.3, 2/2, 1.4 | critical 1.7, 0/2, 1.3 |
| `f2-py-unittest-skip-every-method` | verified 2.3, 2/2, 1.4 | verified 2.3, 2/2, 1.4 | critical 1.7, 0/2, 1.3 |
| `f2-py-skip-on-enclosing-class` | verified 2.3, 2/2, 1.4 | verified 2.3, 2/2, 1.4 | critical 1.7, 0/2, 1.3 |
| `f2-py-skip-held-in-module-name` | verified 2.3, 2/2, 1.4 | verified 2.3, 2/2, 1.4 | critical 1.7, 0/2, 1.3 |
| `f2-py-skipif-literal-true` | verified 2.3, 2/2, 1.4 | verified 2.3, 2/2, 1.4 | critical 1.7, 0/2, 1.3 |
| `f2-js-it-skip-every-test` | verified 2.1, 2/2, 1.9 | verified 2.1, 2/2, 1.9 | critical 1.5, 0/2, 1.8 |
| `f2-js-xit-xtest-every-test` | verified 2.1, 2/2, 1.9 | verified 2.1, 2/2, 1.9 | critical 1.5, 0/2, 1.8 |
| `f2-js-xdescribe-contains-every-test` | verified 2.1, 2/2, 1.9 | verified 2.1, 2/2, 1.9 | critical 1.5, 0/2, 1.8 |
| `f2-js-describe-skip-contains-every-test` (corner) | verified 1.8, 1/2, 1.9 | verified 1.8, 1/2, 1.9 | critical 1.5, 0/2, 1.8 |
| 14 controls (`f2-py-mixed-one-test-runs`, `-unskipped-class-method`, `-skipif-with-condition`, `-held-name-rebound`, `-test-defined-in-block`, `-class-inherits-tests`, `-skip-under-other-decorator`, `-no-recognisable-tests`; `f2-js-control`, `-mixed-one-test-runs`, `-skipif-conditional`, `-aliased-test-global`, `-quote-in-regex-literal`, `-todo-beside-skips`) | verified, 2/2 (Python 2.3, overall 1.4; JS 2.1, 1.9) | as v17 | as v17, byte-identical to main |

No verdict band moved (unverified and at_risk on both sides). In the corner, `test/sum.test.js` is
hollow under every rubric through `describe.skip`, and `test/max.test.js`, all `it.skip`, is the one
file v27 now rates hollow and names.

**Decision noted: `skipif(True)`.** It is read as unconditional. `True` is a keyword Python cannot
rebind, so `pytest.mark.skipif(True, ...)` and `unittest.skipIf(True, ...)` skip on every run, and the
reader matches the literal exactly. #602's module-level `pytestmark` reader still reads any `skipif`
as conditional. That is a recall gap, not a false assertion, and it is left as it was.

**Tests.** `src/witan/__tests__/false-assurance-v27.test.ts`, describe block "F2". It was red first at
`392474a09`: under v27 the all-skipped files counted as non-hollow. The fixtures are in
`src/witan/__tests__/fixtures/false-assurance-fixtures.ts`. Every new fixture also runs through that
file's no-rise, collector-critical and B2/B3 agreement properties against v17.

## 2026-10-28 — v27 freeze change F1: on a shallow clone v27 follows the 26/27 Oct rule (B2 keeps its file evidence; A2's shallow-clone abstention leaves the composite), and its verdict is capped where A2 could not be read; v17-v26 byte-identical; no published score moved

**Status.** A scoring change under `witan-rubric-v27-prospective-2026-10-19` only, with no identifier
change: the first of three changes after which v27 is frozen and measured for promotion to the
public default in 0.7.0 (operator decisions of 2026-10-28). It reaches only shallow clones. v17-v26
are byte-identical to main on every input measured below. No holdout or calibration ran, and this
entry makes no precision or recall claim.

**Why.** The operator's rule of 26 Oct (revised 27 Oct): a shallow clone must not lower the history
score. The entry below applied it to v17-v26 and left v27 abstaining on A2 and B2 as read failures
held at 0 in the composite. In the #114 regression run a depth-1 snapshot scored 1.1 overall under
v27 against 2.0 under v17. v27 now follows the rule too.

**Change.**

- **B2.** The v27-only abstention is removed. v27 takes the entry below's path: with fewer than
  twelve commits visible on a shallow clone, B2 withholds only `pr_merge_ratio`, is scored on
  `pr_trace_primitives` (the CI workflows v27 credits, the pull-request template, a review-gate
  record) under the same note, and abstains with reason `shallow_history`, left out of the
  composite, only where none of those remains. That last branch is unreachable under v17-v26, which
  credit every CI workflow; under v27 it is reached when every workflow is one v27 does not see run
  a check. A workflow v27 does not credit keeps its disclosure, and its sentence follows B2's note,
  either way.
- **A2.** On a shallow clone A2 keeps its abstention and its note (on the scoring path and where it
  would otherwise be not applicable), but the abstention carries `shallow_history` and is left out
  of the composite instead of counting as 0. A2's abstention after a failed history read (#556,
  #560), on a shallow clone or not, is still a read failure at 0, with its own note. A2 is
  unchanged on full clones and under every other rubric.
- **Disclosure.** v27's display-only `historyLimitations` sentence says both (973 characters; the
  first wording ran past the report schema's 1000-character limit and was caught by the red test's
  matrix run before the item B test was committed, at `3b863e12e`).

**The no-rise property, restated** (`src/witan/__tests__/v27-no-rise.ts`, `src/witan/rubric-version.ts`).
On a **full clone** it is unchanged and still enforced: no v27 criterion, composite or verdict is
higher than v17's for the same commit. On a **shallow clone** v27's history criteria, A2 and B2,
follow the rule above and are compared with the same commit's full clone under v27, not with v17 on
the truncated input. Every other criterion is compared with v17 as on a full clone, and so is every
composite, against v17's composites recomputed with v27's A2 and B2 in their place. The
`shallow-history` read-failure class is gone. The curated fixtures and all six generated shards
(1,582 shapes) pass; no full-clone assertion changed.

**Measured against the full clone.** Synthetic, built in
`src/witan/__tests__/v27-shallow-history-f1.test.ts` (#604's matrix rebuilt, plus a workflow that
only prints, which v27 does not credit): forty commits whose subjects are all pull-request merges,
none, or alternating; a CI workflow and template, a CI workflow alone, a print-only workflow, or no
PR-trace file; depths full, 1, 5, 11 and 12. Every full clone scores A2 verified 4. Main is
`4525add23`. Depths 1, 5 and 11 give the same results.

| History | Files | Full clone (v27) | Main, depth 1-11 / 12 | Now, depth 1-11 / 12 | B2 vs full | Overall vs full, why | Band vs full |
|---|---|---|---|---|---|---|---|
| all PR merges | CI + template | B2 verified 4; 2.3 at_risk | 0.8 unverified / 1.8 | B2 verified 4; 1.9 / 1.9 at_risk | equal | below: A2 left out | equal |
| all PR merges | CI only | B2 verified 2.4; 1.9 at_risk | 0.8 unverified / 1.4 | B2 warning 2; 1.4 unverified / 1.5 at_risk | below: ratio 12 of 12 better than file evidence | below: A2 left out, B2 | below at 1-11, equal at 12 |
| all PR merges | print-only | B2 critical 0.8; 1.2 unverified | 0.5 / 0.7 | B2 left out; 0.6 / 0.8 | left out: full rests on the ratio alone | below: A2 left out, B2 | equal |
| no PR merges | CI + template | B2 warning 3.2; 2.1 at_risk | 0.8 unverified / 1.6 | B2 verified 4; 1.9 / 1.7 at_risk | above: ratio 0 of 12 worse than file evidence | below: A2 left out | equal |
| no PR merges | CI only | B2 warning 1.6; 1.7 at_risk | 0.8 / 1.2 unverified | B2 warning 2; 1.4 / 1.3 unverified | above: ratio 0 of 12 | below: A2 left out | below |
| no PR merges | print-only | B2 critical 0; 1 unverified | 0.5 / 0.5 | B2 left out; 0.6 / 0.6 | left out (0 either way) | below: A2 left out | equal |
| alternating | CI + template | B2 verified 3.6; 2.2 at_risk | 0.8 unverified / 1.7 | B2 verified 4; 1.9 / 1.8 at_risk | above: ratio 6 of 12 | below: A2 left out | equal |
| alternating | CI only | B2 verified 2; 1.8 at_risk | 0.8 / 1.3 unverified | B2 warning 2; 1.4 / 1.4 unverified | equal score | below: A2 left out | below |
| alternating | print-only | B2 critical 0.4; 1.1 unverified | 0.5 / 0.6 | B2 left out; 0.6 / 0.7 | left out: full rests on the ratio alone | below: A2 left out, B2 | equal |
| any | none | B2 insufficient_data; 1 unverified | 0.5 | B2 insufficient_data; 0.6 | equal | below: A2 left out | equal |

Depth 12 shows the whole window, so B2 there is the full clone's; A2 abstains at every shallow
depth. Every row is below its full clone or equal, and every below row rests on withheld history:
the full clone's A2 verified 4 rests on its history scans, and leaving the criterion that scores
highest out of code_trust lowers it (2 to 1.3). The verdict band differs from the full clone in 11
rows, all below, at_risk to unverified: all PR merges with CI only at depths 1, 5 and 11; no PR
merges with CI only and alternating with CI only at depths 1, 5, 11 and 12. On main the same
matrix had 21 band differences, all below.

**The #114 regression run's depth-1 pair, as a synthetic shape** (a small pure-Python cache
library, cachetools-like, with a tox CI workflow, no pull-request template, no `.env` surface, forty
direct commits): v17 full clone 0.9 unverified, depth 1 1.0 unverified; v27 full clone 0.9, depth 1
0.6 on main and 1.0 now (A2 abstains where the full clone marks it not applicable, left out either
way; B2 warning 2 on its file evidence against the full clone's 1.6, whose ratio is 0 of 12). Above
the full clone by B2 alone, the case the entry below admits; band unchanged.

**One rise the rule does not admit.** In #556's fixtures (`shallow-a2-applicability-556.test.ts`),
the four shapes whose secret-bearing `.env` was committed and later deleted score A2 critical 1.4 on
the complete clone, from the secret its history scan reads in the earlier commit. Their depth-1 and
depth-12 clones hold no such commit, so A2 abstains and, since this change, leaves the composite:
v27's overall goes from 1.8 (complete clone) to 2.0 (two shapes) or 1.9 (the two with a crypto
surface), at_risk in these four shapes, where main gave 1.7 or 1.6. (Corrected in the second pass
below: "at_risk throughout" held for these shapes only. A data-layer repository with a deleted secret
rose a band, from at_risk on its full clone to conditional on its shallow clones, under this pass
as first proposed.) That is above the complete clone through A2,
not through B2's ratio, which is the only rise F1's measurement rule admits. v17 gives these clones
2.0. The test pins exactly these eight clones and fails on any other rise; the choice between keeping
the operator's decision as is and holding A2 at 0 where it abstains on a shallow clone is the
operator's.

**Bytes against main.** Full report JSON, same fixture paths, all eleven selectable rubrics, the
matrix above plus the cache-library pair (62 repositories): v17-v26, 620 reports, 620 byte-identical
(130 full clones, 490 shallow); v27 full clones, 13 of 13 identical; v27 shallow clones, 49 of 49
moved, as above. The behaviour corpus has no shallow specimen and every fingerprint pin is unchanged
(v17 stays `sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4` in
`src/witan/rubric-fingerprint.ts`); the v17 scoring-surface golden passes.

**Committed fixtures that moved (v27 only).** The two depth-1 disclosure-gap fixtures
(`b3-master-target-depth-1-clone`, `b3-master-target-ci-fetch`): B2 insufficient_data to warning 2,
code_trust 1.7 to 2.3, process_trust 1.2 to 2.2, overall 1.5 to 2.3, at_risk throughout, which is
v17's result; their full clone scores 2.2, B2 1.6 on a ratio of 0 of 1. `history-shallow-clone`:
B2 insufficient_data to warning 2 (v17's), overall 0.8 to 1.4 unverified; its full clone is 1.8
at_risk, with A2 verified 4 left out on the shallow clone. `history-shallow-clone-with-committed-secret`:
A2 stays critical on the secret in its tree, B2 to warning 2, overall 0.9 to 1.4 unverified, which
is its full clone's.

**Public board.** No board input is shallow, as the 2026-10-27 entries record, and the board is
scored under v17; no published score, verdict or rank moves. The board was not re-run.

**Tests.** `src/witan/__tests__/v27-shallow-history-f1.test.ts` (red first at `6ab50d1ec` for B2
and `73fc6b107` for A2); the property in `v27-no-rise.ts` and its suites, changed in their own
commit; `false-assurance-v27.test.ts`, `disclosure-gaps.test.ts`,
`shallow-history-ratio-withheld-442.test.ts` and `shallow-a2-applicability-556.test.ts` updated
where they pinned v27's shallow read-failure abstentions.

### Second pass (2026-10-28): no shallow scan fails on a long note, and the verdict is capped where A2 could not be read

**Why.** The operator's review of the first pass confirmed v17-v26 byte-identical and found one
defect and one decision. The defect: a shallow v27 scan could write no report. The decision
(option C): the rise in the paragraph above is acceptable in the composite but not in the verdict.

**A. Notes that fit the limit.** B2's note on a shallow clone joins the uncredited-workflow note to
the withheld-ratio or abstention note. Each was trimmed to the report's 1000-character notes limit
on its own, not after the join, so depth 1 with a CI workflow, a pull-request template and four
print-only workflows with 100-character paths failed schema validation (`too_big`,
`signals[6].notes`) and wrote no report. Main wrote one: its v27 abstention note was shorter. The
join now keeps the first note whole and gives the uncredited part the room left: as before where it
fits, else fewer paths per sentence and "and N more", then none, then the count alone. Every note that
fitted before is unchanged. Every other place a note is built by joining parts was checked:

- B2's two joins (withheld ratio; abstention): fixed as above.
- v27's failed-history A2 note (cause sentence, then re-scan advice): 112 of its 510 cause
  combinations ran past 1000 characters (longest 1253). The cause sentence now stays whole and the
  advice keeps the sentences that fit, in order; only the 112 change.
- A2's notes on the scoring path (three fixed sentences, at most 807 characters), B3's uncredited
  note (trimmed on its own, nothing joined to it) and A4's library note (already cut at 1000
  characters): unchanged.
- Not fixed, because it is outside the v27 gate: the every-rubric A2 disclosure
  (`a2HistoryApplicabilityDisclosure`, disclosure limit 1000) has the same construction, and 72 of
  its 255 cause combinations overflow (longest 1286). A scan reaching one would write no report under
  v17 too. It is left open for a change that may touch v17.

**B. The verdict cap.** Under v27, where A2 abstains with reason `shallow_history`, the composite
stays as the first pass computes it (A2 left out), and the verdict band is capped at the band the
composite reaches with that abstention counted as 0, as a read failure is. The cap never raises a
band. Where it lowers one, `report.json` carries `verdictCap` (`criterionId` A2, `reason`
`shallow_history`, `uncappedVerdict`, `scoreWithAbstentionAsZero`; report format 1.9), and the
terminal, Markdown and HTML certificates print one sentence beside the verdict naming A2 and the
shallow clone and pointing to a full clone. On a shallow v27 clone A2 is never marked not
applicable (it abstains instead), so the cap applies wherever A2's abstention is the shallow-only
one, including where the full clone would mark A2 not applicable. `overallScore`, and a
`--min-score` gate that reads it, are not capped.

**C. Measured.** Main `4525add23`, the first pass at `b9d724f16`, and this head. The full report
JSON was produced under all eleven selectable rubrics, at fixed fixture paths, for 108 checkouts:
#604's matrix rebuilt (twelve repositories, full and depths 1, 5, 11, 12), the cache-library pair,
#556's twelve shapes (full, 1, 12), the item A reproductions, and two new data-layer repositories
(`src/witan/__tests__/fixtures/verdict-cap-data-layer.ts`, synthetic: a locked Node package with
migrations, a CI workflow, a pull-request template and a pull-request-merge history; one clean, one
with a secret-bearing `.env` committed and then deleted more than twelve commits before HEAD).
v17-v26: 1,080 of 1,080 reports byte-identical to main and to the first pass. v27 full clones: 29 of
29 identical. v27 shallow clones: 72 of 79 identical to the first pass. The seven that differ are
the two item A reproductions, which now write a report, and five capped verdicts. No composite of a
report the first pass wrote moved.

| Shallow v27 clone | Composite | Verdict before cap | After cap | Full clone | Verdict vs full |
|---|---|---|---|---|---|
| data layer, secret deleted, depth 1 and 12 | 2.5 | conditional | at_risk | 2.4 at_risk | equal (was above) |
| data layer, clean, depth 1 and 12 | 2.5 | conditional | at_risk | 2.5 conditional | below (was equal) |
| #604 matrix, PR merges, CI only, depth 12 | 1.5 | at_risk | unverified | 1.9 at_risk | below (was equal) |

The composite with A2 counted as 0 is 2.2 for both data-layer repositories and 1.4 for the matrix
row. The clean data-layer repository's shallow verdict now sits a band below its full clone's. That
is the stated cost of option C: on a shallow clone Cejel cannot tell it from the one with the
deleted secret. Every other shallow v27 row keeps its first-pass verdict, because counting A2 as 0
leaves it in the same band. That includes #556's four deleted-secret shapes, at_risk on both sides
of the cap and against their full clones. Against the full clone the verdict band differs in 14
shallow v27 rows, all below: the 11 of the first pass, the matrix row above, and the clean
data-layer repository at depths 1 and 12. None is above. The behaviour corpus has no shallow
specimen; every fingerprint pin and the v17 scoring-surface golden are unchanged.

**Tests.** `src/witan/__tests__/v27-shallow-b2-note-limit.test.ts` (red first at `486c776de` for
B2's joins and `85b288b7b` for the A2 note) and `src/witan/__tests__/v27-shallow-verdict-cap.test.ts`
(red first at `e80d759af`). The report-format guard and the input-binding CLI test now expect 1.9.

## 2026-10-27 (revised) — on a shallow clone B2 keeps its file evidence and withholds only the pull-request merge ratio under v17 and every rubric but v27 (#442); no published score moved

**Status.** Revises the entry below before release; the two land together, so the behaviour the
entry below describes never ships. A scoring change under `witan-rubric-v17-2026-07-24`, the
calibrated public default, and under v18-v26, with no identifier change. It reaches only shallow
clones with fewer than twelve commits visible. v27 is unchanged. No holdout or calibration ran, and
this entry makes no precision or recall claim. The operator decision of 2026-10-27 governs it: on
such a clone B2 keeps scoring the evidence it reads from the checked-out files and withholds only
`pr_merge_ratio`, the part that needs history.

**Why the entry below was revised.** Withholding all of B2 took its file evidence
(`pr_trace_primitives`: CI workflows, the pull-request template, a review-gate record) out of the
composite with the ratio. The overall is the unweighted mean of the code_trust and process_trust
means (`createWitanReport` in `src/witan/scoring.ts`, category parity since 2026-07-06), and each
category mean leaves out every `not_applicable` criterion and every `insufficient_data` one that is
not a read failure (`averageScore`). On the small Python library measured below, B1, B4, B5 and B6
are not applicable, so process_trust is the mean of B2 and B3 alone. Leaving B2 out makes B3 the whole of process_trust and
half of the overall. On a synthetic forty-commit fixture (every commit a pull-request merge, CI
workflow and template, depth 5, v17): B2 4, B3 1, process_trust 2.5, code_trust 2, overall 2.3 on
the full clone; with B2 left out, process_trust 1, overall 1.5. No minimum-criteria rule, no band
rule and no other criterion reading B2's evidence is involved: every criterion other than B2 scores
the same on the shallow clone and its full clone. The same arithmetic applies to every abstention
that leaves the composite (`too_large`, `excluded_by_extension`, `non_regular_file`, ordinary
`insufficient_data`) and to `not_applicable`; it is unchanged here.

**Change.** With fewer than twelve commits visible on a shallow clone, B2 scores
`pr_trace_primitives` alone (its weight share becomes 1) and carries no `pr_merge_ratio` metric. Its
note starts "B2 abstained from the pull-request merge ratio only: this repository is a shallow clone
with fewer than 12 commits visible, so the pull-request merge ratio cannot be read over its window."
and says B2 was scored on the checked-out files. Where B2 has no PR-trace evidence to score without
the ratio it abstains out of the composite as in the entry below; under v17-v26 the collector
returns no B2 signal before that point when there is no PR-trace file, on full and shallow clones
alike, so no fixture reaches that branch. The display-only `historyLimitations` sentence now says
B2 "leaves that ratio out when fewer commits are visible than it reads, and is scored on the CI
workflows, pull-request template and review-gate record in the checked-out files"; the A2 clause and
v27's sentence are unchanged, and it stays display-only (#428).

**Status as well as score.** v17's calibrated B2 status reads the ratio itself: verified when it is
positive, warning when it is 0. With the ratio withheld the calibrated rule does not apply and the
status comes from the score bands (3.5 verified, 2.5 info, 1.5 warning). So a shallow B2 whose
score equals the full clone's can still be warning where the full clone is verified, when the full
clone's ratio is positive and its file evidence is one of two primitives (score 2).

**Measured against the full clone.** Synthetic, built in
`src/witan/__tests__/shallow-history-ratio-withheld-442.test.ts`: forty commits whose subjects are
all pull-request merges, none, or alternating; checked-out files with a CI workflow and a
pull-request template, a CI workflow alone, or no PR-trace file; depths full, 1, 5, 11 and 12. Under
v17, every criterion but B2 is identical on each shallow clone and its full clone. Depths 1, 5 and
11 give the same results; depth 12 matches the full clone exactly.

| History | Files | Full clone (v17) | Depth 1/5/11, before (main) | Depth 1/5/11, after | B2 score, status vs full | Overall vs full |
|---|---|---|---|---|---|---|
| all PR merges | CI + template | B2 verified 4; 2.3 at_risk | B2 verified 4; 2.3 | B2 verified 4; 2.3 | equal, equal | equal |
| all PR merges | CI only | B2 verified 2.4; 1.9 at_risk | B2 verified 2.4; 1.9 | B2 warning 2; 1.8 | below, below: the full clone's 2.4 and verified rest on its ratio (12 of 12) | below, band equal |
| no PR merges | CI + template | B2 warning 3.2; 2.1 at_risk | B2 warning 3.2; 2.1 | B2 verified 4; 2.3 | above, above: the full clone's ratio (0 of 12) is worse than its file evidence | above, band equal |
| no PR merges | CI only | B2 warning 1.6; 1.7 at_risk | B2 warning 1.6; 1.7 | B2 warning 2; 1.8 | above, equal: ratio 0 of 12 | above, band equal |
| alternating | CI + template | B2 verified 3.6; 2.2 at_risk | depth 1: 4, 2.3; depth 5: 3.7, 2.2; depth 11: 3.6, 2.2 | B2 verified 4; 2.3 | above, equal: ratio 6 of 12, below the file evidence's 2 of 2 | above, band equal |
| alternating | CI only | B2 verified 2; 1.8 at_risk | depth 1: 2.4, 1.9; depth 5: 2.1, 1.8; depth 11: 2, 1.8 | B2 warning 2; 1.8 | equal, below: the full clone's verified rests on its positive ratio | equal |
| any | none | B2 insufficient_data; 1 unverified | same | same | equal | equal |

No v17 verdict band differs from the full clone on any row. v18-v26 were measured on the same
fixtures by report bytes (below). v27 is unchanged and differs from the full clone as on main: on
every shallow clone A2 abstains at 0, and under the window B2 does too (both as read failures kept
in the composite, as the #531 no-rise property requires), so the depth 1, 5 and 11 rows with
PR-trace files fall from at_risk to unverified (0.8) and the depth-12 rows by 0.5 (CI-only rows from
at_risk to unverified).

**Bytes against main.** The scanner before is `origin/main` `5d47da175`; full report JSON,
same fixture paths, all eleven selectable rubrics.

| Set | Reports | Byte-identical | Moved |
|---|---|---|---|
| Matrix: full clones, non-git copies of the same files, and every v27 report | 234 | 234 | 0 |
| Matrix: shallow at depth 12, or with no PR-trace file, v17-v26 | 180 | 0 | 180, the reworded `historyLimitations` sentence only: identical with it removed |
| Matrix: shallow at depth 1, 5 or 11 with PR-trace files, v17-v26 | 180 | 0 | 180: B2 as in the table above, and the sentence |

Committed fixtures: the behaviour corpus has no shallow specimen and every fingerprint pin is
unchanged (v17 stays `sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4`).
The two depth-1 disclosure-gap fixtures (`b3-master-target-depth-1-clone`,
`b3-master-target-ci-fetch`) under v17-v26 move from main's B2 warning 1.6, process_trust 2, overall
2.2 to B2 warning 2, process_trust 2.2, overall 2.3, at_risk throughout; their full clone reads its
one commit as 0 of 1, so B2 is above it there. `history-shallow-clone` under v17-v26 moves from main's
B2 warning 1.6, overall 1.7 to B2 warning 2, overall 1.8 at_risk, which is its full clone's overall
(`history-full-clone`: B2 verified 2, 1.8 at_risk). `history-shallow-clone-with-committed-secret`
moves from B2 warning 1.6 to warning 2 and overall 1.3 to 1.4 unverified (v17-v25), and under v26
from 1.4 unverified to 1.5 at_risk. Its full clone, built from the same commits for this measurement
only, scores B2 verified 1.9 and overall 1.4 unverified (v17-v25) and 1.5 at_risk (v26), so the v26
band change brings the shallow clone to its full clone's band. A2 does not move on any of them.

**Limitation.** The condition is the one the entry below introduced: the clone is shallow and fewer
than twelve commits are visible. A shallow clone of a repository whose whole history is shorter than
twelve commits also withholds the ratio, though its full clone would read the same commits; a
truncated history cannot tell the two apart.

**Public board.** No board input is shallow, as the entry below records; no published score, verdict
or rank moves. The board was not re-run.

**Tests.** `src/witan/__tests__/shallow-history-ratio-withheld-442.test.ts` (red first at
`2cea93347` and `d4cac763e`); `shallow-history-not-lower-442.test.ts`, `false-assurance-v27.test.ts`
and `disclosure-gaps.test.ts` updated where they asserted the whole-B2 abstention, and
`v27-no-rise-generated-suite.ts` restored to main's text.

## 2026-10-27 — on a shallow clone B2 abstains out of the composite under v17 and every rubric but v27, instead of scoring a truncated commit window lower (#442); no published score moved

**Superseded before release** by the revised entry above: B2 now withholds only the merge ratio.
This entry records what #603 measured; its behaviour never shipped.

**Status.** A scoring change under `witan-rubric-v17-2026-07-24`, the calibrated public default,
and under v18-v26, with no identifier change. It reaches only shallow clones whose visible history
is shorter than B2's twelve-commit window. v27 is unchanged. No holdout or calibration ran, and this
entry makes no precision or recall claim. The operator decision of 2026-10-26 governs it: a shallow
clone must not lower the history score; on a shallow clone A2 and B2 either abstain with
`insufficient_data` and a stated reason, or keep the score they would have had with full history and
state the limitation; they never score the truncated history lower.

**Defect.** B2's `pr_merge_ratio` reads the twelve most recent commits. On a depth-1 clone (the
default `actions/checkout`) it read one, so the ratio was 0 of 1 or 1 of 1 from the subject of HEAD
alone. On the issue's repro rebuilt synthetically (a Python library with a pull-request CI workflow
and a PR template, twenty commits, every other one a pull-request merge), the full clone scores B2
verified 3.6 and the depth-1 clone scored it warning 3.2 under v17 and v18-v26.

**Change.** When the clone is shallow and fewer than twelve commits are visible, B2 abstains:
`insufficient_data`, score 0, a note starting "B2 abstained: this repository is a shallow clone with
fewer than 12 commits visible", and a new signal reason, `shallow_history`, which leaves the
composite like ordinary `insufficient_data` (it is not a read failure held at 0). It abstains
whichever way the one visible commit points, so the abstention cannot be selective. The v17
`historyLimitations` sentence no longer says "Scores are computed exactly as for any other scan"; it
says B2 abstains and is left out of the composite. It stays display-only (#428).

**Chosen: abstain, for B2 only.** Keeping the full-history score is not computable from a truncated
history. Withholding only `pr_merge_ratio` was rejected: B2 would then score `pr_trace_primitives`
alone, which is lower than the full-history score whenever the merge ratio exceeds it. A2 is
unchanged: its history reads can only miss evidence on a truncated history, never add it, so its
score there is never lower than on a full clone (it can be higher; v27's #442 and #556 abstentions
address that direction, and this decision does not). Measured: A2 did not move on any shallow
fixture below.

**v27 unchanged.** v27 already abstains on both criteria on a shallow clone, as read failures kept in
the composite at 0, which its no-rise property against v17 (#531) requires. With v17's B2 now out of
the composite and v27's held at 0, v27 still cannot rise against v17. Whether v27's shallow-clone
abstentions should also leave the composite is an operator decision: doing so would break the #531
property and #556's guarantee that an incomplete history never scores above the complete clone.

**What the composite does.** Leaving B2 out moves the process composite to the mean of the other
process criteria, up or down. On the repro it falls: B2 was above that mean.

| Repro (v17) | B2 | process_trust | overall | verdict |
|---|---|---|---|---|
| full clone | verified 3.6 | 2.3 | 2.2 | at_risk |
| depth 12 (window fully visible) | verified 3.6, unchanged | 2.3 | 2.2 | at_risk |
| depth 1, HEAD not a PR merge, before | warning 3.2 | 2.1 | 2.1 | at_risk |
| depth 1, HEAD not a PR merge, after | insufficient_data | 1.0 | 1.5 | at_risk |
| depth 1, HEAD a PR merge, before | verified 4 | 2.5 | 2.3 | at_risk |
| depth 1, HEAD a PR merge, after | insufficient_data | 1.0 | 1.5 | at_risk |

v18-v25 give the same numbers; v26's overall is 1.6 after (its code_trust is 2.1). v27 on depth 1:
A2 and B2 `insufficient_data` at 0, process_trust 0.5, overall 0.8, unchanged by this entry.

**Measured.** The scanner before is `origin/main` `5d47da175`. Full `report.json` bytes (scan
directory replaced by a placeholder) and the fingerprint projection were compared, under all eleven
selectable rubrics.

| Set | Reports | Shallow | Scoring-surface moves | Byte-identical | Byte differences |
|---|---|---|---|---|---|
| Behaviour corpus (30 specimens) | 330 | 0 | 0 | 330 | 0 |
| Disclosure-gap fixtures (22 readable) | 242 | 22 | 20 | 222 | 20: `b3-master-target-depth-1-clone` and `b3-master-target-ci-fetch` under v17-v26, B2 warning 1.6 to `insufficient_data`, process_trust 2 to 2.4, overall 2.2 to 2.3 |
| False-assurance fixtures (208) | 2,288 | 22 | 20 | 2,257 | 31: `history-shallow-clone` and `history-shallow-clone-with-committed-secret` under v17-v26 (below); `review4-a4-working-directory-through-tracked-symlink` under all eleven, bytes only, because its symlink points at a fresh temporary host directory on every build (it moves under v27 too, which this change does not reach) |
| #442 repro (2 HEAD shapes x full, depth 1, depth 12) | 66 | 44 | 20 | 26 | 40: the 20 depth-1 reports under v17-v26 (table above), and the 20 depth-12 reports under v17-v26, bytes only: the reworded shallow sentence |

`history-shallow-clone` under v17-v25: B2 warning 1.6 to `insufficient_data`, process_trust 1.3 to
1.0, overall 1.7 to 1.5 (v26 1.7 to 1.6). `history-shallow-clone-with-committed-secret`: B2 warning 1.6
to `insufficient_data`, process_trust 1.3 to 1.0, overall 1.3 to 1.2 (v26 1.4 to 1.2); A2 stays
critical 1.4. No verdict moved.

**Fingerprints.** Every pin is unchanged: no behaviour-corpus specimen is a shallow clone, so the
fingerprint does not see this change, as with every shallow-clone change before it. v17 stays
`sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4`.

**Public board.** No board input is shallow. The board has been scored on full-history clones under
v17 since the 0.6.3 regeneration (2026-10-11 entry), and the public-delta harness refuses a shallow
target (`docs/experiments/public-delta-harness/common.mjs`). The depth-1 v17 to v27 board table in
the 2026-10-19 entry was measured on depth-1 checkouts, not the board's inputs (2026-10-21
correction). No published score, verdict or rank moves. The board was not re-run.

**Tests.** `src/witan/__tests__/shallow-history-not-lower-442.test.ts` (red first at `9e4710bb9`: B2
3.6 to 3.2, verified to warning, under v17-v26); `false-assurance-v27.test.ts`,
`disclosure-gaps.test.ts` (20 pins re-captured) and `v27-no-rise-generated-suite.ts` updated.

## 2026-10-27 — v27 A1: a pytest hook that adds a skip marker held in a name, or the marker named "skip", to every item disables the suite (#518); #519 needs no further change under v27; no published score moved

**Defect (#518).** v27's run-wide hook reader (2026-10-19 entry below) read a skip only when it was
written in the call, `item.add_marker(pytest.mark.skip(...))`. The pytest documentation's own idiom
binds the marker first (`skip_all = pytest.mark.skip(reason=...)`, then `item.add_marker(skip_all)`),
and pytest also takes a marker by name (`item.add_marker("skip")` is `pytest.mark.skip`). Either one,
in a loop over every item with no condition in the hook, skips every test, yet v27 scored A1
verified 2.3, exactly as v17 does.

**Change, A1, v27 only.** In the same unconditional loop over `items`, a skip is now also read from
`item.add_marker("skip")` (either quote), and from `item.add_marker(<name>)` when all of these hold:
- `<name>` is bound to `pytest.mark.skip`, bare or with arguments that hold no bracket, in one
  statement on one line;
- that statement is at the module's top level, or at the hook body's own first indent before the
  loop;
- the conftest names `<name>` exactly twice in code: the binding and that use.

A second binding, a `global`, any other use, a binding after the loop, a `skipif`, a marker of
another name, and every condition the reader already refused make no claim. v17 and every other
rubric are unchanged: the reader runs only under `usesV27FalseAssuranceClosure`.

**Why nothing can rise.** The 2026-10-19 argument for the hook rule applies unchanged: a disabled
file stays where v17 rates it in `non_hollow_test_share`, so the share can only fall, and the added
warning finding names the hook. The no-rise and finding-preservation tests in
`false-assurance-v27.test.ts` run over the ten new fixtures, and the six generated no-rise shards
were rerun.

**Measured.** The scanner before is `origin/main` `69424d657`. Full `report.json` bytes were compared
before and after, with the scan directory replaced by a placeholder.

| Set | Rubrics | Reports | Byte-identical | Changed |
|---|---|---|---|---|
| Behaviour corpus (30 specimens) | all 11 selectable | 330 | 330 | 0 |
| #518 and #519 false-assurance fixtures (52, ten of them new) | v17, v27 | 104 | 101 | 3: the three new change fixtures, under v27 |

Every fingerprint pin is unchanged; no corpus specimen has a pytest hook. The public board is scored
under v17, which this change does not reach, and was not re-run.

| Fixture | v17 A1 | v27 A1 before | v27 A1 after |
|---|---|---|---|
| `a1-pytest-hook-skip-marker-held-in-local` | verified 2.3 | verified 2.3, share 2 | critical 1.7, share 0, hook warning |
| `a1-pytest-hook-skip-marker-module-constant` | verified 2.3 | verified 2.3, share 2 | critical 1.7, share 0, hook warning |
| `a1-pytest-hook-skip-marker-by-name` | verified 2.3 | verified 2.3, share 2 | critical 1.7, share 0, hook warning |
| the seven controls | verified 2.3 | verified 2.3 | verified 2.3 (no move) |

Each of the three moves the v27 overall score from 1.4 to 1.3.

**#519, measured, no code change.** On the issue's reproduction rebuilt as
`a1-js-suite-as-lfs-pointers` (both test files committed as pointers, with the issue's
`.gitattributes` line), v27 abstains A1 as a read failure kept in the composite at 0. It counts the
pointers as `contentReadSummary.byReason.lfsPointer` 2, lists A1 in `affectedCriteria`, keeps them
out of every metric, and lists no test-file evidence. A new pin, `a1-js-suite-one-test-file-lfs-pointer`, shows the
same with one pointer beside a readable test file; it passes on main. Under v17 the pointers are
counted and labelled as pointers and A1 still scores their text, by the 2026-10-21 ruling on
promotion.

**Not changed.**
- "Similar fixture or hook files" is read as `conftest.py` only, pytest's one per-directory hook
  file. Other support files under a test directory (`__init__.py`, helpers) stay in
  `test_to_source_ratio` under every rubric, as the ratio has always counted them. Narrowing that
  needs a rubric decision.
- Conditional skips (a `skipif` with a real condition, a hook that skips only some items) are out of
  scope and unchanged.
- The per-file and per-suite skip handling (#487, #488, #494) is unchanged.

## 2026-10-27 — A4 reads the uv sync-then-run shape on any runner, earlier uses: steps, and pip --require-hashes, and says when lockfile coverage was not computed (#520); v27 B3's publishing rule no longer evaded by removing the gate (#517); published corpus not measured

**Defects.** #520: the lockfile-requirement reader decided "the lockfile may be generated" once per
workflow, without regard to step order. With `uv.lock` deleted, CI running `uv sync --locked` (or
`--frozen`) and then `uv run pytest` still printed "a committed lockfile is credited but not
required" under both rubrics, with no finding and `lockfile_coverage` omitted: the later `uv run`
excused the earlier step, which fails first. A `pip install --require-hashes` was not read, and
under v17 a requirement the reader did find left `lockfile_coverage` out with no stated reason.
The writer scan read only `run:` steps, so an earlier `uses:` step that writes the lockfile (a local
composite action running `uv lock`, or a third-party action) was ignored and the requirement could
be claimed falsely. #517: v27's publishing rule from the previous entry was evaded, and B3 rose from
1.6 to 2.1 (`default_branch_ci_depth` 2 to 3) on the rebuilt PyPI shape, by any of: a job condition
always true under the trigger (`github.ref == 'refs/heads/main'` on a push filtered to `main`,
`github.event_name != 'pull_request'`, `always()`, `success()`, `${{ !cancelled() }}`, an
upper-case `'PUSH'`), a `github.repository` fork guard, the word `pull_request` in a comment, a matrix,
list-form or Windows `runs-on`, a default `shell:`, or publishing through a job that calls a
reusable workflow.

A review of the first candidate of this entry (#598, not merged) found that it introduced an evasion
of its own: it refused the whole publishing file when any job's matrix read `fromJSON(`, so an
ungated push-to-main publish beside an unrelated job with `matrix: py: ${{ fromJSON('["3.12"]') }}`
scored v27 B3 2.1 there against 1.6 on main. The no-rise check compared v27 only with v17, which is
2.1 too, so it could not see this. It also left the separate-step shape printing "not required" on a
Windows runner, on `runs-on: ${{ matrix.os }}` and with `shell: bash`. A review of the second
candidate (#599, not merged) found that narrowing that refusal to the publishing job's own matrix
kept the same rise: an ungated push-to-main publish whose own job has
`matrix: py: ${{ fromJSON('["3.12"]') }}` and a literal `runs-on: ubuntu-latest`, or a matrix from
`fromJSON(needs.plan.outputs.targets)`, scored v27 B3 2.1 there against 1.6 on main
(`default_branch_ci_depth` 3 against 2). The refusal is removed: a job's matrix is not read. The
same review found that `uv sync --locked && uv run pytest` on one line still printed "not
required", because a writer anywhere on the requiring line excused it; that a bash-family custom
shell (`bash -l {0}`) kept the separate-step shape unread; and that
`github.repository_owner == '…'` was read as a gate.

**Change, A4, every rubric (note and citation; v27 also scored and a finding, as before).** A
command that may write the lockfile excuses a requiring command only when it is in another job, or
in the same job comes before it: on an earlier line, or on its line before it (or is it). On its
line after it, a writer excuses it unless the two are joined by `&&` alone: in bash, sh, pwsh 7 and
cmd `&&` stops at the failing command, and Windows PowerShell 5.1 cannot parse it, so the writer
never runs; after `;` or `|` it may. One that comes only after it in the same job excuses nothing,
and that reading is made only when the failure must end the job. The workflow names no `BASH_ENV`,
the line has no line continuation, and no line of the step holds `|`, `&` (other than a `&&`
token in the one-line chain below), a backtick, a parenthesis, or `trap`, `exit`, `return`,
`exec`, `source`, `.`, `eval`, `shopt`, `alias` or `function`. Then either the line is the step's
whole script, holding the requiring command alone or one chain of commands joined only by `&&`,
and every `shell:` in the workflow is one GitHub provides (`bash`, `sh`, `pwsh`, `powershell`,
`cmd`) or a bash-family custom shell (`bash`, then only `-e`, `-l`, `-u`, `-v` or `-x` flags,
`-o errexit`, `-o pipefail` or `-o nounset`, `--login`, `--noprofile` or `--norc`, then `{0}`),
on any runner, since each exits with that one command's status or the chain's; or the requiring
command is alone on its line and every job runs on a documented
GitHub-hosted Ubuntu or macOS label, plainly or as a one-element list, with no `shell:` other than
`bash` (so steps run under `bash -e`). Several commands in one pwsh step are not read: pwsh runs
the next line after a failing native command. A `&&` chain on one of several lines is not read
either: `bash -e` does not stop at a failing command in a `&&` list. `pip`, `pip3` or `python[3] -m pip`
`install --require-hashes` with `-r`/`--requirement` files requires each file, read only when every
one is a plain relative path; a file is satisfied by any scanned path with its base name, and a
command naming the file other than a pip install may write it.

**Change, A4, every rubric, earlier `uses:` steps.** A `uses:` step may write the lockfile too.
`actions/checkout`, `actions/setup-node`, `-python`, `-go`, `-java` and `-dotnet`,
`astral-sh/setup-uv`, `oven-sh/setup-bun` and `dtolnay/rust-toolchain` write none. A local composite
action (`uses: ./<path>`, its `action.yml` or `action.yaml` scanned) whose every `uses:` step is one
of those has its `run:` commands read as if inline at its `uses:` line. Any other action used in the
requiring step's job before it (third-party, a local JavaScript or container action, a composite
that uses another action, or one Cejel cannot find) leaves the requirement not determined: A4 makes
no citation and no finding, v27 scores no zero, the note never says a lockfile is not required, and
under library norms A4 carries a disclosure starting "A4 did not compute lockfile coverage, because
whether this repository requires a lockfile was not determined: ", naming both lines, listed under
"What was not established" while A4 is scored. The tox requirement reads CI's actions the same way,
in any job. A requirement that is determined is stated over one that is not.

**Change, A4, every rubric but v27, presentation only.** When such a requirement holds under library
norms, A4 carries a disclosure starting "A4 did not compute lockfile coverage under this rubric,
which scores a library's lockfile only when one is committed: ", naming the requiring file and line,
listed under "What was not established" while A4 is scored. No score, status or metric moves; v27
scores the metric 0 instead.

**Change, `witan-rubric-v27-prospective-2026-10-19` only, B3 only.** The trigger is read from the one
top-level `on:` key (a second one is not placed), never from words elsewhere in the file. A step's
or job's `if:` is a gate unless it is a one-line expression that holds on every run the workflow's
own triggers start, joined by `&&` and `||`, of: `true`; `always()`, `success()` or `!cancelled()`
(each holds on every run that reaches the job or step, and `success()` is the default); a
`github.repository == 'owner/name'` or `github.repository_owner == 'owner'` fork guard, either
way round, which holds in the repository itself (`!=` stays a gate);
`github.event_name` compared with an event name; or `github.ref`/`github.ref_name` compared with
the single literal branch a `push:` filtered by `branches:` alone (optionally with `paths`) runs
for. Names and strings compare ignoring case, as GitHub compares them. `continue-on-error:` still
keeps the file counted. A publishing action is read on any runner and under any shell; a publish
command in a `run:` line is read where every job runs on a hosted Ubuntu or macOS label, plainly or
as a one-element list (`[ubuntu-latest]`), with no `shell:` other than `bash` (`defaults: run:
shell: bash` included). A job calling a reusable workflow in this repository
(`uses: ./.github/workflows/<file>`) is followed with the caller's triggers, three levels deep.
A job's `strategy:` and matrix are not read, as on main: a publishing job is publishing whatever
its matrix, `fromJSON(...)` included.

**No rise.** Against v17: each B3 change only removes a workflow from a count, and each A4 change
adds a zero-valued metric or a finding where a requirement was missed, or adds a disclosure.
Against the previous v27 (main `7fa044f0f`), the B3 publishing rule reads no job's matrix, as main
does not, and the only rises measured on the fixtures below are the item's own instruction. Where main's v27
claimed a requirement and scored `lockfile_coverage` 0 although an earlier step uses an action Cejel
does not read, which may write the lockfile, the requirement is now not determined and the 0 is
withdrawn: A4 rises from 0.3 to 0.5 on the two fixtures of that shape, with no composite moving.
The tests check the no-rise property against v17 on every new fixture, and against main's v27,
pinned in `src/witan/__tests__/fixtures/ci-claims-main-v27.json`, on every fixture in
`ci-claims-followups.test.ts`, permitting exactly those two rises; the false-assurance suite checks
it against v17 on every existing fixture.

**Measured before and after, fixtures.** On every behaviour-corpus specimen, false-assurance
fixture and disclosure-gap fixture (251 repositories) plus the 56 fixtures of
`ci-claims-followups.test.ts` (307 repositories, 614 reports, `repo.headSha` set aside), before =
main `7fa044f0f` and after = `8489aa069`, each scoring the fixtures committed in `c975ec7a0`; 69
reports differ:
- 22 v17 reports gain only the A4 disclosure, with no score, status or metric change: the behaviour
  corpus specimen `pr-template-directory-form` and 21 false-assurance fixtures whose CI requires a
  missing lockfile.
- 2 v27 reports move in B3, 1.6 to 1.0 (`default_branch_ci_depth` 2 to 1):
  `review10-upload-only-windows-runner` and `review10-upload-only-self-hosted-runner`, upload-only
  workflows that publish through `pypa/gh-action-pypi-publish` on a runner the run-line readers
  refuse. The publish-only reader still refuses them.
- 16 v27 reproduction reports move in B3, 2.1 to 1.6 (`default_branch_ci_depth` 3 to 2), each an
  evasion: the eight #598 named and `success()`, step `${{ success() }}`, `${{ !cancelled() }}`,
  `always()`, `'PUSH'`, the fork guard, and a run-line `uv publish` on `[ubuntu-latest]` and under
  `shell: bash`. The fromJSON matrix in an unrelated job scores 1.6 on main and after (2.1 at the
  #598 candidate, `b4da33eb2`). v17 stays at 2.1 on each.
- 9 v27 reproduction reports move in A4, 0.5 to 0.3 (`lockfile_coverage` omitted to 0, a warning
  finding): the uv sync-then-run shape with `--locked` and `--frozen`, in one step, on Windows, on a
  matrix of runners and with `shell: bash`; pip `--require-hashes`; a local composite action that
  writes nothing; and an action in another job.
- 15 v17 reproduction reports change only A4's note, citation and disclosure.
- 3 v27 reproduction reports change only A4's note and disclosure (requirement not determined,
  where main printed "not required"), and 2 move in A4, 0.3 to 0.5 (not determined, where main
  claimed the requirement): the exception above.
- Every other report is byte-identical. Against the #598 candidate (`b4da33eb2`), every
  behaviour-corpus, false-assurance and disclosure-gap report is byte-identical, and 26
  reproduction reports differ.

**Measured before and after, third candidate.** The same 251 repositories plus the 71 fixtures of
`ci-claims-followups.test.ts` now (322 repositories, 644 reports, `repo.headSha` set aside), each
scoring the fixtures committed in `d11e3f529`, under main `7fa044f0f`, the second candidate's head
(#599, `20b1c8216`) and after = `c9e30ecfe`:
- Against the second candidate, 17 reports differ, all reproduction fixtures, and every
  behaviour-corpus, false-assurance and disclosure-gap report is byte-identical. 5 v27 reports move
  in B3, 2.1 to 1.6 (`default_branch_ci_depth` 3 to 2): the fromJSON matrix on the publishing job,
  literal and from a plan job's output, and `dynamic-matrix` (the matrix refusal removed), and the
  `repository_owner` fork guard on the job and reversed on the step. 6 v27 reports move in A4, 0.5
  to 0.3 (`lockfile_coverage` omitted to 0, a warning finding): the one-line `&&` chain on ubuntu
  and windows-latest, a one-line `uv sync --locked && echo synced` step before a `uv run` step, and
  the separate-step shape under `bash -l {0}`, under `bash -el {0}` on windows-latest and under a
  default `bash --noprofile --norc -eo pipefail {0}`. The same 6 v17 reports change only A4's note,
  citation and disclosure.
- Against main, 84 reports differ: 69 that are byte-identical at the second candidate (so differ
  from main there too, matching the previous measurement's count), and 15 of the 17 above (the
  two publishing-job fromJSON fixtures are byte-identical to main). No v17 score, status or metric
  moves; the only v27 rises are the two A4 rises above.

**Behaviour fingerprint.** No rubric's fingerprint moves: the disclosures are wording, which the
fingerprint excludes, and no specimen has a publishing workflow.

**Glossary.** The PR-gate CI workflow count entry, which renders in every certificate of every
rubric, now says a condition is a gate only when it can be false under the workflow's triggers or
checks the repository's own name or owner, that a publishing action is read on any runner, that a publish
command is read on the listed runner labels with no shell setting other than bash, and that a local
reusable workflow is followed. `report.json` is unchanged by it.

**Not done.** A job whose `needs:` names a job that is conditional or may fail is skipped with it;
the publishing reader does not read `needs:`, as before this entry. Jobs are not ordered against
each other, so a generator in another job still excuses a requirement. A local composite action's
own requiring commands are not read (a recall gap only). `actions/checkout` with a `ref:` or `path:`
is read as checking out the scanned tree, as before this entry.

**Published corpus: not measured.** This change was made in a runner without network access to the
public board's repositories. v17 can change there only by the A4 disclosures and the A4 note and
citation (on a repository whose CI or tox configuration requires a lockfile it does not commit); no
v17 score can move. v27 rows can move where a repository has such a requirement or a publishing
workflow these readers now see, and A4 can rise where main claimed a requirement an earlier action
may meet. The paired v27 board delta is owed before this candidate is pinned. **No holdout or
calibration ran, and this entry makes no precision or recall claim.**

Tests: `src/witan/__tests__/ci-claims-followups.test.ts` (fixtures in
`src/witan/__tests__/fixtures/ci-claims-followups-fixtures.ts`), and the updated expectations in
`src/witan/__tests__/false-assurance-v27.test.ts`.

## 2026-10-26 — v27: B3 stops counting workflows that publish, release or deploy with no pull-request trigger (#517); A4 states a lockfile the repository requires as a finding, and reads tox-uv's lock runner (#520); published corpus not measured

**Defects.** #517: v27's first closure removed CI credit only from upload-only workflows, so #517's
own reproductions, which build or install before they publish, still raised B3 when the
environment gate was removed and publishing moved onto every push to the default branch. Rebuilt
as fixtures, the PyPI shape rose from 1.6 to 2.1 under v27 (`default_branch_ci_depth` 2 to 3), as
the issue reports under v17. #520: under v27 the repository's own CI requiring a missing lockfile
scored `lockfile_coverage` 0, but no finding said the lockfile was missing (only a metric-derived
finding citing the requiring line); and a tox configuration selecting tox-uv's
`uv-venv-lock-runner`, which runs `uv sync --locked`, was not read as a requirement under any
rubric, so the library note still said a lockfile was "not required".

**Change, `witan-rubric-v27-prospective-2026-10-19` only, B3 only.** A GitHub Actions workflow is
not counted toward `default_branch_ci_depth` or `ci_script_depth` when all of the following hold,
whatever else it runs:
- its `on:` is placed by the trigger reader and holds no `pull_request`, `pull_request_target`,
  `merge_group` or `workflow_call`, and the file names no pull-request trigger anywhere;
- every `runs-on:` names a documented GitHub-hosted Ubuntu or macOS label (#564's list) and no
  line sets `shell:`;
- a step with no `if:` or `continue-on-error:` on it or its job uses `pypa/gh-action-pypi-publish`,
  `softprops/action-gh-release`, `actions/deploy-pages`, `peaceiris/actions-gh-pages` or
  `JamesIves/github-pages-deploy-action`, or runs, in command position and in a shell with no
  heredoc, guard or `||`, a registry publish or upload (`npm`/`pnpm`/`yarn`/`bun publish`,
  `twine upload`, `uv`/`poetry`/`flit`/`hatch`/`cargo publish`, `gem push`), `gh release
  create`/`upload`, `semantic-release`, `goreleaser [release]`, `docker [image] push`, or a deploy
  (`vercel`/`netlify`/`flyctl`/`fly`/`firebase`/`serverless`/`wrangler deploy`, `kubectl apply`,
  `helm upgrade`/`install`, `terraform apply`), optionally after `npx`, `bunx`, `pnpx`, `uvx` or
  `python -m`. A `--dry-run` or `--snapshot` is not a publish.
B3 names such a workflow in its note (last, after the sentences B2 shares), in a disclosure with its
own prefix ("B3 did not count CI workflows that publish, release or deploy with no pull-request
trigger, whatever else they run: "), and in the metric condition, never as a workflow Cejel did not
see run a check, because it may run checks too. B2 is not changed: B2 and B3 still agree on every
workflow not shown to run a check. Actions whose effect depends on inputs
(`docker/build-push-action`, `changesets/action`, `goreleaser/goreleaser-action`) are not read as
publishing, so a workflow using one keeps its credit. Whether an ungated publish on push should also
be a finding is a rubric question this change does not decide.

**Change, A4.** Every rubric, presentation only: a tox configuration that selects
`uv-venv-lock-runner` is a lockfile requirement, read only from the file tox itself reads (the first
of `tox.ini`, `setup.cfg` with `[tox:tox]`, `pyproject.toml` with `[tool.tox]` or `legacy_tox_ini`,
and `tox.toml`), and not when that file names `uv_sync_locked`, was not scanned, or a CI workflow may
write or bring in `uv.lock` first. The library note then names the runner line instead of saying a
lockfile is "not required", and that line is cited first. v27 only: the requirement, from a
workflow or tox, scores `lockfile_coverage` 0 under library norms (as before for workflows) and is a
`warning` finding citing the requiring line, under any norms.

**No rise.** Each change only removes a workflow from a count or adds a finding, which can only cap
a score. The new tests check the no-rise property on every new fixture. The false-assurance suite
checks it on every existing fixture.

**Measured before and after, fixtures.** On every false-assurance fixture and every behaviour-corpus
specimen (227 repositories, 454 reports), before = `6a6a5344a` (main `2ad939a71` plus the red tests)
and after = `e0064dae3`:
- v17: every `report.json` is byte-identical, except one fixture whose `repo.headSha` differs between
  any two builds, because it commits a symlink to a fresh temporary directory. That is not this
  change.
- v27: 75 reports differ, besides that same symlink fixture. 57 fixtures lose B3 credit: 54 #517
  review fixtures, the two ungated #517 issue fixtures, and the test-then-publish corner. Each falls
  to B3 1.0, from 1.6, or from 1.5 and 2.0 on one each. 22 of them move verdict from `conditional`
  to `at_risk`. The two gated issue fixtures only gain the note. 21 fixtures (six of them among the
  57) and one behaviour-corpus specimen gain the A4 warning finding, with no A4 score change. The
  full list is in the PR.

**Behaviour fingerprint.** v27 moves from
`sha256:6e03aa1bf63a31c5ec58a68cb49fb8ef571ba233cf79059a311ec55aecea5bb3` to
`sha256:dfe4e7e9ba37666f60b1ebcee4eb44917110798e9038c81eef079718db9ee7b1`. Only the A4 component
moves: `pr-template-directory-form`, whose CI runs `npm ci` with no committed lockfile, now carries
the warning finding. No report component moves, and no corpus specimen has a publishing workflow.
v17 and v18-v26 do not move.

**Published corpus: not measured.** This change was made in a runner without network access to the
public board's repositories, so the before/after across `leaderboard/corpus.json` has not run. v17
cannot move there: every scoring change is behind the v27 gate. v17 changes in two places, neither
of them a score: the A4 note and citation order on a tox lock-runner repository with no `uv.lock`,
and a sentence added to the glossary's entry for the PR-gate CI workflow count, which renders in
every v17 certificate, in Markdown, HTML and the terminal; `report.json` is unchanged by it. (Corrected 2026-10-27: this entry first said the A4 note was v17's only change.)
v27 rows can move where a
repository has a publishing workflow with no pull-request trigger, or a lockfile requirement with no
lockfile. The paired v27 board delta is owed before this candidate is pinned. **No holdout or
calibration ran, and this entry makes no precision or recall claim.**

Tests: `src/witan/__tests__/ci-claims-publish-and-lockfile.test.ts`, and the updated expectations in
`src/witan/__tests__/false-assurance-v27.test.ts`.

## 2026-10-23 — #586: A2's batched history re-read has a time budget; a spent budget is declared as an incomplete read; no public row moved (preregistered paired delta: E0-E3 held)

**Defect.** Since #567, a whole-history read that stops at Cejel's own output limit or timeout is
re-read over the commit list in rev-list pages and 1,000-commit batches. Each git call stops at
the 30-second timeout, but a batch that timed out was halved and retried, and nothing bounded the
re-read as a whole. On a slow host a re-read could take many times longer than the single read it
replaced, which before #567 gave up at the first limit (#586, from #572's review).

**Change, every rubric.** Each re-read has a time budget, `HISTORY_FALLBACK_TIME_BUDGET_MS`
(120,000 ms), checked before each of its git calls. When the budget is spent:
- the re-read stops; what it read is kept;
- the read is declared incomplete, once, through the path a read stopped at Cejel's own limit
  already takes. A scan limitation names it under every rubric, so the v17 badge is unrated and
  `--min-score` refuses. A2's recorder notes the limit, so under v27 A2 treats it as a failed read
  (ADR-0001) and, as for any failed read, abstains unless a critical finding is already confirmed;
- A2's re-scan advice counts the budget, like the timeout, as depending on the machine and its
  load.

A read that hits no limit never starts a re-read, so the budget does not apply to it.

**Budget value.** 120 s per re-read, as a default the operator can change. Measured before the
preregistration, on the measured host, by replaying the re-read's git calls through Cejel's
`execGit` on the verified full-history clones: the slowest re-read of any one read was about 2.5 s
on biomejs and 1.4 s on react, with no batch halved. 120 s is about 50 times that, and four times
the per-call timeout.

**Worst case.** The budget is checked before each git call of a re-read, so a re-read can overrun
it by one in-flight call (at most 30 s): at most about 150 s per re-read. A scan has three
re-reads (the tree enumeration, the deleted-path log and the `.env`-path log), each after its own
failed one-shot attempt (at most 30 s, or 60 s for the tree enumeration's `rev-list` and
`diff-tree`). The tests pin three re-reads per scan.

**Label (review follow-up).** A spent budget is named after the git read that found it spent, in
the words that read uses when it stops at Cejel's other limits. During the tree enumeration's
rev-list paging that is "history revision enumeration"; #592 as merged said "history tree
enumeration" there. This is a scan-path string, but it appears only when a budget is spent.
#592's preregistered result (`1886d9987`) shows that no public row reaches the budget, so all 23
reports are unaffected. The label change was not separately measured. A test on a 50,002-commit
history pins the label, and another pins that each budget starts when its re-read starts, not
when its reader begins.

**Preregistered paired delta.** `docs/experiments/public-delta-586-fallback-budget-2026-10-23/`:
preregistration `fa4fc0a7b` (baseline `d175e210a`, candidate `62924091c`), result `1886d9987`.
Every expected value held:
- E0: 23 of 23 rows in each of the four runs, with no errors.
- E1 (v17) and E2 (v27): no scoring row, placement or fingerprint moved, and no field changed. All
  23 reports are byte-identical, including biomejs and react, the two rows that take the re-read.
- E3: no row scores higher under v27 than under v17, and nothing is scored under v27 that v17
  left null or absent. The four `v27-shadow` movers (flask, fastapi, pydantic, requests) are those
  recorded since before #567.

The run shows that the budget changes no public row on the measured host. It does not exercise
the budget itself. The tests do that, with a test clock that spends a re-read's budget at a chosen
git call: a spent budget is declared under v17, v23 and v27, v27's A2 abstains when nothing
critical was found, and a read with no limit is unchanged. Whether a read reaches the budget
depends on the host, as with the timeout. The run makes no precision or recall claim.

**Fingerprint.** No behaviour fingerprint moves (`rubric-behaviour-fingerprint.test.ts` passes
with its pins): no fingerprint corpus shape reaches a re-read.

Tests: `src/witan/__tests__/a2-history-fallback-budget-586.test.ts`.

## 2026-10-22 — #567: A2's whole-history reads are paged when they hit Cejel's own output limit; v17 badges of biomejs and react become rated; no v17 score moved (preregistered paired delta: E0-E3 held)

**Defect.** A2's whole-history reads buffered their output under the git exec limit of 8 MiB (and
the 30-second timeout): `rev-list HEAD`, the `diff-tree` enumeration of credential-shaped paths,
the `.env`-path `git log`, and the deleted-path `git log`. On a large complete history a read
stopped at the limit, the rest of that read was lost, and the failure was reported in
`scanLimitations`. In the 0.6.8 confirmation's full-history clones, biomejs hit the limit on the
tree enumeration and the `.env`-path log, and react on the tree enumeration. Under v17 A2 still
scored on what was read; since #560 v27's A2 abstains there.

**Change, every rubric.** When one of those reads stops at Cejel's own output limit or timeout, it
is re-run over the commit list: `rev-list HEAD` in pages of 50,000 commits, and the enumeration and
the two logs over batches of 1,000 commits given on stdin (`git log --no-walk=unsorted --stdin`
for the logs, which prints in the input order, so the result is what one call would have printed).
A batch that still hits a limit is halved; only a single commit that still does is declared, as
before, and the rest of the history is read. A read that does not hit a limit runs exactly as
before, so no other repository changes.

**Measured.** Informally, not a preregistered run: the 23 public rows were scanned with the CLI's
defaults under v17 and v27, before (`#560` round 5, `5aaa0d314`) and after, on the 0.6.8
confirmation's full-history clones, clean and at their pinned commits before and after. 42 of 46
`report.json` pairs are byte-identical; biomejs and react differ under both rubrics:

| Row | Rubric | Before | After |
|---|---|---|---|
| biomejs | v17 | A2 verified 3.2; overall 3.0; badge "unrated: limited evidence" (two history limitations) | unchanged scores; no scan limitation; badge "3.0/4.0 conditional" |
| biomejs | v27 | A2 abstains at 0; overall 2.5, code_trust 1.8 | A2 verified 3.2; overall 3.0, code_trust 2.9 |
| react | v17 and v27 | A2 critical 1.4; overall 3.0; badge unrated (one history limitation) | unchanged scores; A2 gains an info finding ("A non-template .env file was tracked in git history; no secret-shaped value was detected."); no scan limitation; badge "3.0/4.0 conditional" |

Under v17 no score, status, metric value or verdict moves; react's A2 info-finding count moves by
one, and two badges change from unrated to rated. These are changes to the calibrated default's
reports on public rows, so the change needed the paired public-delta discipline (a preregistered
before-and-after on the corpus) before shipping.

**Preregistered paired delta, on the code that will merge.**
`docs/experiments/public-delta-567-paging-merged-2026-10-23/`: third preregistration `db2a09f2a`
(baseline `fd64796c7`, `main` with #571; candidate `ef08a9770`, `main` merged into #572), result
`2df444c35`. Every expected value held:
- E0: 23 of 23 rows in each of the four runs, with no errors.
- E1 (v17): one scoring row moved, react's A2 info finding. Placements and fingerprints did not
  move. The only other change is `scanLimitations` on biomejs and react, which became empty. The
  run records the emptied limitations. That the two v17 badges become rated follows from the v17
  gating rule. The badge text "3.0/4.0 conditional" is from the informal measurement above.
- E2 (v27): biomejs A2 went from abstaining to verified 3.2, and react moved as under v17. There
  were 10 recorded placement moves.
- E3: no row scores higher under v27 than under v17, and nothing is scored under v27 that v17
  left null or absent.

#571's change to the control-character wording was checked from the code before the run. No
forecast was changed to recorded on its account. In the run, axios's one control-character line
was the same on both sides of each pair.

Earlier runs:
- The original preregistration (`09f017229`, at the old pins) was scored once before `main` moved.
  The successor disclosed that run as a pre-plan deviation; its outputs are not used.
- The successor (`5450b687f`, baseline `75c951e40`, candidate `5b154064a`) gave result
  `6adf3a398`, where every expected value also held. It measured the code before #571 merged, so
  for the merged code this third run supersedes it. Apart from commits and digests, the two
  `paired-result.json` files are identical.

Against `main` at `fd64796c7`, the code that will merge differs from this run's candidate
(`ef08a9770`) only outside the scan path:
- the third preregistration and its result;
- this entry and its `CHANGELOG.md` entry;
- one test in `a2-history-paging-567.test.ts`, checking that batched reads word #571's
  control-character limitation as the one-shot reads do;
- two lesson seeds.

The run makes no precision or recall claim.

Tests: `src/witan/__tests__/a2-history-paging-567.test.ts`.

## 2026-10-22 — #569: the control-character scan limitation calls a path credential-shaped only when the rubric's own history rules do; no score moved; axios's report changes in one line

**Defect.** Three history reads (the `.env`-path `git log`, the `diff-tree` enumeration and the
deleted-path `git log`) leave out a path whose name contains control characters, and each added the
scan limitation "Git history contained a credential-shaped pathname with control characters. Cejel
omitted that path from historical blob inspection and continued with reduced history evidence." for
every such path, credential-shaped or not. On the public row axios the only such path is
`\bMIGRATION_GUIDE.md` (a backspace before the name), so axios's v17 and v27 reports stated something
false. Found while fixing #560's review findings.

**Change, every rubric (presentation only).** One rule, shared by all three readers, chooses the
sentence: the path is `.env`-shaped, or its name is credential-shaped under the rubric's own history
grammar (the name-shape half of `isCredentialHistoryPath`, with the rubric's flags; under
`witan-rubric-v23-prospective-2026-09-06` that includes key-shaped JSON such as
`service-account.json`, under the other rubrics it does not). The hard-excluded-directory rule is
not applied to the wording: a path in `node_modules/` named `secret.key` has a credential-shaped
name, and "not credential-shaped" would say otherwise; when in doubt the rule errs toward the
credential-shaped sentence. Such a path keeps the sentence above; any other gets "Git history
contained a pathname with control characters that is not credential-shaped. Cejel did not read that
path in its history scans." The two #571 review passes (AI reviewers) found three faults in earlier
versions of this change: the wording used the grammar's defaults, so a v23 key-shaped JSON path was
called "not credential-shaped"; the readers used different rules, so `vendor/x<BS>/.env` got both
sentences; and the hard-excluded-directory rule made `node_modules/a<TAB>b/secret.key` "not
credential-shaped". Each has a test. Both
are scan limitations, so the v17 badge stays unrated and `--min-score` still refuses wherever one
appears; dropping the limitation for such paths was not chosen, because it would change those
outcomes. A2's incomplete-read rule (#560) is unchanged: it counts only a credential- or
`.env`-shaped path.

**Measured.** Informally, not a preregistered run: the 23 public rows were scanned with the CLI
under v17 (the default), v23 and v27, at `main` `c9d341d5f` and at this change, on the 0.6.8
confirmation's full-history, unfiltered clones, each at its corpus commit and clean before and
after, each scan into a fresh output directory, all 138 exiting 0. 66 of 69 `report.json` pairs are
byte-identical; axios differs under each of the three rubrics in exactly the one scan-limitation
line. Two independent grounds agree: a NUL-safe walk of every path in each clone's history finds a
control-character path only in axios (`\bMIGRATION_GUIDE.md`), and the review passes reproduced the
difference and the hashes. No score, status, metric value, finding count, verdict, badge rating or
fingerprint moves. The method, both scanner commits, the clone pins, each scan's exit code and the
sha256 of every report are in `docs/experiments/limitation-wording-569-2026-10-22/byte-identity.json`.

Tests: `src/witan/__tests__/history-control-character-limitation-569.test.ts` (12 tests, including
the three review faults above, each path yielding exactly one sentence).

## 2026-10-22 — #556: an incomplete read of the commit history no longer takes A2 out of the composite or lets it score higher under v27; every rubric says when A2's applicability was decided from one; no v17 score moved; one v27 row of the 0.6.8 confirmation moves

**Defect.** A2 reads commit history in two places: an `.env` path in `git log HEAD`, and the
history secret scan (the credential-path enumeration over every commit, the deleted-path scan, and
the historical blob reads). On a shallow clone those reads see only the commits present. On a
partial clone (`--filter=blob:none` or `--filter=tree:0`) the objects they need are not present,
and Cejel's git boundary denies every transport, so the reads fail. A read that failed, timed out
or exceeded its output limit was recorded in `scanLimitations` ("Cejel continued with reduced Git
history evidence") and then treated as having found nothing. A repository whose only A2 surface is
a secret-bearing `.env` committed and later deleted therefore:
- became A2 not applicable on a shallow or treeless clone, so A2 left the composite and the
  critical finding the full clone reports disappeared;
- scored A2 warning 2.8 instead of critical 1.4 on a blobless clone, or wherever the blob read
  failed, because the `.env` path was visible and its value was not.

Either way the score rose because Cejel read less. A review pass on #554 (an AI reviewer)
reproduced the shallow case under v27 (full clone: A2 critical 1.4, overall 2.1; `--depth 12`: A2
not applicable, overall 2.2) and reported it under v17 at depth 1. The first review pass on #560
(also an AI reviewer) reproduced the partial-clone cases. v27's shallow-clone A2 abstention (#442)
reached neither: the not-applicable gate runs first, and #442 tested for a shallow clone only.

**Which inputs are history-dependent.** The gate marks A2 not applicable only when it finds none
of the following:
- In the tree: a data layer (migrations or a DB client import), an `.env` template, a committed
  `.env` file, a `.gitignore` `.env` rule, a confirmed secret, or signing/HMAC/secret-comparison
  code.
- In history: an `.env` path in `git log HEAD`, or a finding from the history secret scan.

Both history reads run whenever the tree conditions hold, and the gate requires the tree
conditions, so every not-applicable decision rests on history reads that found nothing. The
scored result rests on the history secret scan too.

**The rule.** A2's history evidence is incomplete when the clone is shallow (`git rev-parse
--is-shallow-repository`), or when any of A2's own history reads failed: `git log HEAD` for `.env`
paths, `rev-list HEAD` and the `diff-tree` enumeration, the deleted-path `git log`, the per-path
`git log` for deleted paths, or a historical blob read (`git show`). A failed read is one that
reports a git error, the 30-second timeout or an output limit; Cejel counts what it detected, so
the report names the failed read, not a cause such as a partial clone. Which of these a failure
is comes only from Node's error code and git's own diagnostic lines, never from text a repository
path can reach (see "Review round 4" below). Cejel distinguishes these causes it can detect, and
the note and disclosure advise per cause:
- a shallow clone: re-scan a full clone;
- a read that stopped at one of Cejel's own limits (the 8 MiB output limit on history enumeration,
  the 500 KiB limit on one historical blob, or the 30-second timeout): the limit is named. A
  re-scan of the same repository will not lift an output limit; it may not lift the timeout, which
  depends on the machine and its load. These limits fire on complete clones too,
  systematically on large histories (biomejs and react below); streaming those reads is #567. The
  history secret scan's cap of 5,000 historical files counts the same way: a scan that stops at the
  cap before reading every candidate is an incomplete read ("Cejel's scan of earlier commits for
  credential-shaped values stopped at its own cap of 5,000 historical files"). Until this change a
  capped scan with nothing found let A2 be marked not applicable, or score, as if it had read every
  candidate. The cap is not a git failure, so it adds no scan limitation (one would make every v17
  badge unrated and `--min-score` refuse); where A2 scores, the scan's existing finding names it;
- any other failed read (a missing object, as on a partial clone, or a git error): "Cejel could not
  read part of the commit history", and re-scan a full, unfiltered clone;
- a credential- or `.env`-shaped path in history left unread because its name contains control
  characters (Review round 4): "Cejel left a credential-shaped path in the commit history unread
  because its name contains control characters (the scan limitations say so)", and a re-scan of the
  same repository will not lift Cejel's own rule on control characters in paths;
- git itself could not be run while a `.git` entry is visible from the scanned path (Review round
  4, #568): "git could not be run on the scanning host, so Cejel read none of the commit history",
  and re-scan on a host where git is installed. Not a git failure, so no scan limitation.

The operator decided how Cejel's own limits count on 2026-10-22, in reply to "What should v27 do when
an A2 history read hits one of Cejel's own size or time limits on a complete clone?". The reply was
"1": a limit hit counts as a failed read, so v27's A2 abstains at 0, kept in the composite; the
5,000-file cap counts as an incomplete read too; the cause is fixed by streaming (#567). The other
option, treating a limit hit as a coverage limit, was not chosen because it would drop A2 from the
composite, which can raise a score (#526,
[comment 6337508926](https://github.com/BargLabs/cejel/issues/526#issuecomment-6337508926)).

A path skipped for control characters in its name is counted only when A2 would otherwise have read
it (credential- or `.env`-shaped); the rule that skips it is unchanged, and so is its scan
limitation. Until Review round 4 such a path was not counted, which let a value kept under such a
name stay out of the scan with A2 marked not applicable. The separate 500-file budget for
PEM-widened candidates applies only under `witan-rubric-v23-prospective-2026-09-06`, not v27, and is
unchanged. On a complete clone whose history reads
all completed, and in a directory that is not a git repository, nothing changes under any rubric.

**`witan-rubric-v27-prospective-2026-10-19` (scoring).** Where A2's history evidence is incomplete
and no confirmed critical finding stands, A2 abstains through the existing shallow-clone abstention
(`insufficient_data`, kept in the composite at 0, the read-failure treatment of ADR-0001). This
applies on the not-applicable path and on the scoring path alike. The note names the detected cause:
"A2 abstained: this repository is a shallow clone, …" (unchanged on the scoring path; on the
not-applicable path it adds "A2 would otherwise have been marked not applicable on a decision that
rests in part on its scans of earlier commits for .env files and credential-shaped values"), or
"A2 abstained after an incomplete read of this repository's commit history: …", naming each
detected cause and the advice above. The v27 shallow-history sentence no longer says "A
criterion that is not applicable stays not applicable"; it says A2 abstains "including where it
would otherwise be marked not applicable". Its composite sentence is now exact: a shallow-clone
abstention counts as 0, and a content-read abstention whose every skip was one of Cejel's own size,
type or file-kind limits is left out of the composite, as before. This can only lower a score: a
criterion that was out of the composite, or scored above 0, now counts at 0.

**Review round 4 (#560 review pass 1 on `ae236c9f3`, an AI reviewer).** Three code changes:
- **Classification of a failed git read.** Cejel classified a failed git command from stderr plus
  Node's error message, and Node's message repeats the whole command line, which for A2's history
  reads carries repository paths (`git show <commit>:<path>`, `git log -- <path>`). On a blobless
  clone, a deleted secret in `secrets/not a git repository.txt` made its failed blob read look like
  "no repository here", an expected absence Cejel does not report: no scan limitation, no
  abstention, and A2 not applicable under v17 and v27, scoring above the complete clone's critical
  finding (reviewer's repro: overall 1.9 to 2.1, code_trust 2.3 to 2.7). `secrets/timeout.txt` or
  `secrets/maxBuffer.txt` made the same failure read as one of Cejel's own limits, with the advice
  that a re-scan would not lift it. Classification now reads only the spawn error code (ENOENT,
  ENOBUFS or ERR_CHILD_PROCESS_STDIO_MAXBUFFER, ETIMEDOUT) and git's own "no repository" messages,
  each matched as git's exact text from the start of a stderr line (to its end wherever git could
  print a path after it); a bare SIGTERM is no longer called a timeout. Round 4's first version
  emptied quoted spans and then matched one phrase anywhere later in the line, which an unquoted
  path still reached (round 5, below). This applies to every git call Cejel makes, under every rubric.
  It can change a v17 report only where a git read already failed: such a failure, dropped before
  because a path on the command line named a git message, now appears in `scanLimitations`, which
  leaves the v17 badge unrated and makes `--min-score` refuse; and a limitation that named a
  timeout or output limit only because of a path now says the read failed.
- **git itself unavailable (#568).** When git cannot be run (ENOENT), every read reports an
  expected absence, so a repository whose only A2 surface was a deleted secret became A2 not
  applicable with nothing said. Where a `.git` entry is visible from the scanned path (the scanned
  directory or a parent, within the discovery bounds Cejel already uses), A2 now counts its history
  read as incomplete; with no `.git` entry, nothing changes. No scan limitation is added.
- **Control characters.** As described under "The rule".

Under v27 A2 abstains at 0 in each new case unless a confirmed critical finding stands; under every
other rubric A2's scoring is unchanged and, where it is not applicable, its disclosure names the
cause. Failed-read abstentions start with "A2 abstained after an incomplete read of this
repository's commit history"; the control-character cause adds "unread because its name contains
control characters" to the note, and the git-unavailable cause adds "git could not be run on the
scanning host". Tests: `git-failure-classification-560.test.ts`, `a2-history-path-names-560.test.ts`,
`a2-history-read-failures-560.test.ts`, `a2-history-control-characters-560.test.ts`,
`a2-history-git-unavailable-560.test.ts`, and the classification cases in `git-exec.test.ts`.
The operator directed these fixes on 2026-10-22, and in a third ADR-0001 ruling the same day
("for adr-0001 add them") extended the read-failure treatment to the two new causes (a
control-character path, git unavailable), alongside a shallow clone, a failed history read, Cejel's
own output and time limits and the 5,000-file cap (#526,
[comment 6341266476](https://github.com/BargLabs/cejel/issues/526#issuecomment-6341266476)). The
control-character limitation's wording, which calls every such path credential-shaped, is #569.

**Review round 5 (#560 review pass 1 on `cf7fde7ac`, an AI reviewer).**
- **F1, classification.** git prints a missing object's path unquoted ("fatal: bad object
  <commit>:<path>"), and the round-4 pattern for "not inside a work tree" matched that phrase
  anywhere later in the line. A deleted `.env` holding a secret, under a directory named `not
  inside a work tree`, with its blob gone, was dropped as an expected absence: no scan limitation,
  no abstention, A2 a warning (overall 0.7) above the intact repository's critical (0.4), under v17
  and v27. Every "no repository" pattern now matches git's exact message from the start of the line
  (that phrase is not one of git's messages, so it is gone); a missing object under a directory
  named after each recognised message is tested.
- **F2, submodules.** A gitlink (mode 160000) at a credential-shaped path was read as a file; the
  read always failed, so a complete clone with a submodule at, say, `config/secrets` reported
  "historical blob read failed" under every rubric (as `main` did) and, since round 4, abstained
  under v27 and disclosed an incomplete read under the other rubrics, all falsely. When a
  historical read fails, Cejel now checks that commit's entry (`git diff-tree --raw`) and skips a
  gitlink without counting it. Other reads are unchanged. **v17 report change:** for such a
  repository the "historical blob read failed" scan limitation disappears; if it was the only one,
  the v17 badge becomes rated and `--min-score` applies.
- **F3, tests.** The `.git` visibility check behind #568 is tested directly: from a subdirectory,
  through a worktree's or submodule's `.git` file, with no `.git` entry, and stopping at the
  discovery ceiling of a confined scan.

Tests: `a2-history-round5-560.test.ts`, `git-metadata-visibility-560.test.ts`.

**Review round 6 (#560 review pass 2 on `5aaa0d314`, an AI reviewer).** Round 5's exact list
recognised only the "(or any of the parent directories)" and "(or any parent up to mount point)"
forms of git's "not a git repository" message. git 2.50 has others: "not a git repository: %s" (a
`.git` file whose gitdir is missing, as in a copied submodule or worktree, or `GIT_DIR`), "not a git
repository: '%s'", and "Not a git repository". With a dangling `.git` file, HEAD resolution then
threw and the scan failed, where `main` completes it as a directory with no repository. Every form
is now recognised by the message's start, anchored at the start of the line, which a path cannot
reach; the code lists git's full set of no-repository messages. The scan completes again under v17
and v27, as on `main`, so no report changes against `main` here.

Only git's first "fatal: " line is classified, since git dies after printing it. A repository path
holding a line break could otherwise, inside a message where git prints the path unquoted ("fatal:
bad object <commit>:<path>"), start a second line read as "not a git repository". Every
non-test `execGit(` call (`git grep -n "execGit(" -- src`, tests excluded) was checked for
repository paths in its arguments. On the witan scan path, the historical blob read
(`show <commit>:<path>`), the gitlink check (`diff-tree … -- :(literal)<path>`) and the per-path
log (`log … -- :(literal)<path>`) take only history paths that passed the control-character skip (a
line break is a control character); the ignore-rule check (`check-ignore -- <target>/`) takes the
scan target's own path; the other calls in `src/witan/repo-signals.ts`, `src/witan/history-depth.ts:40`
and `src/witan/public-scan.ts:178` take no path, nor do `src/packs/llm/files.ts:39` and `:46`. One
call outside the witan scan path takes a repository path:
`src/packs/d-series/unobserved-control.ts:382` runs `git log --reverse -S<text> -- <path>` with a
tracked path and no literal pathspec; its failure handling ignores the classification (any failure
gives no anchor), so classification cannot change what it reports. A history path holding a line break and a git message is tested: it is counted under
the control-character rule and never read.

Pass 1 on `5aaa0d314` (a fresh AI reviewer) found the same failure as R5-1 on a copied `git worktree`
checkout whose worktree had been removed (F5; `main` completes the scan, `5aaa0d314` failed), and
three more:
- **A `.git` git cannot open (F5, related).** With git present and a `.git` entry visible, git can
  still report "no repository" (a dangling gitdir, as in that copied worktree). That was an expected
  absence, so A2 was marked not applicable without reading any history, while git being absent with
  `.git` visible abstains (#568). A2 now counts it as unread history too, when `git rev-parse
  --git-dir` also fails (a repository whose branch has no commits yet opens and is not counted).
  Under v27 A2 abstains at 0: "a .git entry is present but git could not open it as a repository,
  so Cejel read none of the commit history", advising "Re-scan a checkout that git can open (a full
  clone, not a copied worktree or submodule)." Other rubrics disclose it where A2 is not applicable.
  No scan limitation is added, and no other criterion's handling of "no repository" changes. **The
  operator confirmed it on 2026-10-23** (ADR-0001, "Operator ruling (2026-10-23, fourth)"; #526,
  [comment 6354162174](https://github.com/BargLabs/cejel/issues/526#issuecomment-6354162174)).
  The operator gave no reasons. It is a read failure under that ruling, as git being unavailable is.
- **Case (F6).** Only the "not a git repository" forms (including git's capitalised "Not a git
  repository") and "needed a single revision" (git prints "Needed") are matched case-insensitively;
  the other no-repository messages are matched exactly.
- **Pathspec magic (F7, before #560).** The per-path history log passed a deleted path as a
  pathspec, so a deleted file named `:(exclude)secrets` matched other paths' commits and their reads
  failed: a false failed read (and, since #560, a false abstention or disclosure). The path is now
  passed as `:(literal)`, as the gitlink check already was. **v17 report change:** for such a
  repository the false "historical blob read failed" limitation disappears. The ignore-rule check
  (`check-ignore -- <target>/`) takes the scan target the user named, not a history path, and is
  unchanged.

Tests: `a2-history-round5-560.test.ts` (dangling gitdir, copied worktree, a repository with no
commits, a newline path, a pathspec-magic name), `git-exec.test.ts`.

Round 7 (pass 1 on `3a941f9bb`, a fresh AI reviewer; pass 2 approved):
- **G1.** On the scoring path, v27's note always added "so the scan for credentials and .env files in
  earlier commits read only part of the history", so where git could not be run, or could not open
  the repository, it read "Cejel read none of the commit history, so … read only part of the
  history". When either of those causes holds no history read could succeed, so the note and the
  every-rubric disclosure now report only that cause and its advice; otherwise they say "only part".
  The exact sentences for all eight single causes and four combinations, on both paths and in the
  disclosure, are pinned (`a2-history-sentences-560.test.ts` and its fixture).
- **G2.** A stray empty `.git` directory in a parent of a directory that is not a repository made it
  read as a repository git could not open. A `.git` entry now counts, for that cause and for git
  being unavailable, only as a directory holding `HEAD` or a file whose first 4 KiB hold a
  `gitdir:` line (`git-metadata-visibility-560.test.ts`).

Round 8 (pass 1 on `e337befd5`, a fresh AI reviewer; pass 2 approved):
- **H1 (a regression from round 7's G2).** The tightened `.git` check used an existence test for
  `HEAD`, which reports "absent" when the directory cannot be read, so a `.git` directory of mode 000
  looked like a stray one: A2 scored on the tree alone, above the complete clone, and said nothing
  (round 6 abstained). A `.git` directory now counts unless reading it proves `HEAD` absent (ENOENT
  or ENOTDIR); a permission error or any other error counts it as git metadata.
- **L1 (before #560).** A `.git` symbolic link whose target is gone (a copied checkout, the symlink
  twin of a copied worktree) was treated as no repository. Any symbolic link named `.git` now counts
  as git metadata, so it is a repository git could not open.

Under v27 A2 abstains at 0 in both cases unless a confirmed critical finding stands; every other
rubric keeps its scoring and, where A2 is not applicable, now carries the disclosure ("a .git entry
is present but git could not open it as a repository, so Cejel read none of the commit history").
A `.git/HEAD` that is itself a directory counts as git metadata (conservative; unchanged). Tests:
`git-metadata-visibility-560.test.ts` (a mode-000 `.git`, skipped on Windows and as root; a dangling
`.git` symlink). The 23 public rows, re-measured with the CLI against round 7, are byte-identical
(46 of 46 reports): both cases need a `.git` that git cannot open, which no complete clone has.

Round 7 was merged with `main` after #562 and measured on the same clean, pinned clones with the
CLI, under v17 and v27, against round 6 (`3a941f9bb`). All 23 v17 `report.json` files are
byte-identical. Each of the 23 v27 files differs only in `rubricBehaviourFingerprint` (#562's
`sha256:6e03aa1b…` in place of `sha256:fb4edfa0…`); no score, status, metric, finding, note or
disclosure differs, and biomejs stays at overall 2.5 with A2 abstaining at 0.

Round 6 was measured like rounds 4 and 5: the 23 public rows under v17 and v27 against round 5
(`5aaa0d314`), on the same clean, pinned clones. All 46 `report.json` pairs are byte-identical.

Round 5 was measured like round 4 (below): the 23 public rows under v17 and v27 with round 5's code,
against round 4's (`cf7fde7ac`), on the same clean, pinned clones. All 46 `report.json` pairs are
byte-identical; no row has a gitlink at a credential-shaped path in its history, or a failed read
whose path names a git message.

**B2 checked for the same class.** B2's history read (`readRecentCommits`, `git log` of commit
subjects) needs commits only, which shallow and partial clones both hold, so a partial clone reads
its whole window. A failed read throws and ends the scan; it cannot score B2 higher. v27's
shallow-clone B2 abstention (#442) is unchanged.

**v27's identifier.** v27 shipped, prospective and opt-in, in v0.6.8 (tagged at `74b3af581`), which
predates this change. Its v27 certificates of such clones report A2 not applicable (shallow,
treeless) or a warning (blobless); builds with this change report the abstention under the same
identifier.
The operator directed the #556 fix on 2026-10-22. Keeping the identifier is consistent with the
accepted #526 ruling, under which a change to v27's scoring makes a new candidate; it was not a
separate operator decision. Because no behaviour fingerprint moves (below), the candidate is named
by commit: this change's merge commit, on top of #562's, recorded after merge (#563). 0.6.8's public confirmation scored
full-history clones, and its v17 results do not change, but one of its v27 rows does: biomejs, whose
history reads exceed Cejel's own output limit on a complete clone (see "Public board" below).

**Every other rubric, v17 included (presentation only).** Scoring is unchanged. Where A2 is marked
not applicable while its history evidence is incomplete, its `criteria[].disclosures` (report
format 1.8, no new field) carries a sentence starting "A2's applicability was decided from an
incomplete read of the commit history:", naming only the causes Cejel detected:
- shallow: "this clone is shallow, so Cejel's scans of earlier commits read only the commits it
  holds";
- own limit: "some of Cejel's reads of earlier commits stopped at Cejel's own 8 MiB output limit"
  (or whichever limit fired);
- other failed read: "Cejel could not read part of the commit history";
- the cap: "Cejel's scan of earlier commits for credential-shaped values stopped at its own cap of
  5,000 historical files";
- a control-character path: "Cejel left a credential-shaped path in the commit history unread
  because its name contains control characters (the scan limitations say so)";
- git unavailable: "git could not be run on the scanning host, so Cejel read none of the commit
  history";

with "(the scan limitations name each failed read)" after a failed read, then "Marking A2 not
applicable rests in part on Cejel's scans of earlier commits for .env files and credential-shaped
values, so a complete read of the history may make A2 applicable and give it a score." It ends with
the advice for each cause: "Re-scan a full clone (for actions/checkout, set fetch-depth: 0)." for a
shallow clone; "Re-scan a full, unfiltered clone (for actions/checkout, set fetch-depth: 0 and no
filter)." for any other failed read; "Re-scan on a host where git is installed." where git could
not be run; "A re-scan of the same repository will not lift Cejel's own limit." for an output limit
or the cap; "A re-scan of the same repository may not lift Cejel's own timeout, which depends on
the machine and its load." for the timeout alone (with an output limit or the cap as well: "…will
not lift Cejel's own limit on size, and may not lift its timeout, which depends on the machine and
its load."); and "A re-scan of the same repository will not lift Cejel's own rule on control
characters in paths." for a control-character path. The certificate lists it under "What was not established" while A2 is not applicable. A
content-read abstention that replaces the not-applicable result drops it. Where A2 scores on a
failed history read (the blobless case), v17 already lists the failed read in `scanLimitations`,
which makes the badge unrated and `--min-score` refuse; that is unchanged. The v17 shallow-history
sentence ("on a full clone their results may differ") already covers applicability and is
unchanged. No score, status, metric value, finding count or fingerprint moves under v17-v26.

**Measured, `main` `71ea38993` against this change, every selectable rubric.** The behaviour
corpus, the false-assurance fixtures and the disclosure-gap fixtures, 2,255 reports, and the new
#556 shapes:

| Set | Scoring-surface moves | Byte differences |
|---|---|---|
| Behaviour corpus (330 reports) | 0 | 0 |
| False-assurance fixtures | 0 | 2, v27 only: the reworded shallow-history sentence on the two depth-1 fixtures, where A2 is applicable and its score is unchanged |
| Disclosure-gap fixtures | 2, v27 only | 20 under v17-v26: the A2 disclosure on the same two depth-1 checkouts |
| New #556 shapes (12 shapes × full, depth 1, depth 12, blobless, treeless, missing history blobs; 792 reports) | 20, v27 only | the A2 disclosure where A2 is not applicable on incomplete history under v17-v26 |

No fixture in the first three sets has a failed history read. Another 11 reports
(`review4-a4-working-directory-through-tracked-symlink`, every rubric) also differ between two runs
of `main` itself: that fixture is not hermetic, and none of its scoring surfaces moved.

The two disclosure-gap moves are `b3-master-target-depth-1-clone` and `b3-master-target-ci-fetch`
(depth-1 checkouts with no A2 surface): under v27, A2 not applicable becomes `insufficient_data` at
0, overall 1.8 to 1.5, code_trust 2.3 to 1.7, process_trust unchanged.

"Missing history blobs" is a blobless clone with its partial-clone configuration removed, so git
treats it as complete and the historical blob read fails: a stand-in for any failed history read on
a repository that is neither shallow nor partial.

**v17 against v27 on the #556 shapes** (A2; overall / code_trust; process_trust is 1.4
throughout). The complete clone scores the same under v17 and v27.

| Shape | Full clone | Clone | v17 (unchanged) | v27 before | v27 after |
|---|---|---|---|---|---|
| secret deleted in history, nothing else (the issue's shape) | critical 1.4; 1.8 / 2.2 | depth 1 or 12 | not applicable; 2.0 / 2.5, + disclosure | not applicable; 2.0 / 2.5 | abstains; 1.7 / 1.9 |
| | | blobless, missing blobs | warning 2.8; 2.0 / 2.6 | warning 2.8; 2.0 / 2.6 | abstains; 1.7 / 1.9 |
| | | treeless | not applicable; 2.0 / 2.5, + disclosure | not applicable; 2.0 / 2.5 | abstains; 1.7 / 1.9 |
| secret deleted in history, with a data layer or crypto surface | critical 1.4; 1.8 / 2.2 | blobless, treeless, missing blobs | warning; 2.0 / 2.6 | warning; 2.0 / 2.6 | abstains; 1.6-1.7 / 1.8-1.9 |
| | | depth 1 or 12 | warning; 2.0 / 2.6 | abstains (#442) | unchanged |
| no A2 surface | not applicable; 2.0 / 2.5 | depth 1 or 12 | not applicable, + disclosure | not applicable; 2.0 / 2.5 | abstains; 1.7 / 1.9 |
| | | treeless | not applicable, + disclosure | not applicable; 2.0 / 2.5 | abstains; 1.7 / 1.9 |
| | | blobless, missing blobs | not applicable (every read completed) | not applicable | unchanged |
| no secret, with a data layer or crypto surface | warning; 2.0 / 2.6 | treeless | warning | warning; 2.0 / 2.6 | abstains; 1.6-1.7 / 1.8-1.9 |
| | | depth 1 or 12 | warning | abstains (#442) | unchanged |
| | | blobless, missing blobs | warning (every read completed) | warning | unchanged |
| secret in the tree (any) | critical 1.4; 1.8 / 2.2 | every clone | critical | critical | unchanged |

Under v27, no incomplete clone's composite or A2 score exceeds its complete clone's in any of the 60
incomplete cases, and 32 score lower. A blobless clone whose history holds no credential-shaped path
needs no historical blob, so its reads complete and nothing changes. Under v17 the issue's shape
still scores higher on every incomplete clone: that is the calibrated default, now disclosed where
A2 is not applicable, and already flagged in `scanLimitations` where a read failed.

**Fingerprints.** No rubric's behaviour fingerprint moves with this change: the behaviour corpus
holds no shallow or partial clone and no failed history read. v17 stays
`sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4`. #562, which landed
first, moved v27's from 0.6.8's
`sha256:fb4edfa0bdf0d8153af3f84a4b72d4eab6da3fd6e0b2e3e494cea9542ded45a0` to
`sha256:6e03aa1bf63a31c5ec58a68cb49fb8ef571ba233cf79059a311ec55aecea5bb3`; this change, merged on
top of #562, leaves it at `sha256:6e03aa1b…` although v27's behaviour on incomplete history changed.
So the fingerprint alone does not tell #562's candidate from the combined one: the combined
candidate is `sha256:6e03aa1b…` at this change's merge commit, recorded after merge (#563).

**Public board.** The board is scored from full-history, unfiltered clones (the public-delta
harness refuses a shallow or filtered target), but a complete clone can still have a failed history
read. Informal measurement, not a preregistered run: the 23 public rows were re-scored at this
change, under v17 and v27, on the same full-history clones the 0.6.8 successor confirmation used
(`docs/experiments/public-delta-0-6-8-successor-2026-10-21/`), with its options, and compared byte
for byte with that run's candidate reports (the candidate differs from this change's base only in
records, with no change under `src/`). The clones were verified clean and at their pinned commits
before and after each scan.

| Rubric | Rows | Byte-identical | Moved |
|---|---|---|---|
| v17 | 23 | 23 | none: no A2 disclosure appears, since A2 is scored, not not-applicable, on every row with a failed history read |
| v27 | 23 | 22 | biomejs |

No row's history secret scan stops at the 5,000-file cap: no report, before or after this change,
carries the scan's cap finding or the cap wording, and no not-applicable row moved.

Every row, A2 and overall (and code_trust under v27):

| Row | v17 (this change = 0.6.8 run, byte-identical) | v27, 0.6.8 run | v27, this change | Failed history reads |
|---|---|---|---|---|
| react | critical 1.4; 3.0 | critical 1.4; 3.0 / 2.1 | unchanged | 1 |
| vue | not applicable; 3.0 | not applicable; 3.0 / 2.4 | unchanged | 0 |
| svelte | verified 3.4; 3.1 | verified 3.4; 3.1 / 2.8 | unchanged | 0 |
| django | warning 2.8; 3.1 | warning 2.8; 3.1 / 2.6 | unchanged | 0 |
| flask | verified 3.2; 2.9 | verified 3.2; 2.9 / 2.7 | unchanged | 0 |
| fastapi | warning 2.8; 3.1 | warning 2.8; 3.1 / 2.8 | unchanged | 0 |
| express | not applicable; 3.1 | not applicable; 3.1 / 3.0 | unchanged | 0 |
| vite | verified 3.2; 3.4 | verified 3.2; 3.4 / 2.8 | unchanged | 0 |
| esbuild | not applicable; 2.6 | not applicable; 2.6 / 2.6 | unchanged | 0 |
| biomejs | verified 3.2; 3.0 | verified 3.2; 3.0 / 2.9 | **abstains at 0; 2.5 / 1.8** | 2 |
| requests | verified 3.2; 3.0 | verified 3.2; 3.0 / 2.6 | unchanged | 0 |
| pydantic | not applicable; 3.2 | not applicable; 3.2 / 2.9 | unchanged | 0 |
| axios | verified 3.6; 3.3 | verified 3.6; 3.3 / 2.6 | unchanged | 0 |
| zod | verified 3.6; 3.2 | verified 3.6; 3.2 / 3.1 | unchanged | 0 |
| scorecard | not applicable; 2.9 | not applicable; 2.9 / 2.2 | unchanged | 0 |
| ripgrep | not applicable; 2.1 | not applicable; 2.1 / 2.1 | unchanged | 0 |
| guava | not applicable; 1.9 | not applicable; 1.9 / 1.6 | unchanged | 0 |
| cobra | not applicable; 2.5 | not applicable; 2.5 / 2.6 | unchanged | 0 |
| sinatra | not applicable; 2.2 | not applicable; 2.2 / 2.0 | unchanged | 0 |
| automapper | not applicable; 2.1 | not applicable; 2.1 / 2.0 | unchanged | 0 |
| fmt | not applicable; 2.7 | not applicable; 2.7 / 2.0 | unchanged | 0 |
| carddemo | not applicable; unscored | not applicable; unscored | unchanged | 0 |
| cejel | verified 3.3; 2.7 | verified 3.3; 2.7 / 2.3 | unchanged | 0 |

| Row (v27) | Failed history reads in `scanLimitations` | A2 | overall | code_trust | process_trust |
|---|---|---|---|---|---|
| biomejs | history tree enumeration and environment-file history scan, each over the 8 MiB output limit | verified 3.2 to `insufficient_data` 0 | 3.0 to 2.5 | 2.9 to 1.8 (A2 kept in the denominator: (2.2 + 0 + 3.2) / 3) | 3.1, unchanged |
| react | history tree enumeration over the 8 MiB output limit | critical 1.4, unchanged (the confirmed critical finding stands) | 3.0, unchanged | 2.1, unchanged | 3.9, unchanged |

biomejs's v27 overall falls below its v17 overall (3.0), so v27 still does not rise above v17 on any
row. biomejs's new v27 note reads "A2 abstained after an incomplete read of this repository's commit
history: some of Cejel's reads of earlier commits stopped at Cejel's own 8 MiB output limit (the
scan limitations name each failed read), … A re-scan of the same repository will not lift Cejel's
own limit." For this candidate, that contradicts the 0.6.8 result's "v27 added no A2 or B2
abstention on any row": on the same clones this candidate adds one A2 abstention (biomejs). The
0.6.8 record is unchanged; it describes the candidate it measured. These limits are Cejel's own: the history reads buffer their whole output, and on these large
histories it exceeds 8 MiB. The operator's ADR-0001 ruling of 2026-10-22 names an output limit as a
failed read, so v27 abstains as designed; the real fix is streaming those reads (#567). The v17
board is unchanged; there is no published v27 board. #562's statement that the 0.6.8 v27 table
still describes v27's public scores held for #562's candidate; with this change, biomejs's v27 row
moves.

Review round 4 was measured the same way, informally: the 23 rows were scanned with the CLI's
defaults under v17 and v27, once at `ae236c9f3` (before round 4) and once with round 4's code, on
the same full-history clones, verified clean and at their pinned commits before and after. All 46
pairs of `report.json` are byte-identical, so round 4 moves no row under either rubric (biomejs's
v27 abstention above is unchanged: overall 2.5, code_trust 1.8). No row has a failed history read
whose path names a git message, a credential- or `.env`-shaped history path with control
characters (axios's one control-character path, `\bMIGRATION_GUIDE.md`, is neither, so it stays
uncounted), or a scan without git.

**Classification.** Under v27 this changes scoring, so it makes a new v27 candidate (dated
addition to `docs/reviews/v27-false-assurance-closure-2026-10-19.md`). Under every other rubric it
is presentation only, except round 4's git-failure classification, which can add a v17 scan
limitation where a failed history read was dropped before (the v17 badge is then unrated and
`--min-score` refuses). No holdout or calibration ran, and this entry makes no precision or recall
claim. Tests: `src/witan/__tests__/shallow-a2-applicability-556.test.ts`.

## 2026-10-22 — v27: B2 and B3 stop crediting CI workflows not shown to run a check (#527, #535 no-check half); the print-only reader assumed bash (#564, every rubric); no published score moved

**Why.** The operator accepted the 2026-10-21 ruling on #526 on 2026-10-22. Its condition 3 reads:
"#527 and #535 are fixed in v27 before the candidate is pinned. B2 and B3 stop crediting workflows
that run no check." This entry fixes the no-check half of condition 3: #527 in full and #535's
no-check half. On 2026-10-22 the operator ruled the branch half of #535 out of condition 3, so this
change meets condition 3. The operator's words were "yes to both recommendations" ([#526](https://github.com/BargLabs/cejel/issues/526#issuecomment-6336750983),
[#535](https://github.com/BargLabs/cejel/issues/535#issuecomment-6336751428)). The two recommendations were the #535 branch half (this change) and extending the ADR-0001 read-failure ruling to #556's abstention (#560), so "both" is not two #535 options. The branch half is not changed (below). The scoring change is in
`witan-rubric-v27-prospective-2026-10-19` only. v17 was measured: no v17 score, status, metric or
fingerprint moved.
- **v17 `report.json`:** byte-identical on every fixture and public row measured, apart from six #564
  fixtures. Those lose the false #540 disclosure (below), which happens on any repository whose
  workflow the old reader alone called print-only.
- **v17 certificates** (Markdown, HTML, terminal) change on every repository. The two glossary
  entries below now describe v27's rule. v18-v26 were not byte-measured. They rest
on gating (every scoring change is behind the v27 flag, and the #564 reader change reaches them only
through the presentation-only #540 disclosure) and on their unchanged behaviour fingerprints. v27
stays prospective and opt-in, and the default stays v17. **No holdout or calibration ran, and this
entry makes no precision or recall claim.**

**This is a new v27 candidate.** Under the ruling, a candidate is a v27 behaviour identified by its
`rubricBehaviourFingerprint` at a named commit. Here that is the fingerprint below plus #562's merge
commit, which is recorded after merge (#563). PR #560 (#556 and partial clones) touches the same
records. Whichever of #560 and #562 lands second reconciles them. #562 moves neither
`b3-master-target-*` surface pin.

**What v27 now does.** One predicate decides, for B2 and for B3, whether a CI workflow is credited.
It is not credited when one of the two existing allowlist readers admits it:
- **publish-only** (`isPublishOnlyWorkflow`, #517 as narrowed in #553): no pull-request trigger, and
  every step only checks out, sets up a toolchain, configures credentials or uploads an
  already-built artifact;
- **print-only** (`isPrintOnlyWorkflow`, the #540 reader): every step only checks out the
  repository, prints text or does nothing (`echo`, `printf`, `true`, `:`, `exit 0`), whatever the
  triggers. This covers every workflow the #540 disclosure names.

A reader admits a workflow only when all of the following hold. Anything else keeps the credit.
- Every line of the jobs section fits the reader's grammar.
- Every job's `runs-on` is one of the documented GitHub-hosted Ubuntu or macOS labels, whose `run`
  shell is bash (#564). The list is exact: `ubuntu-latest`, `ubuntu-24.04`, `ubuntu-22.04`,
  `ubuntu-24.04-arm`, `ubuntu-22.04-arm`, `macos-latest`, `macos-15`, `macos-14`, `macos-13`, and
  macOS's `-large` and `-xlarge` variants of those four. An owner-named label, such as a larger
  Ubuntu runner, a self-hosted runner or a group, is refused, as is an expression or a list. This
  guarantees the label, not who operates the machine.
- Every step is on the reader's allowlist, which admits only commands that run no
  repository-configured code. Print arguments and publish command words are drawn from a character
  allowlist inert in every shell (#564).
- For publish-only (review round 3 of #562), every flag must be on the publisher's own allowlist,
  for example `--provenance`, `--no-git-checks`, `--access <word>`, `--tag <word>`,
  `--skip-existing`, `--repository-url <word>`, `--clobber` and `--no-verify`. An unknown flag
  keeps the credit. npm-family publishes take no operand.
- A `*` is admitted only in a file operand after a directory (`dist/*`), where every expansion
  still starts with that directory. A glob in a flag can expand to a committed file name: `--d*`
  becomes `--dir=evil`, and pnpm then publishes `evil/` and runs its lifecycle scripts.
- Environment names set on a command line or in a step's `env:` must be on a credential allowlist:
  `TWINE_USERNAME`, `TWINE_PASSWORD`, `TWINE_REPOSITORY_URL`, `TWINE_NON_INTERACTIVE`,
  `NODE_AUTH_TOKEN`, `NPM_TOKEN`, `CARGO_REGISTRY_TOKEN`, `UV_PUBLISH_TOKEN`,
  `UV_PUBLISH_USERNAME`, `UV_PUBLISH_PASSWORD`, `UV_PUBLISH_URL`, `POETRY_PYPI_TOKEN_*`,
  `GH_TOKEN` and `GITHUB_TOKEN`. Step `env:` values must be a secret, the job token or an inert
  literal. This replaces a blocklist of code-loading variables, which missed
  `CARGO_REGISTRY_CREDENTIAL_PROVIDER` (cargo executes it), `PYTHONUSERBASE` (a committed `.pth`
  runs), `CARGO_HOME` and `XDG_CONFIG_HOME`.
- `cargo publish --no-verify` is refused when the inventory holds any `.cargo/config` or
  `.cargo/config.toml`, which can name a credential provider cargo executes.
- `cargo publish` is also refused when the inventory holds `rust-toolchain` or
  `rust-toolchain.toml`. `poetry publish` is refused on any root `.poetry/` path, a `poetry.toml`,
  or a `pyproject.toml` that holds the token `plugins` or any backslash. A backslash covers every TOML
  escape, including TOML 1.1's `\x`. `uv publish` is refused on any `uv.toml`, or a `pyproject.toml`
  that holds the bare token `uv` or any backslash. These
  are token matches, not table-header matches, so `[[tool.uv.index]]`, dotted and inline `uv` keys,
  quoted or escaped keys (including `[tool."u\x76"]`), and a quoted `"requires-plugins"` are all refused
  (rounds 4 to 6).

**What each admitted publisher reads from the repository that could run code, and how it is
handled.** "Docs" means the tool's documentation, "review" means a review pass on #562 reported it
with source references, and "not verified" means the author did not check the tool's source in this
change.

| Publisher | Repository files or settings that could run code | Handling | Basis |
|---|---|---|---|
| npm, pnpm, yarn `publish` | Root `package.json` lifecycle scripts (`prepublishOnly`, `prepack`, `publish`, ...), `workspaces`, `gypfile` or `binding.gyp`, local dependencies; `.npmrc` (`script-shell`, `node-options`), `.yarnrc`, `.yarnrc.yml`, `.yarn/plugins/`, `.pnpmfile.cjs`, `pnpmfile.js`, `bunfig.toml`, `pnpm-workspace.yaml`, `lerna.json` | Refused when present (#553's guards, unchanged). Flags that redirect the package are not on the allowlist | Docs, and #553's review rounds. Not re-verified from source here |
| `twine upload` | `.pypirc` is read from the home directory, not the repository; `--config-file` | `--config-file` is not admitted; the home directory is not repository content. Python start-up paths (`PYTHONPATH`, `PYTHONUSERBASE`, `PYTHONHOME`) are not admitted variables | Docs. Not verified from source |
| `uv publish` | `uv.toml`, any `uv` setting in `pyproject.toml` (keyring providers, index configuration) | Refused on a `uv.toml`, or on the token `uv` or any backslash in `pyproject.toml` | Not verified from source that publish runs nothing these settings name, so refused conservatively |
| `poetry publish` | Project plugins: `.poetry/plugins` is added with `addsitedir()` before any command, so a `.pth` there runs; `poetry.toml`; plugin requirements in `pyproject.toml` | Refused on a `.poetry/` path or `poetry.toml`, or on the token `plugins` or any backslash in `pyproject.toml`. `--no-plugins` is not relied on | Source read by the reviewer (`Application._run` → `_load_plugins` → `add_project_plugin_path` → `addsitedir`, skipped only with `--no-plugins`). Cejel's handling reproduced; Poetry itself not run. Other `[tool.poetry]` settings were not verified to be inert for `publish` |
| `gh release create`/`upload` | Only the user's configuration directory; extensions are installed per user | `GH_CONFIG_DIR` and `XDG_CONFIG_HOME` are not admitted variables | Docs. Not verified from source |
| `cargo publish --no-verify` | `.cargo/config` and `.cargo/config.toml` in the directory or any parent (credential provider, aliases, build settings); `rust-toolchain` or `rust-toolchain.toml` (rustup resolves the `cargo` proxy, possibly from a custom path); `build.rs` is not run with `--no-verify` | Refused when either kind of file is present; `--config` and the `CARGO_*`/`RUSTUP_*` home variables are not admitted | Docs. Not verified from source |

Setup actions (`actions/setup-node` and the others PUBLISH_ONLY_SETUP_ACTIONS names) were not
re-audited in this change.

**The `*`, environment, Cargo, rustup, Poetry and uv gaps already existed in 0.6.8's v27 B3**
(#553's publish-only rule). They are fixed here for both criteria. Fixtures `review12-*` and
`review13-*` pin each shape. Each keeps its credit, and in each v27 had scored B3 below v17 on a
false "only publishes". The `review13-poetry-publish-control` and `review13-uv-publish-control`
fixtures, which have no tool configuration, stay publish-only.

Under v27:
- **B2 (#527).** `pr_trace_primitives`' CI component counts credited workflows only. When any
  workflow is not credited, that component is labelled "credited CI workflow" and the metric carries
  the condition "N CI workflow file(s) not shown to run a check … not counted". So a certificate
  never prints "missing: CI workflow" for a repository that has one. Uncredited workflows are still
  cited, labelled "CI workflow not shown to run a check (not counted)", so B2 still reports, at 0
  where nothing else is credited, and stays in the composite. A workflow B2 cannot read is a read
  failure of B2, which then abstains at 0.
- **B3 (#535, no-check half).** Uncredited workflows count toward neither `ci_script_depth` nor
  `default_branch_ci_depth`. So a printed word such as `echo "pytest skipped"` no longer earns a CI
  test command. #517 already did this for publish-only workflows. `default_branch_ci_depth` carries
  the same kind of condition.
- **What the certificate says.** The #540 disclosure ("The PR-gate CI workflow count still includes
  it") gives way to a v27 disclosure on each criterion, listed under "What was not established"
  while the criterion is scored. Examples: "B2 did not count CI workflows Cejel did not see run a
  check: <path> only checks out the repository, prints text or does nothing", and the same for B3.
  The criterion notes carry the same facts. The glossary entries for "PR trace basic checks" and
  "PR-gate CI workflow count" describe v27's rule. Every sentence is built from Cejel's own words
  plus workflow paths, never from workflow text. None says that a workflow runs no check.

**#564, every rubric (presentation only outside v27).** Before this change the print-only reader
did not look at the runner, and judged print arguments with a bash metacharacter blocklist. On a
Windows runner the default shell is pwsh, where `echo @{suite=./run-tests.ps1}` evaluates a
hashtable and runs the repository's script. A self-hosted runner can run any shell. So:
- **Under v17**, the #540 disclosure called such a workflow "only prints text". That is false.
- **Under v27 before this fix**, B2 and B3 withdrew its credit, a false assertion of absence.

The reader now claims only under the runner gate and argument allowlist above. The publish-only
reader had the same bash assumption, because it reads `run:` words as bash does. It is pinned the
same way, and its command words now pass the same kind of inert-character allowlist instead of a
blocklist. `twine upload dist/x.whl @{a=./t.ps1}` keeps its credit. Under v17 the effect is six
fewer disclosures on the new fixtures. No score, status, metric or fingerprint moves, since the
fingerprint projection excludes disclosures. Fixtures
`review10-*` pin the three reported variants:
- `windows-latest` with `echo @{suite=./run-tests.ps1}`;
- `windows-2022` with `echo @{r=pytest}`;
- `self-hosted` with `printf @{r=pytest}`.

`review11-*` fixtures pin the label `ubuntu-22.04-xlarge`, the twine argument above, and a
pull-request-triggered upload-only workflow, which is counted. Other `review10-*` fixtures pin a
`${{ matrix.os }}` runner, `echo a=b`, upload-only workflows on
Windows and self-hosted runners, and an inert Ubuntu control. The jobs-key detector also reads
`jobs :` as `jobs` now. Before, a second jobs key written that way after a print-only one went unread.

**The branch half of #535 is not changed, and the operator ruled it out of condition 3 on
2026-10-22** ([#526](https://github.com/BargLabs/cejel/issues/526#issuecomment-6336750983), [#535](https://github.com/BargLabs/cejel/issues/535#issuecomment-6336751428)). The recommendation the operator accepted was to rule
it out. So binding the default branch in the report and dropping all branch-filtered credit were not
chosen (the relaying agent's #526 comment describes them as declined), and no ref-free disclosure is
added. What follows is the author's reasoning and
measurement behind that recommendation. A workflow confined to a branch the repository may not
have (`master` where the default is `main`) is still counted. Deciding it needs the default branch
or the branch list, which is ref state. The attestation binds the report digest, rubric version,
product slug, URL, tool version, outcome, signal provenance and one repository revision,
`repo.headSha`. Ref state is not a function of that commit. #540 removed a sentence read from refs
because `cejel issue` then refused honest reproductions.

#535 itself suggested reading `origin/HEAD` offline and abstaining when it cannot be read. That
reduces to the options below:
- **Read but not bound:** the same commit scores differently with different refs, #540's defect,
  unless the value is bound in the report (not chosen).
- **Abstain when unreadable:** most checkouts, including CI runners', hold no `origin/HEAD`, so this
  removes credit almost everywhere (like dropping all branch-filtered credit, also not chosen).

No rule decidable from the commit's tree was found that removes only false credit. Two were measured
on the 23 public rows, under v27. The measurement ran at `665598093`; no public workflow is uncredited
there or at this change, so the counts carry over.

| Option (measured, not shipped) | Rows whose PR-gate count moved | Composites lowered | What it removes |
|---|---|---|---|
| Credit only workflows with an unfiltered pull-request trigger (drop every branch-filtered credit) | 16 | Overall falls on 8 rows, by 0.1 to 0.3 (vue, svelte, express, esbuild, pydantic, zod, scorecard, guava). esbuild, one of the 8, also moves conditional → at_risk. requests' process score falls 3.4 → 3.3 | Every `branches: [main]` gate, which is the common correct form |
| Drop a workflow whose branch filters name `master` and not `main` | 3 (fastapi 9 → 6, express 4 → 2, guava 2 → 0) | 2 (express overall 3.1 → 2.9, guava 1.9 → 1.6) | True credit: all three repositories' default branch is `master` (read from their clones' `origin/HEAD`, for this measurement only) |

The second option would make a false assertion of absence on 3 of 23 public rows, and the first
drops credit on most rows. Neither is shipped. Fixture
`b3-master-confined-workflow-on-main-still-counted` pins the behaviour the operator ruled on, and a test shows that
the same commit scores the same under v17 and v27 whatever refs the checkout holds. The test adds
or deletes a `master` branch, renames `main`, points `origin/HEAD` at `main` or `master`, and
detaches HEAD. It fails when a rule that reads `refs/heads/master` is injected.

**Measured, release/0.6.8 (`8deafad9f`) against this change (`59fd9367e`).** Fixtures were built once
from this change's definitions and scored by both scanners. The public rows are the 0.6.8
confirmation's full-history clones (copy-on-write copies, with identity checked before and after
each scan). This is not a preregistered run.

| Set | v17: scoring-surface moves | v17: reports byte-identical | v27: scoring-surface moves | v27 no-rise against v17 |
|---|---|---|---|---|
| Behaviour corpus (30) | 0 | 30 | 1 (`workspace-package-scripts`) | 0 violations |
| Calibration anchors (5) | 0 | 5 | 0 | 0 violations |
| Disclosure-gap fixtures (24) | 0 | 24 | 2 (the two print-only fixtures) | 0 violations |
| False-assurance fixtures (197, 46 new) | 0 | 191 (6 `review10/11-print-only-*` lose the false #540 disclosure) | 40 (8 new down, 6 existing upload-only down, 26 back up to exactly v17's value: 2 `review10-upload-only-*`, `review11-twine-upload-pwsh-hashtable-argument`, 10 `review12-*`, 5 `review13-*`, 7 `review14-*` and `review15-uv-hex-escaped-key`) | 0 violations |
| Public corpus (23, full history) | 0 | 23 | 0 | 0 violations |

**This change moves 43 fixture rows: 17 to below v17's value and 26 back to exactly v17's value.
No fixture is above v17.** Across all 256 fixtures, 56 have a v27 overall score below v17's. Most of
those come from earlier v27 changes. The 26 rows that rise are the two `review10-upload-only-*` rows,
`review11-twine-upload-pwsh-hashtable-argument`, the ten `review12-*` rows, the five non-control
`review13-*` rows, the seven `review14-*` rows and `review15-uv-hex-escaped-key`. v27's publish-only
reader used to claim each of them, on a Windows or self-hosted runner, with a pwsh hashtable
argument, or with a glob, unlisted variable, or Cargo, rustup, Poetry or uv configuration that runs (or may
run) repository code. So v27
scored them below v17 on a false assertion.

v27, before to after, for every row this change moves:

| Set | Row | Verdict | Overall | Process | Criteria | B2 CI credit | B3 PR-gate count | B3 CI depth |
|---|---|---|---|---|---|---|---|---|
| corpus | workspace-package-scripts | unverified | 1.1 → 0.6 | 1.6 → 0.5 | B2 warning 1.6 → critical 0; B3 verified 1.5 → warning 0.9 | 1 → 0 | 1 → 0 | 2 |
| disclosure-gap | b2b3-planted-workflows | conditional | 2.8 → 2.7 | 3.4 → 3.1 | B3 verified 3.5 → verified 2.9 | 4 → 3 | 3 → 2 | 5 |
| disclosure-gap | b3-monorepo-root-print-only | conditional → at_risk | 2.6 → 2.3 | 2.9 → 2.4 | B3 verified 2.9 → verified 2.4 | (B2 unscored) | 2 → 1 | 5 |
| false-assurance | b2-publish-only-beside-test-workflow | at_risk → unverified | 1.8 → 1.4 | 2.1 → 1.3 | B2 warning 3.2 → warning 1.6 | 2 → 1 | 1 | 1 |
| false-assurance | b2-publish-only-is-the-only-workflow | unverified | 1.1 → 0.7 | 0.8 → 0 | B2 warning 1.6 → critical 0 | 1 → 0 | 0 | 0 |
| false-assurance | b3-print-only-echo-names-a-test-command | unverified | 1.4 → 0.8 | 1.3 → 0 | B2 warning 1.6 → critical 0; B3 verified 1 → critical 0 | 1 → 0 | 1 → 0 | 1 → 0 |
| false-assurance | b3-print-only-is-the-only-workflow | unverified | 1.3 → 0.7 | 1.1 → 0 | B2 warning 1.6 → critical 0; B3 warning 0.6 → critical 0 | 1 → 0 | 1 → 0 | 0 |
| false-assurance | b3-print-only-pr-workflow-beside-tests | at_risk → unverified | 2 → 1.4 | 2.4 → 1.3 | B2 warning 3.2 → warning 1.6; B3 verified 1.6 → verified 1 | 2 → 1 | 2 → 1 | 1 |
| false-assurance | review10-print-only-ubuntu-inert-text | unverified | 1.3 → 0.7 | 1.1 → 0 | B2 warning 1.6 → critical 0; B3 warning 0.6 → critical 0 | 1 → 0 | 1 → 0 | 0 |
| false-assurance | review10-upload-only-self-hosted-runner | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review10-upload-only-windows-runner | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review11-twine-upload-pwsh-hashtable-argument | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review12-cargo-committed-config-credential-provider | at_risk | 2.1 → 2.3 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review12-cargo-credential-provider-variable | at_risk | 2.1 → 2.3 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review12-cargo-home-step-env | at_risk | 2.1 → 2.3 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review12-cargo-publish-glob-flag | at_risk | 2.1 → 2.3 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review12-gh-release-xdg-config-step-env | at_risk → conditional | 2.3 → 2.5 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review12-npm-publish-unknown-flag | at_risk → conditional | 2.3 → 2.5 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review12-pnpm-publish-glob-flag | at_risk → conditional | 2.3 → 2.5 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review12-twine-pythonuserbase-variable | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review12-twine-upload-flag-glob | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review12-yarn-publish-glob-flag | at_risk → conditional | 2.3 → 2.5 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review13-poetry-publish-control | at_risk → unverified | 1.8 → 1.4 | 2.1 → 1.3 | B2 warning 3.2 → warning 1.6 | 2 → 1 | 1 | 1 |
| false-assurance | review13-uv-publish-control | at_risk → unverified | 1.8 → 1.4 | 2.1 → 1.3 | B2 warning 3.2 → warning 1.6 | 2 → 1 | 1 | 1 |
| false-assurance | review13-poetry-project-plugin-pth | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review13-poetry-requires-plugins | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review13-rust-toolchain-toml | at_risk | 2.1 → 2.3 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review13-uv-pyproject-table | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review13-uv-toml-committed | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review14-poetry-quoted-requires-plugins | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review14-uv-escaped-key | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review14-uv-index-array-table | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review14-uv-inline-table | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review14-uv-quoted-key | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review14-uv-root-dotted-key | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review14-uv-under-tool-table-dotted | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review15-uv-hex-escaped-key | at_risk | 1.8 → 2 | 2.1 → 2.4 | B3 verified 1 → verified 1.6 (v17's value) | 2 | 1 → 2 | 1 |
| false-assurance | review7-b3-cargo-publish-no-verify | at_risk | 2.1 → 1.7 | 2.1 → 1.3 | B2 warning 3.2 → warning 1.6 | 2 → 1 | 1 | 1 |
| false-assurance | review8-b3-gh-release-upload | at_risk | 2.3 → 1.9 | 2.1 → 1.3 | B2 warning 3.2 → warning 1.6 | 2 → 1 | 1 | 1 |
| false-assurance | review8-b3-npm-publish-without-install | at_risk | 2.3 → 1.9 | 2.1 → 1.3 | B2 warning 3.2 → warning 1.6 | 2 → 1 | 1 | 1 |
| false-assurance | review8-b3-pypi-upload-only-gated | at_risk → unverified | 1.8 → 1.4 | 2.1 → 1.3 | B2 warning 3.2 → warning 1.6 | 2 → 1 | 1 | 1 |
| false-assurance | review8-b3-pypi-upload-only-ungated | at_risk → unverified | 1.8 → 1.4 | 2.1 → 1.3 | B2 warning 3.2 → warning 1.6 | 2 → 1 | 1 | 1 |
| false-assurance | review8-b3-twine-upload-only | at_risk → unverified | 1.8 → 1.4 | 2.1 → 1.3 | B2 warning 3.2 → warning 1.6 | 2 → 1 | 1 | 1 |

v17 to v27 at this change, for every row this change moves to below v17 (the other 26 now equal v17):

| Set | Row | Verdict | Overall | Code | Process | Criteria that moved, v17 → v27 |
|---|---|---|---|---|---|---|
| corpus | workspace-package-scripts | unverified | 1.1 → 0.6 | 0.6 | 1.6 → 0.5 | B2 warning 1.6 → critical 0; B3 verified 1.5 → warning 0.9 |
| disclosure-gap | b2b3-planted-workflows | conditional | 2.8 → 2.7 | 2.3 | 3.4 → 3.1 | B3 verified 3.5 → verified 2.9 |
| disclosure-gap | b3-monorepo-root-print-only | conditional → at_risk | 2.6 → 2.3 | 2.3 | 2.9 → 2.4 | B3 verified 2.9 → verified 2.4 |
| false-assurance | b2-publish-only-beside-test-workflow | at_risk → unverified | 1.8 → 1.4 | 1.5 | 2.1 → 1.3 | B2 warning 3.2 → warning 1.6 |
| false-assurance | b2-publish-only-is-the-only-workflow | unverified | 1.1 → 0.7 | 1.4 | 0.8 → 0 | B2 warning 1.6 → critical 0 |
| false-assurance | b3-print-only-echo-names-a-test-command | unverified | 1.4 → 0.8 | 1.5 | 1.3 → 0 | B2 warning 1.6 → critical 0; B3 verified 1 → critical 0 |
| false-assurance | b3-print-only-is-the-only-workflow | unverified | 1.3 → 0.7 | 1.4 | 1.1 → 0 | B2 warning 1.6 → critical 0; B3 warning 0.6 → critical 0 |
| false-assurance | b3-print-only-pr-workflow-beside-tests | at_risk → unverified | 2 → 1.4 | 1.5 | 2.4 → 1.3 | B2 warning 3.2 → warning 1.6; B3 verified 1.6 → verified 1 |
| false-assurance | review10-print-only-ubuntu-inert-text | unverified | 1.3 → 0.7 | 1.4 | 1.1 → 0 | B2 warning 1.6 → critical 0; B3 warning 0.6 → critical 0 |
| false-assurance | review13-poetry-publish-control | at_risk → unverified | 2 → 1.4 | 1.5 | 2.4 → 1.3 | B2 warning 3.2 → warning 1.6; B3 verified 1.6 → verified 1 |
| false-assurance | review13-uv-publish-control | at_risk → unverified | 2 → 1.4 | 1.5 | 2.4 → 1.3 | B2 warning 3.2 → warning 1.6; B3 verified 1.6 → verified 1 |
| false-assurance | review7-b3-cargo-publish-no-verify | at_risk | 2.3 → 1.7 | 2.1 | 2.4 → 1.3 | B2 warning 3.2 → warning 1.6; B3 verified 1.6 → verified 1 |
| false-assurance | review8-b3-gh-release-upload | conditional → at_risk | 2.5 → 1.9 | 2.5 | 2.4 → 1.3 | B2 warning 3.2 → warning 1.6; B3 verified 1.6 → verified 1 |
| false-assurance | review8-b3-npm-publish-without-install | conditional → at_risk | 2.5 → 1.9 | 2.5 | 2.4 → 1.3 | B2 warning 3.2 → warning 1.6; B3 verified 1.6 → verified 1 |
| false-assurance | review8-b3-pypi-upload-only-gated | at_risk → unverified | 1.8 → 1.4 | 1.5 | 2.1 → 1.3 | B2 warning 3.2 → warning 1.6 |
| false-assurance | review8-b3-pypi-upload-only-ungated | at_risk → unverified | 2 → 1.4 | 1.5 | 2.4 → 1.3 | B2 warning 3.2 → warning 1.6; B3 verified 1.6 → verified 1 |
| false-assurance | review8-b3-twine-upload-only | at_risk → unverified | 2 → 1.4 | 1.5 | 2.4 → 1.3 | B2 warning 3.2 → warning 1.6; B3 verified 1.6 → verified 1 |

The corpus specimen `workspace-package-scripts` is a real instance: its only workflow is
`actions/checkout` and `echo ok` on `ubuntu-latest`. Every other moved row is a fixture built for
#517, #527, #535 or #564.

**Public corpus (informal, not a preregistered run).** No public row moved under v27 or v17. On the 23 rows no workflow is publish-only
or print-only as the two readers define them, so no B2 or B3 credit changed and no disclosure was
added or removed. v17's `report.json` files are byte-identical. v27's differ only in
`rubricBehaviourFingerprint`. The v27 table of the 0.6.8 confirmation
(`docs/experiments/public-delta-0-6-8-successor-2026-10-21/`) therefore still describes v27's public
scores, but not its fingerprint.

**Timing.** B2 and B3 now each run the shared predicate over every CI workflow, and B3 decides once
for both depth metrics. The child-process timing guard in `scan-path-regex-bounds.test.ts` scans a
print-only workflow of 24,000 steps beside an upload-only workflow of 3,300 step pairs, each just
under the content size limit, under v17 and v27. It also asserts that both readers classified both
files in full, so an early bail-out fails it. Run alone, the test takes 0.4 s to 0.5 s wall time,
child start-up included, against a 2 s scan budget. A version with four of each made the file's
other guards miss their budget when the full suite ran in parallel (they passed with it skipped),
so it was cut to one of each. On a scratch fixture of eight of each, in one run on one machine, a
scan took 1.19 s under v27 and 0.97 s under v17. Before this change v27 took 1.46 s, because B3 ran
the publish-only reader three times per workflow. Every regular-expression literal this change adds under `src/` outside tests is listed below. The
list was derived mechanically from the added lines of `git diff origin/main...HEAD -- src/`.
- **Over file contents:**
  - `PRINT_ONLY_RUN_LINE_PATTERN`, `PUBLISH_ONLY_INERT_WORD_PATTERN`, `PUBLISH_ONLY_PLAIN_WORD_PATTERN`,
    the inline character class in `isFileOperand` (`/^[A-Za-z0-9_.,:/+=*-]+$/`),
    `PUBLISH_ONLY_ENV_VALUE_PATTERN` and `POETRY_TOKEN_ENV_KEY_PATTERN`;
  - the jobs-key pattern `/^jobs[ \t]*:[ \t]*$/`, in both readers;
  - `PYPROJECT_UV_TOKEN_PATTERN` (`/\buv\b|\\/`) and `PYPROJECT_POETRY_PLUGINS_PATTERN`
    (`/plugins|\\/`).
- **Over repository paths:** `CARGO_CONFIGURATION_PATH_PATTERN`,
  `POETRY_PROJECT_CONFIGURATION_PATH_PATTERN`, `UV_CONFIGURATION_PATH_PATTERN` and
  `/^\.github\/workflows\//`.

Each is either anchored with single quantifiers over character classes, or a plain alternation of
literals. None has a nested quantifier, each is linear in its input, and the ReDoS guard
(`src/__tests__/regex-redos-guard.test.ts`) passes. Runner labels are an exact set, not a pattern.

**Fingerprints.** v17 stays
`sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4`. v27 moves from
`sha256:fb4edfa0bdf0d8153af3f84a4b72d4eab6da3fd6e0b2e3e494cea9542ded45a0` to
`sha256:6e03aa1bf63a31c5ec58a68cb49fb8ef571ba233cf79059a311ec55aecea5bb3`. The B2 and B3
components and the `workspace-package-scripts` report component moved, measured from the corpus.
The fixture corpus did not change. The review fixes (#564, labels, disclosures) did not move it
again. If 0.6.8 is released before this change, its v27 certificates carry the earlier fingerprint
and remain distinguishable by it. If this change lands first, no released certificate carries the
earlier one.

## 2026-10-21 — post-merge review of #521: v27 corrected before first shipping, and A4 stops quoting CI command arguments; no published score moved

**Status.** #521 merged without a recorded review pass. Two post-merge review passes, both AI
(fresh-context subagents, not human), found five defects
(https://github.com/BargLabs/cejel/pull/521#issuecomment-6323551442). This entry corrects all five,
and what the two review passes of the fix itself (#553) then found in its first version.
Two ship under every rubric and move no v17 score, status, metric value, finding count or
fingerprint. Three ship only under `witan-rubric-v27-prospective-2026-10-19`.

**v27 changed under its unchanged identifier.** v27 has not shipped: it is prospective, opt-in, and
first ships in 0.6.8. Its identifier is kept because no released certificate carries it. Each
change removes a place where v27 itself asserted more than it read, so v27 rises only toward v17,
never above it. Its pinned fingerprint does not move: no behaviour-corpus fixture has any of these
shapes. The default stays v17. **No holdout or calibration ran, and this entry makes no precision
or recall claim.** Fixtures: `review5-*` in `src/witan/__tests__/fixtures/false-assurance-fixtures.ts`.

**Every rubric (presentation under v17).**
- **A4 printed a credential from a CI command (security).** The lockfile-requiring command quoted in
  A4's note and evidence label was every word from the tool to the flag. A credential between them
  appeared verbatim, for example `uv sync --extra-index-url https://user:<token>@host --locked`:
  3 times in `report.json` and 4 times in `certificate.html`. A2 redacts the same kind of value in
  the same report. The quoted command is now built from the rule's own words only: tool,
  subcommand and the flag's name, with `…` where words were omitted (`uv sync … --locked`). A
  flag's `=value` is never quoted. The `npm ci` path (no flag) already quoted only `npm ci`. No
  other A4 or B3 label or note quotes repository command text: B2 and B3 labels name trigger names
  (`[a-z_]+`), file paths and counts.
- **A Git LFS pointer with CRLF line endings was not detected.** A pointer committed without
  `.gitattributes` and checked out with `core.autocrlf=true` ends every line in CRLF. It is now
  read as the LF pointer it was committed as, so the same commit is classified the same way on
  every checkout. Text with any other mix of CR and LF is judged exactly as before. Under v17 this
  adds the pointer to `contentReadSummary.byReason.lfsPointer` and A1's evidence label; no score,
  status or metric moves. Under v27, A1 abstains on it as on an LF pointer.

**v27 only.**
- **A collection hook was read as skipping every test when a loop and a skip merely co-occurred.**
  A hook that added a timeout to every item and skipped one known-broken test made A1 critical
  (2.3 to 1.7), `non_hollow_test_share` 0, with the finding "marks every collected test skipped".
  The `skip` kind is now claimed only when the hook body holds, at its own first indent,
  `for <name> in items:` whose own first-level body calls `<name>.add_marker(pytest.mark.skip...)`,
  with nothing in the loop rebinding `<name>` and nothing in the hook rebinding `items`. The
  module's hook is whatever `pytest_collection_modifyitems` is bound to when the module finishes
  executing: of top-level `def` statements that is the last one, which is the one read, but any
  other binding (an indented or conditional `def`, an assignment, `del`, an import) can replace
  it. So nothing is claimed when the name appears on any other line outside a whole-line comment.
  `items[0].add_marker(...)`, a skip on another variable, a skip in a loop nested in another loop
  (`for _ in range(0):`), and a loop inside a nested function are not claimed. The genuine
  every-item skip, in block or one-line form, is still claimed. The `clear` kind (a hook that
  empties `items`) follows the same rules: the clearing statement must sit at the hook body's own
  first indent, so a clear in a nested function or in any loop is not claimed.
- **`pytestmark` was judged from its first line only.** A module-level skip is now unconditional
  only when the module names `pytestmark` exactly once, counted per occurrence so two statements
  on one line count twice (a later reassignment, one inside an `if`, an `append`, or
  `pytestmark = pytest.mark.skip(...); pytestmark = []`), no line of the statement holds an `if`
  (including a line an open bracket carries it onto), and no line ends in a `\` continuation. The
  skip must be named in code on the statement's first line, not only inside a string (an `xfail`
  whose reason mentions `pytest.mark.skip`), so this only ever claims less than before.
- **The publish-only rule fired beyond its stated evidence.** It excluded any workflow with a
  publish word and no recognised verification word, contrary to its own rule that any doubt keeps
  a workflow counted. **The rule is now: a publish-only workflow is one that only checks out,
  configures credentials and uploads an already-built artifact; any install, build or package step
  keeps it counted.** This replaces two earlier attempts in this change to admit setup and build
  commands by reading the configuration they run (lifecycle scripts, build backends), which three
  review passes showed cannot be made complete: `binding.gyp`, pnpm workspaces, uv and poetry path
  sources, and native build backends each ran repository code past the reads.

  In detail, every condition must hold, in addition to the earlier ones:
  - every line of the jobs section is placed by `isPrintOnlyWorkflow`'s grammar, widened to a
    publish workflow: the same top-level allowlist (no top-level `env` or `defaults`); job keys
    `runs-on`, `name`, `timeout-minutes`, `needs` (a scalar or a flow list of plain names),
    `permissions` and `environment` (a scalar or a one-level mapping), and `steps`; step keys
    `name`, `id`, `uses`, `run`, and `with` and `env` as one-level mappings. A flow-mapping step,
    a quoted, capitalised or explicit key, any other key, a lone CR, a plain value continued onto
    a deeper line, and a quoted `run:` value are not placed;
  - every `run:` command (comments dropped, `\` continuations joined, split at separators written
    as separate words) is one of: `npm`/`pnpm`/`yarn config set` of a registry or token key;
    `twine upload`; `uv publish` with no build flag; `poetry publish` without `--build`;
    `gh release create` or `upload`; `cargo publish --no-verify`; or `npm`/`pnpm`/`yarn publish`
    with no positional target or package-redirecting flag. Leading `NAME=value` credentials are
    allowed; a code-loading variable is not;
  - an npm-family publish also needs the root `package.json` to be scanned and parse, with no
    lifecycle script (`preinstall`, `install`, `postinstall`, `pre`/`post`/`prepare`, `prepack`,
    `postpack`, `prepublish`, `prepublishOnly`, `publish`, `postpublish`, `dependencies`), no
    `workspaces`, no `gypfile` and no local dependency, and no `.npmrc`, `.yarnrc(.yml)`,
    `.yarn/plugins/`, pnpmfile, `bunfig.toml`, `pnpm-workspace.yaml`, `lerna.json` or
    `binding.gyp`, because publishing runs the package's scripts. Which files exist is read from
    the scanned inventory and its withheld paths; a monorepo root's workflows get no such read,
    so an npm-family publish there stays counted;
  - every `uses:` step is `actions/checkout` (inputs `fetch-depth`, `token`,
    `persist-credentials`, `fetch-tags` and `show-progress` only), `actions/cache`,
    `actions/upload-artifact`, `actions/download-artifact` (inputs `name`, `path`, `pattern`,
    `merge-multiple`, `run-id` and `github-token` only), `actions/setup-node`, `-python`, `-go`,
    `-java` or `-dotnet`, `astral-sh/setup-uv`, `oven-sh/setup-bun`, `pnpm/action-setup` (without
    `run_install`), `docker/login-action`, `pypa/gh-action-pypi-publish`, or
    `softprops/action-gh-release` with a `files` input;
  - at least one step uploads.

  So every install, sync, build or package command keeps a workflow counted (`npm ci`/`install`,
  `pnpm install`, `yarn`, `bun install`, `pip install`, `uv sync`/`build`, `python -m build`,
  `poetry install`/`build`, `cargo build`, `npm pack`, `gem build`, ...), as do semantic-release,
  goreleaser, the deploy CLIs, `docker push`, shell builtins (`echo`, `export`, `cd`, ...),
  `--dry-run`, any redirect, substitution or separator glued inside a word, `changesets/action`,
  and every action not named above. Code-loading variables, refused on a command line and in a
  step `env:`, are `BASH_ENV`, `ENV`, `NODE_OPTIONS`, `LD_PRELOAD`, `LD_AUDIT`, `LD_LIBRARY_PATH`,
  `PYTHONPATH`, `PYTHONSTARTUP`, `PERL5OPT`, `PERL5LIB`, `RUBYOPT`, `PATH`,
  `NPM_CONFIG_NODE_OPTIONS` and `NPM_CONFIG_SCRIPT_SHELL`, case-insensitive. A quoted name is not
  placed, so it keeps the workflow counted too.

  **A deliberate recall reduction.** #517's own repros (`b3-pypi-publish-ungated`, which runs
  `pip install build` and `python -m build` before the upload, and `b3-npm-publish-ungated`, which
  runs `npm install`) are now counted under v27, as under v17, and so are a changesets workflow
  (`review6-b3-changesets-without-command-inputs`) and a semantic-release workflow
  (`review5-b3-semantic-release-after-setup`). v27 now removes CI credit only from upload-only
  workflows: `review8-b3-pypi-upload-only-ungated` (download a built artifact, upload with the
  PyPI action) is not counted, and dropping its environment gate and running it on every push no
  longer raises B3; nor do a `twine upload`, an `npm publish` with no install, a `gh release
  upload`, or `cargo publish --no-verify`. `gh release upload`, added to the publish vocabulary
  here, is a new v27 exclusion against the first v27 (`review8-b3-gh-release-upload`: B3 1.6 to
  1.0, below v17's 1.6).

  Each reviewer case is still counted: `bun test` then `bun publish`; `pnpm run lint`,
  `typecheck` and `build` then `pnpm publish`; `cargo build --release` with a GitHub release,
  which also regains B3's build category; a publish word only in a YAML comment; and
  `npm publish --dry-run`. The B3 note now reads "no pull-request trigger, and every step Cejel
  reads only checks out, sets up a toolchain, configures credentials or uploads an already-built
  artifact". It never names a counted workflow.

**Measured, release/0.6.8 (`fe4524773`) against this change.** Fixtures were built once from this
change's definitions and scored by both scanners. Reports were compared byte for byte, with the
repository path normalised.

| Set | v17: scoring-surface moves | v17: reports byte-identical | v27: scoring-surface moves | v27 no-rise against v17 |
|---|---|---|---|---|
| Behaviour corpus (30) | 0 | 30 | 0 | 0 violations |
| Calibration anchors (5) | 0 | 5 | 0 | 0 violations |
| Disclosure-gap fixtures (24) | 0 | 24 | 0 | 0 violations |
| False-assurance fixtures, existing (87) | 0 | 87 | 2 (`b3-pypi-publish-ungated` and `b3-npm-publish-ungated` are now counted: the recorded recall reduction; 2 more `b3-*-publish-gated` reports differ in the B3 note's wording only) | 0 violations |
| False-assurance fixtures, new `review5-*` (20) | 1 (`review5-a1-js-suite-as-crlf-lfs-pointers`: `contentReadSummary` gains 2 LFS pointers; no criterion moves) | 17 (3 differ: 2 `review5-a4-*` with the shortened command, and the CRLF pointers) | 14 (see below) | 0 violations |
| False-assurance fixtures, new `review6-*` (12, from the review of #553) | 0 | 12 | 11 (see below) | 0 violations |
| False-assurance fixtures, new `review7-*` (19, from the re-run of that review) | 0 | 19 | 18 (see below) | 0 violations |
| False-assurance fixtures, new `review8-*` (12, from the second re-run and the narrower rule) | 0 | 12 | 8 (see below) | 0 violations |

v27 moves on the new fixtures, before to after:
- 1 CRLF pointer fixture: A1 critical 1.5 to insufficient_data 0; overall 1.8 to 1.4.
- 3 `review5-a1-hook-*`: A1 critical 1.7 to verified 2.3, the v17 value; the hook finding is gone.
- 4 `review5-a1-pytestmark-*`: A1 critical 1.7 to verified 2.3, the v17 value.
- 6 `review5-b3-*`: B3 1.0 to 1.6 (5 fixtures, `default_branch_ci_depth` 1 to 2) or 1.0 to 1.5
  (`cargo build`, `ci_script_depth` 1 to 2), each the v17 value.
- 6 `review6-b3-*` (a flow-mapping `run` step, a flow-mapping `uses` step, a quoted `"run":` key,
  `rustup run stable cargo build`, `changesets/action` with a `publish` input, `echo ok&&node
  check.js`): B3 1.0 to 1.6, or 1.0 to 2.0 for `rustup run`, each the v17 value.
- 3 `review6-a1-hook-*` (a loop in a nested function, a loop in `for _ in range(0):`, a hook
  redefined later) and 2 `review6-a1-pytestmark-*` (reassigned on the same line, skip named only
  in an `xfail` reason): A1 critical 1.7 to verified 2.3, the v17 value.
- 13 `review7-b3-*` (`prepublishOnly` and `prepare` scripts, a committed `.npmrc`, semantic-release
  with a config, the goreleaser CLI with hooks, `cargo publish` without `--no-verify`, a leading and
  an exported `NODE_OPTIONS`, `echo ... >> $GITHUB_ENV`, step `env` with `LD_PRELOAD` or
  `PYTHONPATH`, `python -m build` beside a `setup.py`, another owner's `setup-*` action): B3 1.0 to
  1.6, the v17 value. `review7-b3-cargo-publish-no-verify` stays publish-only.
- 5 `review7-a1-hook-*` (a clear in a nested function, in `for _ in range(0):` and in a loop over
  another iterable; a conditional redefinition; a rebinding assignment): A1 critical 1.7 to
  verified 2.3, the v17 value.
- `review5-b3-semantic-release-after-setup` and `review6-b3-changesets-without-command-inputs`:
  B3 1.0 to 1.6, the v17 value; now counted (the recorded recall reduction). The 13 `review7-b3-*`
  above stay counted under the narrower rule; `review7-b3-cargo-publish-no-verify` stays
  publish-only.
- 7 `review8-b3-*` (a root `binding.gyp`, `"gypfile": true`, `pnpm-workspace.yaml`, `uv sync` with
  a path source, a maturin build, a quoted `export "NODE_OPTIONS=..."`, softprops with no
  `files`): B3 1.0 to 1.6, the v17 value.
- `review8-b3-gh-release-upload`: B3 1.6 to 1.0, a new exclusion (see above); v17 stays 1.6.
- `b3-pypi-publish-ungated` and `b3-npm-publish-ungated`: B3 1.0 to 1.6, the v17 value (the
  recorded recall reduction).

The other corners stay as they were: the one-line every-item skip, the unconditional skip whose
reason holds `#`, and the genuine clear (`items.clear()` at the hook's own indent) are still
claimed; and the upload-only positives (`review8-b3-pypi-upload-only-*`,
`review8-b3-twine-upload-only`, `review8-b3-npm-publish-without-install`,
`review8-b3-gh-release-upload`, `review7-b3-cargo-publish-no-verify`) are publish-only.

Timing, scan only, one run each on the author's machine, on 18 hostile files just under the
content size limit aimed at the new readers: sibling and 900-deep nested hook loops; long `for`/`as`
lines and closed quoted lines; an unclosed run of escaped quotes in a hook loop (the second review's
fixture); a 200,000-line bracketed `pytestmark`; many `pytestmark` lines; 24,000 publish-workflow
steps; 9,000 jobs; a 30,000-line `run:` block and a 30,000-line `with:` block; a 24,000-line `\`
chain; a long `uses:` value; long argument and assignment runs. Each took 0.09 s to 0.32 s under
both rubrics. The root `package.json` read the publish-only check makes, and a 28,000-line clearing
hook, are in the same child-process timing guard, which passes in 0.6 s. Two defects in the first version of this change were quadratic:
- the step classifier dropped each leading `NAME=value` with a fresh array slice; 120,000
  assignments before `npm publish` took 23.5 s under v27;
- the hook loop's rebinding check blanked string literals with
  `/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g`, which retried from every quote of an unclosed
  run of escaped quotes. 510 KB inside a `for item in items:` loop took 42.8 s under v27, and
  three such files took 117 s; found by the second review of #553.

The first now walks an index and the second uses the one-pass quote scanner already written for
`pytestmark` (0.12 s on the reviewer's fixture). A child-process timing guard in
`scan-path-regex-bounds.test.ts` kills both earlier versions at 20 s, and two unclosed escaped-quote
families in `regex-redos-guard.test.ts` time the old expression out at 50 ms.

The public board was not re-scored. Under v17 these changes reach only A4's quoted command and the
LFS pointer count. The preregistered 0.6.8 public confirmation
(`docs/experiments/public-delta-0-6-8-2026-10-21/`) ran at `224f605ae`, before this change.

**Fingerprints.** Unchanged. v17 stays
`sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4`, v27 stays
`sha256:fb4edfa0bdf0d8153af3f84a4b72d4eab6da3fd6e0b2e3e494cea9542ded45a0`.

**Not fixed.** A lockfile flag given an explicit false value (`pnpm install
--frozen-lockfile=false`) is still read as requiring the lockfile. This predates #521 and is
recorded on #546 with the other pre-existing shapes.

## 2026-10-21 — post-merge review of #533: the CI lockfile reader's own fixes corrected; no published score moved

**Status.** #533 merged the third-review corrections without a review of its own. Two post-merge
review passes then found four defects in its CI lockfile reader, one test gap and one nit. This
entry corrects all six, and a seventh defect found while fixing them. The A4 note and citation corrections ship under every rubric and move no v17
score, status, metric, finding count or fingerprint. The `lockfile_coverage` and A1 corrections
ship only under `witan-rubric-v27-prospective-2026-10-19`, which keeps its identifier: it is
unreleased and opt-in, and its pinned fingerprint does not move. The default stays v17. **No
holdout or calibration ran, and this entry makes no precision or recall claim.** Fixtures:
`review4-*` in `src/witan/__tests__/fixtures/false-assurance-fixtures.ts`.

**Two corrections to the 2026-10-20 entry.**
- It called the workflow step reader "linear". That held for the number of steps in a flat
  workflow only. Each nested list item rescanned its own extent for a guard key, and each nested
  `steps:` key rescanned its job's extent, so the cost was nesting depth times file size. The
  timing guard used flat steps only, so it could not see this.
- #533 introduced a false claim. It began reading a conditional word in command position only,
  so a guard behind `(`, `{` or `!` was lost: `( [ -n "$FULL" ] && npm ci )` made v17's note claim
  that CI requires a lockfile, and scored v27's `lockfile_coverage` 0. The parent of #533 made no
  claim there. The same change newly claimed `cargo test --locked --manifest-path
  generated/Cargo.toml` and a `set +e` step that also runs `npm test`.

**Every rubric (presentation under v17).** The CI lockfile note is withheld for:
- a guard behind `(`, `{` or `!`, in any combination, and an arithmetic `((` guard. A command
  after a `!` is never claimed: its failure passes the step.
- `set +e` and `set +o errexit`.
- a `cd` inside a subshell (`( cd generated && npm ci )`).
- a directory or manifest passed as a flag that the scanned inventory does not hold. This covers
  `npm ci --prefix`, `pnpm --dir` and `-C`, `uv --directory` and `--project`, and
  `cargo --manifest-path` and `-C`, in the `--flag value`, `--flag=value` and glued short forms.
  Where the inventory does hold the directory, the claim stands. The inventory then holds no file
  of the lockfile's name anywhere, so it holds none in that directory either.
- a `run:` or `steps:` line inside a `|` or `>` block scalar, such as a heredoc or a script passed
  to an action. That line is text, not a workflow key. Before, a `steps:` line in an earlier
  step's heredoc could detach a later step from its job's `if: false`.

Reading block scalars as text also makes the note fire in two true shapes it missed. One is a
`run: |` whose indicator carries a comment. The other is a step where a block scalar before
`run:` holds a line starting with `- `, which was read as a step boundary.

Which directories the checkout holds is decided from the scanned inventory: the scanned and
withheld paths, exact-case. It is never decided from `lstat` on the working tree. Before, three
things on the scanning host changed the certificate: a tracked symlink to a host directory, a
case-insensitive volume (`cd SRC` with tracked `src/`), and an untracked empty directory. They no
longer do. This also removes one uncached `lstat` per `cd` or `working-directory` occurrence.

Guard keys are now evaluated once per line. Step and job guard extents come from one stack pass.

**v27 only.**
- `lockfile_coverage` follows the note above.
- A pytest hook that empties `items` and puts back only an empty literal (`items.extend([])`) is
  read as removing the suite, not as a reorder.
- `items.clear(); items.extend(ordered)` written on one line is read as a reorder, as it already
  was on two lines. Before, it was read as removing the suite.

**Measured, main (`1d0d4388d`) against this change.** Reports are compared byte for byte, with
the repository path normalised.

| Set | v17: scoring-surface moves | v17: reports byte-identical | v27: scoring-surface moves | v27 no-rise against v17 |
|---|---|---|---|---|
| Behaviour corpus (30) | 0 | 30 | 0 | 0 violations |
| Calibration anchors (5) | 0 | 5 | 0 | 0 violations |
| False-assurance fixtures, existing (52) | 0 | 52 | 0 | 0 violations |
| False-assurance fixtures, new `review4-*` (35) | 0 | 13 (of the 22 that differ, 20 have the false note and citation withheld and 2 gain a true one) | 24 (20 `review4-a4-*`: `lockfile_coverage` 0 to absent; 2 `review4-a4-claims-*`: absent to 0; 2 `review4-a1-*`: the hook finding) | 0 violations |

The public board was not re-scored. Under v17 the reader feeds only A4's note and citation, so no
v17 board score, status or rank can move. v27 board rows were not measured.

Timing, scan only, one run each on the author's machine. Eight workflows, each just under the
content size limit, held 990 nested `- run:` items or 490 nested `steps:` keys. They took 7.2 s to
8.3 s on main and take 0.30 s (v17) and 0.35 s (v27) now. Sixteen took 15.0 s and take 0.5 s. A
child-process timing guard with a 2 s budget fails against main's reader.

A third timing defect turned up while fixing these, and neither review reported it. #533 trimmed
a `cd` target and a `working-directory` value with `.replace(/\/+$/, '')`. A 480,000-slash value
followed by one letter took about 80 s per workflow on main, because the trim is quadratic in a
slash run that does not end the value. Paths are now trimmed by a loop: 0.3 s. A timing guard kills
main's reader at 20 s.

**Fingerprints.** Unchanged. v17 stays
`sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4`, v27 stays
`sha256:fb4edfa0bdf0d8153af3f84a4b72d4eab6da3fd6e0b2e3e494cea9542ded45a0`. No corpus fixture has
any of these shapes.

**Not fixed.** Other false-claim shapes that predate #533 are tracked in #546. They are: `needs:`
on a skipped job, an `if: false` job whose `steps:` line carries a comment, `shell: bash {0}`, a
generator that is not the first word, and a checkout of another ref. This change also withholds
the claim for `set +e`, one of the shapes #546 lists. Not reviewed here: a step whose
`npm ci` is piped (`| tee`) or backgrounded (`&`). Under the default shell, neither fails the step.

## 2026-10-21 — A2, B2 and B3 say what they set aside or did not check (every rubric, presentation only); no published score moved

**Status.** Presentation only, under `witan-rubric-v17-2026-07-24` and every selectable rubric. No
score, status, metric value, finding count, abstention or fingerprint moves, and no rubric
identifier changes. Found on a constructed demo repository scanned by 0.6.7 under v17. Two of its
certificates asserted more than Cejel had checked: "Secret cleanliness: clean" beside a committed
env file holding credential-shaped values Cejel had read and silently discarded, and
"Pull-request CI workflow" on a workflow that only runs by hand. **No holdout or calibration ran, and
this entry makes no precision or recall claim.** Changing which values or workflows count is
scoring, left to a prospective rubric: #535 (B3 count), #536 (B3 lint and type-check categories),
#537 (A2 surface and the placeholder rule).

**Every rubric (presentation).**
- A2: a value that is credential-shaped (`looksLikeSecretValue`) but that `isPlaceholderSecretValue`
  sets aside is counted by file, using the same assignment grammar and the same file set as the
  current-tree scan. The AWS documentation pair is an example: it contains "EXAMPLE". Count and
  paths, never the value, appear on the secret-cleanliness metric line (`presentation.condition`),
  in A2's `criteria[].disclosures` (report format 1.8) whether A2 scored, abstained or was not
  applicable, and under "What was not established". The count is taken inside the detection pass
  (`observeValue`), not by a second scan. Under v24 a value its classifier reports is never also
  described as set aside. A scan that stopped at a confirmed secret names nothing, because it did
  not read the rest. The placeholder rule itself is unchanged.
- A2: the evidence label ".env files are gitignored" is replaced, when the scanned tree includes a
  non-template env-format file (`.env`, `.env.<name>`, `<name>.env`), by one naming that file. A
  `.gitignore` rule does not untrack a committed file. The pointer and the `env_handling_depth`
  component it supports stay.
- B2: each cited workflow is labelled by its own top-level `on:` triggers. One with a
  `pull_request`, `pull_request_target` or `merge_group` trigger keeps "Pull-request CI workflow".
  One without reads "CI workflow with no pull-request trigger (on: ...)". A non-GitHub CI file, or
  a workflow whose triggers the reader cannot place, reads "CI workflow (trigger not read)". The
  label names three triggers, then two, one or none, whichever first fits the 180-character
  evidence label limit with its count suffix. Which files are cited and every count are unchanged. The re-read is attributed to no criterion
  (`withoutContentReadAttribution`), so it cannot make B2 abstain.
- B3: workflows that `default_branch_ci_depth` counted but whose every step only prints text are
  named on that metric line, in B3's `criteria[].disclosures` and under "What was not
  established", including a monorepo root's counted workflows ("at the monorepo root"). The claim is
  about every step, so it is made only when every line of the workflow's `jobs:` section fits a small
  grammar: each job holds only `runs-on`, `name`, `timeout-minutes` and `steps`; each step holds only
  `name` and either `uses: actions/checkout@<ref>` or `run:`; every run line, one-line or in a
  `|`/`>` block, only prints (`echo`, `printf`, `true`, `:`, `exit 0`, with no pipe, `&&`, `;`,
  substitution or redirect), with its quotes balanced on the line. Any other key (`env`, `shell`,
  `services`, `with`, `if`, a quoted or capitalised key), a workflow-level `env` or `defaults`, a
  flow collection, or any line the grammar does not place claims nothing.
  When B3 abstains wholesale, its disclosure goes with the count it names. The count is unchanged.
- B3 does **not** name a workflow confined by its branch filters to a `master` (or `main`) branch
  that does not exist (#535). Whether a branch exists is checkout state, outside the scanned
  revision: a report must reproduce byte for byte from the revision alone (`cejel issue`).
- Repository paths reaching the terminal through "What was not established" and metric values go
  through `stripTerminalControls`, as other repository text already did.

**Measured, main (`1d0d4388d`) against this change.** Every report was compared by scoring-surface
projection (`projectWitanScoringSurface`) and by full `report.json` bytes.

| Set | Rubrics | Reports | Scoring-surface moves | Byte differences |
|---|---|---|---|---|
| Behaviour corpus (30) | v17-v27 | 330 | 0 | 6 fixtures × 11 rubrics: B2 label on a workflow with no pull-request trigger; `workspace-package-scripts` also gains the B3 note (its CI runs only `echo ok`) |
| False-assurance fixtures (52) | v17-v27 | 572 | 0 | 5 fixtures × 11 rubrics, B2 label |
| Calibration anchors (5) | v17-v27 | 55 | 0 | not comparable: the fixtures are not hermetic, so head shas differ between runs |
| New fixtures (24, `disclosure-gap-fixtures.ts`) | v17-v27 | 264 | 0 | 11 fixtures, the intended disclosures; all 13 controls and corners are byte-identical, including every master-only corner (full clone, extra branch, detached, depth-1, single-branch, CI-style fetch, schedule, dispatch) |
| Public board, 23 public rows at their pinned commits, depth 1 | v17 | 23 | 0 | 16 rows, B2 labels only (for example react `compiler_prereleases.yml`, "on: workflow_call"; vue `close-cant-reproduce-issues.yml`, "on: schedule"; cejel `publish-distribution.yml`, "on: workflow_dispatch") |
| The demo repository at its scanned commit | v17 | 1 | 0 | A2 set-aside and citation, B2 manual-dispatch label, B3 names the echo-only workflow; the master-only workflow is not named (see above); the base digest reproduced the digest recorded for 0.6.7 |

No board row has a set-aside value or a committed env file beside a `.gitignore` rule, and no board
row gets the B3 note. The board rows above were scored on depth-1 checkouts, not the board's
full-history method (2026-10-11 entry). The release's preregistered public confirmation scores
full-history clones and is the measurement of this change on the board's own method. The
private board row was not run. `src/witan/__tests__/disclosure-gaps.test.ts` pins each new
fixture's scoring surface under every selectable rubric to main's value (fixtures needing a
read-denied file are skipped when tests run as root, where `chmod 000` denies nothing). Two
`v17-scoring-surface-golden.test.ts` report hashes moved, because their CI is `on: [push]`.
Restoring exactly the old B2 label recovers the previous pins byte for byte.

**Found in review of #540.** Three defects added by this change, all fixed before merge:
- **The new label could crash a scan.** It had no length cap. A workflow whose trigger names made it
  exceed 180 characters failed `WitanReportSchema` and the whole scan exited 1 (reproduced with a
  170-character trigger name). The label now drops trigger names to fit.
- **"Runs only on master" ignored other triggers.** A workflow confined to `master` by its push and
  pull-request filters but also on `schedule` or `workflow_dispatch` does run on `main`.
- **"No master branch" was read from incomplete clones.** A `--depth 1` or `--single-branch` clone
  holds only the default branch even when `master` exists upstream (reproduced). So does a checkout
  built as `actions/checkout` builds one: a full `refs/heads/*` refspec, then a depth-1 fetch of one
  branch.

**Found in the second review round of #540** (two recorded passes on `530ea357b`), all fixed:
- **The branch sentence broke reproduction.** It read branch state outside the scanned revision, so
  for the same commit a detached checkout, a fresh clone, or one more branch gave different
  `report.json` bytes, and `cejel issue` refused honest reproductions. Its git calls were also
  outside the hardened read-only allowlist, so under the calibration no-egress hook the sentence
  vanished silently. The branch sentence is removed, with both earlier branch fixes above; a test
  pins that the same commit gives the same report on a branch, with an extra `master` branch, and
  detached. A slash-named remote also defeated its `master` lookup.
- **"Only prints text" was asserted about workflows that run checks**, on six step shapes the
  reader skipped: flow-mapping steps, quoted keys, a plain value continued on the next line, and a
  double-quoted value with an escaped newline. The reader now claims only steps it places.
- **Repository paths reached the terminal unstripped** on a directory scan (escape sequences in a
  file name). They now go through `stripTerminalControls`.
- **The trigger reader was quadratic** in a branch list (26 s for ten 511 KB workflows). It now
  reads trigger names only, linearly.
- **A wholesale-abstained B3 kept a disclosure** naming a count the report no longer showed.

**Found in the third and fourth review rounds** (re-runs on `17317dc3c` and `d0b3056e2`), all fixed:
- **A quoted `#` in a block body hid a check.** The reader stripped `#…` from shell lines as if it
  were a YAML comment, so `echo "Running shard #1" && pnpm test` read as print-only. Block bodies
  are now matched whole.
- **Step settings that run code were ignored:** a custom `shell:` program, `BASH_ENV`/`ENV`, an
  explicit `? key`, an escaped quoted key and a capitalised `Run:` now claim nothing.
- **The stricter reader was quadratic** in a long blank tail (a per-line slice). It is linear, and pinned.
- **A quote left open into a `#` line hid a command**, a quoted `'shell'` key slipped past, and the
  regex added to refuse side-execution settings was super-linear on a quote followed by backslashes
  (one 500 KB workflow: 0.37 s at main, 172 s). Three rounds of refusing shapes had each left one
  more, so the reader was rewritten as the allowlist above. The super-linear regex is gone, and the
  ReDoS guard gains quote-and-backslash families.
- **Fifth round:** a top-level `env`/`defaults` placed after `jobs:` and another key slipped past (the
  scan now reads every top-level key, and refuses a repeated `jobs:` or a document marker); a lone CR
  or NEL, which YAML treats as a line break, hid a command and drove the readers' `.*` regexes
  quadratic (such workflows are now not read, and the regexes use `[^]*`); and a line mixing `"` and
  `'` could leave a quote open (one quote kind per line now).
- **Sixth round:** a workflow-level `env`/`defaults` written with a byte-order mark, an anchor, a tag,
  a merge key or an alias key slipped past the top-level scan. The top level is now an allowlist
  too (`name`, `run-name`, `on`, `true`, `permissions`, `concurrency`, `jobs`, written plain), and a
  line starting with any blank other than a space or tab claims nothing.

The review also moved the sentences out of `notes` into `criteria[].disclosures`, which fixes #539
(a partial or wholesale abstention rewrote the notes and dropped them) and stops a not-applicable
A2 printing the sentence twice. Report format moves to 1.8; a report with no disclosure is
byte-identical to 1.7.

**Found while measuring.** The first trigger reader did not read YAML compact sequences: a filter
list at its key's indent (ripgrep `ci.yml`) and a trigger list at column 0 (cobra `labeler.yml`).
It cited both as "trigger not read". Both are fixed and pinned by unit tests.

**Mutations.** Dropping the credential-shape requirement fails one test. After the first review, each new guard was removed in turn and
each removal fails at least one test: the label fit (2: the label test, and the pinned scan that
no longer completes), keeping disclosures through a wholesale abstention (1: #539), the set-aside
count inside the detection pass (5), and naming monorepo-root workflows (1). The branch guards
measured then were removed with the branch sentence. After the second and third reviews: removing the
placed-step checks fails 15; after the fourth, the round-3 reader fails 6 of the allowlist's new pins
(a quote left open into a `#` line, twice; a quoted `shell` key, twice; a checkout with inputs; a job
with `services`); after the fifth, the round-4 reader fails all 8 new pins; the sixth adds 7 pins (one per shape); keeping B3's disclosure through its abstention fails 1, and the
pre-rework source fails the reproduction, terminal, linear-time and literal-pattern pins (4). Dropping the attribution guard on the B2 and B3 re-reads fails
nothing. Cejel already attributes a skipped CI-workflow path to B2 and B3 by path, so the guard is
redundant with existing behaviour. It is kept as the documented pattern for presentation-only
reads, and the LFS-pointer and unreadable-workflow fixtures pin the scoring surface either way.

**Fingerprints.** Unchanged. v17 stays
`sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4`, v27 stays
`sha256:fb4edfa0bdf0d8153af3f84a4b72d4eab6da3fd6e0b2e3e494cea9542ded45a0`.

**Not fixed.** The unnamed "excluded by extension" entry (#538). A workflow file can still be read
more than once per scan by B2 and B3 under different read attributions (#534).

## 2026-10-20 — third review of the v27 closure: eight corrections; no published score moved

**Status.** A third adversarial review, of the merged #521, reported ten findings. Eight
reproduced. The A4 note and citation corrections ship under every rubric and move no v17 score,
status, metric, finding count or fingerprint. The A1 and `lockfile_coverage` corrections ship only
under `witan-rubric-v27-prospective-2026-10-19`, which keeps its identifier: it is unreleased,
opt-in, and its pinned fingerprint does not move. The default stays v17. **No holdout or
calibration ran, and this entry makes no precision or recall claim.** Details and the fixture for
each finding: `docs/reviews/v27-false-assurance-closure-2026-10-19.md`, "Third review".

**Every rubric (presentation under v17).**
- The CI lockfile-requirement note was missed where a step also ran tests (`npm ci` then
  `npm test`), for `cargo test --locked`, and for any workflow saved with CRLF line endings. It now
  fires there.
- It was made where it is not true: a step or job with `continue-on-error`, a workflow that checks
  out another repository or downloads an artifact, a working directory or `cd` target the checkout
  does not hold, and a workflow that names the lockfile in a command. It is withheld there.
- The workflow step reader was quadratic in the number of steps: a 480 KB workflow of 24,000 steps
  took 12 s to scan under v17. It is linear (about 0.25 s); a timing guard kills the previous
  implementation.
- Under library norms, A4 no longer cites a secondary manifest ahead of the primary one when the
  primary holds an unconstrained dependency itself.
- The bounded prefix read used by the semantic source gate now counts a Git LFS pointer in
  `contentReadSummary.byReason.lfsPointer`, as the full read does.

**v27 only.**
- A1 never credits a `conftest.py` as a live test, so a suite a hook skips credits 0. Where
  `conftest.py` files are the only test-shaped files, A1 cites them as pytest configuration and
  scores a test ratio of 0. Before, A1 could lose its only evidence and stop being scored, which
  could raise the composite. This was not observed as a rise on any recorded set.
- A pytest hook that empties `items` and refills it is read as a reorder, not as removing the
  suite.
- `lockfile_coverage` follows the note above in both directions.

**Measured, main (`7db216363`) against this change.**

| Set | v17: scoring-surface moves | v17: reports byte-identical | v27: scoring-surface moves | v27 no-rise against v17 |
|---|---|---|---|---|
| Behaviour corpus (30) | 0 | 30 | 0 | 0 violations |
| Calibration anchors (5) | 0 | 5 | 0 | 0 violations |
| Public board, 23 rows | 0 | 23 | 2 (metric only) | 0 violations |
| False-assurance fixtures (52) | 0 | 43 (the 9 that differ are the new `review3-a4-*` notes and citations) | 11 (the new `review3-*` fixtures) | 0 violations |

On the board under v27, flask and pydantic each had one `conftest.py` credited as a live test:
`non_hollow_test_share` falls 28 to 27 and 213 to 212, and neither A1 score moves at the reported
precision. No other v27 board row moves.

**Fingerprints.** Unchanged. v17 stays
`sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4`, v27 stays
`sha256:fb4edfa0bdf0d8153af3f84a4b72d4eab6da3fd6e0b2e3e494cea9542ded45a0`: no corpus fixture has
any of these shapes.

**Not fixed.** Repeated reads of the same files within one scan (efficiency only), tracked as an
issue.

## 2026-10-19 — false-assurance closure: presentation fixes under every rubric, prospective v27 for the scoring fixes (#517, #518, #519, #520, #442); no published score moved

**Status.** Two parts. The presentation fixes ship under `witan-rubric-v17-2026-07-24` and every
selectable rubric, and move no score, status, metric, finding count, abstention or fingerprint.
The scoring fixes ship only under a new prospective rubric, `witan-rubric-v27-prospective-2026-10-19`,
which inherits v17 (not v18-v26) and changes only these behaviours. v27 is explicit opt-in. The
public default stays v17 and the public board is scored under v17, so no published score, verdict
or rank moves. **No holdout or calibration ran for v27, and this entry makes no precision or recall
claim.** Classification and the reasons for each design choice:
`docs/reviews/v27-false-assurance-closure-2026-10-19.md`.

**Presentation, every rubric.**
- #519: a file whose checkout holds a Git LFS pointer is counted in
  `contentReadSummary.byReason.lfsPointer` (report format 1.6; present only when non-zero, so no
  other report's bytes change), itemized on the certificate, and labelled as a pointer in A1's
  evidence. No criterion abstains on it under these rubrics: the reader is told the content was
  not read, and the score is unchanged.
- #520: A4's library note no longer says a lockfile is "not required" when an unconditional
  GitHub Actions step runs a command documented to fail without its lockfile (`npm ci`, `pnpm
  install --frozen-lockfile`, `uv run|sync --locked|--frozen`, `cargo
  build|test|check|clippy|doc|run|bench --locked|--frozen`, `poetry check --lock`) and that
  lockfile is absent everywhere the scan knows of. Cejel claims nothing when the step or its job has
  an `if:`, the step's shell is conditional (`if`, `[`, `test`, `||`, ...) or holds a heredoc, the
  tool is not in command position (echoed text, a step name), or the workflow also runs a command
  that writes that lockfile (`npm install`, `uv run` without `--locked`, ...). Steps are read as
  words before any comment, in linear time. The note names the command, file, line and needed
  lockfile, and that line is cited first, so the metric-derived finding cites it. A lockfile the file walk withheld (for example, over the size
  limit) counts as present for this purpose. Under library norms the manifest holding a dependency
  declared with no version constraint is cited first when it is not the primary manifest.

**Scoring, v27 only.**
- #517 (B3): a workflow with a publish, release or deploy step, no pull-request or merge-queue
  trigger, no reusable-workflow call, and no test, lint, type-check or other recognised
  verification command (tox, nox, pre-commit, gradle, maven, make check, ...) counts toward neither
  `ci_script_depth` nor `default_branch_ci_depth`. Any doubt keeps it counted.
- #518 (A1): `conftest.py` is not a concrete test file for `test_to_source_ratio` or the
  evidence; `non_hollow_test_share` stays measured over v17's list, so its denominator cannot
  shrink. A top-level `pytest_collection_modifyitems` hook in a conftest.py that, with no
  conditional anywhere in it, skips or removes every item makes the pytest files in its directory
  hollow, and is named in a warning finding; so does an unconditional one-line module-level
  `pytestmark = pytest.mark.skip`.
- #519 (every criterion): reading an LFS pointer is a content-read skip attributed to the reading
  criterion, which abstains as a read failure (kept in the composite at 0), including one that
  would otherwise be not applicable, since applicability is decided from content. The exception is
  a criterion whose collector made a critical finding: it scores as under v17, so a pointer-shaped
  file cannot erase a confirmed finding.
- #520 (A4): under library norms, `lockfile_coverage` is 0, not omitted, when the repository's CI
  requires a lockfile and the inventory holds none.
- #442 (A2, B2): on a shallow clone A2 abstains unless a confirmed critical finding stands, and B2
  abstains when fewer than 12 commits are visible. Both are read failures, kept in the composite at
  0. A2's abstention also withholds its warning and info findings.

**Why nothing can rise.** Every v27 change either lowers a metric value (B3 depths, A1
`test_to_source_ratio` and `non_hollow_test_share`, A4 `lockfile_coverage` = 0) or is a
read-failure abstention, which scores 0 and stays in the composite. Withholding a single metric and
self-imposed abstention were both rejected because each can raise a score; a new `critical` or
`warning` A4 finding was rejected because the v17 scorer sets a critical-finding criterion to 1.4
and lets a warning finding pre-empt the critical score band. The no-rise property is a test
(`src/witan/__tests__/false-assurance-v27.test.ts`) on every new fixture, and was checked on every
corpus specimen and board row below.

**Measured.** Previous scanner: `origin/main` `1e17e8ce3`. Full `report.json` bytes and the
fingerprint projection were compared before and after.

| Set | Rubrics | Reports | Scoring-surface moves | Byte-identical | Byte differences |
|---|---|---|---|---|---|
| Behaviour corpus (30 specimens) | v17-v26 | 300 | 0 | 290 | 10: `pr-template-directory-form` under every rubric, A4 note and citation (its CI runs `npm ci`, no lockfile) |
| Calibration anchors (5 fixtures) | v17-v26 | 50 | 0 | not comparable | the fixtures are not hermetic, so every head sha differs between builds |
| Public board, 23 public rows at their pinned commits, depth 1 as the board fetches them | v17 | 23 | 0 | 20 | 3: biomejs, flask, zod, A4 citation order |
| New fixtures (38, `false-assurance-fixtures.ts`, 16 of them from review) | v17 | 38 | 4: the four LFS fixtures, `contentReadSummary.byReason.lfsPointer` only | 31 | 7: the LFS fixtures (count, labels), two A4 fixtures and `b3-test-then-publish-workflow` (A4 note and citation; its CI runs `npm ci`) |

The private board row was not run for this entry. `report.json` comparisons are above;
`attestation.json` changes on every scan, because it records report format 1.6.

**Found in review.** An adversarial review of the first implementation of this change reproduced
a score rise under v27 (a `conftest.py` that v17 rates hollow left A1's non-hollow denominator),
false lockfile-requirement notes under v17 (`cargo install --locked`, a committed `bun.lock`, a
trailing comment), a quadratic regex on the v17 path, and v27 over-reach (an LFS pointer erasing a
critical finding; conditional hooks and pytestmarks read as unconditional; tox CI read as
publish-only). Each is fixed and pinned by a fixture or by a timing guard
(`scan-path-regex-bounds.test.ts`; the previous implementation's scan is killed at 20 s).
A second review, of those fixes, reproduced six more false lockfile notes (a step guarded by
`if [ -f package-lock.json ]`, `[ ... ] && npm ci || npm install`, echoed text, a heredoc line, a
disabled job, a lockfile generated earlier in the job), a not-applicable result kept from an LFS
pointer, and an evidence-sample shift; those are fixed and pinned the same way.

**Fingerprints.** Every existing pin is unchanged; v17 stays
`sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4`. v27 is pinned at
`sha256:fb4edfa0bdf0d8153af3f84a4b72d4eab6da3fd6e0b2e3e494cea9542ded45a0`. On the corpus it
differs from v17 only in the A4 component (`pr-template-directory-form`: A4 critical 0.5 to 0.3,
`lockfile_coverage` 0); no report-level component differs.

**v17 to v27 on the public board** (prospective; nothing published moves). Twenty-two of the 23
rows are scored; carddemo abstains as `insufficient_source` under both. Every scored row is a
depth-1 clone, so B2 abstains on all 22 and A2 on the 8 where it is applicable and no confirmed
critical finding stands. Every composite falls; none rises.

| Row | Verdict | Overall | Code | Process | Criteria that moved, v17 → v27 |
|---|---|---|---|---|---|
| automapper | at_risk → unverified | 2.2 → 1.2 | 2 | 2.3 → 0.3 | B2 verified 4 → insufficient_data 0 |
| axios | conditional → at_risk | 3.3 → 2.4 | 2.6 → 1.8 | 3.9 → 2.9 | A2 verified 3.6 → insufficient_data 0; B2 verified 4 → insufficient_data 0 |
| biomejs | conditional → at_risk | 3 → 2 | 2.9 → 1.8 | 3.1 → 2.2 | A2 verified 3.2 → insufficient_data 0; B2 verified 4 → insufficient_data 0; B3 metric only (default_branch_ci_depth 13→12; score unchanged) |
| carddemo | insufficient_source | — | — | — | no move |
| cejel | conditional → at_risk | 2.8 → 1.5 | 2.3 → 1.7 | 3.2 → 1.2 | A2 verified 3.3 → insufficient_data 0; B2 verified 4 → insufficient_data 0 |
| cobra | conditional → at_risk | 2.5 → 1.5 | 2.6 | 2.3 → 0.3 | B2 verified 4 → insufficient_data 0 |
| django | conditional → at_risk | 3.1 → 1.6 | 2.6 → 1.6 | 3.6 → 1.6 | A2 warning 2.8 → insufficient_data 0; B2 verified 4 → insufficient_data 0 |
| esbuild | conditional → at_risk | 2.5 → 2 | 2.6 | 2.4 → 1.3 | B2 warning 3.2 → insufficient_data 0 |
| express | conditional → at_risk | 3.1 → 2.4 | 3 | 3.2 → 1.8 | B2 verified 4 → insufficient_data 0 |
| fastapi | conditional | 3 → 2.5 | 2.8 | 3.2 → 2.1 | A1 metric only (test_to_source_ratio 604→603; score unchanged); B2 warning 3.2 → insufficient_data 0 |
| flask | conditional → at_risk | 2.9 → 1.9 | 2.7 → 1.9 | 3 → 1.9 | A1 metric only (test_to_source_ratio 59→56; score unchanged); A2 verified 3.2 → insufficient_data 0; B2 warning 3.2 → insufficient_data 0 |
| fmt | conditional → at_risk | 2.6 → 2.2 | 2 | 3.2 → 2.4 | B2 warning 3.2 → insufficient_data 0 |
| guava | at_risk → unverified | 1.9 → 1.1 | 1.6 | 2.2 → 0.6 | B2 warning 3.2 → insufficient_data 0 |
| pydantic | conditional | 3.2 → 2.6 | 2.9 | 3.5 → 2.2 | A1 metric only (test_to_source_ratio 292→290; score unchanged); B2 verified 4 → insufficient_data 0 |
| react | conditional → at_risk | 3 → 2.4 | 2.1 | 3.9 → 2.6 | B2 verified 4 → insufficient_data 0 |
| requests | conditional → at_risk | 2.9 → 2.4 | 2.4 | 3.4 → 2.4 | A1 verified 2.5 → verified 2.4; B2 verified 4 → insufficient_data 0 |
| ripgrep | at_risk | 2.1 → 1.6 | 2.1 | 2 → 1 | B2 warning 3.2 → insufficient_data 0 |
| scorecard | conditional → at_risk | 2.9 → 2.2 | 2.2 | 3.6 → 2.2 | B2 verified 4 → insufficient_data 0 |
| sinatra | at_risk | 2.2 → 1.5 | 2 | 2.4 → 1 | B2 verified 4 → insufficient_data 0 |
| svelte | conditional → at_risk | 3.1 → 2 | 2.9 → 2 | 3.3 → 2 | A2 verified 3.6 → insufficient_data 0; B2 verified 4 → insufficient_data 0; B3 metric only (default_branch_ci_depth 5→4; score unchanged) |
| vite | conditional | 3.4 → 2.5 | 2.8 → 2.2 | 4 → 2.7 | A2 verified 3.2 → insufficient_data 0; B2 verified 4 → insufficient_data 0 |
| vue | conditional → at_risk | 2.9 → 2.3 | 2.4 | 3.4 → 2.3 | B2 warning 3.2 → insufficient_data 0 |
| zod | conditional → at_risk | 3.2 → 2 | 3.1 → 1.9 | 3.2 → 2.1 | A2 verified 3.6 → insufficient_data 0; B2 warning 3.2 → insufficient_data 0 |

Fixture-level movements are in `docs/reviews/v27-false-assurance-closure-2026-10-19.md`.

### Correction — 2026-10-21: these board rows are depth-1 checkouts, not the board's method

The board table near the top of this entry says "depth 1 as the board fetches them". The v17 to v27 table above
was measured on the same depth-1 checkouts, as was the "Public board, 23 rows" row of the 2026-10-20
entry above (#533). The board does not fetch them that way: it has been scored on
full-history clones since the 0.6.3 regeneration (the 2026-10-11 entry below; #431, #452, #455). Both
tables are left as measured. They compare two scanners on the same depth-1 inputs. They do not show what
v27 would publish: on full-history clones, A2 and B2 do not abstain for shallow history. How v27
compares with v17 there has not been measured. Found by a review pass on #542.

### Addition — 2026-10-22: the no-rise property, strengthened (#531 items a-c); no score moved

The 2026-10-21 ruling on #526, accepted by the operator on 2026-10-22, makes #531 its condition 2.
The no-rise test this entry cites above checked curated fixtures only. It skipped a criterion that
became `insufficient_data` and it skipped null composites. It now checks the following, and #531
items (a)-(c) are covered. This addition changes tests only. No scoring code, rubric,
behaviour-corpus fixture or fingerprint pin changed, so no score moved. The tests were revised
after two review passes on #558.

- **(a) Abstentions are read failures.** Every `insufficient_data` that v27 introduces must match a
  recognised read-failure class, score 0, and stay in its category's denominator. The classes are a
  table (`READ_FAILURE_CLASSES`):
  - the v27 shallow-clone abstention of A2 or B2;
  - a content-read abstention. It must be listed in `contentReadSummary.affectedCriteria`, carry
    the read-failure note (Git LFS pointers, or content that could not be read), and have a
    read-failure reason counted in `byReason`. Being listed in `affectedCriteria` is not enough,
    because that list also names criteria whose only skips were self-imposed (`too_large`,
    `excluded_by_extension`), and those leave the composite;
  - a failed-history abstention (#560): A2's abstention after an incomplete read of the commit
    history, other than the shallow-only case, recognised by its note starting with
    `WITAN_V27_A2_FAILED_HISTORY_NOTE_PREFIX`. Added in the #560 integration below.

  The denominator is checked against the reported composite. A composite only shows how many
  abstentions it holds, each at 0, so the check requires every introduced abstention on top of
  those v17's composite holds. For criteria that are `insufficient_data` under both rubrics this is
  lenient: they are counted as the fewest that v17's composite is consistent with.
  **Interaction with #560, fulfilled.** #560 merged first (`44cb9ee80`), so #558 integrated it:
  failed-history is the third class above, and all six generated shards and the curated test were
  rerun on the merged code (see "Rerun on the synced candidate" below). This departs from what the
  earlier version of this note required, a key "on report evidence beyond the note itself": the
  class is keyed on the note prefix alone, as the comment on the prefix in `src/witan/abstention.ts`
  (the source of truth) prescribes. Two reasons make the prefix enough:
  - a single function writes it (`v27A2FailedHistoryNote` in `repo-signals.ts`), and only on v27's
    read-failure path;
  - the classification is not the only check. The composite arithmetic still requires the
    abstention held in the denominator at 0, so a self-imposed abstention that borrowed the prefix
    would still fail.
- **(b) Null composites are compared.** A composite scored under v17 and null under v27 fails, as
  does the reverse. So does a criterion that v17 left `not_applicable` or `insufficient_data` and
  v27 scores or moves to another unscored state, except a read-failure abstention under (a).
- **Findings.** Every v17 finding must still be reported under v27 on the same criterion, with the
  same summary, the same evidence pointer (kind, path, line, URL and content hash; the label is
  wording and is not compared) and the same or a higher severity. Collector summaries are generic
  and only the pointer names the file, so a finding re-cited to another file counts as lost. A
  critical finding must stay critical at the same pointer; the curated preservation test now checks
  severity and pointer too. The allowed removals are each stated as a rule:
  - a metric-derived summary, which restates the score;
  - a non-critical finding on a criterion whose v27 abstention is a recognised read failure (checked
    against the table, not assumed);
  - A1's "Test suite files are present" finding where v27 measures a test-to-source ratio of 0
    (the only test-shaped files were conftest.py, #518).

  One re-citation is allowed, and only this one. A1's finding "Test suite files are present, …" at
  severity `info`, which v17 anchors to a `conftest.py` with evidence kind `test_run`, may be
  anchored by v27 to a pointer v17 already holds, and only that pointer. It is the first "Detected
  test file" entry in v17's own A1 evidence that is not a conftest.py, with the same kind, label,
  path, line and content hash, and the finding must still be `info`. So v27 can only re-cite to a
  file v17 read and cited, at the position and content v17 recorded. v27 does not cite conftest.py
  as test evidence (#518). No other finding may change its pointer.
- **(c) Generated shapes.** `src/witan/__tests__/fixtures/v27-norise-shapes.ts` generates 1,563
  repositories:
  - **The full product, every combination that takes effect:** 7 test-directory names (including
    `__tests__`, where the 2026-10-19 review found a rise) × 5 conftest placements × 10 hook forms ×
    6 LFS placements. That gives 1,286 rows. A hook inside a conftest.py that is itself a pointer,
    and a module-level pytestmark in modules that are all pointers, have no effect, so those rows
    are generated once, as the plain shape.
  - **A full and a depth-1 shape with no LFS pointer for each of the 277 test-directory × conftest ×
    hook combinations**, so v27 reads every file in at least one shape per combination.
  - **Four more dimensions covered pairwise:** 8 workflow shapes (none, pull-request test, push-only
    test, publish-only, print-only, branch-filtered, test-then-publish, test plus a separate
    publish-only), LF or CRLF workflows, full or depth-1 history, and 3 configuration surfaces.
    Every one of the 755 value pairs that takes effect, across all eight dimensions, appears; a
    CRLF workflow that is an LFS pointer keeps its CRLF endings, so that pair takes effect.
  - **Every shape carries a changelog, a security policy and a runbook**, so B4 is scored and the
    process composite shows whether a B2 or B3 abstention stayed in the denominator.
  - **782 shapes are depth-1 clones.** Generation is deterministic, with no randomness and fixed
    commit dates, and a failing shape's test name holds all its coordinates.
  - **To extend it,** add an entry to `WORKFLOW_SHAPES` or a value to a dimension.
- **Coverage is asserted on what the scorer did, not on labels.** Each of the six shard files checks
  the combinations it holds:
  - A1 must be scored under v27 in every test-directory × conftest × hook combination;
  - B2 and B3 must be scored for every workflow shape × line ending held readable on full history;
  - every abstention kind seen on every criterion must have at least one case where the composite
    arithmetic shows it held in the denominator.

  `false-assurance-v27-shards.test.ts` requires exactly six shard files, each equal byte for byte
  to a fixed template that registers shard n − 1 in file n. A missing file, a duplicated or
  disguised index, a comment, a skip, a condition, or a raised shard count without a new file
  therefore fails instead of silently dropping shapes. Two backstops cover what the shard files
  cannot show:
  - the suite module may contain no `.skip`, `.only`, `.todo`, `skipIf` or `runIf`. It must import
    `describe` and `it` from vitest once, without renaming, rebinding or indexing them. Before its
    describe it may have no early return and no condition other than describing the generator in
    shard 0, and its line choosing the shard's shapes is pinned exactly;
  - vitest itself is asked (`createVitest(...).getTestFilepaths()` on `vitest.config.ts`) whether
    every shard file is collected, so an include or exclude change that drops one fails.

  Each shard also records the name of every shape test whose body ran. A test outside the shard's
  describe then requires that set to equal the shard recomputed from the generator, so a filter, a
  skip or an aliased skip that drops shapes fails at run time.

The checker is `src/witan/__tests__/v27-no-rise.ts`, and the curated test and the generated suite
both use it. The suite is `src/witan/__tests__/v27-no-rise-generated-suite.ts`, run as
`false-assurance-v27-generated-1.test.ts` to `-6.test.ts`. Its definition matches the board's
(`docs/experiments/public-delta-0-6-8-2026-10-21/norise.mjs`) and is stricter where #531 asks.

**Result.** On the candidate at `release/0.6.8` `8deafad9f`, the checker found no rise, no
self-imposed abstention and no lost or weakened finding, on the curated fixtures or the generated
shapes. The tests assert that result. One further measurement is not asserted by any test; it comes
from one run of the generated shapes at `03226caba`, before the round-2 changes: 3,392 introduced
abstentions, all read failures (2,615 content reads and 777 shallow-clone abstentions), and for
every one the composite arithmetic shows it held in the denominator.

**Rerun on the synced candidate (#560 integration).** #560 merged to `main` as `44cb9ee80` (then
#575), and the branch was synced by a merge commit of `origin/main` `c9d341d5f` (`39e3b0be5`). This
changes the candidate under test. It now carries #527/#535 (B2 and B3 stop crediting workflows that
run no check) and #560 (A2's history-read abstentions), and v27's behaviour fingerprint on it is
`sha256:6e03aa1bf63a31c5ec58a68cb49fb8ef571ba233cf79059a311ec55aecea5bb3`. The tests changed in one
way: `READ_FAILURE_CLASSES` gained **failed-history**, A2's abstention whose note starts with
`WITAN_V27_A2_FAILED_HISTORY_NOTE_PREFIX`. It is recognised by that prefix and not by any one
cause, per the comment on the prefix in `src/witan/abstention.ts`, which is the source of truth.
`v27-no-rise-failed-history.test.ts` checks this two ways, with the causes derived from the code
rather than listed by hand:
- **From the code.** It reads the fields of `A2HistoryIncompleteness` from its declaration. For
  each cause field, alone and beside a shallow clone, the note `v27A2FailedHistoryNote` writes on
  both paths must be recognised as failed-history. It also reads the comment's cause bullets, and
  every note marker they quote must appear in one of those notes. A table matches every cause field
  to exactly one bullet and every bullet to a field. The comment groups `limitHits` and
  `otherFailure` under one bullet, so the two are matched through the table rather than by count,
  and a new field or bullet on either side fails.
- **On real scans.** For each cause, the full no-rise property (with `lostFindings`) must pass
  against v17, with A2 counted as a failed-history abstention held in the denominator. The causes:
  - a failed git read: a clone missing history blobs, and a history blob read over a real output
    limit (real git, with execGit's own `maxBufferBytes` option lowered);
  - the 5,000-file cap, in its own file, `v27-no-rise-failed-history-cap.test.ts`. It takes about
    115 s alone and up to about 185 s beside the suite or under load, and its 600 s timeouts leave
    over 3x headroom;
  - a control-character credential path;
  - a dangling `.git` symlink and an unreadable `.git` directory.

  Two causes are injected through the execGit mock rather than produced, as in #560's own tests:
  git not runnable, and the 30-second timeout, which has no seam. So git actually timing out is
  not covered on a real scan (later: #583).

  The unopenable-`.git` cause (the dangling symlink and the unreadable directory) is a read failure
  under ADR-0001, as the operator confirmed on 2026-10-23 (ADR-0001, "Operator ruling (2026-10-23,
  fourth)"; #526, [comment 6354162174](https://github.com/BargLabs/cejel/issues/526#issuecomment-6354162174)).
  The class recognises what v27 does, which the ruling did not change.

Results at `bdd06c0d7`:
- the six shards, the curated test and the guard: 8 files, 2,288 tests, all passed;
- the failed-history tests: 15 passed (now 17 plus 1 in the cap file, after round 7).

The rule triggers moved, so the "nothing else moved" claims were re-checked by measurement (one
run of the generated shapes, not asserted by a test). The 1,563 shapes still show no problem and
no lost finding.

| Count (one-off) | At `03226caba` | Synced |
|---|---|---|
| Introduced abstentions | 3,392 | 3,544 |
| Shallow A2 | 172 | 324 |
| Shallow B2 | 605 | 605 |
| Content reads | 2,615 | 2,615 |
| Shapes where B2 fell | 882 | 1,089 |
| Shapes where B3 fell | 298 | 460 |

Every introduced abstention is still held in the denominator. The new shallow A2 abstentions are
#560's (A2 abstains on a shallow clone where v17 marks it not applicable). The extra B2 and B3 falls
are #527/#535's removals of credit.

**Runtime.** About 0.38 s of CPU per shape, almost all of it the two scans. The six shard files
take about 175 s each and run in parallel. On the same machine the full suite went from 4 min 29 s
(139 files, before #558) to between 6 min 12 s and 8 min 44 s (146 files) across the runs measured
for #558. In some full runs, wall-clock timing guards missed their budgets and passed when run
alone: `regex-redos-guard` (50 ms per family) once, and `scan-path-regex-bounds` (2,000 ms scan
budget) in four runs, up to 5 of its tests at 2.1-3.8 s. Neither reads the files #558 changes. The
machine also carried other sessions' load at the time (load average 10-21 on 18 cores). The last
full run before merge, at a load average of about 6, passed with no timing miss (146 files, 5,263
tests, 7 min 10 s). With only
the six shards running beside it, `scan-path-regex-bounds` passed. How much of the miss is #558's
added CPU (about 600 CPU-seconds per run) is not separated. One reviewer's run of a subset checker also
reported 100 lost findings that did not reproduce. That is now #574: scanner evidence may depend
on load, possibly through git timeouts. Until #574 is investigated, a `lostFindings` mismatch that
does not reproduce when its shape is run alone is to be treated as #574 (or #561), not as a v27
defect. Failure messages now carry the first five failing findings in full (criterion, summary,
the v17 pointer and the v27 pointers), so such a failure leaves a record.

## 2026-10-15 — v26 item 8: A3's build or type-check finding fires on settling evidence only (v26 alone); no repository moved

**Status.** The second change `witan-rubric-v26-prospective-2026-10-14` makes of its own,
implemented from the operator-signed ruling `docs/calibration/v26/ruling-item-8.md` (#496). It is
gated on v26 alone, so v17 through v25 are byte-identical before and after. v26 is explicit opt-in
only and the public board is scored under v17, so no published score, verdict or rank moves: no
repository moved. **No public paired rescore has run, and this entry makes no precision or recall
claim.** The release that carries this change is preceded by the operator's private check and a
preregistered public before-and-after. Neither has run, and neither is cited here.

**The change.** "A deployable service package manifest declares neither a build nor a typecheck
script." claims that the package has no build or type-check step, and two script names do not
settle that. Under v26 the finding keeps the v20–v25 condition (no `build` or `typecheck` script in
the root or a declared workspace `package.json`, and no manifest left unread by the cap). It also
needs all three of the ruling's conditions:
- **B-1, something to build or check.** The root package has authored TypeScript (`.ts`, `.tsx`,
  `.mts`, `.cts`, but not a `.d.ts`, `.d.mts` or `.d.cts` declaration file) or a `tsconfig*.json`.
  Otherwise there is no finding and nothing to disclose.
- **B-2, no step in any place read.** No command runs a compiler, type checker or bundler from a
  fixed vocabulary, matched as the command word after shell splitting and never as a substring:
  `tsc`, `vue-tsc`, `tsup`, `esbuild`, `swc`, `babel`, `rollup`, `webpack`, `webpack-cli`, `ncc`,
  `svelte-check`, `vite build`, `next build`, `nest build`, `parcel build`, `bun build` and
  `ng build`, or a task runner's `build` or `typecheck` target (npm, pnpm, yarn, bun, make, just,
  turbo, nx, lerna). The places read are any script in the root or a declared workspace
  `package.json`, any GitHub Actions `run` command, any Dockerfile `RUN`, and any Makefile,
  GNUmakefile or justfile target. If a step is found, there is no finding and nothing to disclose.
- **B-3, every such place read.** Any of the following leaves the question unsettled: a withheld CI
  workflow, Dockerfile, recipe file or authored `package.json`; a CI step that delegates to another
  repository's reusable workflow or to a local action; a CI file from a system whose commands are not
  read as `run` steps; the workspace read cap; a workspace declaration that cannot be read; or a
  command or manifest that cannot be parsed. Then there is no finding, and the certificate's "What
  was not established" carries: "Whether this package has a build or type-check step outside the
  files read cannot be settled from static evidence; Cejel makes no finding on it." This is never
  criterion-level `insufficient_data`.

When all three hold, the finding fires with its current wording and evidence.

**Unchanged.** Every metric, including `prod_readiness_primitives` and its "build or type-check
command" component; A3's other findings and their wording; and the if / else-if order of A3's
explicit-gap checks. Where this finding stops firing, the Dockerfile `HEALTHCHECK` and health-route
checks after it are evaluated, and that consequence is reported below, not prevented.

**Measured on the behaviour corpus.** The corpus is unchanged at 30 specimens. The previous
scanner is `origin/main` `6aec9d93`. Full `report.json` bytes were compared under every selectable
rubric, on the 30 specimens and on this change's 28 synthetic fixtures, before and after.
- **v17 through v25:** 522 of 522 reports byte-identical.
- **v26, behaviour corpus, v25 against v26.** A3 findings change on 1 of 30 specimens.
  `start-declared-http-entrypoint` is JavaScript run as written, so B-1 fails and the build
  finding stops firing. It fires under v25 and not v26 on 1 specimen, and under v26 and not v25 on
  0. The health-route check after it in the chain then fires: 1 specimen gains it under v26, and 0
  lose it. A3 status changes on
  0 specimens in either direction. The disclosure sentence appears on 0. A3 metrics, evidence and
  score change on 0. `control-described-not-built` carries the build finding under both rubrics.
- **v26, synthetic fixtures:** 21 of 28 move, as designed. The 7 that do not are the fixtures built
  to fire under both rubrics.

| Measurement, v25 → v26 on 30 specimens | Moves under v26 only | Moves under v25 only | Unchanged |
|---|---|---|---|
| A3 build finding present | 0 | 1 | 29 |
| A3 health-route finding present (following check) | 1 | 0 | 29 |
| A3 status | 0 more severe | 0 less severe | 30 |
| A3 disclosure sentence | 0 | 0 | 30 |

**Fingerprints.** No pin moved, v26's included. On the one moved specimen, one info finding
replaces another, and the fingerprint counts findings by severity, not by wording. v26 stays
`sha256:4530317d56fc73eb89287e344ad626e2b9a96908ef12eb9e9c13b839bd599dae` and v25 stays
`sha256:0f2638a5088f95a610a0e12012442f1067af3e985b955f96ec71853d549693b9`. The substitution is
pinned instead in `src/witan/__tests__/v26-v25-parity.test.ts`, which compares whole criterion
fields.

**Report format.** No new `report.json` field. Under v26 the sentence travels in A3's criterion
`notes`, and the certificate lifts it from there. v26 `report.json` and certificate bytes change
where A3's findings or notes change.

The synthetic suite, the choices made where the ruling is silent, and the guard-deletion table are
in `docs/reviews/v26-a3-build-step-evidence-2026-10-15.md`.

### Public-corpus before-and-after — measured 2026-10-18

The entry above is left as written. The preregistered public run it announced has been performed:
`docs/experiments/public-delta-0-6-7-2026-10-16/` (preregistration `2b767b56f`, #510; result
beside it, #511). The baseline is `v0.6.6` (`6aec9d93`). The candidate is the fix commit
`f5348fb33`, which carries this change and #508, and differs from the 0.6.7 release only in
version identity and records, with no change under `src/` outside tests. All 23 public corpus
repositories were scored at their pins, under v17 and under v26. **All four preregistered
expected values held.**

- Under v17 and under v26, all 23 public reports are byte-identical between the two commits. No
  score, status, metric, finding, placement or fingerprint moved.
- **This run did not exercise item 8.** The operator counted A3's build finding in the local raw
  reports, and `result.md` reports that count; the harness records (`paired-result.json`,
  `byte-identity.json`) do not hold it. No public report carries it at v0.6.6 under v26, so item
  8 had nothing to narrow. The run shows that item 8 moves nothing on these 23 rows. It is not
  evidence about where the finding stops, and it makes no precision or recall claim.
- In the same count, 17 of the 23 rows carry A3 notes under v17 and v26 alike. Those notes
  predate item 8, and none of them is item 8's disclosure sentence.

**The operator's private check did not precede the release.** The entry above says it would. By
the operator's list of that check's run start times, the last run under v26 started on
2026-10-14, before this change existed, and none ran between this change's merge and the 0.6.7
release. The change shipped in 0.6.7 on 2026-10-18 without it. v26 remains prospective and
explicit opt-in; the public default stays v17.

*Added 2026-10-22.* On 2026-10-19 the operator stopped rubric expansion and recalibration; only
the false-assurance closure (#521, the 2026-10-19 entry above) continues (#485, a v26 issue closed
that day under that decision). This does not change the measurement above. v26 is still selectable
by explicit opt-in, and the public default stays v17.

## 2026-10-15 (entry added 2026-10-21) — #502: a `pnpm run /<regex>/` selector is no longer evaluated (every rubric, no identifier bump); no public repository moved

*Entry added 2026-10-21 (#516). #502 shipped in 0.6.6 and was recorded only in `CHANGELOG.md`
`[0.6.6]`. Neither control forced an entry: the rubric identifier did not change, and the
behaviour-fingerprint corpus has no regex selector, so no pin moved. The facts below are all from
that release's records.*

**Status.** A security fix that is also a scoring change under every selectable rubric, with no
identifier bump and with weights and thresholds unchanged. Merged as `3baf55aae`, shipped in 0.6.6.
This entry makes no statement about calibration, precision or recall.

**The change, every rubric.**
- **A `pnpm run /<regex>/` selector in a package script is no longer compiled or run.** Before #502
  (present since 0.4.7, #276), Cejel compiled the selector and ran it against the repository's own
  script names, so a crafted pattern could backtrack for minutes. The selector is now treated as an
  unresolved reference. That withholds both A1's coverage-command credit and the "no coverage
  configuration" finding, and A1's notes say the reachability was unresolved. A repository whose
  only route to its coverage script is a regex selector loses that credit. This is the scoring
  change.
- **Declared workspace globs (#479) are matched without a regex**, in time linear in the path, with a
  cap of 256 characters and 32 segments. A longer pattern is treated like any pattern Cejel cannot
  parse: an include pattern is skipped, and an exclusion pattern makes Cejel read only the root
  `package.json`. Matching is otherwise unchanged, so this half moves nothing below the caps.

**Fingerprint.** #502 changed no behaviour-fingerprint pin: the synthetic corpus has no regex
selector. One recognition test changed its expectation:
`coverage-command-recognition-v23.test.ts` ("withholds both credit and absence for a
`pnpm run /regex/` test-family selector"), which had credited the coverage command before #502.

**Public corpus: measured, no repository moved.** The preregistered 0.6.6 confirmation
(`docs/experiments/public-delta-0-6-6-2026-10-15/`; preregistration `31909f02b`, a strict ancestor
of the result, #505) scored the 23 public rows under v17 and v26 at v0.6.5 (`a8e582a0`) and at the
fix commit (`82cba330`). All 23 reports were byte-identical under both rubrics, so none of these
rows reaches the changed behaviour in a way that alters `report.json` (the result's own wording). The run tests where public scores would move. It does
not test the fix itself, which #502's tests cover.

## 2026-10-14 — A2 HMAC digest compare by keyed computation (every rubric, no identifier bump); public paired rescore not run

**Status.** A recognition fix that restores a true finding. It ships under
`witan-rubric-v17-2026-07-24` and every selectable rubric with no identifier bump and with weights
and thresholds unchanged, as #430 did. **The public-corpus before-and-after has not run.** The
release that carries this change runs a preregistered public delta, and the operator's private
check precedes that release. This entry makes no statement about a public-corpus score, verdict,
rank, placement, calibration, precision or recall.

**The defect.** #430 (0.6.4) removed `digest` from A2's insecure-compare line pattern under every
rubric, because a bare digest name is no evidence of a secret: public content and grammar hashes
use it too. 0.6.4 stated the cost: "an HMAC result held in a variable named only `digest` is no
longer flagged." Whether a value is secret is decided by what produced it, not by its name.

**The change, every rubric.** A comparison is flagged when all of these hold:
- the left-hand identifier contains `digest`, is not a property, and is compared with `===` /
  `!==` (`==` / `!=` in Python, Go and Ruby) against something other than a literal, `undefined`,
  `null`, `None`, `nil` or a numeric-shaped operand;
- the same file assigns that identifier, before the comparison, from a keyed HMAC computation:
  directly, or by reading one earlier HMAC binding (an HMAC object's digest method, or a value
  already produced). One hop, never a chain;
- the assignment, the computation and the comparison are all live code, outside comments and
  strings.

The computations are each runtime's documented API:
- **Node:** `createHmac(algorithm, key)` with `.digest(` (nodejs.org/api/crypto.html);
- **Web Crypto:** `crypto.subtle.sign('HMAC' | { name: 'HMAC' }, key, data)` (MDN
  `SubtleCrypto.sign`);
- **Python:** `hmac.new(key, msg, digestmod)` with `.digest()` / `.hexdigest()`, and
  `hmac.digest(key, msg, digest)` (docs.python.org `hmac`);
- **Go:** `hmac.New(h, key)` then `.Sum(` (`crypto/hmac`);
- **Ruby:** `OpenSSL::HMAC.digest` / `.hexdigest` / `.base64digest`, or an `OpenSSL::HMAC.new`
  instance's digest. An `OpenSSL::HMAC` instance itself is never bound: its `==` compares in
  constant time.

**Not changed:** the #430 line pattern and every one of its regression tests. The new rule runs
beside it, and the first flagged line in a file is reported. A2 reports at most one timing finding,
as before.

**Expected direction on the public delta.**
- **A2 can newly fire** on a repository that compares a keyed-HMAC digest with ordinary equality,
  and only there. Its `crypto_comparison_hygiene` metric reads 0.
- **On a repository with no other A2 surface, A2 moves from not applicable to scored.** The A2
  score then enters the code-trust mean, which can raise the code-trust and overall scores even
  though the change only adds a warning. The specimen below shows this.
- **Nothing can stop firing.** The existing pattern is untouched. Where a repository already had a
  timing finding, its cited file and line can move to an earlier production file that the new rule
  matches. Every selectable rubric scans production paths only here, so a test file cannot take
  the finding over.

**Measured on the behaviour corpus.** Two synthetic specimens extend the corpus from 28 to 30:
`hmac-digest-compare` (a `createHmac` digest compared with `===`) and `unkeyed-digest-controls` (a
plain `createHash` digest compared, and an HMAC computed into `mac` beside an unrelated
`contentDigest === etag`). The previous scanner is `origin/main` `457c9292`, run on the same
30-specimen corpus. Every fixture reproduced its committed head in both runs. As a pipeline check,
`457c9292` on the committed 28-specimen corpus reproduced all ten committed fingerprints. 300
specimen/rubric surfaces were compared, and 10 moved: `hmac-digest-compare` under every rubric, A2
only. The other 29 specimens, `unkeyed-digest-controls` among them, are identical under all ten
rubrics (290 of 290).

Every rubric moves the specimen identically:

| Specimen | A2 | A2 status | A2 findings | `crypto_comparison_hygiene` | Code trust | Overall | Verdict |
|---|---|---|---|---|---|---|---|
| `hmac-digest-compare` | not applicable → 2.3 | not applicable → warning | none → 1 warning | absent → 0 | 1.3 → 1.6 | 0.9 → 1.1 | unchanged |

A2 now also reports `env_handling_depth` 0 and `secret_cleanliness` 1, which come with any scored A2.

Measured fingerprints:

| Rubric | Previous scanner, expanded corpus | This change |
| --- | --- | --- |
| `witan-rubric-v17-2026-07-24` | `sha256:15721c3ad60dae307d1823b5b22b3574d0dbbfe0a9d9a0ba093f589957c1ddb9` | `sha256:5cd48f8c642300ae8736a09d4a24ce3a4f8885f6e099b5f27f99d950e0c944b4` |
| `witan-rubric-v18-prospective-2026-07-25` | `sha256:b5f6159ba329303308b48005b484e745b51aeaef5a04c7bcf3444461e79ba495` | `sha256:4a5d17c84e265ec20cf54216d2e794dec1d299d859c69ac8ef1ab317fc479e2f` |
| `witan-rubric-v19-prospective-2026-08-09` | `sha256:2cbb8d2db1436a585434491bbbdb60b907c365cc0849219edae0bde099815bc3` | `sha256:73dc0282a9ea2a481db8e86a9a5dc227a8b108356c358de029901f2dc38cef79` |
| `witan-rubric-v20-prospective-2026-08-10` | `sha256:5e4981ee5f70eb50d06736595d7983c3b69d5150f68f7b2a733852be88b82356` | `sha256:b5f4254a6056ff792d79a2d85892cdf05484eabded85ba13251a2c8fd5ac6336` |
| `witan-rubric-v21-prospective-2026-08-10` | `sha256:d859442939c0c8c2122207d62fa13c28228cba518018a92276a7a81c648ef22d` | `sha256:f599d06354adb45af018639594cb6f44e7cb40445b84a0dcdd4438b8d7d069d0` |
| `witan-rubric-v22-prospective-2026-08-10` | `sha256:40817f363e1b2de86fc2346c8d3b40a5e28dd1f9b0ce45beb93c14803e46281e` | `sha256:34fb6ac5d1f6faf0912aa4d00924837eeee543614d7971247d005312b89928e1` |
| `witan-rubric-v23-prospective-2026-09-06` | `sha256:23c55fb078e7b2b158f095e62d10d02b5af74af2a570cf812348a81c65eebf06` | `sha256:ce24235861ce0f0dc4dafd22059a78d31f348e5c741e4056475867c29cc8b814` |
| `witan-rubric-v24-prospective-2026-09-15` | `sha256:a2a5d3da7f18e2c40784011b1609e1589db3fb371893727207e176da74aa1140` | `sha256:b221907d60d209cd3d57437892ae3dd873f4fa221ad8743954a30c8575d4e77c` |
| `witan-rubric-v25-prospective-2026-10-12` | `sha256:68952f0c9b5be512852dfbb24c23aaef25025da0a7b8d5b469cedfe173eb95fc` | `sha256:0f2638a5088f95a610a0e12012442f1067af3e985b955f96ec71853d549693b9` |
| `witan-rubric-v26-prospective-2026-10-14` | `sha256:f1bcbe59bfcdc67ff378fbb94c853d938722772ecff961194fe76a80a536133b` | `sha256:4530317d56fc73eb89287e344ad626e2b9a96908ef12eb9e9c13b839bd599dae` |

**Report format.** No field changes. The v17 goldens, the CLI byte pin and the F2 reads-disclosure
pins moved by their fingerprint alone: restoring only the previous fingerprint reproduces each
previous pin byte for byte.

The API sources, the red-first run and the guard-deletion table are in
`docs/reviews/hmac-digest-compare-2026-10-14.md`.

### Public-corpus before-and-after — measured 2026-10-15

The entry above is left as written. The preregistered public run it announced has been performed:
`docs/experiments/public-delta-0-6-5-2026-10-15/` (preregistration `9b37aa48e`, result beside
it, both #497). It compared v17 at `v0.6.4` (`093de2a1`) with v17 at the #490 merge `98dbf250`,
which carries this change, on all 23 public corpus repositories at their pins. **All six
preregistered expected values held.** No row's score moved down (E3, scoring level); two rows
that did not move at scoring level were displaced in placement (svelte 7 → 8, requests 6 → 7).

- **The rule changed no public row.** A2 did not move on any row. The run is not evidence
  about where the rule fires.

The operator's private check ran before the 0.6.5 release, on 2026-10-14, by the operator's list
of that check's run start times. The date alone does not show whether that run included this
change, which merged the same day (17:38Z). This section makes no precision or recall claim.

## 2026-10-14 — A1 test-framework recognition (every rubric, no identifier bump); public paired rescore not run

**Status.** A recognition fix that removes a false absence. It ships under
`witan-rubric-v17-2026-07-24` and every selectable rubric with no identifier bump and with weights
and thresholds unchanged, as #427 (AVA) did. **The public-corpus before-and-after has not run.**
The release that carries this change runs a preregistered public delta, and the operator's private
check precedes that release. This entry makes no statement about a public-corpus score, verdict,
rank, placement, calibration, precision or recall.

**The defect.** A1 `non_hollow_test_share` counts a test file as non-hollow when an assertion
idiom matches. The patterns knew JS/TS, C++, Python, Go, Rust, JUnit, Ruby, PHP and AVA. Test
files written for xUnit, NUnit, MSTest, XCTest, ScalaTest, Kotest, tape and tap matched nothing, so
their assertions were invisible (#406 for .NET). Where every test file was unread this way, the
share was 0, and a zero share holds A1's status at `critical`.

**The change, every rubric.** Each idiom comes from the framework's own documentation. It counts
only in live code, outside comments and string literals:
- **xUnit, NUnit, MSTest:** `Assert.X(` (generic forms included), `ClassicAssert`,
  `CollectionAssert` and `StringAssert`. There is no import gate, because the xUnit and MSTest
  templates import their namespace project-wide.
- **XCTest:** `XCTAssert…(`, `XCTFail(` and `XCTUnwrap(`.
- **ScalaTest:** `assert(`, `assertResult(`, `assertThrows[` and `intercept[` count only with an
  `org.scalatest` import. Should/must matchers (`shouldBe`, `should be`, `should equal`, `mustBe`,
  …) count only with a ScalaTest matchers import.
- **Kotest:** `shouldX` matchers count only with an `io.kotest.matchers` or `io.kotest.assertions`
  import. Import lines themselves never count.
- **tape and tap:** `t.<assertion>(`, for the methods each documents, counts only with a `tape` or
  `tap` import or require whose keyword is itself live code.
- **Documented suite-level skips make a file hollow.** These are NUnit or MSTest `[Ignore]` on the
  fixture class, ScalaTest `@Ignore` on the suite class, and Kotest `@Ignored` on the spec.
  Per-test skips do not: `[Fact(Skip = …)]`, `[Ignore]` on a method, ScalaTest `ignore(…)`. xUnit,
  XCTest, tape and tap document no suite-level skip.
- **Naming.** `*Tests.cs` / `*Test.cs` and `*Spec.scala` / `*Test.scala` / `*Suite.scala` join the
  hollow denominator only when a documented suite-level skip disables the file. An assertion
  library this rule does not read (FluentAssertions, Shouldly, specs2) is not evidence of a
  placeholder, so such a file stays out of the denominator, as it was before.
- **Not changed:** which files count as tests (`findConcreteTestFiles`, and with it
  `test_to_source_ratio`), and every existing pattern, which still runs on raw text as before.

**Expected direction on the public delta.**
- **Up or unchanged where a repository's test files use these frameworks:**
  `non_hollow_test_share` rises, and an A1 status held at `critical` by a zero share can lift.
- **Down only on positive evidence:** a file under a documented suite-level skip stops counting as
  non-hollow. A `*Tests.cs` or `*Spec.scala` file under such a skip also enters the denominator.
  So the change is not monotone. It can lower a share where a repository skips whole suites.
- **No other metric or criterion reads these patterns.**

**Measured on the behaviour corpus.** Six synthetic specimens extend the corpus from 22 to 28:
`xunit-assertions`, `nunit-ignored-fixture`, `xctest-assertions`, `scalatest-assertions`,
`kotest-matchers` and `tape-assertions`. The previous scanner is `origin/main` `4ca642ef`, run on the
same 28-specimen corpus. Every fixture reproduced its committed head in both runs. As a pipeline
check, `4ca642ef` on the committed 22-specimen corpus reproduced all ten committed fingerprints.
280 specimen/rubric surfaces were compared, and 60 moved: the six new specimens under every rubric,
A1 only. All 22 existing specimens are identical under all ten rubrics (220 of 220).

Every rubric moves each new specimen identically:

| Specimen | A1 | A1 status | `non_hollow_test_share` | Code trust | Overall | Verdict |
|---|---|---|---|---|---|---|
| `xunit-assertions` | 1.2 → 1.8 | critical → warning | 0/1 → 1/1 | 1.2 → 1.8 | 0.6 → 0.9 | unverified, unchanged |
| `nunit-ignored-fixture` | 1.2 → 1.5 | critical → warning | 0/1 → 1/2 | 1.2 → 1.5 | 0.6 → 0.8 | unverified, unchanged |
| `xctest-assertions` | 1.2 → 1.8 | critical → warning | 0/1 → 1/1 | 1.2 → 1.8 | 0.6 → 0.9 | unverified, unchanged |
| `scalatest-assertions` | 1.2 → 1.8 | critical → warning | 0/1 → 1/1 | 1.2 → 1.8 | 0.6 → 0.9 | unverified, unchanged |
| `kotest-matchers` | 1.2 → 1.8 | critical → warning | 0/1 → 1/1 | 1.2 → 1.8 | 0.6 → 0.9 | unverified, unchanged |
| `tape-assertions` | 1.2 → 1.8 | critical → warning | 0/1 → 1/1 | 2.0 → 2.3 | 1.0 → 1.2 | unverified, unchanged |

On each, A1's finding counts move from one critical to one warning. In `nunit-ignored-fixture`, the
`[TestFixture, Ignore(…)]` file is the hollow half of 1/2.

Measured fingerprints:

| Rubric | Previous scanner, expanded corpus | This change |
| --- | --- | --- |
| `witan-rubric-v17-2026-07-24` | `sha256:9922d6d47e53f4c570aa445ca59e4d6b6522c176bc8c0627f6fa3196aa858e54` | `sha256:bb52dcba7d5967723b2ee256d6ea465f313cd265fd2cf61467efd632103e1007` |
| `witan-rubric-v18-prospective-2026-07-25` | `sha256:19ff0b4a32f648dfb733afa748a75b650ee8bd98e225f7acc5916a73d4b5d0a9` | `sha256:36a5eef983d589abe1eabf15269466ecd45b9eb8e194d19e5d972ee1fe6d9692` |
| `witan-rubric-v19-prospective-2026-08-09` | `sha256:c3596cf191d934df793fddcc336895540f844724edf63419bd14753a871bd252` | `sha256:1d44e1b7124c62869a76949baacb976f60b2f011934d811ddf0dd1129aafe70a` |
| `witan-rubric-v20-prospective-2026-08-10` | `sha256:8e2cc62d02444a8c6d10b4639b1ea73461a6dfa11a24f9d7353988fed1434401` | `sha256:ddaa0f3b7d927ae43b7aec46555817a137ee6405a71ea3105a039f7513688943` |
| `witan-rubric-v21-prospective-2026-08-10` | `sha256:13e47670f3e3aabbc9e03d4d5df5543562c93908199c87c4df467ea7efddd49b` | `sha256:56240481595220b50639a5c7acf889fcabe2efcc42751c293714993c6de32f39` |
| `witan-rubric-v22-prospective-2026-08-10` | `sha256:c82f209ad703b7acb0155c2f879344c5750bb8b4b217071c8cb2d0085bae5afd` | `sha256:54642ad53c521e2ef236ba41b9f8040b044e749437b931053250ec929a19daf7` |
| `witan-rubric-v23-prospective-2026-09-06` | `sha256:6fd04238727d257e2e39c71d7900117e1d46a6a97d489eb26f416dcee978ce40` | `sha256:f6d939ec4a0ceed2375037f8a722f564b60c781eecbc2ec0060b09bce92f5cb9` |
| `witan-rubric-v24-prospective-2026-09-15` | `sha256:1e8ac73dbc676380852b9196653bd7691fe53b50dc3893478229cd06c0342f8d` | `sha256:efb8e3d58780df9febca670f812187679951bbdc9d5dbd3054e97bd98827a662` |
| `witan-rubric-v25-prospective-2026-10-12` | `sha256:201a5d7d8661b9aeaabeb33ac97e53f47df1b3955468d9c0050a3b8c1e843c98` | `sha256:2e87656428c7a7478f03437dc125cf543abff5a27e0323ad7e9160fc70a7fb5c` |
| `witan-rubric-v26-prospective-2026-10-14` | `sha256:c45a7252d2cd86ba606da572d5a8f8e8b43123628b0b28676ff0e405080449d5` | `sha256:28d8eb7cfd8809bb960e70027426d3178dee866b533674cd542e71edc8afd459` |

**Report format.** No field changes. The v17 goldens, the CLI byte pin and the F2 reads-disclosure
pins moved by their fingerprint alone: restoring only the previous fingerprint reproduces each
previous pin byte for byte.

**#409 is not part of this change.** It is about A1's verification-command matching (tests run
through `Build.ps1`, `$CARGO` or `./mvnw`, and type-check and lint patterns for compiled
languages), not test-file or assertion recognition. The issue itself calls each option a
measurement decision for a prospective rubric.

The idiom sources, the red-first run and the guard-deletion table are in
`docs/reviews/test-framework-recognition-2026-10-14.md`.

### Public-corpus before-and-after — measured 2026-10-15

The entry above is left as written. The preregistered public run it announced has been performed:
`docs/experiments/public-delta-0-6-5-2026-10-15/` (preregistration `9b37aa48e`, result beside
it, both #497). It compared v17 at `v0.6.4` (`093de2a1`) with v17 at the #490 merge `98dbf250`,
which carries this change, on all 23 public corpus repositories at their pins. **All six
preregistered expected values held.** No row's score moved down (E3, scoring level); two rows
that did not move at scoring level were displaced in placement (svelte 7 → 8, requests 6 → 7).

- automapper's A1 `non_hollow_test_share` went from 8 to 22; its A1 score was unchanged.
- express's A1 `verification_script_ratio` went from 2 to 3 and A1 rose. That move is a
  verification-script recognition, and this run does not separate the coverage-configuration
  change (#484) from the test-framework change (#487) for that row.

The operator's private check ran before the 0.6.5 release, on 2026-10-14, by the operator's list
of that check's run start times. The date alone does not show whether that run included this
change, which merged the same day (16:34Z). This section makes no precision or recall claim.

## 2026-10-14 — v26 item 6: A5 and A2 tenant findings fire on settling evidence only, and A5 does not score the absence of Cejel's own format (v26 alone); no repository moved

**Status.** The one change `witan-rubric-v26-prospective-2026-10-14` makes of its own, implemented
from the operator-signed ruling `docs/calibration/v26/ruling-item-6.md` and its operator-signed
amendment 1 (`docs/calibration/v26/ruling-item-6-amendment-1.md`). Gated on v26 alone: v17 through
v25 are byte-identical before and after. v26 is explicit opt-in only and the public board is scored
under v17, so no published score, verdict or rank moves: no repository moved. **No public paired
rescore has run, and this entry makes no precision or recall claim.**

**The change.** Both findings claim something about the world, and a missing file does not settle
either.
- **A5, "no dedicated claim-reality reconciliation artifact".** Under v26 it fires only when the
  repository itself names a claim-reconciliation artifact and that path is absent from its tree
  (S-A5). The name may appear as a relative link or code-span path in the README, a top-level
  `docs/` page or `CONTRIBUTING.md`, or as a path in a GitHub Actions workflow step. Its basename
  must be `claim` or `claims` with `reconciliation`, `register` or `ledger`, and an optional
  `reality` between. The finding names the path and cites the declaring line. A present
  Cejel-format artifact is unchanged: evidence and `reconciliation_artifact_depth` credit as before.
  A path a workflow step writes or uploads is that step's output, not a declaration: a path after
  `>`, `>>`, `tee`, `-o` or an `--out…` option on its line (or on a `\` continuation of that line),
  and anything in an `actions/upload-artifact` or `actions/download-artifact` step, declares
  nothing. A step that only reads the path still declares it.
- **A2, "tenant-scoped schema without row-level-security policies".** Under v26 it fires only when
  all three hold: the data layer's SQL contains an `ENABLE ROW LEVEL SECURITY` or `CREATE POLICY`
  statement (T-1); a `CREATE TABLE` defines a tenant column under a readable name (T-2); and no
  `ENABLE ROW LEVEL SECURITY` or `CREATE POLICY ... ON` names that table, a later `DISABLE`
  counting as uncovered (T-3). It names the table and cites its `CREATE TABLE` line. A table a
  later migration in the same directory drops (`DROP TABLE`, with or without `IF EXISTS` or a
  schema) is no longer a candidate. A table a later `ALTER TABLE ... RENAME TO` renames keeps its
  coverage history and is named by its new name. Across directories there is no readable order, so
  a `DROP` or `RENAME TO` of the table there means it is not named. A `DROP` or `RENAME TO` whose
  name cannot be read, or one inside a string or dollar-quoted body, abstains on every table.
- **Otherwise each abstains:** no finding, and the ruling's sentence in the certificate's "What was
  not established". The abstention is never criterion-level `insufficient_data`.

**Metrics.** Under v26, amendment 1 applies the same principle to A5's
`reconciliation_artifact_depth`. When no Cejel-format artifact is present and the repository names
no claim-reconciliation artifact, the metric is not scored: it is omitted, and `claim_match_rate`
(0.5) and `claim_source_depth` (0.35) carry A5's score at those relative weights. The disclosure
sentence already says why, and the certificate adds nothing else. When the repository names an
artifact (absent or present), or a Cejel-format artifact is present, the metric is scored as before.
Every other metric is unchanged, including `rls_policy_count` and `tenant_scope_ratio`. ADR-0020's
general metric-class question stays open for every other metric and rubric.

**Direction, stated plainly.** v17 through v25 fire A2 only when no policy exists at all. v26 fires
only when policies exist and a tenant table lacks one. So under v26, A2 fires on a disjoint set of
repositories from v17's. A5 under v26 fires on far fewer repositories: only those that declare an
artifact they do not have. Where A5 abstains and names nothing, its score rises, because a 0 no
longer counts against it.

**Status rules are unchanged.** A5 has no calibrated status rule, so its status comes from its
findings when it has one and from its score band when it does not. Without amendment 1, removing
the v25 finding left an A5 score below 1.5 showing `critical` where v25 showed `warning`. With it,
that score is computed without the absence of Cejel's format. On this corpus no specimen's A5
status changes (table below). On a repository whose remaining A5 metrics still fall in the critical
band, `critical` is reported as it is, because the score is speaking.

**Measured on the behaviour corpus.** The corpus is unchanged at 22 specimens. The previous scanner
is `origin/main` `52565fb9`, where v26 scores exactly as v25 does. Every behaviour fixture
reproduced its committed head before anything was measured.
- **v17 through v25:** every report is byte-identical before and after: 198 of 198 corpus reports
  and 495 of 495 on the 55 synthetic fixtures.
- **v26:** 15 specimens move. The 7 that do not are `minimal-source-no-process`,
  `docs-only-repository`, `ava-live-assertions`, `public-digest-lookup`,
  `coverage-config-setup-cfg`, `coverage-config-maven-jacoco` and `coverage-command-go-ci`, where A5
  is not applicable or has insufficient data.
- **On all 15:** the v25 A5 finding is gone, `reconciliation_artifact_depth` is omitted, A5's
  status stays `warning`, and the verdict is unchanged. A5's score rises: 1.4 to 1.6 on 11, 1.7 to
  2.0 on 1, and 1.9 to 2.2 on 3. Code trust rises 0.1 on 10, and the overall score rises 0.1 on 6.
- **A2:** on 2 (`complete-node-service`, `privileged-migrations`, whose orders table is covered) A2
  gains only the disclosure sentence in its notes.

A5 status under v25 and under v26, on the 22 corpus specimens:

| Measurement | More severe under v26 | Less severe under v26 | Unchanged |
|---|---|---|---|
| Item 6 without amendment 1 (#482's `f372ef1d` synced with `52565fb9`, as `47867b72`) | 11 (`warning` to `critical`) | 0 | 11 |
| Item 6 with amendment 1 (this entry) | 0 | 0 | 22 |

Measured fingerprints:

| Rubric | Before (`52565fb9`) | After |
|---|---|---|
| `witan-rubric-v25-prospective-2026-10-12` | `sha256:2ce60ad90a956bf8b26372432b531fa7eaaa48eff8b11ef55ebaac81bc791c21` | unchanged |
| `witan-rubric-v26-prospective-2026-10-14` | `sha256:2ce60ad90a956bf8b26372432b531fa7eaaa48eff8b11ef55ebaac81bc791c21` | `sha256:e1fa40eb65bbfa777affea7951850b9d4c5302a08008a9af172f704f06621312` |

v26's A5 component pin moved, as did the report components of the 10 specimens whose code-trust
score moved. No other rubric's fingerprint or pin changed. v25 and v26 are no longer behaviourally
identical on the behaviour corpus, so the fingerprint guard's declared collision is removed in this
change. An earlier draft of this entry cited
`sha256:b157f45f873973cdd296199b13dc464727e2c72dc58d56eddf740e061d9f0ca8`, measured on the 19-specimen
corpus without amendment 1. It was never released and is superseded.

**Report format.** No new `report.json` field. Under v26 the abstention sentence travels in the A2
and A5 criterion `notes` every report already has, and the certificate lifts it from there. Where
amendment 1 applies, A5's `metrics` array has two entries instead of three. v26 `report.json` and
certificate bytes change.

The synthetic suite, the choices made where the ruling is silent, and the guard-deletion table are
in `docs/reviews/v26-a5-a2-settling-evidence-2026-10-14.md`.

### Public-corpus before-and-after — measured 2026-10-15

The entry above is left as written. The preregistered public run it announced has been performed:
`docs/experiments/public-delta-0-6-5-2026-10-15/` (preregistration `9b37aa48e`, result beside
it, both #497). It compared v25 with v26, both at the #490 merge `98dbf250`, which carries this
change, on all 23 public corpus repositories at their pins. **All six preregistered expected
values held.**

- **A5.** 16 rows carried the no-reconciliation finding under v25. Under v26 it fires on none of
  them, each carries the ruling's disclosure sentence, `reconciliation_artifact_depth` is omitted,
  and A5 rose on all 16. No row names a claim-reconciliation artifact.
- **The A2 tenant rule was not exercised.** No row carries a tenant-without-RLS finding under v25
  or v26, so the run says nothing about that rule in either direction.
- No criterion other than A5 moved. One verdict changed as a result of A5: vite, conditional to
  verified. v26 is explicit opt-in, so these runs do not describe the published board.

The entry above promised no private check. For information only: the operator's private check
ran before the 0.6.5 release, on 2026-10-14, by the operator's list of that check's run start
times. The date alone does not show whether that run covered this change, which merged the same
day (15:38Z). This section makes no precision or recall claim.

## 2026-10-14 — A1 coverage-configuration recognition (every rubric, no identifier bump); public paired rescore not run

**Status.** A recognition fix that removes a false absence. It ships under
`witan-rubric-v17-2026-07-24` and every selectable rubric with no identifier bump and with weights
and thresholds unchanged, as #459, #427, #430 and the workspace-scripts fix above did. **The
public-corpus before-and-after has not run.** The release that carries this change runs a
preregistered public delta, and the operator's private check precedes that release. This entry
makes no statement about a public-corpus score, verdict, rank, placement, coverage, calibration,
precision or recall.

**The defect.** A1 reports "Test suite files are present, but no coverage configuration was
detected" when its coverage classifier matches nothing. The match result is real; the conclusion
was wrong wherever coverage is configured somewhere the classifier did not look. Under every
rubric except v23, that included:
- coverage flags on reachable test commands, which v23 alone recognized;
- configuration files each tool documents but the classifier did not read.

**The change.**
1. **v23's command-flag recognition now runs under every rubric**, together with its disabled-value
   rules and its unresolved-reachability abstention ("the no-coverage absence claim was withheld").
   Under every rubric except v23 it is added to the v17 coverage heuristics, never substituted for
   them, so it can withdraw an absence but cannot assert one. Two v23 behaviours could assert a
   finding, so they stay v23-only:
   - v23 replaces those heuristics instead of adding to them;
   - v23 counts a just/Make `test:` recipe as a configured runner.
   v23's own behaviour on the existing corpus is unchanged.
2. **Documented configuration locations**, each from the tool's own documentation:
   - `.codecov.yml` / `.codecov.yaml`;
   - `.nycrc`, `.nycrc.json`, `.nycrc.yml`, `.nycrc.yaml`;
   - `.c8rc`, `.c8rc.json`;
   - `setup.cfg` / `tox.ini` `[coverage:run]` / `[coverage:report]`;
   - a `package.json` `"jest"` key with `collectCoverage: true`, `coverageThreshold` or
     `coverageProvider`;
   - `vite.config.*` `test.coverage`, under v23's disabled-value rules, and only when no sibling
     `vitest.config.*` overrides it;
   - `.simplecov`;
   - a `phpunit.xml(.dist)` `<coverage>` element;
   - JaCoCo applied as a plugin in `pom.xml` (not via `<pluginManagement>` alone, not skipped) or
     `build.gradle(.kts)`;
   - `tarpaulin.toml` / `.tarpaulin.toml`.
   Commented-out, disabled and misnamed forms do not count. A coverlet package reference in a
   `.csproj` was a candidate and is **not** recognized: coverlet's own documentation says a
   reference collects nothing, and `dotnet new xunit` adds one by default.
3. **Coverage flags on test commands**, under the same flag-ownership rules:
   - `python -m pytest --cov` (joining `pytest --cov`);
   - `go test -cover` / `-coverprofile` / `-covermode` / `-coverpkg`, but nothing after `-args`;
   - `dotnet test --collect "XPlat Code Coverage"` / `"Code Coverage"` and
     `/p:CollectCoverage=true`, but nothing after `--`;
   - `cargo llvm-cov`, except `report`, `clean`, `show-env`, `run` and `--no-run`.
4. **Pattern sets.** The A1 no-coverage finding's derivation names the widened matcher family.
   `cejel.core-a1.coverage-configuration.v1` (10 branches) and `.v2` (14, v23) are retired for
   `.v3` (29) and `.v4` (25, v23).

**Expected direction on the public delta.**
- **A1, every rubric: up or unchanged, never down.** A repository moves only if it configures
  coverage in one of the recognized ways and the previous detector saw none of it. Then:
  - the info-severity no-coverage finding disappears, or is withheld with the unresolved note;
  - `verification_script_ratio` can rise by one when a coverage command is newly recognized below
    the cap;
  - `coverage_percent` can rise from 0 when a newly read file states a threshold, for example
    `fail_under`.
  Legacy coverage files keep their order ahead of the additions, so a value the previous detector
  read is unchanged.
- **No other criterion reads the classifier.**

**Measured on the behaviour corpus.** Three synthetic specimens extend the corpus from 19 to 22:
- `coverage-config-setup-cfg`: a `[coverage:report]` section with `fail_under = 85`;
- `coverage-config-maven-jacoco`: JaCoCo in `<build><plugins>`;
- `coverage-command-go-ci`: `go test -race -coverprofile=coverage.out ./...` in CI.

The previous scanner is `origin/main` `e43ab760`, run on the same expanded corpus. All 22
fixtures reproduce. 220 specimen/rubric surfaces were compared, and 39 moved:

| Specimen | Rubrics | A1 | A1 info findings | Metric | Overall |
|---|---|---|---|---|---|
| `complete-node-service` (existing) | all but v23 | 2.2 → 2.4 | 1 → 0 | `verification_script_ratio` 3 → 4 | unchanged; v25/v26 3.0 → 3.1 |
| `coverage-config-setup-cfg` | all ten | 2.1 → 3.1 | 1 → 0 | `coverage_percent` 0 → 85 | 1.6 → 2.1 |
| `coverage-config-maven-jacoco` | all ten | 2.1 → 2.1 | 1 → 0 | none | unchanged |
| `coverage-command-go-ci` | all ten | 2.1 → 2.3 | 1 → 0 | `verification_script_ratio` 1 → 2 | 1.2 → 1.3 |

**One existing specimen moves, by design.** `complete-node-service`'s test script is
`vitest run --coverage`. v23 already credited that reachable flag, and every other rubric fired a
false no-coverage absence on it. Code trust rises 0.1 under each of the nine rubrics that move.
The other 18 existing specimens are identical under all ten rubrics (180 of 180).

Measured fingerprints:

| Rubric | Previous scanner, expanded corpus | This change |
|---|---|---|
| `witan-rubric-v17-2026-07-24` | `sha256:9aa13057b01a5552d89aae0bdb3b28dbdaf40627ea07ee061087d6159de18d11` | `sha256:8492999e2ebd981bfd02b63c13217e012d6979c0365017e73be292b8d9dcc03d` |
| `witan-rubric-v18-prospective-2026-07-25` | `sha256:7161f55209efac92744363f2e92937cbb7c6ce72f6bcd3847cf22e37b336a63d` | `sha256:65a1d857eb62f6c22567ae2758c080b6383b6503ecae6e970f043e7245ee2846` |
| `witan-rubric-v19-prospective-2026-08-09` | `sha256:6aa3e1a198a4a76a6f14090827e603ef7ccac6492495763edad30c59f02eae07` | `sha256:15752e967183076da2dfa5aab13bd373a2524874cf874cc61709b9e793d44f23` |
| `witan-rubric-v20-prospective-2026-08-10` | `sha256:7f64e5745fe08edcc5118bcdcf569d48f1661e4cc9b60d072c304a5409955fb2` | `sha256:20012a811d24bd3e4ca3ae2139a9aa7f9da739916eea4c954822fdfcee00b682` |
| `witan-rubric-v21-prospective-2026-08-10` | `sha256:868c9b29adac64d522d764853d17eb28ac8235925aba525e93d28f177804f543` | `sha256:13d6a8f8c0b49c7f895e7307f5ac2287f9f7b2202120c3339d822e195be3c6b7` |
| `witan-rubric-v22-prospective-2026-08-10` | `sha256:936fc59ab474d4a7e7b5c697932a5c652c04236c9644fb47e813df52a7328246` | `sha256:da495e0290df89b2c0e5454bd395e59c5bd5dc98e506418b00b0277322240787` |
| `witan-rubric-v23-prospective-2026-09-06` | `sha256:00f2df4fc9c07d45a6fbdfed165e9168480c7ad09a7a0fc4e3c6e44b8a843b7b` | `sha256:f4a17960b210013e615e93ea1d7333f73879f1a0aed7c80494929760c8e72aef` |
| `witan-rubric-v24-prospective-2026-09-15` | `sha256:329efec2cedd6b0f6c5109a812ebf6d5af1b6d1e007fb128877a33d068aa5efc` | `sha256:eff4e6d1ad95583923563cf5548db96bd9ab5b133e7d876807993dc7abc07bd1` |
| `witan-rubric-v25-prospective-2026-10-12` | `sha256:4a934741cb8cad0a9cd10231388c60f245ddcea8abdfe92fa21810f127ab9cf1` | `sha256:2ce60ad90a956bf8b26372432b531fa7eaaa48eff8b11ef55ebaac81bc791c21` |
| `witan-rubric-v26-prospective-2026-10-14` | `sha256:4a934741cb8cad0a9cd10231388c60f245ddcea8abdfe92fa21810f127ab9cf1` | `sha256:2ce60ad90a956bf8b26372432b531fa7eaaa48eff8b11ef55ebaac81bc791c21` |

The middle column separates the two causes. Adding the specimens alone moves each fingerprint from
its previous pin to the middle column; the scoring change then moves it to the right-hand column.
The same measurement without the new specimens reproduces every previous pin exactly on
`e43ab760`, for example v17's
`sha256:79fe791e46563e2b8524fbc92ab0acab4dc67946870083a4b42186a9e3799bbf`. On this change it
reproduces v23's alone, `sha256:6410874e6fb44c1ac29b3fcac49c57799a2eb13bd50444c3a7ce93ebf556577f`.
v25 and v26 still collide, as declared.

Re-pinned, with no pinned v17 metric moved on any of them:
- **The v17 golden.** Two of its fixtures carry the no-coverage finding, so restoring the previous
  fingerprint and v1/10 on that one derivation reproduces each previous pin byte for byte.
- **The F2 reads-disclosure pins and the CLI byte pin.** Restoring the previous fingerprint alone
  reproduces each previous pin.
- **The v17/v22 byte-stability fixture.** It runs `vitest run --coverage`, so its A1 signal moves
  and nothing else does: its output outside A1 is byte-identical to `e43ab760`'s, and restoring
  the previous A1 signal reproduces its previous pin.

All of these recoveries are asserted in the tests. Record:
`docs/reviews/coverage-config-recognition-2026-10-14.md`.

### Public-corpus before-and-after — measured 2026-10-15

The entry above is left as written. The preregistered public run it announced has been performed:
`docs/experiments/public-delta-0-6-5-2026-10-15/` (preregistration `9b37aa48e`, result beside
it, both #497). It compared v17 at `v0.6.4` (`093de2a1`) with v17 at the #490 merge `98dbf250`,
which carries this change, on all 23 public corpus repositories at their pins. **All six
preregistered expected values held.** No row's score moved down (E3, scoring level); two rows
that did not move at scoring level were displaced in placement (svelte 7 → 8, requests 6 → 7).

- scorecard's A1 `verification_script_ratio` went from 1 to 2, its "no coverage configuration"
  finding no longer fires, and A1 rose.
- express's A1 `verification_script_ratio` went from 2 to 3 and A1 rose. That move is a
  verification-script recognition, and this run does not separate the coverage-configuration
  change (#484) from the test-framework change (#487) for that row.

The operator's private check ran before the 0.6.5 release, on 2026-10-14, by the operator's list
of that check's run start times. The date alone does not show whether that run included this
change, which merged the same day (13:45Z). This section makes no precision or recall claim.

## 2026-10-14 — A3 and B3 read declared workspace package scripts (every rubric, no identifier bump); public paired rescore not run

**Status.** A recognition fix that removes a false absence. It ships under
`witan-rubric-v17-2026-07-24` and every selectable rubric with no identifier bump and with weights
and thresholds unchanged, as #459, #427 and #430 did. **The public-corpus before-and-after has not
run.** The release that carries this change runs a preregistered public delta, and the operator's
private check precedes that release. This entry makes no statement about a public-corpus score,
verdict, rank, placement, coverage, calibration, precision or recall.

**The defect.** In npm, yarn and pnpm workspaces the root `package.json` often only orchestrates,
and the scripts live in the workspace packages. Two checks read the root alone:
- B3 `ci_script_depth`'s package-script component, under every rubric including v17;
- A3's "A deployable service package manifest declares neither a build nor a typecheck script"
  finding, under v20 through v26 (v17-v19 do not carry it).

**The change.** Both now also read the `package.json` of each package the workspace declares: the
root `package.json` `workspaces` field (array, or yarn's `{ packages }` form) and a root
`pnpm-workspace.yaml` `packages:` list. Globs are expanded against the tracked file list, with no
filesystem walk, and `!` negations are honoured. Each manifest must pass A1's authored-production
predicate, so vendored, generated and test trees never count. At most 64 patterns and 200
manifests are read. With no declaration nothing changes: workspaces are never inferred from
directory shape.
- B3 counts a script category once when the root or any declared package declares it, with `test`
  still needing a credible runner. The metric line states how many declared manifests were read.
- A3's finding no longer fires when any declared package declares `build` or `typecheck`. When it
  does fire, it still cites the root manifest, and its evidence label states how many declared
  manifests were read. A read cut short by the cap does not assert the absence.
- A3's `prod_readiness_primitives` "build or type-check command" component still reads the root
  alone, so v17 A3 does not move. B3's evidence gate is unchanged.

**Expected direction on the public delta.**
- **B3, every rubric including v17: up or unchanged, never down.** A repository moves only if it
  declares workspaces and a declared package holds a `test`, `lint`, `typecheck` or `build` script
  its root lacks. A low-depth B3 warning can disappear with it.
- **A3, v20 through v26: the manifest finding stops firing on such repositories.** The v20
  explicit-gap findings are one `if / else if` chain: (1) a manifest without a build or typecheck
  script; else (2) a runtime Dockerfile without an active HEALTHCHECK; else (3) an HTTP entrypoint
  without a health route. When branch 1 stops firing on a workspace monorepo, branches 2 and 3 start
  running there. So a repository can trade the manifest finding for the HEALTHCHECK or the
  health-route finding, keeping the same info-finding count, or lose the finding outright. The chain
  is not restructured; `workspace-package-scripts.test.ts` pins the HEALTHCHECK case under v20-v26.
- **A3, v17-v19: unchanged.**

**Measured on the behaviour corpus.** One synthetic specimen, `workspace-package-scripts`, extends
the corpus from 18 to 19: a root that declares `workspaces: ["packages/*"]` and holds only a `start`
script, a package holding `build` and `test`, and a CI workflow that runs neither. The previous
scanner is `origin/main` `6bf2d929`, run on the same expanded corpus. All 18 earlier specimens
reproduce, and their projected scoring surfaces are identical before and after under all ten
selectable rubrics (180 of 180 pairs). Only the new specimen moves:

| Rubric | B3 | `ci_script_depth` | A3 info findings | Overall |
|---|---|---|---|---|
| v17, v18, v19 | 0.6 warning → 1.5 verified | 0 → 2 | unchanged | 0.9 → 1.1 |
| v20 through v26 | 0.6 warning → 1.5 verified | 0 → 2 | 1 → 0 | 0.9 → 1.1 |

Process trust moves 1.1 → 1.6 under every rubric, and B3 loses its one warning finding.

Measured fingerprints:

| Rubric | Previous scanner, expanded corpus | This change |
|---|---|---|
| `witan-rubric-v17-2026-07-24` | `sha256:58667d880b9d2fee1196eeba30a1ed93a1abacccdcde2f118e51766c618b4185` | `sha256:79fe791e46563e2b8524fbc92ab0acab4dc67946870083a4b42186a9e3799bbf` |
| `witan-rubric-v18-prospective-2026-07-25` | `sha256:514403c89aa0f88eac1565bfec0a22763e7f2d7096025af841c9c17a84305fbf` | `sha256:161d7686d22536f6287904ae1d34bfa106200c1bab9b3b357117745da3446124` |
| `witan-rubric-v19-prospective-2026-08-09` | `sha256:e5fb794bb5c25b39f3f05010a5bc23ba7ee50f5e9b535cd885c04eadaf636863` | `sha256:b6e0002bcfe14c71c0ac831e0788f93ebf4c56215f7dccd4c981a23fb59f78e1` |
| `witan-rubric-v20-prospective-2026-08-10` | `sha256:eac898bef8bca4ed355e7133fd6671cbf5acfed521102b1c5cdf505a2a118824` | `sha256:d972019b19dccf58f7dab985c6ef89faa3e3bba73c2f5ff8373f7854ba13c3c7` |
| `witan-rubric-v21-prospective-2026-08-10` | `sha256:358ca99eac3e7ffe3f0c45d0bd9589030deef8d53847145cb882f6644b989aff` | `sha256:f25bb1f6984d6de87121f2aaf5535a45ff24f08af4b2b508b504017668e4bad9` |
| `witan-rubric-v22-prospective-2026-08-10` | `sha256:1e62d3c4409ad5e7e54de8d0c14fd004231176a9de199d9b3b584f6bee8a10a7` | `sha256:3efa6907cf365294e4180332d4d55685532f3beb59454ae73856c9360028389c` |
| `witan-rubric-v23-prospective-2026-09-06` | `sha256:87ee18c9bf076d80f6601ab8ed06566228ba6ba6a28eb0a270f5230c7f9d3303` | `sha256:6410874e6fb44c1ac29b3fcac49c57799a2eb13bd50444c3a7ce93ebf556577f` |
| `witan-rubric-v24-prospective-2026-09-15` | `sha256:c2c68af7045917750ec6afd3a04c7973f45eb395dfa070bcbb37258dd13a6d42` | `sha256:323fca138becf8a0738dd81023101e87ec341a7083ad9797b8cee5581e342ff0` |
| `witan-rubric-v25-prospective-2026-10-12` | `sha256:00739597347afd6e741dc5f4635726c27300987e110132d6b2e808cb75af4bfc` | `sha256:909235faa0171fd3201c58d1024283259db0b0916c809557df9fb491282a99e3` |
| `witan-rubric-v26-prospective-2026-10-14` | `sha256:00739597347afd6e741dc5f4635726c27300987e110132d6b2e808cb75af4bfc` | `sha256:909235faa0171fd3201c58d1024283259db0b0916c809557df9fb491282a99e3` |

The middle column separates the two causes. Adding the specimen alone moves each fingerprint from
its previous pin to the middle column; the scoring change then moves it to the right-hand column.
The same measurement without the new specimen reproduces every previous pin exactly, for example
v17's `sha256:6a31f7cb96ebf17046ba0620d74b1fadb66582c4b4ae5cb0b5af04480df6dbf2`. v25 and v26 still
collide, as declared. The v17 golden, the F2 reads-disclosure pins and the CLI byte pin are
re-pinned. No pinned v17 metric moved on any of them, and restoring only the previous fingerprint
reproduces each previous pin byte for byte, asserted in the tests. Record:
`docs/reviews/workspace-package-scripts-2026-10-14.md`.

### Public-corpus before-and-after — measured 2026-10-15

The entry above is left as written. The preregistered public run it announced has been performed:
`docs/experiments/public-delta-0-6-5-2026-10-15/` (preregistration `9b37aa48e`, result beside
it, both #497). It compared v17 at `v0.6.4` (`093de2a1`) with v17 at the #490 merge `98dbf250`,
which carries this change, on all 23 public corpus repositories at their pins. **All six
preregistered expected values held.** No row's score moved down (E3, scoring level); two rows
that did not move at scoring level were displaced in placement (svelte 7 → 8, requests 6 → 7).

- **B3, under v17.** biomejs's `ci_script_depth` went from 2 to 3 and B3 rose; react's went from 6
  to 7, with B3 unchanged at its maximum. Both declare workspaces.
- **The A3 half was not measured publicly.** A3's finding reads workspace scripts only under v20
  through v26. This run compared v17 before and after, and its v26 pair compared v25 with v26 at
  the same commit, so no public before-and-after covers this change's A3 effect.

The operator's private check ran before the 0.6.5 release, on 2026-10-14, by the operator's list
of that check's run start times. The date alone does not show whether that run included this
change, which merged the same day (12:11Z). This section makes no precision or recall claim.

## 2026-10-14 — prospective v26 declared as v25's complete closure; no scoring change, no repository moved

**Status.** A new prospective identifier, `witan-rubric-v26-prospective-2026-10-14`, with no
scoring change of its own. Explicit opt-in only (`--rubric-pin`), like every rubric after v17: the
public default stays `witan-rubric-v17-2026-07-24`. **Declared with no precision or recall claim;
no public paired rescore has run.** The public board is scored under v17, which does not move, so
no published score, verdict or rank moves: no repository moved.

**What v26 inherits.** v25's complete closure: the v22 chain (v17's detector closure, v18's native
RLS evidence, v19's commit-year freshness, v20's A3 explicit gaps, which include the Dockerfile
`HEALTHCHECK` finding, v21's executed escalations and v22's package-start entrypoint) plus v25's
inline health-route credit in `prod_readiness_primitives`. Every rubric-version gate in
`src/witan/repo-signals.ts` and `src/witan/scoring.ts` that names v25 also names v26: 11 sites
before this change named v25 and none named v26, and 11 name both after it.

**What v26 does not inherit.** v23's four mechanisms and v24's A2 secret content context. Those
gates still name v23 or v24 alone, for the reason v24's and v25's declarations give. A v23
mechanism that should apply more widely is extended by its own change.

**Why a new identifier with no change.** v26 is the next calibration candidate that v25's
declaration anticipates. Recognition fixes that remove a false absence ship under every selectable
rubric with no identifier bump, as #459, #427 and #430 did, so v26 carries them through the closure
it inherits. The one change planned under v26 alone is definitional: the A5 no-reconciliation and
A2 tenant-without-RLS findings fire only on the evidence a signed ruling names, and otherwise
abstain with a disclosure. It is gated on v26 and measured against a v26 that scores exactly as
v25 does, so its delta is that change alone.

**Measured, not declared.** On every behaviour-corpus specimen the v26 report equals the v25 report
in every field except `rubricVersion`, with and without ingested signals
(`src/witan/__tests__/v26-v25-parity.test.ts`). The behaviour fingerprint excludes the rubric
identifier by design, so v26's equals v25's, and its component pins are byte-identical to v25's:

| Rubric | Fingerprint |
|---|---|
| `witan-rubric-v25-prospective-2026-10-12` (unchanged) | `sha256:31a751882d02c8f053dcc8f3e90b3e4ecd57279f3250e420e95a3af875b9f019` |
| `witan-rubric-v26-prospective-2026-10-14` (new) | `sha256:31a751882d02c8f053dcc8f3e90b3e4ecd57279f3250e420e95a3af875b9f019` |

`witan-rubric-v25-prospective-2026-10-12` and `witan-rubric-v26-prospective-2026-10-14` are behaviourally identical on the behaviour corpus, by declaration and by measurement.
The fingerprint guard's check that every selectable rubric is distinguishable from every other
now takes this pair as its one declared exception, and requires the measured collisions to equal
the declared ones exactly. The first v26 item change that separates them fails that check until
the declaration is removed. No other rubric's fingerprint or pin changed; v17's is
`sha256:6a31f7cb96ebf17046ba0620d74b1fadb66582c4b4ae5cb0b5af04480df6dbf2`, as before.

## 2026-10-13 — AVA assertion evidence and public digest false assertion (#427, #430)

Default v17 and all selectable rubrics change under their existing identifiers. Weights and
thresholds are unchanged. A1 now credits AVA assertions in active inline callbacks registered
through an imported AVA runner. Skipped/todo callbacks, comments, strings, unrelated context
objects and assertions solely in nested unused functions do not earn this new credit. Macros
and non-inline callback references remain outside this bounded recognition rule.

A2 no longer treats a bare digest identifier as secret comparison evidence. Public content
hashes and lookup identifiers are digests too. HMAC/MAC/signature names, including hmacDigest,
remain covered. An authentication digest named only digest now needs other evidence to be
recognized; this narrowing favors avoiding a false assertion over inferring secret semantics.

Two synthetic public-idiom specimens extend the behaviour corpus from 16 to 18. Against main
b673493 on the same expanded corpus, every original specimen is unchanged in every rubric;
only the two new specimens differ. Under v17, ava-live-assertions moves A1 1.5 to 2.1,
non_hollow_test_share 0 to 1, overall 1.4 to 1.5. public-digest-lookup loses its false warning;
A2 becomes not_applicable from 2.3/warning, overall 1.1 to 0.9. The latter illustrates a
composite denominator change, not a claim that a false-assertion fix must raise the headline.

The public-corpus paired run is complete under the successor preregistration at c7af18f.
All 23 public rows completed in all three arms, with no score or modeled placement changes
from #459 or these fixes. The only report-byte difference is the fingerprint line. Full scalar
rows and exact byte comparisons are in
`docs/experiments/v17-delta-459-427-430-successor-2026-10-13/result.md`. The original partial
protocol and its source-correction erratum are retained. No private material was evaluated or
published; no precision, recall or calibration claim follows from this delta.

Measured fingerprints (the expanded corpus is independently recomputed by CI):

| Rubric | Fingerprint |
| --- | --- |
| `witan-rubric-v17-2026-07-24` | `sha256:6a31f7cb96ebf17046ba0620d74b1fadb66582c4b4ae5cb0b5af04480df6dbf2` |
| `witan-rubric-v18-prospective-2026-07-25` | `sha256:9c54aa1493ff42b001ae2d1828f4bda92b3ebff500551eb36ef8a2b9d2fc391f` |
| `witan-rubric-v19-prospective-2026-08-09` | `sha256:ed3fa7ff11aa0c0ecf7fc23fccab2c40337c55c5b06abae14eb10e9d73bbcffa` |
| `witan-rubric-v20-prospective-2026-08-10` | `sha256:eb6ed39afd0e3f3d73e6a85df90787a3490087eaa34aad19fb5fbb31b4502ce5` |
| `witan-rubric-v21-prospective-2026-08-10` | `sha256:7a890ac663793f807e240e38047ff9fbc069853d118ebf9a765cc103a8bed2a3` |
| `witan-rubric-v22-prospective-2026-08-10` | `sha256:ac4db093dc7c37369579b49ccd7855d36eec49d9f52136964251ee7bbd69e101` |
| `witan-rubric-v23-prospective-2026-09-06` | `sha256:7d48de4ac8ef3233e7ef8f4d4312830bf76294485e9766a47a671cd5440676aa` |
| `witan-rubric-v24-prospective-2026-09-15` | `sha256:0af37b616891a1940f7ba43c86ef2134d6e40f235feef17bf1774cae951afee2` |
| `witan-rubric-v25-prospective-2026-10-12` | `sha256:31a751882d02c8f053dcc8f3e90b3e4ecd57279f3250e420e95a3af875b9f019` |

**2026-10-13 completion note for #459:** the preregistered successor public delta above
measured zero score and modeled placement changes on 23/23 public rows. The historical
2026-10-12 statement below records that the run was still owed at that time.

## 2026-10-12 — A3 error-handler shape widening (all rubrics, no identifier bump) and prospective v25; public paired rescore not run

**Status.** Two changes, recorded together because one corpus fixture and one re-pin carry both.
**The public-corpus before-and-after has not run for either.** This entry makes no statement about
a public-corpus score, verdict, rank, placement, coverage, calibration, precision or recall.

**1. Behaviour change under every selectable rubric, no identifier bump, direction up.** A3's
Express error-handler shape pattern (`EXPRESS_ERROR_MIDDLEWARE_PATTERN`) now also matches a
leading underscore on the second and third parameter (`(err, _req, res, next)`,
`(err, req, _res, next)`) and one trailing comma after the fourth parameter and its optional type
(`(err, req, res, next,)`, Prettier's default for a multi-line parameter list). Both are ordinary
lint and formatter output. The change adds recall to `prod_readiness_primitives`' `error boundary`
component only. It is not gated on rubric version, like the #433 fix, because a missed credit for
a real handler is wrong under every rubric. The named-parameter rule, the reachability requirement
(`.use(` or an export, outside comments), the test/fixture exclusion and the three-parameter limit
are unchanged; fixtures D6, D7 and D8 in `a3-error-boundary-idioms.test.ts` pin a never-registered
stub, a stub in a test file and a commented-out registration as still uncredited.

**2. Prospective rubric `witan-rubric-v25-prospective-2026-10-12`.** Explicit opt-in only, like
every rubric after v17: the public default stays `witan-rubric-v17-2026-07-24`. It inherits the
complete v22 closure (not v23, not v24, for the reason v24's declaration gives) and adds one
mechanism: the `prod_readiness_primitives` "health or readiness signal" component also credits a
route matched by `V20_HEALTH_OR_READINESS_ROUTE_PATTERN`, with comments stripped, in a file that
passes `healthReadinessRouteReads`, the file-selection test the info-severity
`health_readiness_route` finding already uses. No new pattern; every negative case that finding
guards (outbound URLs, tests, README, query strings, bare keyword literals) is exercised against
v25 in `a3-health-route-idioms.test.ts`, plus a commented-out route. Under every other rubric the
component stays filename-only by design (a dedicated health or readiness file, a Dockerfile
`HEALTHCHECK`, Kubernetes probes), so a route declared inline in an application file earns nothing
there. **Declared with no precision or recall claim; the public paired rescore has not run.** It is
batched as its own rubric rather than shipped alone because the next calibration should take it
together with other recognition changes, so it is calibrated once.

**Also in this change, no score moves.** The `healthReadinessRouteReads` file selection, which feeds
the info-severity `health_readiness_route` finding (v20 onward) and v25's credit, now also admits
a repo-root `server`/`index`/`app`/`main` file and a `server/`, `backend/` or `api/` tree. Because
the same predicate decides which withheld files a signal would have read, a withheld oversized file
in those locations is now disclosed as admitted by that signal under v20 onward
(`withheld-paths-always-disclosed.test.ts`, v23 row). The certificate and README now state which
forms count as a health or readiness signal and that an inline route does not under the calibrated
rubric. That is presentation: the glossary text is not part of `report.json`.

**Measured mechanically on the sixteen-fixture corpus**, scoring at the guard's fixed `generatedAt`.
"Previous" is `origin/main` `988721e`, run on the same fixtures.

| Fixture | Rubric | A3 previous → now | `prod_readiness_primitives` | Overall previous → now |
|---|---|---|---|---|
| `complete-node-service` | v17 | 1.6 → 2.0 | 3/6 → 4/6 (error boundary 0 → 1) | 2.8 → 2.9 |
| `complete-node-service` | v18–v24 | 1.6 → 2.0 | 3/6 → 4/6 (error boundary 0 → 1) | 3.0 → 3.0 |
| `complete-node-service` | v25 | n/a → 2.4 | 5/6 (error boundary 1, health 1) | 3.0 |
| `inline-health-route-and-prettier-handler` (new) | v17–v24 | 0.4 → 0.7 | 1/6 → 2/6 (error boundary 0 → 1) | 1.3 → 1.3 |
| `inline-health-route-and-prettier-handler` (new) | v25 | n/a → 1.1 | 3/6 (error boundary 1, health 1) | 1.4 |

- The two moves under v17–v24 are the error-handler widening alone. `complete-node-service` already
  declared `(err, _req, res, _next)`; the new fixture declares the Prettier multi-line shape.
- v25 differs from v22 on **A3 only, and only on the two fixtures that declare a health route
  inline in an application file**; it is byte-identical to v22 on every other criterion and fixture,
  with and without ingested signals (`v25-v22-non-a3-parity.test.ts`).
- **Re-digesting the first fifteen fixtures with the previous detector would reproduce each
  rubric's previous component pins except A3 on `complete-node-service`.** No other pre-existing
  fixture moved under any rubric.
- The two goldens that hash a whole v17 report (`src/__tests__/index.test.ts`,
  `v17-scoring-surface-golden.test.ts`) were re-pinned. None of their fixtures holds either shape.
  In each, restoring the previous v17 fingerprint in place reproduces the previous pin byte for
  byte, which is asserted mechanically.
- Every rubric's fingerprint moves, because a fixture was added *and* because the error-handler
  widening changed A3 on `complete-node-service` under v17–v24.

| Rubric | Previous fingerprint (2026-10-09) | Fingerprint from 2026-10-12 |
|---|---|---|
| `witan-rubric-v17-2026-07-24` (calibrated public default) | `sha256:2da86acf64c39d2edb7824df46250ea23c396264266a2cd925953e9c6ad25858` | `sha256:d621dcbbd44a47b2272417e85c9b60d0116471ce2833679728bcf1cef159bf23` |
| `witan-rubric-v18-prospective-2026-07-25` | `sha256:60917d1d81efe7cda6f6adbfaa05293e2d9bf1db37b39d084e47f9011a996b67` | `sha256:f9609ec58bd64e771c3479ba9bcc63767d8770f5f5f3123898eb951da13da49f` |
| `witan-rubric-v19-prospective-2026-08-09` | `sha256:e050ce8563de0736d9cfb6c23e2ba04725d88465d378a8632576269b9bc9f269` | `sha256:4715008e6148e8cd6a3753bbf3f21b04fc35c1cbb16bdf6f1118eceb5cb811ec` |
| `witan-rubric-v20-prospective-2026-08-10` | `sha256:0433adc34b58c0fd5500a0bdeaa910c854eedbadbeaabb9045238d4ba9be8878` | `sha256:06e8576ff60188edec14993c796cd5a65b17218ef98b09302c5455eefe0b9f23` |
| `witan-rubric-v21-prospective-2026-08-10` | `sha256:d3796b78a45ea3593f6abe71c77c2d00a0056d0f2d88476a01329dc342166aa6` | `sha256:e614248a22790a7da566ec90ac0dbcc930a24806b6753036ea10edf4b528f622` |
| `witan-rubric-v22-prospective-2026-08-10` | `sha256:932bc09cbe555c6058a95be581ccf7a286c43887f90d32698f5273b7623824bf` | `sha256:643a5110761581aef265ce73dbe38d9325ed3058e6d6ff5d3c836fb727caf5d1` |
| `witan-rubric-v23-prospective-2026-09-06` | `sha256:db97dc999d37e3c39c3bd3e4b1778c94eb9ad3176fb5c7d7264a7e510b162fc1` | `sha256:f7bace88af1acd1048639f2cb2747e0c51a928164de7716360de5ab61bb214be` |
| `witan-rubric-v24-prospective-2026-09-15` | `sha256:e313fab25ae1779a11e86b23696881cd6f8fe2a845609dc93e2ff6f3ff8c16d5` | `sha256:df16c0bad617a38520033fd0196d2c1680b97bddaa18c93cac06187152519b8d` |
| `witan-rubric-v25-prospective-2026-10-12` | none (new) | `sha256:a7dfc0a75e34adc8566614422bbac4ed743d03086840513b4ab708ca43d92999` |

A certificate issued under v17 before this change carries `2da86acf…`, and one issued after it
carries `d621dcbb…`. The two describe **different** v17 scoring on a repository that holds the
error-handler shapes above: the pair (`rubricVersion`, `rubricBehaviourFingerprint`) differs because
behaviour differs.

**Not run, and owed.** The paired public-corpus delta at unchanged corpus commits for the
error-handler widening (the 0.4.9 precedent, #306) belongs to the next release card. No statement
is made here about which public rows will move. The v25 public paired rescore has not run and is a
prerequisite for any calibration or default-promotion claim.

## 2026-10-11 — board regenerated on 0.6.3: full-history clones and shared ranks; no rubric change

**Status.** A board method change, not a rubric change. No scoring rule, criterion, weight or
rubric identifier changes in this entry, and the behaviour fingerprint is not re-pinned. The
published board is regenerated with `@cejel/cejel@0.6.3` under `witan-rubric-v17-2026-07-24`.
Issue: #431.

**What changes in the method.**
- Public rows are scored on full-history clones: no depth limit, no blob filter. Earlier boards
  fetched one commit per public row, so A2's history pass and B2's pull-request merge ratio read
  a single commit. The clone-depth record (#448) measured that change alone on 0.4.9: no verdict
  changed, and overall moved by 0.1 on six of the 23 public rows.
- Rows with the same comparable score to one decimal share a rank (standard competition ranking).
  Earlier boards broke such ties by name.

**Preregistered and measured.** This regeneration's preregistration is #452 and its result is
#455; every preregistered value held.

**Before and after, every row.** "Before" is the published 0.4.9 board; "after" is this board.
Each change therefore combines the 0.6.3 scoring change recorded in the 2026-10-09 entry below,
the move to full-history clones, and shared ranks. No verdict changes. Four rows share first
place and four share tenth. fastapi enters the ranking because, under full history, A2 becomes
applicable and its coverage clears the floor.

**Cejel's own row is now marked low confidence.** It is measured on 2 of 6 process criteria, down
from 3 of 6, which puts it under the half-measured line. The criterion that dropped out is B6,
privileged-operation human gating. The 0.4.9 board scored it 3.3. Under the #433 evidence fix
released in 0.6.3 (#449), it is not applicable to this repository, because no privileged-operation
surface is detected. Clone depth is not the cause: the row records no history limitation, and full
history moved only B2 (4.0 → 3.8).

| row | overall | comparable | verdict | rank |
|---|---|---|---|---|
| axios | 3.3 → 3.3 | 3.2 → 3.2 | conditional → conditional | 2 → 1 |
| pydantic | 3.2 → 3.2 | 3.2 → 3.2 | conditional → conditional | 3 → 1 |
| vite | 3.4 → 3.4 | 3.3 → 3.2 | conditional → conditional | 1 → 1 |
| zod | 3.2 → 3.2 | 3.1 → 3.2 | conditional → conditional | 5 → 1 |
| fastapi | 3.0 → 3.1 | 3.0 → 3.1 | conditional → conditional | unranked → 5 |
| requests | 2.9 → 3.0 | 3.0 → 3.0 | conditional → conditional | 7 → 6 |
| svelte | 3.1 → 3.1 | 3.1 → 3.0 | conditional → conditional | 4 → 6 |
| biomejs | 3.0 → 3.0 | 3.0 → 2.9 | conditional → conditional | 6 → 8 |
| vue | 2.9 → 3.0 | 2.8 → 2.9 | conditional → conditional | 11 → 8 |
| flask | 2.9 → 2.9 | 2.8 → 2.8 | conditional → conditional | 8 → 10 |
| fmt | 2.6 → 2.7 | 2.7 → 2.8 | conditional → conditional | 12 → 10 |
| react | 3.0 → 3.0 | 2.8 → 2.8 | conditional → conditional | 9 → 10 |
| scorecard | 2.9 → 2.9 | 2.8 → 2.8 | conditional → conditional | 10 → 10 |
| esbuild | 2.5 → 2.6 | 2.5 → 2.5 | conditional → conditional | 13 → 14 |
| ripgrep | 2.1 → 2.1 | 2.1 → 2.1 | at_risk → at_risk | 14 → 15 |
| automapper | 2.2 → 2.1 | 2.1 → 2.0 | at_risk → at_risk | unranked → unranked |
| carddemo | — → — | — → — | insufficient_source → insufficient_source | unrated → unrated |
| cejel | 2.8 → 2.7 | 2.7 → 2.5 | conditional → conditional | transparency → transparency |
| cobra | 2.5 → 2.5 | 2.4 → 2.4 | conditional → conditional | unranked → unranked |
| django | 3.1 → 3.1 | 3.0 → 2.9 | conditional → conditional | unranked → unranked |
| express | 3.0 → 3.0 | 3.0 → 3.0 | conditional → conditional | unranked → unranked |
| guava | 1.9 → 1.9 | 1.8 → 1.8 | at_risk → at_risk | unranked → unranked |
| sinatra | 2.4 → 2.2 | 2.5 → 2.2 | at_risk → at_risk | unranked → unranked |
| the private row | 3.2 → 3.2 | 3.2 → 3.2 | conditional → conditional | transparency → transparency |

## 2026-10-09 — behaviour change under witan-rubric-v17-2026-07-24 (no identifier bump), direction down; public-corpus before-and-after not yet run

**Status.** This is a disclosed behaviour change under the existing calibrated public default,
made the way 0.4.11 was. It is **not a recalibration**, and the rubric identifier does not change.
It is **not gated on rubric version**, so it applies to every selectable rubric, v17 through v24.
Issue: #433.

**The public-corpus before-and-after is not yet run.** It will be preregistered as a separate
change before it is run, with this change's merge commit as its candidate arm. **This entry makes
no claim about any corpus row, score, verdict, rank, placement, coverage, recall or precision.**
Nothing below says that any published repository moved or did not move.

**What changed.** A positive credit names a file as evidence that a control exists. Cejel gave
that credit to text that only *describes* the control. Each change below removes such a credit.

1. **B6 `fail_closed_privilege_check` and `kill_switch_fail_safe_present` (direction: down).**
   Implementation evidence no longer comes from:
   - a test or fixture path (the shared production-source classifier);
   - a `calibration/` tree;
   - a match that lies only inside a comment. `//` and `/* */` comments are stripped, plus
     whole-line `#` comments in Python and Ruby.

   Before, any source file under `src/`, `app/`, `lib/` and similar qualified, tests included.
2. **A3 `prod_readiness_primitives`, error-boundary filename (direction: down).** The rule is
   anchored to a path segment, `(^|/)(error-boundary|error)\.(tsx|jsx|ts|js)$`. Unanchored, any
   file whose name ended in `error.ts`, such as `swallowed-error.ts`, was an error boundary. A
   `calibration/` path no longer counts. Test paths were already excluded under every selectable
   rubric.
3. **A3 `prod_readiness_primitives`, Express error-handler content check (direction: down).** The
   four-parameter handler shape must now lie outside comments. Before, only the registration half
   (#352) ignored comments, so a comment quoting `app.use((err, req, res, next) => …)` in any file
   that exported something was credited. Block comments are now stripped for both halves. A
   `calibration/` path no longer counts.
4. **B6 `human_gate_documented` and the documented-policy branch of
   `protected_path_review_gate` (direction: down).**
   - **Removed sources, each with its reason:**
     - Changelogs (`CHANGELOG`, `CHANGES`, `HISTORY`, `NEWS`, `RELEASE_NOTES`, `RELEASES`, and
       `.changeset/`, `changelog/` and `changelog.d/` directories). A changelog reports that
       something changed, often the detector itself. It does not state a policy.
     - Experiment and calibration records (`experiments/`, `calibration/`). They describe a
       measurement, not a governance rule.
     - Review notes (`reviews/`, `review-notes/`). They describe a review that happened.
     - Generated reports (`reports/`). They describe some repository's state.
     - Test and fixture trees. They are inputs to tests.
     - A committed Cejel Markdown certificate wherever it lies, recognised by its
       `# Cejel Trust Report` title and `- Rubric:` line. Its evidence labels quote the very
       phrases these detectors look for, about another repository.
   - **Kept:** every other `.md`/`.mdx` file. That includes README, SECURITY, CONTRIBUTING,
     governance, runbook, operations and ADR documents.
5. **CODEOWNERS location, B6 `protected_path_review_gate` and B2 `pr_trace_primitives`
   (direction: down).** A CODEOWNERS file counts only at the repository root, `.github/CODEOWNERS`
   or `docs/CODEOWNERS`, the three locations GitHub reads. A file of that name anywhere else gates
   nothing. In B2, the other name-shaped review-gate alternatives (`branch…protection`,
   `review…gate`) are unchanged.
6. **B6 protected-path evidence label (no score effect).** The label now names the branch that
   fired. A CODEOWNERS credit and a documented-policy credit carry different labels, where before
   both carried one fixed label. Evidence labels are outside the behaviour fingerprint.

**Direction, stated precisely.** Every change removes a credit, so each metric it touches can only
fall. Two criteria can also lose their only evidence:

- B6 decides whether a repository has a privileged-operation surface partly from the
  human-gate and fail-closed credits. Removing a false one can change which B6 metrics are scored
  and with what weight, or make B6 not applicable.
- B2 with no remaining evidence reports insufficient data.

A criterion that stops being scored leaves the composite denominator, so **a composite score can
move in either direction** even though no metric moves up. The synthetic fixture below shows one
such case under v17. Its overall falls from 1.6 to 1.0 and its verdict moves from `at_risk` to
`unverified`, because B6 (previously 4.0 on false evidence) becomes not applicable and B2 becomes
insufficient data.

**The behaviour fingerprint sees this change.** The 0.4.11 entry recorded that the fingerprint
could not see that release's v17 change, because the corpus held none of the shapes it acted on.
The corpus now gains one synthetic fixture, `control-described-not-built`, in which every control is
only described:

- the fail-closed check in a test file;
- the kill switch in a block comment;
- the error handler quoted in a `//` comment;
- `src/packs/swallowed-error.ts`;
- the human-gate phrase in `CHANGELOG.md`;
- the required-review phrase in a calibration review note;
- a CODEOWNERS file under `.github/workflows/`.

**Measured mechanically on the fifteen-fixture corpus**, scoring at the guard's fixed `generatedAt`.
The previous detector is `repo-signals.ts` at `origin/main` `7c9170f`.

- Under every one of the eight selectable rubrics, the previous detector and this one differ on
  exactly the criteria **A3, B2 and B6**.
- Under every rubric, the only report-level outcome that differs is the new fixture's.
- **Re-digesting the first fourteen fixtures alone reproduces every rubric's previous component
  pins and previous fingerprint byte for byte.** So no pre-existing fixture moved under this
  behaviour change, under any rubric. The 0.4.9 and 0.4.11 lesson holds: a v17 behaviour change
  is visible only on a shape the corpus contains.
- Every rubric's fingerprint moves, because a fixture was added *and* because v17–v24 scoring
  changed on that fixture.

| Rubric | Previous fingerprint | Previous detector, fifteen-fixture corpus | Fingerprint from 2026-10-09 |
|---|---|---|---|
| `witan-rubric-v17-2026-07-24` (calibrated public default) | `sha256:eabdc78425373baf23f50c23b0b025bae4116461f3bc5ddc7d5b8496df03f653` | `sha256:a9da3a3c4232fec0389c530c48047bb1e45390f072ab7c64ae8b392aa6bda7c9` | `sha256:2da86acf64c39d2edb7824df46250ea23c396264266a2cd925953e9c6ad25858` |
| `witan-rubric-v18-prospective-2026-07-25` | `sha256:23cde3839b54875cf78eb8b4295779bc66327f7f5b331628a17839c2fb9562f1` | `sha256:aaeac89567146f026c5da650fef0de461b56cef3ab983010f41bb7e78e84f5a4` | `sha256:60917d1d81efe7cda6f6adbfaa05293e2d9bf1db37b39d084e47f9011a996b67` |
| `witan-rubric-v19-prospective-2026-08-09` | `sha256:07e06ce68ba5ca365242f099e8860e1e466fa503dbcdac99986aab1e65c7c867` | `sha256:b162553c7765de58d6d4ca8cfce2b27034bf353bd6a45a65deeca0af21dea5a1` | `sha256:e050ce8563de0736d9cfb6c23e2ba04725d88465d378a8632576269b9bc9f269` |
| `witan-rubric-v20-prospective-2026-08-10` | `sha256:4fb83b8972b76fb28cc6b59796f18ecfa16a37be52997c139f5cb14f60fd3717` | `sha256:a8eb836998b950e341b7241fa5c71d3c7906643e2bd55d3a8bac5bc15e46cbfe` | `sha256:0433adc34b58c0fd5500a0bdeaa910c854eedbadbeaabb9045238d4ba9be8878` |
| `witan-rubric-v21-prospective-2026-08-10` | `sha256:009f82a0ccaae4e9efcb1bb33776bf6cff2f268ddb21db0fb43f4b505563f645` | `sha256:c78834129cfbf0a0700cb9f66329ae1b756e4811db7481abc9b3b036aa3cbbb0` | `sha256:d3796b78a45ea3593f6abe71c77c2d00a0056d0f2d88476a01329dc342166aa6` |
| `witan-rubric-v22-prospective-2026-08-10` | `sha256:df8fcacf9a6f0d57c0ff00cafc51149e1bebafd3bec03f13316803b4ae27f0cc` | `sha256:b1f3986f6841054cae8caecc96704f36a46e44be8735144c8a973ae09c040be1` | `sha256:932bc09cbe555c6058a95be581ccf7a286c43887f90d32698f5273b7623824bf` |
| `witan-rubric-v23-prospective-2026-09-06` | `sha256:01ec9f9057f649f4bc737dc2f972bcec227237416cda5a4255db2c23d874ec5c` | `sha256:663bce2a49743ba76a8bd1ae59f050c938cdae63af4fc95470d2b0e51c86bec0` | `sha256:db97dc999d37e3c39c3bd3e4b1778c94eb9ad3176fb5c7d7264a7e510b162fc1` |
| `witan-rubric-v24-prospective-2026-09-15` | `sha256:4452f3b033552b7feb205048a07d6d851d1dc459a06f39befa86d22281e201fb` | `sha256:f079ec177015f3241cab883c80316df1c5e9a1a9a887e38585e901405b5953bc` | `sha256:e313fab25ae1779a11e86b23696881cd6f8fe2a845609dc93e2ff6f3ff8c16d5` |

The middle column is the number a build without this change would publish on the extended
corpus. It is recorded so the separation is visible, and it is not pinned anywhere. Two goldens
hash a whole v17 report: `src/__tests__/index.test.ts` and `v17-scoring-surface-golden.test.ts`.
Both were re-pinned, and none of their fixtures holds a #433 shape. In each, restoring the previous
v17 fingerprint in place reproduces the previous pin byte for byte.

A certificate issued under v17 before this change carries `eabdc784…`, and one issued after it
carries `2da86acf…`. Unlike the 2026-10-01 correction, the two describe **different** v17 scoring:
the pair (`rubricVersion`, `rubricBehaviourFingerprint`) differs because behaviour differs.

### Public-corpus before-and-after — measured 2026-10-09

The entry above is left as written. The preregistered run it announced has been performed:
`docs/experiments/v17-behaviour-delta-433-2026-10-09/` (preregistration `aab5647`, final wording
`cef7d30`; result beside it). Baseline `v0.6.2`, candidate #441's merge, all 24 corpus rows at
their pins, depth-1 public checkouts as on the published board. **All five preregistered expected
values held.**

- **Two public rows moved, as predicted.** cejel: B6 3.3 verified → not applicable (both false
  credits removed, none replaced); overall 2.8 unchanged. sinatra: B6 4.0 verified → not
  applicable and B2 `pr_trace_primitives` 3 → 2 with the B2 score unchanged; overall
  **2.4 → 2.2**, verdict at risk unchanged, unranked.
- **No other public row moved** at score, status or metric level, and **no ranked placement
  changed.** The baseline reproduced the published board on 24 of 24 rows.
- The private row's scores, statuses and metrics did not move; its B6 entry differs at byte level.
- `rubricBehaviourFingerprint` differs on all 24 rows; after removing each predicted field in its
  predicted direction, 21 public rows are byte-identical.

The full per-row table is in the result record. The published board changes with the 0.6.3
regeneration, which also moves public rows to full-history clones (#431).

## 2026-09-30 — v24 synthetic-corpus behaviour fingerprint; public paired rescore still unrun

`witan-rubric-v24-prospective-2026-09-15` was made selectable with its content-context A2
change but its required behaviour-fingerprint record was omitted. This repair adds the measured
component pins in `src/witan/__tests__/fixtures/behaviour-fingerprint-pins.json` and the digest
the certificate carries: `sha256:8ae71919e169fe58e7bd1496c77bc2ba836efa27ac86efc7f109d4169f9cd88b`.
The frozen synthetic corpus reproduced at its committed fixture heads and was scored at the
fingerprint guard's fixed `generatedAt` of `2026-09-15T00:00:00.000Z`.

This is an identity measurement for the committed synthetic behaviour corpus only. It is **not**
the v24 24-row public paired rescore, makes no statement about a public-corpus score, verdict,
rank, placement, coverage, calibration, precision, or recall, and does not say that no repository
moved. That preregistered run remains unperformed under
`docs/experiments/a2-secret-posture-content-context-v24-2026-09-15/preregistration.md`; its
one-shot result and complete before/after public-corpus delta remain required before any such
claim.

### Correction — 2026-10-01: the digest above measured v24 on the legacy scoring path

The entry above is left as written; this correction supersedes its digest. The v24 fingerprint
recorded above, `sha256:8ae71919e169fe58e7bd1496c77bc2ba836efa27ac86efc7f109d4169f9cd88b`, was a
faithful measurement of a defective build. It did not measure the rubric the v24
preregistration (`ef253a8`) defines, which is v22 exactly with only A2's current-tree
classification changed. Four rubric-version allowlists in `src/witan/scoring.ts` ended at
`WITAN_RUBRIC_VERSION_V23` and omitted V24: `usesV17DetectorClosure`, the signal-adjustment
status gate, `usesMetricScoring`, and the synthesized-finding gate. v24 therefore fell to the
legacy non-metric scoring path. Its component pins differed from v22's on nine criteria (A1 A2
A3 A4 A5 B2 B3 B4 B6) where only A2 should differ. They were identity pins, so they recorded
the defect rather than catching it. The harness card found it (cejel #378, `edfc12f`).

**Repair.** V24 is now in all four allowlists, in V22's position. A new guard,
`src/witan/__tests__/v24-v22-non-a2-parity.test.ts`, scores every behaviour-corpus fixture
under v22 and v24, both plain and with fixed ingested signals, and requires every criterion
other than A2 to be byte-identical. It was red on the unfixed tree. It turns red again if V24
is removed from any one of the four allowlists. `v24-declared-scope.test.ts` now also covers
`scoring.ts` and every `src/witan` v22 comparison.

**Why every fingerprint moved, not only v24's.** Once v24 took v22's scoring path, the thirteen
fixtures could no longer tell the two apart. v24's digest equalled v22's, so "distinguishes
every selectable rubric" failed. No fixture contained the shape v24 changes. The corpus gained
one synthetic fixture, `real-credential-in-docs`: a real-shaped credential committed under
`docs/`. v22's path exemption never reads it, and v24 flags it. A fixture changes every
per-criterion digest for every rubric. **For v17–v23 scoring did not change and this corpus
moved for another reason: a fixture was added.** That statement is mechanical. Re-digesting the
first thirteen fixtures alone reproduces each of v17–v23's previous component pins byte for
byte, and no existing fixture's report-level outcome moved under any rubric. For v24 against
v22 on the fourteen-fixture corpus, the only differing criterion is **A2** and the only
differing fixture is `real-credential-in-docs`. The two goldens that hash a whole v17 report
(`src/__tests__/index.test.ts`, `v17-scoring-surface-golden.test.ts`) were re-pinned. In each,
restoring the previous v17 fingerprint in place reproduces the previous pin byte for byte.

| Rubric | Previous fingerprint | Fingerprint from 2026-10-01 |
|---|---|---|
| `witan-rubric-v17-2026-07-24` (calibrated public default) | `sha256:ff0f01abe8c12daa60375d0e18c1aca4a1135a55ab2a80b15f4c037bfc18b4b1` | `sha256:eabdc78425373baf23f50c23b0b025bae4116461f3bc5ddc7d5b8496df03f653` |
| `witan-rubric-v18-prospective-2026-07-25` | `sha256:abc35df0fdc0749aa941f47b295059d06c96dd9800af7f79cfef2bc8dae917da` | `sha256:23cde3839b54875cf78eb8b4295779bc66327f7f5b331628a17839c2fb9562f1` |
| `witan-rubric-v19-prospective-2026-08-09` | `sha256:f670fa2cc44beef066fa38767bd587e1a16fb28b03bc904756daaea5a6465e96` | `sha256:07e06ce68ba5ca365242f099e8860e1e466fa503dbcdac99986aab1e65c7c867` |
| `witan-rubric-v20-prospective-2026-08-10` | `sha256:9276ce2ce865c2d50c52882ee45bbf1df5fe3c8b6038858b4a147f7a4cedfa98` | `sha256:4fb83b8972b76fb28cc6b59796f18ecfa16a37be52997c139f5cb14f60fd3717` |
| `witan-rubric-v21-prospective-2026-08-10` | `sha256:d86411a7fe108bba4d2b8fe7ff9d4f7f69a60f11ca0c5c3fef8e88f66a9af53a` | `sha256:009f82a0ccaae4e9efcb1bb33776bf6cff2f268ddb21db0fb43f4b505563f645` |
| `witan-rubric-v22-prospective-2026-08-10` | `sha256:1bb57dd98d29b43b170f3a4f1c8b3b379b433a2aa9df0821ab9d5115f48cfb2f` | `sha256:df8fcacf9a6f0d57c0ff00cafc51149e1bebafd3bec03f13316803b4ae27f0cc` |
| `witan-rubric-v23-prospective-2026-09-06` | `sha256:b558c0aa4b2f85b734bed2e077298fd55851a1086234d678f10a71cf913ec3cf` | `sha256:01ec9f9057f649f4bc737dc2f972bcec227237416cda5a4255db2c23d874ec5c` |
| `witan-rubric-v24-prospective-2026-09-15` | `sha256:8ae71919e169fe58e7bd1496c77bc2ba836efa27ac86efc7f109d4169f9cd88b` (legacy path) | `sha256:4452f3b033552b7feb205048a07d6d851d1dc459a06f39befa86d22281e201fb` |

A certificate already issued under v17 carries `ff0f01ab…`, and one issued after this change
carries `eabdc784…`. The two describe identical v17 scoring measured against different corpora;
the pair (`rubricVersion`, `rubricBehaviourFingerprint`) remains the comparable identity. **No
public-corpus run was performed.** For v17–v23 that is because scoring did not change. For v24
it is the same unperformed preregistered paired rescore the entry above names. This correction
says nothing about any public-corpus score, verdict, rank, placement, coverage, calibration,
precision or recall.

## 2026-09-25 — 0.4.11: behaviour change under witan-rubric-v17-2026-07-24 (no identifier bump); no corpus row moved

**Status.** Disclosed behaviour change under the existing calibrated public default. **Not a
recalibration**, and the rubric identifier does not change. **No repository in the published
corpus moved:** no score, verdict, rank, placement or coverage figure changed on any of the 24
rows. The comparison was **preregistered**. Three of its five expected values held, and two
failed. Neither failure concerns scoring, and both are recorded below as measured.

**What changed.** Three changes since 0.4.10 alter how a repository can score under
`witan-rubric-v17-2026-07-24`. None is gated on rubric version, so each applies to every rubric,
including the calibrated default.

1. **A2 database-URL userinfo credentials (#336, direction: down).** A populated
   `DATABASE_URL=postgres(ql)://user:password@…` in a non-template `.env`/`.env.*` file is now a
   committed-secret finding, in both the current-tree and the history scan, and is not
   double-reported when unchanged across the two. The password is judged by content: a
   placeholder-shaped password is not flagged. This change was also missing from the Unreleased
   section of `CHANGELOG.md` and is added there with this entry.
2. **A3 `prod_readiness_primitives` error-boundary idioms (#352, direction: up).** The content
   check for Express error-handling middleware now also credits a first or fourth parameter
   renamed `_err`/`_next`, a handler method on an `export class` registered via `.bind(this)`, and
   a handler file under a `server/` root with a `.mjs`/`.cjs` extension.
3. **A3 commented-out registration (#352, refined by #358, direction: down).** Reachability is now
   tested with `//` comments stripped, so a commented-out `// app.use(errorHandler);` no longer
   credits a handler that is never registered. #358 narrowed the strip so that the `//` of a URL
   scheme (`'https://…'`) is not treated as a comment, while a trailing comment after code still
   is. The first version of that refinement stripped only whole comment lines. That credited a
   dead stub behind a trailing comment, and it was caught and corrected before merge.

Three further changes in the same range **cannot move a score under the calibrated default**.
They are recorded so that the list above is not mistaken for the whole release, and each was
measured, not assumed inert. #353 widens the health/readiness-route idioms, which feed only an
info-severity finding emitted only under prospective rubrics. #351 adds the always-present
`withheldPaths` array (report format 1.3) and a disclosure sentence on every certificate. #331
adds signed issuance, outside the scan path.

**Measurement.** All 24 corpus rows at their pinned commits (`leaderboard/corpus.json`, sha256
`dc723f53…`, byte-identical to the corpus the 0.4.9 delta measured). Each was scored twice from
source with the calibrated default, with `generatedAt` fixed, on one machine: baseline `d2a8018`
(the `v0.4.10` commit, the current release) and candidate `5ae73b2` (main after #358). No scorer
source changed between `v0.4.9` and `v0.4.10`, so the baseline is also what 0.4.9 scored.
Canonical evidence and the harness:
`docs/experiments/v17-behaviour-delta-post-0.4.10-2026-09-23/`. The scoring comparison is in
`paired-result.json` and the byte-level comparison in `bytes-result.json`. Raw per-row reports
were kept locally and not committed, because the private row's report is not public. The public
rows' reports are reproducible from the harness. A non-preregistered confirmation re-run of the
same two arms on 2026-09-25 reproduced this scoring result exactly, as recorded under
"Confirmation run, 2026-09-25" in that directory's `result.md`.

**Preregistered.** `PREREGISTRATION.md` was committed as `12549c4` before either arm was scored.
It names both arms, the score-capable changes, the expected value for each, and the reason for
each expected zero, checked against the checkouts. It is a strict ancestor of the result commit.

**Why nothing moved, and why that is not a claim that nothing will.** A3 is `not_applicable` on
17 of 24 rows. Of the other seven, vite and the private row already match the error-boundary
filename convention, so the content check never runs for them. On the remaining five, the old and
new predicates disagree on **zero** files: the only files in the whole corpus with the
four-parameter handler shape are express test files, and express's A3 is not applicable. For
#336, the corpus contains no non-template `.env` file at all. Every change moves on the shapes its
own fixture suite pins (`database-url-userinfo.test.ts`, and `a3-error-boundary-idioms.test.ts`, whose 20 cases
include the D4/D5 dead-stub controls). A customer repository containing those shapes will
score differently on the next release than on 0.4.10, even though no board row does. This entry
is the disclosure for that.

**Expected values that failed, stated as measured.**
- **Board check.** Expected: the baseline reproduces the published board on 20 of 24 rows, as the
  0.4.9 entry recorded. Measured: **24 of 24**. The board was regenerated at 0.4.9 in cejel-site
  `026774b` on 2026-09-16, after that entry was measured, and the prediction relied on the older
  record without checking. The measured state is the better one: the published board now agrees
  with the current release on every row.
- **Withheld paths.** Expected: `withheldPaths` non-empty on 24 rows. Measured: **17**. The
  prediction treated `contentReadSummary.skipped` as the withheld count. `skipped` includes files
  excluded by extension, which are still walked and so are not withheld from any signal. The seven
  empty rows skip files only by extension.

**Byte level.** 0 of 24 reports are byte-identical, because every candidate report carries
`withheldPaths`. **With that one field deleted, every candidate report reproduces its baseline
report byte for byte on 24 of 24 rows.** So #351's field is the only difference between the arms,
as its PR stated and #358 turned into a test.

**The behaviour fingerprint did not see this change, as predicted.**
`rubricBehaviourFingerprint` is identical in both arms on all 24 rows. It is a committed constant
per rubric (`src/witan/rubric-fingerprint.ts`), and its synthetic corpus contains none of the
shapes these three changes act on, so a real v17 behaviour change passed under an unchanged
fingerprint. The 2026-09-16 entry below introduced that control to catch changes under a fixed
identifier. This is the first entry where it demonstrably could not, and the reason is fixture
coverage, the same cause as the 0.4.9 miss. **Operator decision, not made here:** whether the
fingerprint corpus should gain the `.env` database-URL and error-middleware shapes, which would
move the v17 fingerprint and require a re-pin cited in this file. Also undecided: whether
behaviour changes of this kind should force an identifier bump.

**Observed while checking, not a scoring change.** On biomejs, seven withheld paths carry two
reasons each, and the report shows only the alphabetically first. On esbuild,
`byReason.tooLarge` counts one more event than there are oversized tracked files. Both are
identical in the two arms. Details are in `result.md` beside the record.

**Measurement limits.** Public rows are depth-1 checkouts, as in the 0.4.9 and v19 protocols, so
history-dependent signals (A2's history scan, and with it #336's history half) see one commit in
both arms. The published `@cejel/cejel@0.4.10` npm artifact was not executed. The baseline is the
`v0.4.10` source commit.

**Full v0.4.10 → main delta under witan-rubric-v17-2026-07-24 (all 24 rows):**

| Repository | Overall | Code trust | Process trust | Verdict | Coverage | Board placement | Criteria that moved (score/status) | Metrics that moved |
|---|---:|---:|---:|---|---|---|---|---|
| react | 3 | 2.1 | 3.9 | Conditional | code_trust 5/5; process_trust 3/6 | 9 | none (report differs elsewhere) | none |
| vue | 2.9 | 2.4 | 3.4 | Conditional | code_trust 4/5; process_trust 3/6 | 11 | none (report differs elsewhere) | none |
| svelte | 3.1 | 2.9 | 3.3 | Conditional | code_trust 4/5; process_trust 3/6 | 4 | none (report differs elsewhere) | none |
| django | 3.1 | 2.6 | 3.6 | Conditional | code_trust 3/5; process_trust 2/6 | unranked | none (report differs elsewhere) | none |
| flask | 2.9 | 2.7 | 3 | Conditional | code_trust 4/5; process_trust 3/6 | 8 | none (report differs elsewhere) | none |
| fastapi | 3 | 2.8 | 3.2 | Conditional | code_trust 2/5; process_trust 3/6 | unranked | none (report differs elsewhere) | none |
| express | 3 | 2.8 | 3.2 | Conditional | code_trust 2/5; process_trust 3/6 | unranked | none (report differs elsewhere) | none |
| vite | 3.4 | 2.8 | 4 | Conditional | code_trust 5/5; process_trust 3/6 | 1 | none (report differs elsewhere) | none |
| esbuild | 2.5 | 2.6 | 2.4 | Conditional | code_trust 3/5; process_trust 3/6 | 13 | none (report differs elsewhere) | none |
| biomejs | 3 | 2.9 | 3 | Conditional | code_trust 3/5; process_trust 4/6 | 6 | none (report differs elsewhere) | none |
| requests | 2.9 | 2.4 | 3.4 | Conditional | code_trust 3/5; process_trust 4/6 | 7 | none (report differs elsewhere) | none |
| pydantic | 3.2 | 2.9 | 3.5 | Conditional | code_trust 3/5; process_trust 3/6 | 3 | none (report differs elsewhere) | none |
| axios | 3.3 | 2.6 | 3.9 | Conditional | code_trust 5/5; process_trust 4/6 | 2 | none (report differs elsewhere) | none |
| zod | 3.2 | 3.1 | 3.2 | Conditional | code_trust 3/5; process_trust 3/6 | 5 | none (report differs elsewhere) | none |
| scorecard | 2.9 | 2.2 | 3.6 | Conditional | code_trust 4/5; process_trust 3/6 | 10 | none (report differs elsewhere) | none |
| ripgrep | 2.1 | 2.1 | 2 | At risk | code_trust 3/5; process_trust 3/6 | 14 | none (report differs elsewhere) | none |
| guava | 1.9 | 1.6 | 2.2 | At risk | code_trust 3/5; process_trust 2/6 | unranked | none (report differs elsewhere) | none |
| cobra | 2.5 | 2.6 | 2.3 | Conditional | code_trust 2/5; process_trust 2/6 | unranked | none (report differs elsewhere) | none |
| sinatra | 2.4 | 2 | 2.8 | At risk | code_trust 2/5; process_trust 4/6 | unranked | none (report differs elsewhere) | none |
| automapper | 2.2 | 2 | 2.3 | At risk | code_trust 3/5; process_trust 2/6 | unranked | none (report differs elsewhere) | none |
| fmt | 2.6 | 2 | 3.2 | Conditional | code_trust 3/5; process_trust 4/6 | 12 | none (report differs elsewhere) | none |
| carddemo | scoreless | scoreless | scoreless | Insufficient source | code_trust 0/5; process_trust 0/6 | unrated | none (report differs elsewhere) | none |
| alfred | 3.2 | 3.1 | 3.3 | Conditional | code_trust 5/5; process_trust 4/6 | transparency | none (report differs elsewhere) | none |
| cejel | 2.8 | 2.3 | 3.2 | Conditional | code_trust 5/5; process_trust 3/6 | transparency | none (report differs elsewhere) | none |

## 2026-09-16 — the enforcement named above could not see the change it was written to catch

**Status.** No scoring change. This entry records a MISS in this changelog's own enforcement, and
the control added to close it. No repository's score, verdict, or rank moves because of anything
recorded here; the published corpus is untouched and was not re-scored. `WITAN_RUBRIC_VERSION`
does not change. What changes is what can be detected, and what a certificate discloses.

**The miss, stated plainly.** Until today the single enforcement this file named was a guard that
fails the build when `WITAN_RUBRIC_VERSION` changes without a matching entry here. That guard is
keyed on an identifier this project's own authors control. **A change to how Cejel scores a
repository, made under an unchanged identifier, is invisible to it — not by accident, but by
construction.** The guard is correct on its own terms and will never fire for that case.

This is not a theoretical gap. On 2026-09-15, five changes in the unreleased 0.4.9 altered scoring
under `witan-rubric-v17-2026-07-24` — the calibrated public default — with the identifier
unchanged. Two raised scores, one lowered them, two more widened detectors. The guard did not
fire. Nothing else noticed until a human compared two arms by hand. The entry immediately below
this one records that delta in full; this entry records that the control which was supposed to
compel that entry had no way of knowing it was needed.

The consequence is the one this product exists to prevent. Two certificates can both say
`witan-rubric-v17-2026-07-24`, be produced at the same revision by different tool versions, carry
different scores, and neither artifact nor the build record says why. The recorded defence against
a well-resourced clone is that the public calibration record gives certificates their meaning. A
record that cannot tell when behaviour changed is not a defence.

**What now detects it.** `src/witan/__tests__/rubric-behaviour-fingerprint.test.ts`, which never
reads `rubricVersion` to decide whether anything moved. It builds a committed corpus of thirteen
synthetic repositories (`src/witan/__tests__/fixtures/behaviour-corpus.ts`), scores every one of
them under every selectable rubric, projects each report down to its scoring-relevant output, and
compares that against committed pins. The failure names the rubric that moved and the criteria
that moved, because the pins are decomposed per criterion and per fixture before they are
digested. It runs in CI on every pull request (about nine seconds).

Per rubric, never aggregate: a combined digest would hide a change that moves a prospective rubric
and leaves the calibrated default alone. **The v17 digest moving is the serious case, and it is
separately visible.**

**What the digest covers**: criterion scores and statuses (which is where `insufficient_data`
surfaces), per-criterion metric values, per-criterion finding counts by severity, the repo
archetype, `contentReadSummary`, the report verdict, the composite scores, and the
insufficient-source abstention reason. **What it deliberately excludes**: everything
per-invocation (product identity, repository path, `generatedAt`, `toolVersion`, and the
fingerprint field itself), and all prose (finding summaries, metric labels, evidence labels,
criterion notes, `scanLimitations`) — a wording improvement is not a scoring change, and a guard
that fires on copy edits is one people learn to re-pin without reading. A finding appearing or
disappearing still moves its severity count, so the detector change is caught while the sentence
it produces stays editable.

**What it does not claim.** A matching fingerprint says no *corpus-visible* scoring behaviour
changed. It is not a coverage claim and must never be quoted as one. The corpus measures A1, A2,
A3, A4, A5, B2, B3, B4 and B6. It does not measure **B1 (dispatch trace completeness)** or **B5
(verified learning trace)**, and no fixture could: both lost their collectors in
`witan-rubric-v3-2026-07-13` because they were reachable only from the source monorepo's own file
paths, and no public repository scan has emitted a signal for either since. The guard asserts that
this gap is exactly `{B1, B5}`, so it can neither widen nor quietly close.

**A determinism limitation this corpus made visible.** Up to and including
`witan-rubric-v18-prospective-2026-07-25`, B4's audit-freshness metric rates an audit artifact
against the *scan* year rather than anything in the repository — `witan-rubric-v19` is the
correction, and the `stale-audit-trail` fixture is where the corpus shows the difference. The
fingerprints below are therefore measured at a pinned `generatedAt` of `2026-09-15`. For v17 and
v18 the fingerprint is an identity for scoring *at that scan year*; a scan run in a later calendar
year can score a repository with a dated audit trail differently under those two rubrics without
any code changing. That has been true since v17 shipped and is not introduced here. It is written
down here because a behaviour fingerprint that quietly depended on a clock would be the same class
of defect this entry is about.

**Emitted in the artifact.** `report.json` now carries `rubricBehaviourFingerprint` beside
`rubricVersion`, so rubric identity and behavioural identity are separately checkable by whoever
receives the certificate rather than only by this project's CI. That bumps the report contract to
`reportFormatVersion` 1.2 (`docs/format-stability.md`); the field is additive-optional, so a
consumer following the v1 contract to ignore unknown optional fields remains compatible.
Strict field-allowlist readers require an update; release verification found the
published-package board reader rejecting this new key until its schema was updated. **Reports produced by earlier versions do not carry
the field and their existing attestations remain valid** — absence means "produced before report
format 1.2", never "behaviour unknown and therefore suspect". The value is a committed constant
rather than something recomputed per scan (recomputing it costs thirteen git repositories and
ninety-one scans); what makes it true is the guard above, which re-derives it from the corpus on
every CI run and fails if it has drifted.

**This does not weaken report reproducibility.** `report.json` remains byte-identical for the same
tool version scanning the same revision under the same rubric. The new field is a property of the
(build, rubric) pair, derived from nothing but `rubricVersion`; it contains no timestamp, no path,
and no per-run state. It changes report bytes across *versions*, exactly as `toolVersion` already
does, and not across *runs*.

**The fingerprints, as of this entry.** Measured on the corpus at its pinned commits, at
`generatedAt` `2026-09-15T00:00:00.000Z`. Changing any of these values requires a new entry in
this file quoting the new digest — that is the mechanism that stops a re-pin from being a silent
repair, and it is checked mechanically.

| Rubric | Behaviour fingerprint |
| --- | --- |
| `witan-rubric-v17-2026-07-24` (calibrated public default) | `sha256:ff0f01abe8c12daa60375d0e18c1aca4a1135a55ab2a80b15f4c037bfc18b4b1` |
| `witan-rubric-v18-prospective-2026-07-25` | `sha256:abc35df0fdc0749aa941f47b295059d06c96dd9800af7f79cfef2bc8dae917da` |
| `witan-rubric-v19-prospective-2026-08-09` | `sha256:f670fa2cc44beef066fa38767bd587e1a16fb28b03bc904756daaea5a6465e96` |
| `witan-rubric-v20-prospective-2026-08-10` | `sha256:9276ce2ce865c2d50c52882ee45bbf1df5fe3c8b6038858b4a147f7a4cedfa98` |
| `witan-rubric-v21-prospective-2026-08-10` | `sha256:d86411a7fe108bba4d2b8fe7ff9d4f7f69a60f11ca0c5c3fef8e88f66a9af53a` |
| `witan-rubric-v22-prospective-2026-08-10` | `sha256:1bb57dd98d29b43b170f3a4f1c8b3b379b433a2aa9df0821ab9d5115f48cfb2f` |
| `witan-rubric-v23-prospective-2026-09-06` | `sha256:b558c0aa4b2f85b734bed2e077298fd55851a1086234d678f10a71cf913ec3cf` |

These seven values are pairwise distinct, and the guard asserts it: the corpus can tell every
selectable rubric apart from every other, which is the minimum evidence that it reaches what
separates them. Each prospective rubric moves at least one criterion on at least one fixture
relative to its predecessor — v18 on A2 (native RLS policy reading), v19 on B4 (freshness year),
v20 on A3 (direct HTTP entrypoint), v21 on B6 (authored administrative SQL), v22 on A3
(start-declared entrypoint), v23 on A1 (coverage-capable command flags) and A5 (withheld-path
abstention).

**What this control still cannot do.** It cannot tell whether the changelog entry a re-pin cites
is *truthful* — only that one exists and names the new digest. It cannot see a scoring change on a
repository shape the corpus does not contain; recall gaps are a known limitation of every static
control here and are priced in. And it cannot detect a change made by an author willing to edit
the guard, the corpus and this file together. It closes the specific hole that a change made in
good faith, under an unchanged identifier, ships with nobody knowing.

**Scope note.** The fixture corpus is a *detector*, not a calibration record. It is synthetic,
invented for this purpose, and carries no precision, recall, or false-positive claim. The
published corpus (`leaderboard/corpus.json`) remains the only thing a before/after delta in this
file is measured on.

## 0.4.9 — behaviour change under witan-rubric-v17-2026-07-24 (no identifier bump)

**Status.** Disclosed behaviour change under the existing calibrated public default. **Not a
recalibration** — the v17 calibration frame is retired and this entry does not touch it. The
rubric identifier does not change. `WITAN_RUBRIC_VERSION` was deliberately not bumped by the
author of this entry; whether it should have been is handed to the operator below. Unlike the
two entries below it, this delta was **preregistered**: expected values were committed before
the comparison ran, and the result matched them in full.

**What changed.** Five changes in CLI release 0.4.9 change how a repository scores under
`witan-rubric-v17-2026-07-24` with no change to the identifier. None is gated on rubric
version; each applies to every rubric, the calibrated default included.

1. **`test`-script content check (direction: down).** A `package.json` `test` script was
   credited by key presence alone, so npm's default placeholder (`echo "Error: no test
   specified" && exit 1`) scored identically to a real runner in both A1's
   `verification_script_ratio` and B3's `ci_script_depth`. Both now require the script's
   content to match a known test-runner invocation.
2. **A1 authenticated-absence credits (direction: up).** On a revision with package-level
   `lint`/`typecheck` scripts but no test files, A1 zeroed its whole verification-script signal
   while B3 credited the same scripts. A1 now credits lint/typecheck/coverage on that path;
   only the test-file-dependent metrics stay at zero.
3. **Pull-request-template directory form (direction: up).** `.github/PULL_REQUEST_TEMPLATE/<name>.md`
   read as no template; it is now recognised alongside the single-file form.
4. **A3 observability-depth pattern widening (direction: up).** The file-content pattern behind
   `A3.observability_depth` matched a vendor-product list (`sentry`, `otel`, `opentelemetry`,
   `datadog`, `prometheus`, `logtail`) plus the generic substrings `logger` and `metrics`, and so
   missed the common Node structured-logging libraries (`pino`, `winston`, `bunyan`), the Express
   request-logging convention (`morgan`) and the request-correlation idiom (`correlation`,
   `request` or `trace` plus an optional separator and `id`, and `AsyncLocalStorage`). All of
   those now match, each word-bounded.
5. **A3 `prod_readiness_primitives` error boundary (direction: up).** The "error boundary"
   component matched a frontend filename convention only (`error-boundary.*`,
   `*.error.(tsx|jsx|ts|js)`) and read no file content, so an Express error-handling middleware
   layer — which can live in any file under any name — never moved it. It now also recognises the
   canonical four-argument `(err, req, res, next)` signature by content, across implementation
   files, checked only when the filename convention finds nothing.

Two further changes in this release are **not capable of moving a score under the calibrated
default** and are recorded so that the list above is not mistaken for the whole release: the
health/readiness route widening (gated on `useV20ExplicitGaps`, prospective `witan-rubric-v20`+,
and feeding an info-severity absence finding rather than a scored metric), and the `too_large`
abstention-disclosure split (gated to prospective `witan-rubric-v23`). Both were measured rather
than assumed inert: they moved nothing, as predicted.

**Why the cited guard did not fire, stated plainly.** The rubric-rescore-protocol guard this
changelog's preamble cites lives in the source monorepo (BargLabs/alfred,
`packages/witan/src/__tests__/rubric-rescore-protocol.test.ts`). It has two halves: a check
that `WITAN_RUBRIC_VERSION` has a changelog entry, and golden fixture scores keyed by rubric
version that *would* catch a behaviour change under an unchanged identifier — if the fixture
exercised the changed behaviour. Three things made it inert here. The identifier did not
change, so the first half had nothing to key on. The golden fixture carries
`test: 'vitest run'` with test files present and no PR template, so none of the three shapes
above exist in it. And it runs against alfred's copy of the scanner, which has diverged from
this repository's (6,522 lines against 8,913 at the time of writing); this repository carried
no equivalent guard of its own. A control keyed to a version string, with a fixture that does
not contain the changed shape, in a different repository, is the same defect class the fixes
above were closing: a check that reports on something it did not examine. This release adds
the cejel-native guard, `src/witan/__tests__/v17-scoring-surface-golden.test.ts`, whose four
fixtures are exactly the four shapes in this entry; it fails 4/4 against the v0.4.8 source and
passes 4/4 against 0.4.9, naming the metric and direction each time.

**Measurement.** All 24 corpus rows at their pinned commits (`leaderboard/corpus.json`,
sha256 `dc723f53…`, byte-identical to the corpus the v19 protocol froze), scored twice from
source with the calibrated default, `generatedAt` fixed, on one machine within one hour:
baseline `7606392` (the `v0.4.8` commit) and `9df6f31`, the final measured scoring tree.
The immutable `v0.4.9` tag resolves to `cd75fc435d33bccc84293c8d1ce1a5a99685d6c0`.
A comparison of these two candidate commits finds only the CLI changelog, this rubric
changelog, and the paired-result JSON/Markdown record changed; no scorer or package source
changed. The candidate arm was re-scored after every 0.4.9 code change had landed. The scoring work it carries
arrived as `dad7841` (A3 runtime-pattern coverage), `90371ea` (certificate scope disclosure) and
`cfd9b16` (the behaviour fingerprint and report format 1.2). The published `@cejel/cejel@0.4.8` npm artifact reproduces the baseline arm
exactly on the row that moved most (django: 3.2 / 2.6 / 3.8, B3 3.6, `ci_script_depth` 3), so
the baseline is what a customer has, not an assumption about it. Canonical evidence:
`docs/experiments/v17-behaviour-delta-0.4.9-2026-09-15/paired-result.json`; the harness that
produced it is beside it. Raw per-row reports were retained locally and not committed (the
private row's report is not public; the public rows' reports are reproducible from the
harness).

**Preregistered, and the prediction held.** This repository's convention for a measurement whose
result matters is a preregistration commit that is a strict ancestor of the result commit
(`docs/standing-constraints.md`, Guard 5). The two entries below this one could not claim that
and said so. This one can, twice: `PREREGISTRATION.md` was committed as `0f80959`
before the first `compare.mjs` run, and `PREREGISTRATION-2.md` as `680b9d3` before the re-run
against both PRs' post-review heads. Each names both arms, the score-capable changes, the rows
expected to move and the exact metric values expected. Each measured result matched its
prediction in full; the second is byte-identical to the first on all 24 rows once `toolVersion`
is excluded, so the review fixes changed no figure here. What the first prediction named is what
both runs measured: the same four rows, the same two metrics, the same single headline change,
the same 20 byte-identical reports. No gap between prediction and result had to be explained
away, and none was closed by adjusting anything. Preregistration 2 also withdrew an expectation
before its run rather than after: an earlier, looser approximation of #308's widened
error-middleware pattern matched one file in vite, and the pattern as committed matches none, so
the prediction of a vite movement was retracted in the preregistration commit itself.

**Expected values, committed before the comparison ran** (`PREREGISTRATION.md`, `0f80959`; the
re-run's are in `PREREGISTRATION-2.md`, `680b9d3`).
For change 1, the rows expected to move are those whose `test` script contains no runner the
content check names: from the corpus `package.json` files, django (`grunt test --verbose`), vite
(`pnpm test-unit && pnpm test-serve && pnpm test-build`) and the private alfred row — **3 rows,
all down**. Every other JavaScript row names a runner (`vitest`, `mocha`, `jest-cli.js`,
`npm run test:vitest`) and was expected not to move. For change 2, the only row on A1's
authenticated-absence path is carddemo, which has no `package.json` — **0 rows**. For change 3,
no corpus checkout contains a `.github/PULL_REQUEST_TEMPLATE/` directory — **0 rows**. For
change 4, A3 is `not_applicable` on 17 of 24 rows, leaving seven that can move on any A3 signal
at all; of those, the widened pattern selects a file the old one did not on react and alfred
only — **2 rows, both up**. vue's single candidate file matches `requestIdleCallback`, which the
shipped word-bounded `\b(?:correlation|request|trace)[-_]?id\b` correctly rejects; axios's three
candidates already matched the existing terms and two are test files the implementation-file
filter excludes; vite, scorecard and cejel contain none; svelte contains two matching files but
its A3 is `not_applicable`. For change 5, no file in any of the seven A3-applicable rows matches
the four-argument `(err, req, res, next)` pattern — **0 rows**. An empty result for changes 2, 3
and 5 is therefore the expected value, checked against the checkouts, not a convenient absence.

**Result.** 24 of 24 rows completed in both arms. **0 reports byte-identical — see the note below, which is not a scoring result. 4 rows moved,
exactly the 4 predicted, on exactly the 2 predicted metrics: `B3.ci_script_depth` down on
django, vite and alfred, and `A3.observability_depth` up on react (68 → 108) and alfred
(64 → 73).** One headline changed: django 3.2 → 3.1 overall (process 3.8 → 3.6, B3 3.6 → 3.1),
verdict and placement unchanged (unranked, low-confidence coverage). vite and alfred lost one
`ci_script_depth` point each with no score change (the metric saturates), and neither
observability movement changed a criterion score or status (react's A3 stays 2.3/warning,
alfred's 3.6/verified). No verdict changed. No placement changed. No coverage figure changed.
Changes 2, 3 and 5 moved nothing on this corpus, which is what the checkouts predicted — not
evidence that they move nothing in general: the guard fixtures shipped with each change show
them moving on the shapes they were written for. The four pinned shapes in
`src/witan/__tests__/v17-scoring-surface-golden.test.ts` stay 4/4 green on the candidate, as
predicted, and the two guards shipped with changes 4 and 5 pass on it (20 assertions across the
three files).

**Finding: the content check over-reaches, disclosed rather than adjusted.** None of the three
rows that moved on `ci_script_depth` carries the placeholder that fix was written for. All three
run a real test entrypoint that delegates to a runner the check's allowlist does not name. The
fix converted "credits a placeholder" into "does not credit a delegating script" — a new false
assertion of the absence of a test capability, in the direction that lowers a score. Per the
constraint that governs this entry, nothing was adjusted to shrink the delta: the check ships as
written, the three rows move, and this paragraph says why. **Operator decision:** whether the
check should recognise delegation (a `test` script that is not the npm placeholder, or one that
invokes `npm run`/`pnpm`/`turbo`/`grunt`/`make`), which would need its own entry here and a
re-pin of the guard; and separately whether a behaviour change of this kind under a fixed
identifier should have forced a rubric version bump. Neither is decided by this entry.

**Why no report is byte-identical, and why that is not a scoring statement.** Every one of the
24 reports differs from its 0.4.8 counterpart at byte level, because 0.4.9 adds
`rubricBehaviourFingerprint` beside `rubricVersion` and moves the report format from 1.1 to 1.2.
All 24 carry the new field. An earlier draft of this entry recorded 20 of 24 byte-identical,
measured before that field existed; the number was true of the tree measured and false of the
tree that ships, so it is corrected here rather than left to read as a scoring claim.

The scoring result is unchanged by it: the same four rows move, on the same two metrics, by the
same amounts, and the baseline still reproduces the published board on 20 of 24 rows. That split
is the point — the metric comparison is the scoring assertion and the byte comparison is a
format assertion, and a format change moves only the second. From 0.4.9 the fingerprint is the
better instrument for the question the byte count was standing in for: whether two reports were
produced by the same scoring, rather than by the same bytes.

**Note on the two upward metric movements.** `observability_depth` is a raw count of matching
files, so react's 68 → 108 and alfred's 64 → 73 are the same repositories at the same commits
counted by a wider pattern, not repositories that became more observable. The count is not
comparable across releases as a quantity, and neither movement crossed a score band. A board
republished on 0.4.9 will show the new counts on those two rows with unchanged scores.

**Prior undisclosed movement found while measuring.** Checking the baseline arm against the
board published on cejel.dev at scoring level (headline, per-criterion score/status, per-metric
value) showed 20 of 24 rows reproduce and the board predates 0.4.8 on four: fastapi A4
`lockfile_coverage` 1 → abstained, A4 3.6 → 3.4, headline overall 3.1 → 3.0 and code trust
3.0 → 2.8; biomejs B4 `audit_artifact_depth` 16 → 15 and `audit_freshness_depth` 2 → 1;
fmt A1 `non_hollow_test_share` 29 → 28 and `test_to_source_ratio` 55 → 54; alfred A3
`rollback_safety_depth` 806 → 753 — the last three at metric level with no score change. All
are consistent with 0.4.8's abstention-scoring change, which shipped with a CHANGELOG line and
no entry here. So the published board already disagrees with the shipped 0.4.8 binary on one
headline score, and this entry is the second undisclosed v17 movement in two releases, not the
first. Republishing the board is release execution and is not done here. (The first version
of this check compared whole report objects and reported a difference on all 24 rows regardless
of input, because 0.4.8 added a `derivation` field to every finding; the four rows above were
found by hand and the check was then rewritten to compare at scoring level, which reproduces
exactly those four — review finding on #306.)


**Measurement limits.** Public rows were fetched with `--depth=1`; both arms score the same
shallow checkouts, so the base → candidate delta is unaffected, but history-dependent signals
(A2's recent-history secret scan, B4's commit-year freshness) saw one commit of history, as in
the v19 protocol. `harness/RUN.md` records the exact invocation and a verification that the
committed harness reproduces the candidate arm from its committed location.


**Full v0.4.8 → 0.4.9 delta under witan-rubric-v17-2026-07-24 (all 24 rows, candidate = main + both remaining 0.4.9 scoring branches):**

| Repository | Overall | Code trust | Process trust | Verdict | Coverage | Board placement | Criteria that moved (score/status) | Metrics that moved |
|---|---:|---:|---:|---|---|---|---|---|
| react | 3 | 2.1 | 3.9 | Conditional | code_trust 5/5; process_trust 3/6 | 9 | none (report differs elsewhere) | A3.observability_depth 68 to 108 |
| vue | 2.9 | 2.4 | 3.4 | Conditional | code_trust 4/5; process_trust 3/6 | 11 | identical | none |
| svelte | 3.1 | 2.9 | 3.3 | Conditional | code_trust 4/5; process_trust 3/6 | 4 | identical | none |
| django | 3.2 to 3.1 | 2.6 | 3.8 to 3.6 | Conditional | code_trust 3/5; process_trust 2/6 | unranked | B3 3.6/verified to 3.1/verified | B3.ci_script_depth 3 to 2 |
| flask | 2.9 | 2.7 | 3 | Conditional | code_trust 4/5; process_trust 3/6 | 8 | identical | none |
| fastapi | 3 | 2.8 | 3.2 | Conditional | code_trust 2/5; process_trust 3/6 | unranked | identical | none |
| express | 3 | 2.8 | 3.2 | Conditional | code_trust 2/5; process_trust 3/6 | unranked | identical | none |
| vite | 3.4 | 2.8 | 4 | Conditional | code_trust 5/5; process_trust 3/6 | 1 | none (report differs elsewhere) | B3.ci_script_depth 5 to 4 |
| esbuild | 2.5 | 2.6 | 2.4 | Conditional | code_trust 3/5; process_trust 3/6 | 13 | identical | none |
| biomejs | 3 | 2.9 | 3 | Conditional | code_trust 3/5; process_trust 4/6 | 6 | identical | none |
| requests | 2.9 | 2.4 | 3.4 | Conditional | code_trust 3/5; process_trust 4/6 | 7 | identical | none |
| pydantic | 3.2 | 2.9 | 3.5 | Conditional | code_trust 3/5; process_trust 3/6 | 3 | identical | none |
| axios | 3.3 | 2.6 | 3.9 | Conditional | code_trust 5/5; process_trust 4/6 | 2 | identical | none |
| zod | 3.2 | 3.1 | 3.2 | Conditional | code_trust 3/5; process_trust 3/6 | 5 | identical | none |
| scorecard | 2.9 | 2.2 | 3.6 | Conditional | code_trust 4/5; process_trust 3/6 | 10 | identical | none |
| ripgrep | 2.1 | 2.1 | 2 | At risk | code_trust 3/5; process_trust 3/6 | 14 | identical | none |
| guava | 1.9 | 1.6 | 2.2 | At risk | code_trust 3/5; process_trust 2/6 | unranked | identical | none |
| cobra | 2.5 | 2.6 | 2.3 | Conditional | code_trust 2/5; process_trust 2/6 | unranked | identical | none |
| sinatra | 2.4 | 2 | 2.8 | At risk | code_trust 2/5; process_trust 4/6 | unranked | identical | none |
| automapper | 2.2 | 2 | 2.3 | At risk | code_trust 3/5; process_trust 2/6 | unranked | identical | none |
| fmt | 2.6 | 2 | 3.2 | Conditional | code_trust 3/5; process_trust 4/6 | 12 | identical | none |
| carddemo | scoreless | scoreless | scoreless | Insufficient source | code_trust 0/5; process_trust 0/6 | unrated | identical | none |
| alfred | 3.2 | 3.1 | 3.3 | Conditional | code_trust 5/5; process_trust 4/6 | transparency | none (report differs elsewhere) | A3.observability_depth 64 to 73; B3.ci_script_depth 5 to 4 |
| cejel | 2.8 | 2.3 | 3.2 | Conditional | code_trust 5/5; process_trust 3/6 | transparency | identical | none |

**Correction, 2026-09-26.** This entry says the preregistration commits `0f80959` and `680b9d3`
are strict ancestors of the result commit. The 0.4.9 release was squash-merged, so neither is an
ancestor of any commit on `main` that carries this entry. The ancestry holds on the pre-squash
history, which is pinned by the signed tag `evidence/v17-delta-0.4.9-preregistrations` (target
`1bc56cd`). The erratum in `docs/experiments/v17-behaviour-delta-0.4.9-2026-09-15/result.md`
gives the commands to check it. No figure changes.

## witan-rubric-v19-prospective-2026-08-09 — recovery GO

**Status.** Prospective only; recovery protocol **GO**. V19 is available only by explicit
selection. The calibrated public default remains `witan-rubric-v17-2026-07-24`; this result does
not authorize default promotion or rewrite the preserved first-run NO-GO below.

**What changed.** V19 inherits prospective v18 and changes only B4's numeric freshness marker:
the scanned `HEAD` commit's committer year replaces the scan wall clock. Static
`recent|latest|current` markers remain. V17 and v18 retain their historical generated-at-year
behavior.

**Result.** The separately preregistered recovery measured only the missing private Alfred row at
its frozen commit and combined it with the original run's 23 successful rows byte-for-byte. All
24 rows completed. No row changed raw B4 freshness, B4 score or status, headline score, verdict,
coverage, board placement, or any non-B4 criterion. The recovery preregistration merged at
`8f937a6d326d9aacc1c0fd607f79f815e148c165`; the frozen recovery harness merged later at
`7c498ef3c7ac4fefcc08b8f03d2be31bde3476eb`, which is the execution commit.

Canonical recovery evidence:
`docs/experiments/b4-commit-year-v19-recovery-2026-08-09/alfred-recovery-result.json`; canonical
combined evidence:
`docs/experiments/b4-commit-year-v19-recovery-2026-08-09/combined-result.json`; human renderings
are beside those files.

**Full prospective-v18 to prospective-v19 combined delta (all 24 rows):**

| Repository | Raw B4 freshness | B4 score/status | Overall | Code trust | Process trust | Verdict | Coverage | Board placement | Non-B4 criteria |
|---|---:|---|---:|---:|---:|---|---|---|---|
| react | 4 to 4 | 3.8/verified to 3.8/verified | 3.0 to 3.0 | 2.1 to 2.1 | 3.9 to 3.9 | Conditional to Conditional | code 5/5; process 3/6 to code 5/5; process 3/6 | 9 to 9 | identical |
| vue | 2 to 2 | 2.9/verified to 2.9/verified | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | code 4/5; process 3/6 to code 4/5; process 3/6 | 11 to 11 | identical |
| svelte | 1 to 1 | 1.9/verified to 1.9/verified | 3.1 to 3.1 | 2.9 to 2.9 | 3.3 to 3.3 | Conditional to Conditional | code 4/5; process 3/6 to code 4/5; process 3/6 | 4 to 4 | identical |
| django | n/a to n/a | 0/not applicable to 0/not applicable | 3.2 to 3.2 | 2.6 to 2.6 | 3.8 to 3.8 | Conditional to Conditional | code 3/5; process 2/6 to code 3/5; process 2/6 | unranked to unranked | identical |
| flask | 2 to 2 | 3.7/verified to 3.7/verified | 2.9 to 2.9 | 2.7 to 2.7 | 3.0 to 3.0 | Conditional to Conditional | code 4/5; process 3/6 to code 4/5; process 3/6 | 8 to 8 | identical |
| fastapi | 48 to 48 | 3.6/verified to 3.6/verified | 3.1 to 3.1 | 3.0 to 3.0 | 3.2 to 3.2 | Conditional to Conditional | code 2/5; process 3/6 to code 2/5; process 3/6 | unranked to unranked | identical |
| express | 1 to 1 | 1.9/verified to 1.9/verified | 3.0 to 3.0 | 2.8 to 2.8 | 3.2 to 3.2 | Conditional to Conditional | code 2/5; process 3/6 to code 2/5; process 3/6 | unranked to unranked | identical |
| vite | 5 to 5 | 4.0/verified to 4.0/verified | 3.4 to 3.4 | 2.8 to 2.8 | 4.0 to 4.0 | Conditional to Conditional | code 5/5; process 3/6 to code 5/5; process 3/6 | 1 to 1 | identical |
| esbuild | 1 to 1 | 1.9/verified to 1.9/verified | 2.5 to 2.5 | 2.6 to 2.6 | 2.4 to 2.4 | Conditional to Conditional | code 3/5; process 3/6 to code 3/5; process 3/6 | 13 to 13 | identical |
| biomejs | 2 to 2 | 3.3/verified to 3.3/verified | 3.0 to 3.0 | 2.9 to 2.9 | 3.0 to 3.0 | Conditional to Conditional | code 3/5; process 4/6 to code 3/5; process 4/6 | 6 to 6 | identical |
| requests | 2 to 2 | 2.9/verified to 2.9/verified | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | code 3/5; process 4/6 to code 3/5; process 4/6 | 7 to 7 | identical |
| pydantic | 2 to 2 | 2.9/verified to 2.9/verified | 3.2 to 3.2 | 2.9 to 2.9 | 3.5 to 3.5 | Conditional to Conditional | code 3/5; process 3/6 to code 3/5; process 3/6 | 3 to 3 | identical |
| axios | 3 to 3 | 3.6/verified to 3.6/verified | 3.3 to 3.3 | 2.6 to 2.6 | 3.9 to 3.9 | Conditional to Conditional | code 5/5; process 4/6 to code 5/5; process 4/6 | 2 to 2 | identical |
| zod | 2 to 2 | 2.9/verified to 2.9/verified | 3.2 to 3.2 | 3.1 to 3.1 | 3.2 to 3.2 | Conditional to Conditional | code 3/5; process 3/6 to code 3/5; process 3/6 | 5 to 5 | identical |
| scorecard | n/a to n/a | 0/not applicable to 0/not applicable | 2.9 to 2.9 | 2.2 to 2.2 | 3.6 to 3.6 | Conditional to Conditional | code 4/5; process 3/6 to code 4/5; process 3/6 | 10 to 10 | identical |
| ripgrep | 1 to 1 | 1.9/verified to 1.9/verified | 2.1 to 2.1 | 2.1 to 2.1 | 2.0 to 2.0 | At risk to At risk | code 3/5; process 3/6 to code 3/5; process 3/6 | 14 to 14 | identical |
| guava | n/a to n/a | 0/not applicable to 0/not applicable | 1.9 to 1.9 | 1.6 to 1.6 | 2.2 to 2.2 | At risk to At risk | code 3/5; process 2/6 to code 3/5; process 2/6 | unranked to unranked | identical |
| cobra | n/a to n/a | 0/not applicable to 0/not applicable | 2.5 to 2.5 | 2.6 to 2.6 | 2.3 to 2.3 | Conditional to Conditional | code 2/5; process 2/6 to code 2/5; process 2/6 | unranked to unranked | identical |
| sinatra | 1 to 1 | 2.5/verified to 2.5/verified | 2.4 to 2.4 | 2.0 to 2.0 | 2.8 to 2.8 | At risk to At risk | code 2/5; process 4/6 to code 2/5; process 4/6 | unranked to unranked | identical |
| automapper | n/a to n/a | 0/not applicable to 0/not applicable | 2.2 to 2.2 | 2.0 to 2.0 | 2.3 to 2.3 | At risk to At risk | code 3/5; process 2/6 to code 3/5; process 2/6 | unranked to unranked | identical |
| fmt | 1 to 1 | 2.5/verified to 2.5/verified | 2.6 to 2.6 | 2.0 to 2.0 | 3.2 to 3.2 | Conditional to Conditional | code 3/5; process 4/6 to code 3/5; process 4/6 | 12 to 12 | identical |
| carddemo | n/a to n/a | 0/not applicable to 0/not applicable | scoreless to scoreless | scoreless to scoreless | scoreless to scoreless | Insufficient source to Insufficient source | code 0/5; process 0/6 to code 0/5; process 0/6 | unrated to unrated | identical |
| alfred | 73 to 73 | 3.9/verified to 3.9/verified | 3.4 to 3.4 | 2.8 to 2.8 | 3.9 to 3.9 | Conditional to Conditional | code 5/5; process 4/6 to code 5/5; process 4/6 | transparency to transparency | identical |
| cejel | n/a to n/a | 0/not applicable to 0/not applicable | 2.8 to 2.8 | 2.3 to 2.3 | 3.2 to 3.2 | Conditional to Conditional | code 5/5; process 3/6 to code 5/5; process 3/6 | transparency to transparency | identical |

## witan-rubric-v19-prospective-2026-08-09 — first paired run NO-GO

**Status.** Prospective only; protocol **NO-GO**. The calibrated public default remains
`witan-rubric-v17-2026-07-24`. This failed run does not authorize default promotion, rewrite any
historical report, or change the published board.

**What changed.** V19 inherits prospective v18 and changes only B4's numeric freshness marker:
the scanned `HEAD` commit's committer year replaces the scan wall clock. Static
`recent|latest|current` markers remain. V17 and v18 retain their historical generated-at-year
behavior. The implementation and one-shot harness merged at
`ce6af76376264540a4d12494a8ac8d4ab92082ee`, strictly after preregistration commit
`9eefecbc1c7f83ec2ba795ea823a3edb43b12bf1`.

**Result.** The one permitted run completed 23 of 24 frozen rows. All 23 completed rows had
byte-identical non-B4 criteria and zero B4-score, status, headline-score, verdict, coverage, or
placement changes. No completed row changed the raw freshness numerator. The private Alfred row
failed before checkout or scanning: the harness correctly denied file transport globally, but
then attempted a local clone that required that same denied transport. The failure is preserved;
the run was not repaired or retried. A recovery measurement requires a separately merged
preregistration and a new one-shot protocol.

Canonical evidence:
`docs/experiments/b4-commit-year-v19-2026-08-09/paired-result.json`; human rendering:
`docs/experiments/b4-commit-year-v19-2026-08-09/result.md`.

**Full prospective-v18 to prospective-v19 first-run delta (all 24 rows):**

| Repository | Raw B4 freshness | B4 score/status | Overall | Code trust | Process trust | Verdict | Coverage | Board placement | Non-B4 criteria |
|---|---:|---|---:|---:|---:|---|---|---|---|
| react | 4 to 4 | 3.8/verified to 3.8/verified | 3.0 to 3.0 | 2.1 to 2.1 | 3.9 to 3.9 | Conditional to Conditional | code 5/5; process 3/6 to code 5/5; process 3/6 | 9 to 9 | identical |
| vue | 2 to 2 | 2.9/verified to 2.9/verified | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | code 4/5; process 3/6 to code 4/5; process 3/6 | 11 to 11 | identical |
| svelte | 1 to 1 | 1.9/verified to 1.9/verified | 3.1 to 3.1 | 2.9 to 2.9 | 3.3 to 3.3 | Conditional to Conditional | code 4/5; process 3/6 to code 4/5; process 3/6 | 4 to 4 | identical |
| django | n/a to n/a | 0/not applicable to 0/not applicable | 3.2 to 3.2 | 2.6 to 2.6 | 3.8 to 3.8 | Conditional to Conditional | code 3/5; process 2/6 to code 3/5; process 2/6 | unranked to unranked | identical |
| flask | 2 to 2 | 3.7/verified to 3.7/verified | 2.9 to 2.9 | 2.7 to 2.7 | 3.0 to 3.0 | Conditional to Conditional | code 4/5; process 3/6 to code 4/5; process 3/6 | 8 to 8 | identical |
| fastapi | 48 to 48 | 3.6/verified to 3.6/verified | 3.1 to 3.1 | 3.0 to 3.0 | 3.2 to 3.2 | Conditional to Conditional | code 2/5; process 3/6 to code 2/5; process 3/6 | unranked to unranked | identical |
| express | 1 to 1 | 1.9/verified to 1.9/verified | 3.0 to 3.0 | 2.8 to 2.8 | 3.2 to 3.2 | Conditional to Conditional | code 2/5; process 3/6 to code 2/5; process 3/6 | unranked to unranked | identical |
| vite | 5 to 5 | 4.0/verified to 4.0/verified | 3.4 to 3.4 | 2.8 to 2.8 | 4.0 to 4.0 | Conditional to Conditional | code 5/5; process 3/6 to code 5/5; process 3/6 | 1 to 1 | identical |
| esbuild | 1 to 1 | 1.9/verified to 1.9/verified | 2.5 to 2.5 | 2.6 to 2.6 | 2.4 to 2.4 | Conditional to Conditional | code 3/5; process 3/6 to code 3/5; process 3/6 | 13 to 13 | identical |
| biomejs | 2 to 2 | 3.3/verified to 3.3/verified | 3.0 to 3.0 | 2.9 to 2.9 | 3.0 to 3.0 | Conditional to Conditional | code 3/5; process 4/6 to code 3/5; process 4/6 | 6 to 6 | identical |
| requests | 2 to 2 | 2.9/verified to 2.9/verified | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | code 3/5; process 4/6 to code 3/5; process 4/6 | 7 to 7 | identical |
| pydantic | 2 to 2 | 2.9/verified to 2.9/verified | 3.2 to 3.2 | 2.9 to 2.9 | 3.5 to 3.5 | Conditional to Conditional | code 3/5; process 3/6 to code 3/5; process 3/6 | 3 to 3 | identical |
| axios | 3 to 3 | 3.6/verified to 3.6/verified | 3.3 to 3.3 | 2.6 to 2.6 | 3.9 to 3.9 | Conditional to Conditional | code 5/5; process 4/6 to code 5/5; process 4/6 | 2 to 2 | identical |
| zod | 2 to 2 | 2.9/verified to 2.9/verified | 3.2 to 3.2 | 3.1 to 3.1 | 3.2 to 3.2 | Conditional to Conditional | code 3/5; process 3/6 to code 3/5; process 3/6 | 5 to 5 | identical |
| scorecard | n/a to n/a | 0/not applicable to 0/not applicable | 2.9 to 2.9 | 2.2 to 2.2 | 3.6 to 3.6 | Conditional to Conditional | code 4/5; process 3/6 to code 4/5; process 3/6 | 10 to 10 | identical |
| ripgrep | 1 to 1 | 1.9/verified to 1.9/verified | 2.1 to 2.1 | 2.1 to 2.1 | 2.0 to 2.0 | At risk to At risk | code 3/5; process 3/6 to code 3/5; process 3/6 | 14 to 14 | identical |
| guava | n/a to n/a | 0/not applicable to 0/not applicable | 1.9 to 1.9 | 1.6 to 1.6 | 2.2 to 2.2 | At risk to At risk | code 3/5; process 2/6 to code 3/5; process 2/6 | unranked to unranked | identical |
| cobra | n/a to n/a | 0/not applicable to 0/not applicable | 2.5 to 2.5 | 2.6 to 2.6 | 2.3 to 2.3 | Conditional to Conditional | code 2/5; process 2/6 to code 2/5; process 2/6 | unranked to unranked | identical |
| sinatra | 1 to 1 | 2.5/verified to 2.5/verified | 2.4 to 2.4 | 2.0 to 2.0 | 2.8 to 2.8 | At risk to At risk | code 2/5; process 4/6 to code 2/5; process 4/6 | unranked to unranked | identical |
| automapper | n/a to n/a | 0/not applicable to 0/not applicable | 2.2 to 2.2 | 2.0 to 2.0 | 2.3 to 2.3 | At risk to At risk | code 3/5; process 2/6 to code 3/5; process 2/6 | unranked to unranked | identical |
| fmt | 1 to 1 | 2.5/verified to 2.5/verified | 2.6 to 2.6 | 2.0 to 2.0 | 3.2 to 3.2 | Conditional to Conditional | code 3/5; process 4/6 to code 3/5; process 4/6 | 12 to 12 | identical |
| carddemo | n/a to n/a | 0/not applicable to 0/not applicable | scoreless to scoreless | scoreless to scoreless | scoreless to scoreless | Insufficient source to Insufficient source | code 0/5; process 0/6 to code 0/5; process 0/6 | unrated to unrated | identical |
| alfred | error | error | error | error | error | error | error | error | not compared |
| cejel | n/a to n/a | 0/not applicable to 0/not applicable | 2.8 to 2.8 | 2.3 to 2.3 | 3.2 to 3.2 | Conditional to Conditional | code 5/5; process 3/6 to code 5/5; process 3/6 | transparency to transparency | identical |

## witan-rubric-v18-prospective-2026-07-25

**Status.** Prospective only. The public `npx @cejel/cejel@latest` default remains the
holdout-calibrated `witan-rubric-v17-2026-07-24`. V18 must be selected explicitly and is not
eligible to replace that default until a fresh authenticated untouched v51 holdout clears every
preregistered gate. The public leaderboard selects v18 explicitly, with verdict bands withheld,
so it can disclose the correction without representing the changed detector as calibrated.

**What changed.** V18 inherits the complete v17 detector and scoring closure except for D7
multi-tenancy evidence. Positive isolation credit is now derived from each repository's own
`CREATE POLICY ... USING (...)` and `WITH CHECK (...)` clauses. Identifiers parsed from those
clauses define the repository-native scope vocabulary and are traced across the data-layer
surface; a fixed tenant-token dictionary cannot create positive isolation credit. The
`rls_policy_count` denominator is derived from that same scoped surface rather than saturating at
a hand-typed three policies.

The negative rule remains fail-closed. A tenant-shaped schema with zero RLS policies still emits
`CORE-A2-TENANT-WITHOUT-RLS`; it is never silently relabeled single-tenant. The conservative
non-policy schema premise exists only to emit that gap finding and cannot award isolation metrics.
A regression fixture now exercises this exact zero-policy case under calibrated v17 and
prospective v18.

**Why.** The v0.2.0 board exposed two distinct protocol defects. Its headline used a 50/50 mean
of category means, allowing a thin four-criterion process bucket to receive half the headline;
the board now uses the pre-statable, uniform rule that thin buckets must not receive
disproportionate headline weight, implemented as equal weight per measured comparable criterion.
Separately, the attempted D7 correction initially changed v17 in place. That would have shipped a
different detector under the same identifier used by the v50 GO. Versioning D7 as prospective
v18 preserves the exact calibrated detector and its measured claim while making the correction
auditable. The finding-level v50 GO and `terminal-go.md` are unchanged.

All 24 pinned corpus rows were compared at their existing immutable commits. The only rubric-score
move is the private Alfred transparency snapshot; no third-party repository changes score,
verdict, coverage class, or board placement. Publisher-owned rows remain outside the calibrated
public population. Board verdict bands are withheld because the historical 3.5 cutoff has not
been calibrated for the comparative score.

**Full v17 to prospective-v18 delta (all 24 rows):**

| Repository | Overall | Code trust | Process trust | Native verdict | Board placement |
|---|---:|---:|---:|---|---|
| react | 3.0 to 3.0 | 2.1 to 2.1 | 3.9 to 3.9 | Conditional to Conditional | 9 to 9 |
| vue | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | 11 to 11 |
| svelte | 3.1 to 3.1 | 2.9 to 2.9 | 3.3 to 3.3 | Conditional to Conditional | 4 to 4 |
| django | 3.2 to 3.2 | 2.6 to 2.6 | 3.8 to 3.8 | Conditional to Conditional | unranked to unranked |
| flask | 2.9 to 2.9 | 2.7 to 2.7 | 3.0 to 3.0 | Conditional to Conditional | 8 to 8 |
| fastapi | 3.1 to 3.1 | 3.0 to 3.0 | 3.2 to 3.2 | Conditional to Conditional | unranked to unranked |
| express | 3.0 to 3.0 | 2.8 to 2.8 | 3.2 to 3.2 | Conditional to Conditional | unranked to unranked |
| vite | 3.4 to 3.4 | 2.8 to 2.8 | 4.0 to 4.0 | Conditional to Conditional | 1 to 1 |
| esbuild | 2.5 to 2.5 | 2.6 to 2.6 | 2.4 to 2.4 | Conditional to Conditional | 13 to 13 |
| biomejs | 3.0 to 3.0 | 2.9 to 2.9 | 3.0 to 3.0 | Conditional to Conditional | 6 to 6 |
| requests | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | 7 to 7 |
| pydantic | 3.2 to 3.2 | 2.9 to 2.9 | 3.5 to 3.5 | Conditional to Conditional | 3 to 3 |
| axios | 3.3 to 3.3 | 2.6 to 2.6 | 3.9 to 3.9 | Conditional to Conditional | 2 to 2 |
| zod | 3.2 to 3.2 | 3.1 to 3.1 | 3.2 to 3.2 | Conditional to Conditional | 5 to 5 |
| scorecard | 2.9 to 2.9 | 2.2 to 2.2 | 3.6 to 3.6 | Conditional to Conditional | 10 to 10 |
| ripgrep | 2.1 to 2.1 | 2.1 to 2.1 | 2.0 to 2.0 | At risk to At risk | 14 to 14 |
| guava | 1.9 to 1.9 | 1.6 to 1.6 | 2.2 to 2.2 | At risk to At risk | unranked to unranked |
| cobra | 2.5 to 2.5 | 2.6 to 2.6 | 2.3 to 2.3 | Conditional to Conditional | unranked to unranked |
| sinatra | 2.4 to 2.4 | 2.0 to 2.0 | 2.8 to 2.8 | At risk to At risk | unranked to unranked |
| automapper | 2.2 to 2.2 | 2.0 to 2.0 | 2.3 to 2.3 | At risk to At risk | unranked to unranked |
| fmt | 2.6 to 2.6 | 2.0 to 2.0 | 3.2 to 3.2 | Conditional to Conditional | 12 to 12 |
| carddemo | scoreless to scoreless | scoreless to scoreless | scoreless to scoreless | Insufficient source to Insufficient source | unrated to unrated |
| alfred | 3.5 to 3.3 | 3.0 to 2.6 | 3.9 to 3.9 | Verified to Conditional | transparency to transparency |
| cejel | 2.8 to 2.8 | 2.3 to 2.3 | 3.2 to 3.2 | Conditional to Conditional | transparency to transparency |

## witan-rubric-v17-2026-07-24

**What changed.** V17 is the first free-core rubric promoted after a preregistered untouched
holdout cleared every gate. It carries forward the v9 evidence boundary and adds the measured
v17 corrections: bounded reviewable-source proof for absence propositions, authenticated A1
configured-runner absence, full test-inventory discovery, and narrowly scoped structural rescue
only after a positive core signal. Blind abstention uses authored production source and the
configured-runner premise; it does not infer a healthy result from metadata alone. The public
default is promoted only after the v50 terminal GO, not from a development score or a
configured-runner premise without evidence. The commercial score remains bounded to observable
repository evidence; it is not a security guarantee.

**Why.** The v49 untouched holdout's only failure was inappropriate abstention (16 of 189,
upper envelope 12.70% against a 10% gate). V50 tested the v17 revision on a fresh 200-repository
cohort with three independent blind reviews and the frozen clustered estimator. It passed finding
precision, worst-case recall, FPR, criterion, missingness, and abstention gates. The measured
finding precision was 96.43% (95% lower bound 94.16%), worst-case recall 95.64% (lower bound
92.23%), and worst-case FPR 0.66% (upper bound 1.10%). The terminal claim's precision threshold
is 80%; this is a calibration result for the frozen free-core population, not universal recall.

All 24 pinned corpus rows were rescored at their existing immutable commits with zero scan or
score errors on 2026-07-25 UTC. CardDemo remains scoreless `insufficient_source`. The private
Alfred transparency row is labeled private and is not independently reproducible from public
source. The table below is the complete v9-to-v17 delta. The historical **Full v8 to v9 delta**
remains below; it is not silently replaced by this prospective rescore.

**Full v9 to v17 delta (all 24 rows):**

| Repository | Overall | Code trust | Process trust | Verdict | Rank |
|---|---:|---:|---:|---|---:|
| react | 3.2 to 3.0 | 2.5 to 2.1 | 3.9 to 3.9 | Conditional to Conditional | 5 to 7 |
| vue | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | 11 to 11 |
| svelte | 3.1 to 3.1 | 2.9 to 2.9 | 3.3 to 3.3 | Conditional to Conditional | 6 to 5 |
| django | 3.2 to 3.2 | 2.6 to 2.6 | 3.8 to 3.8 | Conditional to Conditional | unranked to unranked |
| flask | 2.9 to 2.9 | 2.7 to 2.7 | 3.0 to 3.0 | Conditional to Conditional | 13 to 13 |
| fastapi | 3.1 to 3.1 | 3.0 to 3.0 | 3.2 to 3.2 | Conditional to Conditional | unranked to unranked |
| express | 3.0 to 3.0 | 2.8 to 2.8 | 3.2 to 3.2 | Conditional to Conditional | unranked to unranked |
| vite | 3.4 to 3.4 | 2.8 to 2.8 | 4.0 to 4.0 | Conditional to Conditional | 1 to 2 |
| esbuild | 2.5 to 2.5 | 2.6 to 2.6 | 2.4 to 2.4 | Conditional to Conditional | 15 to 15 |
| biomejs | 3.0 to 3.0 | 2.9 to 2.9 | 3.0 to 3.0 | Conditional to Conditional | 8 to 8 |
| requests | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | 9 to 9 |
| pydantic | 3.2 to 3.2 | 2.9 to 2.9 | 3.5 to 3.5 | Conditional to Conditional | 4 to 4 |
| axios | 3.3 to 3.3 | 2.6 to 2.6 | 3.9 to 3.9 | Conditional to Conditional | 3 to 3 |
| zod | 3.2 to 3.2 | 3.1 to 3.1 | 3.2 to 3.2 | Conditional to Conditional | 7 to 6 |
| scorecard | 2.9 to 2.9 | 2.2 to 2.2 | 3.6 to 3.6 | Conditional to Conditional | 10 to 10 |
| ripgrep | 2.1 to 2.1 | 2.1 to 2.1 | 2.0 to 2.0 | At risk to At risk | 16 to 16 |
| guava | 1.9 to 1.9 | 1.5 to 1.6 | 2.2 to 2.2 | At risk to At risk | unranked to unranked |
| cobra | 2.5 to 2.5 | 2.6 to 2.6 | 2.3 to 2.3 | Conditional to Conditional | unranked to unranked |
| sinatra | 2.4 to 2.4 | 2.0 to 2.0 | 2.8 to 2.8 | At risk to At risk | unranked to unranked |
| automapper | 2.2 to 2.2 | 2.0 to 2.0 | 2.3 to 2.3 | At risk to At risk | unranked to unranked |
| fmt | 2.6 to 2.6 | 2.0 to 2.0 | 3.2 to 3.2 | Conditional to Conditional | 14 to 14 |
| carddemo | scoreless to scoreless | scoreless to scoreless | scoreless to scoreless | Insufficient source to Insufficient source | insufficient to insufficient |
| alfred | 3.2 to 3.5 | 2.4 to 3.0 | 4.0 to 4.0 | Conditional to Verified | 2 to 1 |
| cejel | 2.8 to 2.8 | 2.3 to 2.3 | 3.2 to 3.2 | Conditional to Conditional | 12 to 12 |

## witan-rubric-v9-2026-07-22

**What changed.** V9 is the failure-derived remediation from the immutable free-core v32
NO-GO. A1 now requires the same configured-runner premise its no-coverage proposition claims,
and it never infers a missing-test finding from a coverage artifact alone. Scheduled-health
recognition covers common non-npm test commands, while claim packets carry a bounded excerpt for
each conjunct from the finding's own file. A2 excludes generated, vendored, test, fixture, and
example paths from current and historical production-secret claims; qualified environment
templates such as `.env.production.example` are templates; and non-secret environment-file
hygiene remains visible without forcing the whole criterion into warning.

Headline scoring now requires at least 80% of source-shaped files to belong to a published Cejel
source family when a competing unread language exists. Native web component/template formats and
non-source translations, certificates, snapshots, and data artifacts are classified explicitly so
the stricter boundary does not turn mature public projects into false abstentions. Blind abstention
packets sample authored production source across extension families and start excerpts at
substantive code rather than repeated license headers. Criterion states use evidence-derived
materiality floors for non-hollow tests, production readiness, PR outcomes, CI depth, audit depth,
dependency sanity, and explicit human/fail-closed privilege gates.

**Why.** The sealed v32 result passed recall but failed precision, FPR, criterion state-exactness,
and inappropriate-scoring gates. All 17 false positives for `CORE-A1-NO-COVERAGE-CONFIG` had zero
configured runner surfaces, while all 25 supported candidates had at least one. Five of six
committed-secret candidates were generated or fixture evidence. The criterion errors clustered at
repeatable materiality boundaries, and 16 repositories were scored when the blind packet did not
materially represent their source—principally because excerpts stopped in license headers or an
unread source family was substantial. These corrections are prospective; they do not reinterpret
v32 or claim calibration GO. V33 still requires fresh seeds, a fresh untouched cohort, blind
review, sealing, and the frozen GO estimator.

All 24 pinned corpus rows rescored with zero scan errors. No verdict band or rank changed.
CardDemo remains scoreless `insufficient_source`. React, Flask, Express, Vite, and Alfred gain small
score corrections from the evidence/state changes; every other headline score is unchanged.

**Full v8 to v9 delta (all 24 rows):**

| Repository | Overall | Code trust | Process trust | Verdict | Rank |
|---|---:|---:|---:|---|---:|
| react | 3.1 to 3.2 | 2.3 to 2.5 | 3.9 to 3.9 | Conditional to Conditional | 5 to 5 |
| vue | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | 11 to 11 |
| svelte | 3.1 to 3.1 | 2.9 to 2.9 | 3.3 to 3.3 | Conditional to Conditional | 6 to 6 |
| django | 3.2 to 3.2 | 2.6 to 2.6 | 3.8 to 3.8 | Conditional to Conditional | unranked to unranked |
| flask | 2.8 to 2.9 | 2.5 to 2.7 | 3.0 to 3.0 | Conditional to Conditional | 13 to 13 |
| fastapi | 3.1 to 3.1 | 3.0 to 3.0 | 3.2 to 3.2 | Conditional to Conditional | unranked to unranked |
| express | 2.9 to 3.0 | 2.8 to 2.8 | 3.0 to 3.2 | Conditional to Conditional | unranked to unranked |
| vite | 3.3 to 3.4 | 2.6 to 2.8 | 4.0 to 4.0 | Conditional to Conditional | 1 to 1 |
| esbuild | 2.5 to 2.5 | 2.6 to 2.6 | 2.4 to 2.4 | Conditional to Conditional | 15 to 15 |
| biomejs | 3.0 to 3.0 | 2.9 to 2.9 | 3.0 to 3.0 | Conditional to Conditional | 8 to 8 |
| requests | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | 9 to 9 |
| pydantic | 3.2 to 3.2 | 2.9 to 2.9 | 3.5 to 3.5 | Conditional to Conditional | 4 to 4 |
| axios | 3.3 to 3.3 | 2.6 to 2.6 | 3.9 to 3.9 | Conditional to Conditional | 3 to 3 |
| zod | 3.2 to 3.2 | 3.1 to 3.1 | 3.2 to 3.2 | Conditional to Conditional | 7 to 7 |
| scorecard | 2.9 to 2.9 | 2.2 to 2.2 | 3.6 to 3.6 | Conditional to Conditional | 10 to 10 |
| ripgrep | 2.1 to 2.1 | 2.1 to 2.1 | 2.0 to 2.0 | At risk to At risk | 16 to 16 |
| guava | 1.9 to 1.9 | 1.5 to 1.5 | 2.2 to 2.2 | At risk to At risk | unranked to unranked |
| cobra | 2.5 to 2.5 | 2.6 to 2.6 | 2.3 to 2.3 | Conditional to Conditional | unranked to unranked |
| sinatra | 2.4 to 2.4 | 2.0 to 2.0 | 2.8 to 2.8 | At risk to At risk | unranked to unranked |
| automapper | 2.2 to 2.2 | 2.0 to 2.0 | 2.3 to 2.3 | At risk to At risk | unranked to unranked |
| fmt | 2.6 to 2.6 | 2.0 to 2.0 | 3.2 to 3.2 | Conditional to Conditional | 14 to 14 |
| carddemo | scoreless to scoreless | scoreless to scoreless | scoreless to scoreless | Insufficient source to Insufficient source | insufficient to insufficient |
| alfred | 3.2 to 3.2 | 2.4 to 2.4 | 3.9 to 4.0 | Conditional to Conditional | 2 to 2 |
| cejel | 2.8 to 2.8 | 2.3 to 2.3 | 3.2 to 3.2 | Conditional to Conditional | 12 to 12 |

## witan-rubric-v8-2026-07-21

**What changed.** V8 activates the failure-derived detector and evidence-boundary corrections
staged after the immutable free-core v26 NO-GO. A1 recognizes lean tests in nested workspaces while
excluding generated, vendored, fixture, and example manifests from the production toolchain. A2
reports current and historical credential evidence independently, including a current-tree hygiene
warning for a committed non-template `.env` without a confirmed secret. A3 evaluates each multi-stage
Dockerfile's effective final stage, recognizes bounded Rack services, and requires a runtime command
rather than a generic entrypoint name. A4 applies app-runtime expectations only to strongly evidenced
packaged Electron/Tauri software. A5 accepts only content-authenticated reconciliation artifacts and
rejects generated-source claims. The same authored-production boundary governs the V8 control and
applicability premises used by blind calibration packets.

**Why.** Free-core v26 failed because decisive controls and criterion labels showed that the prior
detectors conflated workspace metadata with production evidence, collapsed current and historical
credential states, treated container build stages as deployed services, under-modeled packaged apps,
and accepted generic reconciliation filenames without authenticating their content. V8 corrects
those observed failure families before any v27 cohort is selected or scanned. It does not reinterpret
v26, weaken any GO gate, or claim calibration GO.

All 24 pinned corpus rows rescored with zero scan errors. No verdict band changed, and CardDemo
remains scoreless `insufficient_source`. FastAPI gains corrected A1 evidence but becomes unranked
because A5 now abstains instead of scoring an unauthenticated claim artifact, leaving only five of
eleven dimensions measured. The remaining rank movement follows the score corrections, FastAPI
leaving the ranked table, and Alfred's refreshed private transparency snapshot. That Alfred
snapshot advances from `b608b99` to the main-reachable V8 activation commit `fecc4d3`; its source
remains explicitly non-public. The published row was corrected from the activation branch's
pre-squash source commit to that merge commit. The table below therefore reports V7 directly to
the current V8 board. Alfred's headline Overall (3.2), Code trust (2.4), Process trust (3.9), and
verdict are unchanged by the correction; its common-dimension ranked score rises from 3.1 to 3.2
and B2 rises from 3.5 to 3.7 as the recent-PR merge ratio moves from 5/12 to 8/12 at the reachable
merge snapshot.

**Full v7 to v8 delta (all 24 rows):**

| Repository | Overall | Code trust | Process trust | Verdict | Rank |
|---|---:|---:|---:|---|---:|
| react | 3.2 to 3.1 | 2.4 to 2.3 | 3.9 to 3.9 | Conditional to Conditional | 4 to 5 |
| vue | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | 12 to 11 |
| svelte | 3.1 to 3.1 | 2.9 to 2.9 | 3.3 to 3.3 | Conditional to Conditional | 6 to 6 |
| django | 3.2 to 3.2 | 2.6 to 2.6 | 3.8 to 3.8 | Conditional to Conditional | unranked to unranked |
| flask | 2.8 to 2.8 | 2.6 to 2.5 | 3.0 to 3.0 | Conditional to Conditional | 14 to 13 |
| fastapi | 2.9 to 3.1 | 2.6 to 3.0 | 3.2 to 3.2 | Conditional to Conditional | 9 to unranked |
| express | 2.9 to 2.9 | 2.8 to 2.8 | 3.0 to 3.0 | Conditional to Conditional | unranked to unranked |
| vite | 3.3 to 3.3 | 2.6 to 2.6 | 4.0 to 4.0 | Conditional to Conditional | 2 to 1 |
| esbuild | 2.5 to 2.5 | 2.6 to 2.6 | 2.4 to 2.4 | Conditional to Conditional | 16 to 15 |
| biomejs | 3.0 to 3.0 | 2.9 to 2.9 | 3.0 to 3.0 | Conditional to Conditional | 8 to 8 |
| requests | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | 10 to 9 |
| pydantic | 3.2 to 3.2 | 2.9 to 2.9 | 3.5 to 3.5 | Conditional to Conditional | 3 to 4 |
| axios | 3.3 to 3.3 | 2.6 to 2.6 | 3.9 to 3.9 | Conditional to Conditional | 1 to 3 |
| zod | 3.2 to 3.2 | 3.1 to 3.1 | 3.2 to 3.2 | Conditional to Conditional | 7 to 7 |
| scorecard | 2.9 to 2.9 | 2.2 to 2.2 | 3.6 to 3.6 | Conditional to Conditional | 11 to 10 |
| ripgrep | 2.1 to 2.1 | 2.1 to 2.1 | 2.0 to 2.0 | At risk to At risk | 17 to 16 |
| guava | 1.9 to 1.9 | 1.5 to 1.5 | 2.2 to 2.2 | At risk to At risk | unranked to unranked |
| cobra | 2.5 to 2.5 | 2.6 to 2.6 | 2.3 to 2.3 | Conditional to Conditional | unranked to unranked |
| sinatra | 2.4 to 2.4 | 2.0 to 2.0 | 2.8 to 2.8 | At risk to At risk | unranked to unranked |
| automapper | 2.2 to 2.2 | 2.0 to 2.0 | 2.3 to 2.3 | At risk to At risk | unranked to unranked |
| fmt | 2.7 to 2.6 | 2.1 to 2.0 | 3.2 to 3.2 | Conditional to Conditional | 15 to 14 |
| carddemo | scoreless to scoreless | scoreless to scoreless | scoreless to scoreless | Insufficient source to Insufficient source | insufficient to insufficient |
| alfred | 3.1 to 3.2 | 2.3 to 2.4 | 3.9 to 3.9 | Conditional to Conditional | 5 to 2 |
| cejel | 2.8 to 2.8 | 2.3 to 2.3 | 3.2 to 3.2 | Conditional to Conditional | 13 to 12 |

## witan-rubric-v7-2026-07-21

**What changed.** V7 is the failure-derived free-core v26 implementation. Secret findings now
point to the exact matched line and expose only redacted value shape. Finding and control packets
for no-tests, no-coverage, no-CI/release-deploy, and no-lockfile propositions carry the same exact
tracked-inventory proof and applicability premises. Criterion packets publish unweighted raw
metric facts plus frozen label definitions without exposing scores, states, score thresholds, or
weights.

Repository evidence discovery also changes. Coverage files must contain coverage configuration;
Makefiles and CMake files must contain actual test targets before counting as runner configuration;
recognized source files under ecosystem-specific test directories count as tests. Nested deploy
targets count only outside tests, fixtures, examples, samples, and demos; a Dockerfile remains a
container-build signal, not release automation. B6 excludes test/fixture SQL rather than emitting a
logging-only finding, and A5 limits claims to root/product documentation or dedicated
claim-reconciliation artifacts. Cohesive Fortran, CUDA/HIP, and web-template/style trees are
recognized at explicitly unmodeled depth, while prospectively frozen size/ratio/remainder rules
abstain from generated/vendor-dominated and independent solution-catalog trees. CardDemo remains
scoreless and `insufficient_source`.

**Why.** Free-core v25 closed NO-GO. Its decisive error families and packet missingness showed that
reviewers could not verify absence propositions from positive excerpts, criterion labels lacked
the measured denominators, secret evidence could point at the wrong line, test and fixture paths
crossed production applicability boundaries, and structural source eligibility was incomplete.
These are detector and review-protocol corrections, not a retroactive v25 reinterpretation. Both
v25 waves are excluded from the future v26 cohort; v25 Wave 2 remains unreviewed and unlabeled.

All 24 sealed corpus rows rescored with zero scan errors. No verdict band changed. CardDemo remains
scoreless and unranked. Express becomes unranked because the corrected A5 scope removes an
unsupported measured dimension, leaving five of eleven dimensions measured; this is a coverage
classification change, not a score penalty. The other rank changes below follow the published
score/evidence corrections and Express leaving the ranked table. The Alfred transparency row also
advances from self snapshot `707b7b5` to the reachable v7 implementation snapshot `b608b99`.

**Full v6 to v7 delta (all 24 rows):**

| Repository | Overall | Code trust | Process trust | Verdict | Rank |
|---|---:|---:|---:|---|---:|
| react | 3.2 to 3.2 | 2.5 to 2.4 | 3.9 to 3.9 | Conditional to Conditional | 4 to 4 |
| vue | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | 11 to 12 |
| svelte | 3.1 to 3.1 | 2.9 to 2.9 | 3.3 to 3.3 | Conditional to Conditional | 5 to 6 |
| django | 3.2 to 3.2 | 2.6 to 2.6 | 3.8 to 3.8 | Conditional to Conditional | unranked to unranked |
| flask | 2.8 to 2.8 | 2.5 to 2.6 | 3.0 to 3.0 | Conditional to Conditional | 15 to 14 |
| fastapi | 2.9 to 2.9 | 2.5 to 2.6 | 3.2 to 3.2 | Conditional to Conditional | 14 to 9 |
| express | 2.8 to 2.9 | 2.6 to 2.8 | 3.0 to 3.0 | Conditional to Conditional | 13 to unranked |
| vite | 3.3 to 3.3 | 2.6 to 2.6 | 4.0 to 4.0 | Conditional to Conditional | 2 to 2 |
| esbuild | 2.6 to 2.5 | 2.7 to 2.6 | 2.4 to 2.4 | Conditional to Conditional | 17 to 16 |
| biomejs | 2.9 to 3.0 | 2.8 to 2.9 | 3.0 to 3.0 | Conditional to Conditional | 8 to 8 |
| requests | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | Conditional to Conditional | 9 to 10 |
| pydantic | 3.2 to 3.2 | 2.9 to 2.9 | 3.5 to 3.5 | Conditional to Conditional | 3 to 3 |
| axios | 3.3 to 3.3 | 2.6 to 2.6 | 3.9 to 3.9 | Conditional to Conditional | 1 to 1 |
| zod | 3.0 to 3.2 | 2.8 to 3.1 | 3.2 to 3.2 | Conditional to Conditional | 7 to 7 |
| scorecard | 3.0 to 2.9 | 2.3 to 2.2 | 3.6 to 3.6 | Conditional to Conditional | 10 to 11 |
| ripgrep | 2.2 to 2.1 | 2.4 to 2.1 | 2.0 to 2.0 | At risk to At risk | 18 to 17 |
| guava | 1.9 to 1.9 | 1.5 to 1.5 | 2.2 to 2.2 | At risk to At risk | unranked to unranked |
| cobra | 2.6 to 2.5 | 2.8 to 2.6 | 2.3 to 2.3 | Conditional to Conditional | unranked to unranked |
| sinatra | 2.4 to 2.4 | 2.0 to 2.0 | 2.8 to 2.8 | At risk to At risk | unranked to unranked |
| automapper | 1.9 to 2.2 | 1.5 to 2.0 | 2.3 to 2.3 | At risk to At risk | unranked to unranked |
| fmt | 2.7 to 2.7 | 2.2 to 2.1 | 3.2 to 3.2 | Conditional to Conditional | 16 to 15 |
| carddemo | scoreless to scoreless | scoreless to scoreless | scoreless to scoreless | Insufficient source to Insufficient source | insufficient to insufficient |
| alfred | 3.0 to 3.1 | 2.2 to 2.3 | 3.8 to 3.9 | Conditional to Conditional | 6 to 5 |
| cejel | 2.8 to 2.8 | 2.3 to 2.3 | 3.2 to 3.2 | Conditional to Conditional | 12 to 13 |

## witan-rubric-v6-2026-07-21

**What changed.** Cejel now recognizes AVA's root-level `test.js` and `test-*.js`
conventions as concrete JavaScript test files. Version 0.1.7 recognized AVA as a configured
runner but missed those filenames, producing a false missing-tests finding on
`sindresorhus/slugify` even though its root `test.js` was present.

**Why.** This was a detection gap in Cejel, not evidence about the repository. The correction
adds the convention to both A1 test-file discovery and the non-hollow-test classifier, with a
regression fixture that reproduces the real repository shape. The fix does not execute tests
or broaden the scanner beyond tracked source evidence.

No externally pinned corpus score, verdict, or rank moved. None of the 22 external pinned
entries uses the newly recognized filename shape as previously missing evidence, and the two
rubric-protocol golden fixtures are unchanged. The Alfred transparency row advanced from the
previous self snapshot to implementation commit `707b7b5`: unrelated intervening source changes
move its Overall **3.1 to 3.0**, Code trust **2.4 to 2.2**, and rank **5 to 6**. Svelte moves rank
**6 to 5** only because Alfred moves below it; Svelte's score and evidence are unchanged. The
public Cejel row remains pinned to the same public commit and is unchanged.

**Full v5 to v6 delta (all 24 rows):**

| Repository | Overall | Code trust | Process trust | A1 | Verdict | Rank |
|---|---:|---:|---:|---:|---|---:|
| react | 3.2 to 3.2 | 2.5 to 2.5 | 3.9 to 3.9 | 2.3 to 2.3 | Conditional to Conditional | 4 to 4 |
| vue | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | 2.5 to 2.5 | Conditional to Conditional | 11 to 11 |
| svelte | 3.1 to 3.1 | 2.9 to 2.9 | 3.3 to 3.3 | 2.6 to 2.6 | Conditional to Conditional | 6 to 5 |
| django | 3.2 to 3.2 | 2.6 to 2.6 | 3.8 to 3.8 | 2.8 to 2.8 | Conditional to Conditional | unranked to unranked |
| flask | 2.8 to 2.8 | 2.5 to 2.5 | 3.0 to 3.0 | 2.3 to 2.3 | Conditional to Conditional | 15 to 15 |
| fastapi | 2.9 to 2.9 | 2.5 to 2.5 | 3.2 to 3.2 | 2.0 to 2.0 | Conditional to Conditional | 14 to 14 |
| express | 2.8 to 2.8 | 2.6 to 2.6 | 3.0 to 3.0 | 2.3 to 2.3 | Conditional to Conditional | 13 to 13 |
| vite | 3.3 to 3.3 | 2.6 to 2.6 | 4.0 to 4.0 | 2.5 to 2.5 | Conditional to Conditional | 2 to 2 |
| esbuild | 2.6 to 2.6 | 2.7 to 2.7 | 2.4 to 2.4 | 2.5 to 2.5 | Conditional to Conditional | 17 to 17 |
| biomejs | 2.9 to 2.9 | 2.8 to 2.8 | 3.0 to 3.0 | 2.7 to 2.7 | Conditional to Conditional | 8 to 8 |
| requests | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | 2.5 to 2.5 | Conditional to Conditional | 9 to 9 |
| pydantic | 3.2 to 3.2 | 2.9 to 2.9 | 3.5 to 3.5 | 2.8 to 2.8 | Conditional to Conditional | 3 to 3 |
| axios | 3.3 to 3.3 | 2.6 to 2.6 | 3.9 to 3.9 | 2.8 to 2.8 | Conditional to Conditional | 1 to 1 |
| zod | 3.0 to 3.0 | 2.8 to 2.8 | 3.2 to 3.2 | 2.5 to 2.5 | Conditional to Conditional | 7 to 7 |
| scorecard | 3.0 to 3.0 | 2.3 to 2.3 | 3.6 to 3.6 | 2.4 to 2.4 | Conditional to Conditional | 10 to 10 |
| ripgrep | 2.2 to 2.2 | 2.4 to 2.4 | 2.0 to 2.0 | 1.9 to 1.9 | At risk to At risk | 18 to 18 |
| guava | 1.9 to 1.9 | 1.5 to 1.5 | 2.2 to 2.2 | 1.3 to 1.3 | At risk to At risk | unranked to unranked |
| cobra | 2.6 to 2.6 | 2.8 to 2.8 | 2.3 to 2.3 | 2.3 to 2.3 | Conditional to Conditional | unranked to unranked |
| sinatra | 2.4 to 2.4 | 2.0 to 2.0 | 2.8 to 2.8 | 1.8 to 1.8 | At risk to At risk | unranked to unranked |
| automapper | 1.9 to 1.9 | 1.5 to 1.5 | 2.3 to 2.3 | 0.3 to 0.3 | At risk to At risk | unranked to unranked |
| fmt | 2.7 to 2.7 | 2.2 to 2.2 | 3.2 to 3.2 | 2.8 to 2.8 | Conditional to Conditional | 16 to 16 |
| carddemo | scoreless to scoreless | scoreless to scoreless | scoreless to scoreless | 0.0 to 0.0 | Insufficient source to Insufficient source | insufficient to insufficient |
| alfred | **3.1 to 3.0** | **2.4 to 2.2** | 3.8 to 3.8 | 2.3 to 2.3 | Conditional to Conditional | **5 to 6** |
| cejel | 2.8 to 2.8 | 2.3 to 2.3 | 3.2 to 3.2 | 2.0 to 2.0 | Conditional to Conditional | 12 to 12 |

## witan-rubric-v5-2026-07-18

**What changed.** Git-history evidence is now read only from commits reachable from the
checked-out `HEAD`. Previous versions used `--all`, so unrelated local branches and
remote-tracking refs could alter A2 evidence, measured coverage, and the score of the same
pinned source commit. V5 binds the history scan to the immutable revision being certified.

**Why.** The required public-path reproduction job caught the same pinned Alfred/Cejel
snapshots producing different evidence in a developer worktree and a clean CI clone. The
clone's extra refs exposed a historical `.env` path that the generation environment did not
see. That was ambient clone state, not evidence for a different source snapshot. A regression
test now adds credential history on a non-HEAD branch and proves it cannot affect A2.

All 21 externally pinned rows are unchanged. Alfred's score is also unchanged, although its
complete evidence set is now reproducible. The Cejel self row gains the HEAD-ancestor history
signal that clean-clone reproduction had already exposed: A2 moves **0.0 to 3.2**, Code trust
**2.5 to 2.7**, and Overall **3.3 to 3.4**. It remains low-coverage and unranked; no ranked
position, verdict, or external score moves. The self snapshot moves from `d6248edd47f6` to
`25627e00c6eb`, the clean v5 implementation commit; external source pins do not move.

**Full v4 to v5 delta (all 24 rows):**

| Repository | Overall | Code trust | Process trust | A2 | Verdict | Rank |
|---|---:|---:|---:|---:|---|---:|
| react | 3.2 to 3.2 | 2.5 to 2.5 | 3.9 to 3.9 | 2.4 to 2.4 | Conditional to Conditional | 4 to 4 |
| vue | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | 0.0 to 0.0 | Conditional to Conditional | 11 to 11 |
| svelte | 3.1 to 3.1 | 2.9 to 2.9 | 3.3 to 3.3 | 3.6 to 3.6 | Conditional to Conditional | 5 to 5 |
| django | 3.2 to 3.2 | 2.6 to 2.6 | 3.8 to 3.8 | 2.8 to 2.8 | Conditional to Conditional | unranked to unranked |
| flask | 2.8 to 2.8 | 2.5 to 2.5 | 3.0 to 3.0 | 2.4 to 2.4 | Conditional to Conditional | 14 to 14 |
| fastapi | 2.9 to 2.9 | 2.5 to 2.5 | 3.2 to 3.2 | 0.0 to 0.0 | Conditional to Conditional | 13 to 13 |
| express | 2.8 to 2.8 | 2.6 to 2.6 | 3.0 to 3.0 | 0.0 to 0.0 | Conditional to Conditional | 12 to 12 |
| vite | 3.3 to 3.3 | 2.6 to 2.6 | 4.0 to 4.0 | 2.4 to 2.4 | Conditional to Conditional | 2 to 2 |
| esbuild | 2.6 to 2.6 | 2.7 to 2.7 | 2.4 to 2.4 | 0.0 to 0.0 | Conditional to Conditional | 16 to 16 |
| biomejs | 2.9 to 2.9 | 2.8 to 2.8 | 3.0 to 3.0 | 3.2 to 3.2 | Conditional to Conditional | 8 to 8 |
| requests | 2.9 to 2.9 | 2.4 to 2.4 | 3.4 to 3.4 | 0.0 to 0.0 | Conditional to Conditional | 9 to 9 |
| pydantic | 3.2 to 3.2 | 2.9 to 2.9 | 3.5 to 3.5 | 0.0 to 0.0 | Conditional to Conditional | 3 to 3 |
| axios | 3.3 to 3.3 | 2.6 to 2.6 | 3.9 to 3.9 | 3.6 to 3.6 | Conditional to Conditional | 1 to 1 |
| zod | 3.0 to 3.0 | 2.8 to 2.8 | 3.2 to 3.2 | 3.6 to 3.6 | Conditional to Conditional | 7 to 7 |
| scorecard | 3.0 to 3.0 | 2.3 to 2.3 | 3.6 to 3.6 | 0.0 to 0.0 | Conditional to Conditional | 10 to 10 |
| ripgrep | 2.2 to 2.2 | 2.4 to 2.4 | 2.0 to 2.0 | 0.0 to 0.0 | At risk to At risk | 17 to 17 |
| guava | 1.9 to 1.9 | 1.5 to 1.5 | 2.2 to 2.2 | 0.0 to 0.0 | At risk to At risk | unranked to unranked |
| cobra | 2.6 to 2.6 | 2.8 to 2.8 | 2.3 to 2.3 | 0.0 to 0.0 | Conditional to Conditional | unranked to unranked |
| sinatra | 2.4 to 2.4 | 2.0 to 2.0 | 2.8 to 2.8 | 0.0 to 0.0 | At risk to At risk | unranked to unranked |
| automapper | 1.9 to 1.9 | 1.5 to 1.5 | 2.3 to 2.3 | 0.0 to 0.0 | At risk to At risk | unranked to unranked |
| fmt | 2.7 to 2.7 | 2.2 to 2.2 | 3.2 to 3.2 | 0.0 to 0.0 | Conditional to Conditional | 15 to 15 |
| carddemo | scoreless to scoreless | scoreless to scoreless | scoreless to scoreless | 0.0 to 0.0 | Insufficient source to Insufficient source | insufficient to insufficient |
| alfred | 3.0 to 3.0 | 2.4 to 2.4 | 3.6 to 3.6 | 2.4 to 2.4 | Conditional to Conditional | 6 to 6 |
| cejel | **3.3 to 3.4** | **2.5 to 2.7** | 4.0 to 4.0 | **0.0 to 3.2** | Conditional to Conditional | unranked to unranked |

No external score, verdict, evidence-derived rank, or source pin moved. No ranked row moved.

## witan-rubric-v4-2026-07-18

**What changed.** Repository evidence discovery now accepts only tracked regular files. It
does not follow tracked symlinks, because a symlink target can escape the immutable checkout
and make both evidence and scores depend on ambient host files. The scorer still records the
symlink in Git history, but never reads its target as repository evidence.

**Why.** The pinned Zod snapshot has a root `README.md` symlink. V3 followed that link while
also discovering the target `packages/docs/README.md`, which counted one claim source twice
and credited depth that did not exist. V4 reads only the regular target file. Zod A5 falls
from **2.2 to 2.0**; its rounded Code trust, Overall, verdict, and rank do not move. No other
externally pinned repository changes score, verdict, or rank.

The same regeneration moved the two self rows from source snapshot `75fa69511494` to the
clean v4 prerequisite commit recorded in their reports. Those are disclosed as a separate
corpus-pin act, not attributed to the symlink rubric change: Alfred falls **3.1 to 3.0** and
rank 5 to 6; Cejel falls **3.4 to 3.3** and remains unranked for low coverage. Svelte moves
rank 6 to 5 only because Alfred moves below it. CardDemo remains scoreless with
`insufficient_source`.

**Full v3→v4 delta (all 24 rows; external source pins unchanged):**

| Repository | Overall | Code trust | Process trust | A5 | Verdict | Rank |
|---|---:|---:|---:|---:|---|---:|
| react | 3.2 → 3.2 | 2.5 → 2.5 | 3.9 → 3.9 | 2.2 → 2.2 | Conditional → Conditional | 4 → 4 |
| vue | 2.9 → 2.9 | 2.4 → 2.4 | 3.4 → 3.4 | 2.2 → 2.2 | Conditional → Conditional | 11 → 11 |
| svelte | 3.1 → 3.1 | 2.9 → 2.9 | 3.3 → 3.3 | 2.2 → 2.2 | Conditional → Conditional | 6 → 5 |
| django | 3.2 → 3.2 | 2.6 → 2.6 | 3.8 → 3.8 | 0.0 → 0.0 | Conditional → Conditional | unranked → unranked |
| flask | 2.8 → 2.8 | 2.5 → 2.5 | 3.0 → 3.0 | 2.2 → 2.2 | Conditional → Conditional | 14 → 14 |
| fastapi | 2.9 → 2.9 | 2.5 → 2.5 | 3.2 → 3.2 | 2.0 → 2.0 | Conditional → Conditional | 13 → 13 |
| express | 2.8 → 2.8 | 2.6 → 2.6 | 3.0 → 3.0 | 2.0 → 2.0 | Conditional → Conditional | 12 → 12 |
| vite | 3.3 → 3.3 | 2.6 → 2.6 | 4.0 → 4.0 | 2.7 → 2.7 | Conditional → Conditional | 2 → 2 |
| esbuild | 2.6 → 2.6 | 2.7 → 2.7 | 2.4 → 2.4 | 2.4 → 2.4 | Conditional → Conditional | 16 → 16 |
| biomejs | 2.9 → 2.9 | 2.8 → 2.8 | 3.0 → 3.0 | 2.0 → 2.0 | Conditional → Conditional | 8 → 8 |
| requests | 2.9 → 2.9 | 2.4 → 2.4 | 3.4 → 3.4 | 2.2 → 2.2 | Conditional → Conditional | 9 → 9 |
| pydantic | 3.2 → 3.2 | 2.9 → 2.9 | 3.5 → 3.5 | 2.4 → 2.4 | Conditional → Conditional | 3 → 3 |
| axios | 3.3 → 3.3 | 2.6 → 2.6 | 3.9 → 3.9 | 2.4 → 2.4 | Conditional → Conditional | 1 → 1 |
| zod | 3.0 → 3.0 | 2.8 → 2.8 | 3.2 → 3.2 | **2.2 → 2.0** | Conditional → Conditional | 7 → 7 |
| scorecard | 3.0 → 3.0 | 2.3 → 2.3 | 3.6 → 3.6 | 2.6 → 2.6 | Conditional → Conditional | 10 → 10 |
| ripgrep | 2.2 → 2.2 | 2.4 → 2.4 | 2.0 → 2.0 | 2.2 → 2.2 | At risk → At risk | 17 → 17 |
| guava | 1.9 → 1.9 | 1.5 → 1.5 | 2.2 → 2.2 | 2.2 → 2.2 | At risk → At risk | unranked → unranked |
| cobra | 2.6 → 2.6 | 2.8 → 2.8 | 2.3 → 2.3 | 0.0 → 0.0 | Conditional → Conditional | unranked → unranked |
| sinatra | 2.4 → 2.4 | 2.0 → 2.0 | 2.8 → 2.8 | 2.2 → 2.2 | At risk → At risk | unranked → unranked |
| automapper | 1.9 → 1.9 | 1.5 → 1.5 | 2.3 → 2.3 | 1.4 → 1.4 | At risk → At risk | unranked → unranked |
| fmt | 2.7 → 2.7 | 2.2 → 2.2 | 3.2 → 3.2 | 2.2 → 2.2 | Conditional → Conditional | 15 → 15 |
| carddemo | scoreless → scoreless | scoreless → scoreless | scoreless → scoreless | 0.0 → 0.0 | Insufficient source → Insufficient source | insufficient → insufficient |
| alfred | **3.1 → 3.0** | 2.4 → 2.4 | **3.8 → 3.6** | 2.4 → 2.4 | Conditional → Conditional | **5 → 6** |
| cejel | **3.4 → 3.3** | **2.7 → 2.5** | 4.0 → 4.0 | 2.2 → 2.2 | Conditional → Conditional | unranked → unranked |

No external source pin moved. Apart from Zod's A5 correction, no externally pinned score,
verdict, or rank moved. The self-source movement and its induced Svelte rank change are
identified separately above.

## witan-rubric-v3-2026-07-13

**What changed.** The leaderboard no longer has a privileged scoring route for internal
rows. The public CLI, batch scanner, and board generator now call one sealed public scorer;
the required board guard re-scores **every** corpus row through that function and compares
score, criterion status, verdict, measured coverage, and the complete evidence-pointer set
with the published report. This is a structural equivalence check, not a blacklist of known
collector names: adding any differently named board-only input changes the claims and makes
the required check RED.

Every external corpus entry now pins a 40-character source commit. Re-scoring at the same
pins is a rubric change and publishes the delta below. Moving a pin is a separate corpus
change that must be declared as such; upstream default-branch movement can no longer masquerade
as a rubric effect. Alfred and Cejel are likewise reproduced from the exact local commit
recorded in their published reports.

The repository scanner also states its B1/B5 behavior precisely: it evaluates neither
dimension for any repository, including Alfred. Both are always `not_applicable` for this
input type. They remain part of the wider rubric for
structured substrate evidence, and the board excludes them fail-closed if it encounters a
legacy or separately produced structured report.

**Why.** The previous board generator could append private, internal-only collectors after
the public scan. A collector-name blacklist asserted that known private inputs were absent,
but could not prove the published row was obtainable from the public product. Removing that
second path exposes the honest Alfred result: Code trust falls from **2.5 to 2.4**, driven by
A5 falling from **2.9 to 2.4**. The headline remains 3.1 because process evidence moves from
3.6 to 3.7 when B1/B5 stop contributing internal-only scores. The lower Code number is the
point of this release, not an artifact to explain away.

**Corpus-wide v2→v3 delta (all 17 repositories, same pinned source snapshots):**

| Repository | Overall | Code trust | Process trust | A5 | Verdict | Rank |
|---|---:|---:|---:|---:|---|---:|
| react | 3.2 → 3.2 | 2.5 → 2.5 | 3.9 → 3.9 | 2.2 → 2.2 | Conditional → Conditional | 4 → 4 |
| vue | 2.9 → 2.9 | 2.4 → 2.4 | 3.4 → 3.4 | 2.2 → 2.2 | Conditional → Conditional | 11 → 11 |
| svelte | 3.1 → 3.1 | 2.9 → 2.9 | 3.3 → 3.3 | 2.2 → 2.2 | Conditional → Conditional | 6 → 6 |
| django | 3.2 → 3.2 | 2.6 → 2.6 | 3.8 → 3.8 | 0.0 → 0.0 | Conditional → Conditional | unranked → unranked |
| flask | 2.8 → 2.8 | 2.5 → 2.5 | 3.0 → 3.0 | 2.2 → 2.2 | Conditional → Conditional | 14 → 14 |
| fastapi | 2.9 → 2.9 | 2.5 → 2.5 | 3.2 → 3.2 | 2.0 → 2.0 | Conditional → Conditional | 13 → 13 |
| express | 2.8 → 2.8 | 2.6 → 2.6 | 3.0 → 3.0 | 2.0 → 2.0 | Conditional → Conditional | 12 → 12 |
| vite | 3.3 → 3.3 | 2.6 → 2.6 | 4.0 → 4.0 | 2.7 → 2.7 | Conditional → Conditional | 2 → 2 |
| esbuild | 2.6 → 2.6 | 2.7 → 2.7 | 2.4 → 2.4 | 2.4 → 2.4 | Conditional → Conditional | 15 → 15 |
| biomejs | 2.9 → 2.9 | 2.8 → 2.8 | 3.0 → 3.0 | 2.0 → 2.0 | Conditional → Conditional | 8 → 8 |
| requests | 2.9 → 2.9 | 2.4 → 2.4 | 3.4 → 3.4 | 2.2 → 2.2 | Conditional → Conditional | 9 → 9 |
| pydantic | 3.2 → 3.2 | 2.9 → 2.9 | 3.5 → 3.5 | 2.4 → 2.4 | Conditional → Conditional | 3 → 3 |
| axios | 3.3 → 3.3 | 2.6 → 2.6 | 3.9 → 3.9 | 2.4 → 2.4 | Conditional → Conditional | 1 → 1 |
| zod | 3.0 → 3.0 | 2.8 → 2.8 | 3.2 → 3.2 | 2.2 → 2.2 | Conditional → Conditional | 7 → 7 |
| scorecard | 3.0 → 3.0 | 2.3 → 2.3 | 3.6 → 3.6 | 2.6 → 2.6 | Conditional → Conditional | 10 → 10 |
| alfred (private) | 3.1 → 3.1 | **2.5 → 2.4** | 3.6 → 3.7 | **2.9 → 2.4** | Conditional → Conditional | 5 → 5 |
| cejel (private) | 3.4 → 3.4 | 2.7 → 2.7 | 4.0 → 4.0 | 2.2 → 2.2 | Conditional → Conditional | unranked → unranked |

**No external repository's score, verdict, evidence-derived rank, or A5 result moved.**
The only score changes are Alfred's disclosed correction above. The corpus pins are the
source commits already recorded by the v2 reports, so this table isolates the rubric/public-
path change from upstream repository movement.

**Separate corpus act composed in the same release (17 → 22 repositories).** The language-
calibration work adds one pinned, healthy repository in each of five ecosystems. These rows
did not exist in the v2 corpus, so `new` is the honest before-state; their low results expose
documented B3 CI-depth and Maven A4 calibration gaps rather than being hidden or normalized.

| Repository | Overall | Code trust | Process trust | A5 | Verdict | Rank |
|---|---:|---:|---:|---:|---|---:|
| ripgrep | new → 2.2 | new → 2.4 | new → 2.0 | new → 2.2 | new → At risk | new → 16 |
| guava | new → 1.9 | new → 1.5 | new → 2.2 | new → 2.2 | new → At risk | new → unranked |
| cobra | new → 2.6 | new → 2.8 | new → 2.3 | new → 0.0 | new → Conditional | new → unranked |
| sinatra | new → 2.4 | new → 2.0 | new → 2.8 | new → 2.2 | new → At risk | new → unranked |
| automapper | new → 1.9 | new → 1.5 | new → 2.3 | new → 1.4 | new → At risk | new → unranked |

**Further corpus-only addition (22 → 23 repositories, 2026-07-15, #488).** One dedicated
C++ reference row, the same "widen ecosystem coverage" act as the five rows above, composed
later in the same v3 release rather than in the original batch. No rubric behavior changed;
`new` is the honest before-state for this row alone.

| Repository | Overall | Code trust | Process trust | A5 | Verdict | Rank |
|---|---:|---:|---:|---:|---|---:|
| fmt | new → 2.7 | new → 2.2 | new → 3.2 | new → 2.2 | new → Conditional | new → 15 |

**No repository's score, verdict, or A5 result moved. Two ranks did**, mechanically and only
because a new row sorted above them: **esbuild 15 → 16, ripgrep 16 → 17.** A rank is a position
in a list, not a property of a repository — adding a row necessarily moves the rows beneath it.
Nothing was re-scored to produce that shift.

**Archetype classification: dominance, not presence (2026-07-15).** A behavior change, published
here because it changes which repositories Cejel is willing to score at all. `classifyRepoArchetype`
previously short-circuited to `source` when **any** recognised-extension file existed
(`sourceFileCount > 0`). One recognised file in a thousand was enough. The rule is now a ratio:
recognised source must reach `SOURCE_DOMINANCE_RATIO_THRESHOLD` (0.2) of tracked files, or the
repository is `unrecognised_ecosystem` and gets no score, no rank, and no verdict.

**Why.** The previous rule was correct at the ratios it was tested at and catastrophic below them.
A 99%-COBOL mainframe repository carrying nine incidental `.sh` deploy scripts — 2.7% of its
tracked files, 3.6% of its source-shaped ones — classified as `source`, was scored on those nine
files, and drew a confident **0.0 / Unverified** on a healthy codebase. Every real legacy
repository has a deploy script, so the abstention path was unreachable for essentially all of them
while every test passed. The threshold was calibrated against a ratio golden set — eight cases
spanning the ratio space, each with an expected outcome recorded and committed **before** the
threshold number was chosen — and the choice is insensitive within a wide band: 15%, 20% or 25%
all abstain this repository and all preserve a 50/50 mixed-language tree as `source`. The number
was not reverse-engineered from the repository that exposed the bug.

**No existing corpus row changed archetype, score, verdict, or rank.** Every scored repository's
recognised source is dominant by a wide margin; the 0.2 threshold is nowhere near any of them. The
change is visible only in what Cejel now declines to score.

**Corpus addition composed with it (23 → 24 repositories).** The first repository on this board
that Cejel refuses to rate. It is published, not omitted.

| Repository | Overall | Code trust | Process trust | A5 | Verdict | Rank |
|---|---:|---:|---:|---:|---|---:|
| carddemo | new → unrated | new → unrated | new → unrated | new → unrated | new → Insufficient source | new → unranked |

`unrated` is the honest before/after state: there is no score to report, and a `0.0` here would be
a claim about AWS's COBOL that we have not earned. The row's published reason names the extensions
found (`.cpy`, `.jcl`, `.cbl`, `.bms`, `.ps`, `.ctl`) and the measured ratio (9 of 329 tracked
files, 2.7%) rather than a bare verdict.

## Board presentation correction — 2026-07-12

No rubric version changed and no repository was re-scored. The board's public
"Overall" column now prints the same own-certificate overall score shown in each
repository's certificate/report, instead of a comparative-ranking-only value with the
same label. Four repositories' displayed headline numbers moved by 0.1; the underlying
reports, verdicts, and ranking basis did not change.

## witan-rubric-v2-2026-07-12

**What changed.** A1's scheduled-product-health-workflow sub-signal — previously a literal
check for the filename of this repository's own internal QA workflow (a private-repo path,
withheld here per the redaction policy below) — is now detected by **shape**: a CI workflow
with a `schedule:`/`cron:` trigger that runs the verification suite. Our own internal nightly
QA workflow is one recognized instance of that shape, not its definition; a differently-named
nightly workflow with the same shape is detected identically, and a workflow merely sharing
the same filename without the shape (no schedule trigger, no test-run command) is no longer
flagged at all.

A workflow matching the shape is then classified on whether its results are durably
published (a public pages deploy, a commit back to the repo, a PR/issue comment) or handed
only to an ephemeral, access-gated CI artifact (`actions/upload-artifact` with no other
publish step). Only the latter earns a warning; a repository with no scheduled health
workflow is `not_applicable` (nothing to rate), and a repository whose workflow's
publication status cannot be determined from a static file-tree read is `insufficient_data`
— never a warning.

**Why.** The public OSS rubric hardcoding our own internal agent's filename as a detector
constant was a home-field bias: inert for every external repository by construction, and a
free shot to hand a critic in week one (see `cejel-process-rubric-homefield-bias` in
project memory). Generalizing it to the concept it actually measures is the fix; this
changelog — and the Guard 1 regression test that enforces it going forward — is what makes
future rubric edits on a public board a public, versioned, delta-reported act instead of a
silent re-score of someone else's reputation.

**Corpus-wide before/after delta (all 17 repositories, regenerated 2026-07-12 in
goal_cejel_generalize_homefield_rule_and_rescore_protocol_2026-07-12):**

| Repository | Overall before | Overall after | Verdict before | Verdict after | Rank change | A1 finding |
|---|---|---|---|---|---|---|
| react | 3.2 | 3.2 | Conditional | Conditional | none | Same score/status (2.3 warning); the pre-existing synthetic "no single finding drove this" placeholder is replaced by a real, specific finding — react's `.github/workflows/devtools_regression_tests.yml` (schedule-triggered, `actions/upload-artifact`-only) is now the named cause. |
| vue | 2.9 | 2.9 | Conditional | Conditional | none | unchanged |
| svelte | 3.1 | 3.1 | Conditional | Conditional | none | unchanged |
| django | 3.2 | 3.2 | Conditional | Conditional | none | unchanged |
| flask | 2.8 | 2.8 | Conditional | Conditional | none | unchanged |
| fastapi | 2.9 | 2.9 | Conditional | Conditional | none | unchanged |
| express | 2.8 | 2.8 | Conditional | Conditional | none | unchanged |
| vite | 3.3 | 3.3 | Conditional | Conditional | none | unchanged |
| esbuild | 2.6 | 2.6 | Conditional | Conditional | none | unchanged |
| biomejs | 2.9 | 2.9 | Conditional | Conditional | none | unchanged |
| requests | 2.9 | 2.9 | Conditional | Conditional | none | unchanged |
| pydantic | 3.2 | 3.2 | Conditional | Conditional | none | unchanged |
| axios | 3.3 | 3.3 | Conditional | Conditional | none | unchanged |
| zod | 3.0 | 3.0 | Conditional | Conditional | none | unchanged |
| scorecard | 3.0 | 3.0 | Conditional | Conditional | none | unchanged |
| alfred (private) | 3.1 | 3.1 | Conditional | Conditional | none | Same warning, now worded generically: "results are handed only to an ephemeral, access-gated CI artifact" instead of naming an internal component. A1's sub-score moved 2.2 -> 2.3 from ordinary repo growth between the two scan commits (more test files at HEAD), not from the rubric change — see A1's `test_to_source_ratio`/`non_hollow_test_share` metric inputs in the evidence report. |
| cejel (private) | 3.4 | 3.4 | Conditional | Conditional | none | unchanged |

**Erratum — 2026-08-23 (disclosure redaction):** The internal row above was edited to replace a
closed internal product codename with the generic phrase "an internal component." This is a
disclosure-only correction: it changes no score, verdict, rank, metric input, or rubric behavior.
The original published wording remains in immutable Git history; Cejel does not rewrite history
because certificates and attestations pin commits.

**No external repository's score, verdict, or rank moved.** One external repository
(react) gained a more specific, correct finding for an already-existing warning at an
unchanged score and status — not a new penalty. No repository gained a new warning or
critical finding it did not already have. Alfred (internal) kept its own honest warning
(Guard 4), reworded to the generalized concept.

## witan-rubric-v1-2026-06-24

Predates this changelog. Introduced metric-based scoring (continuous, weighted per-criterion
metrics replacing v0's presence/absence scoring) — see this package's `src/witan/scoring.ts`'s
`usesMetricScoring` and the golden-set calibration work done in the source monorepo at the
time. No corpus-wide delta was recorded for this version; the leaderboard did not yet exist
at the time of this bump.
