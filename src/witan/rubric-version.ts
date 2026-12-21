// The Quant evidence-contract v1 freeze byte-pins the shared generic schema barrel, so the
// v9 named constant cannot be added to that barrel without invalidating an unrelated frozen
// commercial artifact. Keep the historical identifier local to the free-core implementation;
// unlike the mutable WITAN_RUBRIC_VERSION alias, this remains stable when v10 becomes current.
export const WITAN_RUBRIC_VERSION_V9 = 'witan-rubric-v9-2026-07-22';

// V10 remains explicit as a historical/prospective identifier; the mutable public default is
// promoted independently only after an authenticated untouched holdout clears every gate.
export const WITAN_RUBRIC_VERSION_V10 = 'witan-rubric-v10-2026-07-23';

// Prospective free-core v39 rubric. The public default was unchanged until an authenticated
// untouched holdout cleared every preregistered gate.
export const WITAN_RUBRIC_VERSION_V11 = 'witan-rubric-v11-2026-07-23';

// Prospective free-core v41 rubric. V12 inherits v11 detector/scoring behavior and adds only
// failure-derived review-control integrity changes.
export const WITAN_RUBRIC_VERSION_V12 = 'witan-rubric-v12-2026-07-23';

// Prospective free-core v43 rubric. V13 inherits v12 finding and criterion behavior, then adds
// only the failure-derived source-representativeness closure.
export const WITAN_RUBRIC_VERSION_V13 = 'witan-rubric-v13-2026-07-23';

// Prospective free-core v45 rubric. V14 inherits v13 detector/scoring behavior and adds only
// the failure-derived semantic/path-role source-representativeness closure.
export const WITAN_RUBRIC_VERSION_V14 = 'witan-rubric-v14-2026-07-23';

// Prospective free-core v47 rubric. V15 inherits v14 criterion and abstention behavior, then
// adds only the failure-derived finding-precision and control-evidence integrity closure.
export const WITAN_RUBRIC_VERSION_V15 = 'witan-rubric-v15-2026-07-24';

// Prospective free-core v48 rubric. V16 inherits the complete v15 detector and classifier
// closure, then adds only the failure-derived zero-measurement abstention.
export const WITAN_RUBRIC_VERSION_V16 = 'witan-rubric-v16-2026-07-24';

// Free-core v50 rubric. V17 inherits the complete v16 detector/scoring closure, then adds only
// the failure-derived reviewable-source proof, authenticated A1 absence measurement, and
// narrowly bounded post-signal structural rescue. It is the public default after the v50
// untouched holdout cleared every preregistered gate.
// Operator ruling of 2 Nov 2026 (ADR-0001; goal_cejel_v17_unread_history_no_verdict_2026-11-02):
// v17 now withholds the composite and the verdict when Cejel could not read the commit history,
// as v27 has since the ruling of 1 Nov. A shallow clone, a checkout whose history depth neither git
// nor the .git files settle, and a directory that is not a git repository each abstain (verdict
// insufficient_source, labelled "Unrated: shallow clone", "Unrated: history depth unknown" or
// "Unrated: no git history"), with the instruction to fetch the history; each criterion is still
// read and shown, and A2 abstains there unless a confirmed critical finding stands on what was
// read. v17's weights, bands, criteria and calibration are untouched, and a complete clone is
// scored exactly as before, byte for byte: v17 was calibrated on full-history clones. #517-#520
// stay v27-only.
export const WITAN_RUBRIC_VERSION_V17 = 'witan-rubric-v17-2026-07-24';

// Prospective free-core v51 rubric. V18 inherits the complete, holdout-calibrated v17
// detector/scoring closure and changes only D7 multi-tenancy evidence: positive isolation
// credit is derived from each repository's own CREATE POLICY USING/WITH CHECK clauses.
// The shared/public default remains v17 until a fresh authenticated untouched holdout clears
// every gate; callers must opt in explicitly.
export const WITAN_RUBRIC_VERSION_V18 = 'witan-rubric-v18-prospective-2026-07-25';

// Prospective B4 determinism correction. V19 inherits v18 and changes only audit-freshness
// year selection: the scanned HEAD commit's committer year replaces scan wall clock. It remains
// explicit-only until a separately preregistered authenticated untouched holdout permits default
// promotion.
export const WITAN_RUBRIC_VERSION_V19 = 'witan-rubric-v19-prospective-2026-08-09';

// Prospective A3 explicit-gap closure. V20 inherits v19 detector/scoring behavior and adds
// only narrowly worded, path-anchored findings for directly observable production-readiness
// omissions. The public default remains v17; callers must opt in explicitly.
export const WITAN_RUBRIC_VERSION_V20 = 'witan-rubric-v20-prospective-2026-08-10';

// Prospective B6 executed-escalation closure. V21 inherits v20 and adds only bounded
// recognition of administrative SQL contained in authored migration files or executed by
// direct database-driver string literals. The public default remains v17.
export const WITAN_RUBRIC_VERSION_V21 = 'witan-rubric-v21-prospective-2026-08-10';

// Prospective A3 package-start entrypoint closure. V22 inherits v21 and adds only bounded
// recognition of direct Node HTTP entrypoints whose authored file is named by a simple root
// package start command. The public default remains v17.
export const WITAN_RUBRIC_VERSION_V22 = 'witan-rubric-v22-prospective-2026-08-10';

// Prospective free-core v23 rubric. V23 inherits v22 detector/scoring behavior and adds four
// v23-specific mechanisms, gated in src/witan/repo-signals.ts on WITAN_RUBRIC_VERSION_V23 alone
// (not part of the v18-v22 inheritance chains): (1) bounded recognition of coverage-capable
// test-runner flags on commands reachable from a test entry point. Since 2026-10-14
// (goal_cejel_v26_coverage_config_recognition_2026-10-14) that recognition and its
// unresolved-reachability abstention are no longer v23-only: they ship under every selectable
// rubric as a recognition fix, added to the v17 heuristics there. What stays v23-only
// (`usesV23StrictCoverageAndRecipeRunners`) is the part that could assert a finding rather than
// withdraw one: v23 replaces those heuristics instead of adding to them, and counts a Make/just
// `test:` recipe as a configured test runner. Extending it changed nothing under v23; the
// documented coverage locations and runner flags added the same day apply to v23 as to every
// rubric; (2) recognition of PEM-formatted private-key assignments as a dedicated secret grammar
// (`usesV23PemPrivateKeyGrammar`); (3) per-signal, rather than whole-criterion, abstention
// when repository content can't be read — a semantics change to what a non-finding means, not a
// detector addition; and (4) withheld-path abstention (`usesV23WithheldPathAbstention`): a file
// the repository walk removed from the scanned file list — over the content size limit, not a
// regular file, unreadable, or hard-excluded — can abstain a signal whose own file-selection test
// would have admitted it, instead of that signal reporting a plain absence. Mechanism 4 depends
// on mechanism 3 and is therefore not inheritable: without per-signal abstention it would wipe a
// whole criterion. Like (3), it changes what a non-finding means rather than adding a detector.
// The public default remains v17.
export const WITAN_RUBRIC_VERSION_V23 = 'witan-rubric-v23-prospective-2026-09-06';

// Prospective A2 secret-posture content-context rubric. V24 inherits the complete v22
// detector/scoring closure and adds one v24-specific mechanism, gated in src/witan/repo-signals.ts
// on WITAN_RUBRIC_VERSION_V24 alone: A2's current-tree secret scan stops deciding "is this a real
// credential?" from the file's path and decides it from the value and a bounded window of its own
// file's text. Concretely (a) the path-based non-production credential exemptions
// (V39_NON_PRODUCTION_CREDENTIAL_PATH_PATTERN, V47_NON_PRODUCTION_CREDENTIAL_PATH_PATTERN) no
// longer remove a file from that scan, so a real credential committed under docs/ is reachable,
// and (b) every secret-shaped match is classified into exactly one of three outcomes — placeholder
// (no finding), confident real (flags at the unchanged v22 bar, severity and evidence), or
// ambiguous (abstains the `secret_cleanliness` metric with a stated reason instead of reporting a
// silent pass). Git history secret scanning, A2's data-layer/RLS detection and .env-presence
// evidence, and every other criterion are unchanged.
//
// V24 deliberately inherits v22, NOT v23. V23's own declaration above records its four mechanisms
// as gated on WITAN_RUBRIC_VERSION_V23 alone and mechanism 4 as not inheritable; inheriting them
// here would both contradict that declaration and confound a v22→v24 paired delta with four
// unrelated changes. A caller who wants only the secrets-posture classification pins v24; a caller
// who wants v23's mechanisms pins v23. The public default remains v17; callers must opt in
// explicitly.
export const WITAN_RUBRIC_VERSION_V24 = 'witan-rubric-v24-prospective-2026-09-15';

// Prospective A3 inline health-route rubric. V25 inherits the complete v22 detector/scoring
// closure and adds one v25-specific mechanism, gated in src/witan/repo-signals.ts on
// WITAN_RUBRIC_VERSION_V25 alone: the `prod_readiness_primitives` "health or readiness signal"
// component also credits a route matched by V20_HEALTH_OR_READINESS_ROUTE_PATTERN, declared
// inline in an application file that passes `healthReadinessRouteReads` (the file-selection test
// the info-severity `health_readiness_route` finding already uses, with every negative case it
// guards: outbound URLs, tests, README, query strings, commented-out routes). Under every other
// rubric that component stays filename-only by design — a dedicated health/readiness file, a
// Dockerfile HEALTHCHECK, or Kubernetes probes — so a route declared inline in an app file earns
// nothing there, and v17 (the public default) stays byte-stable.
//
// V25 deliberately inherits v22, NOT v23 or v24, for the reason V24's declaration gives: v23's
// mechanisms are declared v23-specific and v24's is A2-only, and inheriting either would confound
// a v22→v25 paired delta with unrelated changes. This is batched into its own rubric rather than
// shipped alone because the next calibration should take it together with other recognition
// changes, so it is calibrated once. The public default remains v17; callers must opt in
// explicitly. This declaration carries no precision or recall claim, and the public paired
// rescore has not run.
export const WITAN_RUBRIC_VERSION_V25 = 'witan-rubric-v25-prospective-2026-10-12';

// Prospective v26 calibration-candidate rubric. V26 inherits v25's complete closure: the v22
// chain (every v17-v22 inheritance gate in src/witan/repo-signals.ts and src/witan/scoring.ts)
// plus v25's inline health route, the one v25-specific gate (`usesV25InlineHealthRoute`), which
// is true for V25 and V26 and for no other rubric.
// It is the next calibration candidate V25's declaration anticipates. Recognition fixes
// that remove a false
// absence ship under every selectable rubric with no identifier bump, as #459, #427 and #430 did,
// so v26 carries them through the closure it inherits rather than through gates of its own.
//
// V26 adds a change of its own, item 6, gated in src/witan/repo-signals.ts on
// WITAN_RUBRIC_VERSION_V26 alone (`usesV26SettlingEvidence`) and specified by the operator-signed
// ruling docs/calibration/v26/ruling-item-6.md. It is definitional: A5's "no dedicated claim-reality
// reconciliation artifact" finding fires only when the repository itself names a
// claim-reconciliation artifact that is absent, and A2's tenant-without-RLS finding fires only when
// row-level security is the repository's own mechanism and an identifiable tenant table has none.
// Otherwise each abstains: no finding, and the ruling's sentence in the certificate's "What was not
// established". Amendment 1 (docs/calibration/v26/ruling-item-6-amendment-1.md, also
// operator-signed) omits A5's reconciliation_artifact_depth when no Cejel-format artifact is
// present and none is named; every other metric is unchanged.
//
// V26 adds a second change of its own, item 8, gated in src/witan/repo-signals.ts on
// WITAN_RUBRIC_VERSION_V26 alone (`usesV26BuildStepEvidence`) and specified by the operator-signed
// ruling docs/calibration/v26/ruling-item-8.md. A3's "declares neither a build nor a typecheck
// script" finding fires only when the package has authored TypeScript or a tsconfig, no compiler,
// type checker or bundler from a fixed vocabulary runs in any package script, CI `run`, Dockerfile
// `RUN` or Makefile/justfile target read, and every such place was read. Where a place went unread
// it abstains with the ruling's sentence in "What was not established". No metric changes.
// v26-v25-parity.test.ts measures v26 against v25 with only these two differences.
//
// V26 does NOT inherit v23 or v24. Their mechanisms stay gated on WITAN_RUBRIC_VERSION_V23 and
// WITAN_RUBRIC_VERSION_V24 alone, for the reason V24's and V25's declarations give; a v23
// mechanism that should apply more widely is extended by its own change.
// The public default remains v17; callers must opt in explicitly. This declaration carries
// no precision or recall claim, and no public paired rescore has run.
export const WITAN_RUBRIC_VERSION_V26 = 'witan-rubric-v26-prospective-2026-10-14';

// Prospective false-assurance closure. V27 inherits v17 — the calibrated public default — and
// NOT v18-v26: every rubric-version comparison in src/witan that names WITAN_RUBRIC_VERSION_V17
// also names WITAN_RUBRIC_VERSION_V27, and the only comparison naming V27 without V17 is the one
// v27 gate, `usesV27FalseAssuranceClosure` in src/witan/repo-signals.ts. That gate changes only
// places where a v17 certificate asserts more than Cejel read (#517, #518, #519, #520, #442):
//   - B3: a workflow that only publishes, releases or deploys is not counted as CI depth, nor
//     (#517, 2026-10-26) is one with no pull-request trigger that runs an unconditional publish,
//     release or deploy step, whatever else it runs (from 2026-10-27: the trigger read from `on:`
//     alone, a publishing action read on any runner, a condition that cannot be false under the
//     triggers or is a fork guard no gate, and a local reusable workflow followed; a job's
//     matrix is not read, so a publishing job is publishing whatever its matrix, as before; from
//     2026-10-28, freeze change F3-b, its note also names, read from the workflow, the triggers its
//     `on:` names and whether its publishing job declares an `environment:`, as note text only;
//     from 2026-11-01, the #517 correction on the operator's ruling of 1 November, such a workflow
//     is counted after all when a check runs before every publish step, in the publishing job or
//     in a job it needs, and B3's note says so: only a workflow that publishes without checking is
//     excluded; the second pass on #620 credits it only where a failed check stops every publish:
//     every status-check call in the file is a plain `success()`, standing alone or ANDed with
//     terms holding none, a check is a step's own `run:` that is not only `--version`, `-V`,
//     `--help` or `-h` and, for an npm-family test script, runs a root package.json script that
//     does something, its failure ends the step (a pipeline only after `set -o pipefail`), every
//     step is one the reader reads, no job needs itself or is in a `needs` cycle, and every job runs
//     after a check, either in a job it needs or in its own steps with only setup before it; B3's
//     note names or counts every such workflow, and only a v27 certificate words the PR-gate CI
//     glossary entry for it; the third pass on #625 also requires that no line YAML reads holds a
//     backslash, that outside step items every key and value is written plainly (no quoted key,
//     space before a colon, merge key, flow mapping, anchor, alias, tag or continued scalar), that
//     both sides of a pipefail pipeline are plain commands, that only setup commands or a stricter
//     `set` run before the check in its step, that no committed npm, yarn or pnpm setting or
//     workflow names a script shell, node options or a yarn path and no pnpmfile or yarn plugin is
//     committed (else no npm-family command is a check or setup), that a setup install runs no
//     root lifecycle script and installs no project or path, and that a check carries no flag with
//     which it cannot fail; the fourth pass (#627-#630, 2026-11-02) admits an npm, pnpm or yarn test
//     script, or `make test` / `make check`, as a check only when the reader proves it runs a test
//     runner from a fixed vocabulary (jest, vitest, mocha, ava, uvu, tap, tape, jasmine, node --test,
//     pytest, python -m pytest or unittest, go test, cargo test, and others), through `npm run`
//     chains, pre and post scripts and make prerequisites, joined only by `&&`, with nothing before
//     the runner but tsc, pyright, ruff or black, and B3's note names the script or target where it
//     does not; credits a check only when every `env:` key on its path (the workflow's, its job's,
//     and every step's up to and including the check's) is one known not to change what runs, or a
//     publish credential (NODE_AUTH_TOKEN, NPM_TOKEN, GITHUB_TOKEN, TWINE_*) set from a secret, and
//     reads an earlier $GITHUB_ENV or $GITHUB_PATH write the same way, the note naming the key;
//     admits as setup `pip install -r` of a requirements file whose every line is a plain index
//     requirement (includes inside the repository followed), `pipenv install` of a Pipfile and
//     Pipfile.lock that name only index packages and no `[scripts]`, a `prepare` script that is
//     exactly `husky` or `husky install`, and a root `build` script that runs only tsc beside a
//     tsconfig.json (a vite, webpack or rollup build runs its code configuration first, so stays
//     excluded); reads step items and a `needs:` block list written at their key's own indent;
//     counts a publish on the check's own line when the two are one `&&` chain; and reads `.` as
//     the source builtin only in command position. A committed yarn release (`yarnPath`) stays
//     refused by design: Cejel cannot verify offline what that file runs; the fifth pass (review of
//     #640, 2026-11-02) admits a requirements line or pip argument only as a PEP 508 project name
//     that ends in no archive or wheel suffix and is no path in the repository; counts a lint or
//     format command only as `ruff check`, `ruff format --check`, `black --check`, `eslint`, `mypy`
//     or `flake8`, with only flags known to keep the exit code (so no `--fix`, `--exit-zero` or
//     `-e`, and no pylint); admits an assignment on the check's or a setup command's own line only
//     for an inert key; withholds the credit of a check whose job runs in a `container:` or has a
//     `services:` container that sets `env:`; admits after an npm-family test script's name only
//     npm's `--silent` and `-s`, so `--prefix`, `-w`, `--workspaces`, `--cwd`, `--filter` and the
//     rest withhold the credit; counts a make target only when it and every target on its path are
//     `.PHONY` or have no file or directory of their name in the repository, and reads no Makefile
//     that assigns PATH; B3's note names each reason. Its glossary sentence states these as what
//     the reader reads, not a proof that the check can fail; the sixth pass (review of #645,
//     2026-11-03) refuses a command word written as a path (`./ruff`, `bin/pytest`, `npx ./jest`)
//     as a check, runner, lint form or setup step, where a leading `./` was stripped before the
//     match; compares make targets with repository paths case-insensitively, and reads no Makefile
//     beside a `GNUmakefile` or `makefile` in any case; credits no target of a Makefile that
//     assigns any variable (make exports one the environment also sets); admits a tsc build, or tsc
//     before a runner, only when every place it writes is a directory holding no tracked file and
//     not under node_modules and tsconfig.json has no `extends`; drops `CI` and `NODE_ENV` from the
//     inert environment keys; and says in B3's note when a credited check is a lint or format
//     command whose configuration is not read; the seventh pass (#641, #647, 2026-11-03) credits
//     `just <recipe>` and bare `tox` only where a strict reader of the root justfile or tox.ini
//     follows the recipe or every environment's commands to a known runner (for tox: listed keys
//     only, deps by index name, and the project not installed), and withholds nox, pre-commit,
//     turbo, gradle, mvn and bazel, which are no longer known runners in a script or recipe either,
//     B3's note naming the runner; resolves `pdm run`, `hatch run [env:]` and `pipenv run` through
//     `[tool.pdm.scripts]`, the hatch scripts with their inheritance and budget, and the Pipfile's
//     `[scripts]`, crediting a script only where its command is, a name that resolves to none as the
//     command itself, and nothing unresolved (a hook, shared options, hatch env-vars or install
//     commands, a committed `.env` under pipenv); admits a known runner or check only with the
//     flags a per-runner list knows to keep it failing (CHECK_FORMS), so `jest --listTests`,
//     `pytest --fixtures`, `mocha --dry-run`, `go test -run`, `cargo nextest list` and `vitest list`
//     are no checks, and no list of no-fail flags decides, reading words after npm's `--` (and every
//     word after a yarn or pnpm test script's name) against the runner of the test script's last
//     command; treats the root's install-script and package-manager readings as unread wherever a
//     working-directory or a `cd` is set, as the other root readings were; and credits `python -m X`
//     only where the root, and the directory it runs in, hold no path X, X/ or module file of stem X,
//     compared case-insensitively; and, from item F's mutation fixtures, admits `go test -count`
//     only with a positive count, and credits `hatch run` only in an environment whose
//     `skip-install` (or default's, which it inherits) is true, with no hatch environment option
//     but skip-install, description and index-named dependencies, since otherwise hatch installs
//     the project, running its build code, first; and, from the review of #657, reads a value
//     flag's value only where it does not begin with `-`, withholds on an `@` argument file, leaves
//     a tox.ini with an indented line straight after a section header unread, leaves a pdm, Pipfile
//     or hatch table with a backslash in a key unread, withholds `python -m X` beside a repository
//     module named X, `_X`, any `_`-name, a standard-library or site module, or a dependency of X,
//     withholds ctest (no CMake configuration is read), leaves hatch unread where hatch.toml sits
//     beside a pyproject.toml configuring hatch, and reads no install at a workspace root or with a
//     dependency, override or resolution that is not an index version range); the eighth pass
//     (#659, #660; the operator's rulings of 2026-11-05, option A for each) admits a positional
//     word only where it names a test Cejel counts, read per runner: pytest (a file, directory or
//     glob, its `::` node id stripped), mocha, `node --test`, `tsx --test`, `deno test`, rspec,
//     phpunit, `dotnet test`, ava, tap, tape, jasmine, qunit, lab and ts-mocha (a file, directory
//     or glob), uvu (its first positional a directory; a second, a file-name pattern, is not
//     read), `go test` (`.`, `./dir` or `../dir`, a package directory holding a `_test.go`
//     directly, or with `/...` one at any depth; an import path is not read) and unittest (a
//     dotted module, class or method name some prefix of which is a listed `.py` file, or the
//     whole name a directory holding one; `discover` alone runs default discovery; a file path as
//     a path); the word is resolved from the root against v17's test-file list (the one A1
//     counts), and one that leaves the repository or names no listed file, directory holding one,
//     or glob match withholds the credit, B3's note saying "the check points at `<word>`, where
//     Cejel finds no test file", while one Cejel cannot resolve (a substitution, quote, brace,
//     escape, `~`, character class, a directory not known, a glob past its budget) withholds with
//     the unread-argument clause; jest, `bun test` and `playwright test` (a positional filters
//     test paths and, by their documentation, fails where it matches none), karma (its
//     configuration file) and pyright (the files it checks) keep the seventh pass's rule, and
//     vitest, cypress, cargo and tsc admit no positional; and withholds a check launched with
//     `uv run`, on the check line or in a script or recipe, where the root pyproject.toml defines
//     `[build-system]` or sets `tool.uv.package = true` and does not set it false, since uv then
//     builds and installs the project, running its build code, first (the project-install reason
//     hatch gives), unless the command carries `--no-project`, or `--no-sync` with no earlier step
//     of its job running `uv sync` without `--no-install-project`; and names `uv run` as not read
//     where Cejel cannot tell: a directory not known, no root pyproject.toml, a committed uv.toml,
//     a `tool.uv` key other than package, dev-dependencies, required-version and index (so a
//     workspace or sources), a key with a backslash, or `--package`, `--project` or `--directory`;
//     from 2026-11-13 (goal_cejel_v27_b3_publishing_rule_gates_and_citations, operator rulings of
//     13 Nov, refs #517), the environment is a gate, no longer note text only: a publishing workflow
//     with no check before every publish is counted when every job that publishes, releases or
//     deploys on every run declares a job-level `environment:` with a name (string, flow-mapping
//     or block-mapping form, any name but a `${{ }}` expression), read where the publishing job is,
//     in the workflow and in every reusable workflow in this repository its unconditional jobs call
//     (to the same depth); one job that declares none, or anything not read (a declaration the
//     reader cannot place, an expression name, a call to another repository's workflow or past the
//     depth, an unsplit line break) keeps it excluded, the note saying where the gate was not read.
//     Environment protection rules (required reviewers, wait timers, deployment branches) are
//     repository settings Cejel cannot read offline: the declaration alone is credited, and the
//     note says so where it credits a gate. B2 never applied the publishing rule (it is B3's
//     alone), so it counts these workflows before and after. And every workflow B3 does not count
//     under v27, for any v27 reason, is cited in B3's evidence after the pointers it cited before
//     (no list has a cap), with its path and line: a publishing workflow at its first publishing
//     step on every run, or at the `uses:` line of the job calling the reusable workflow holding
//     it; a workflow not shown to run a check at its one `on:` line (another CI file, or no single
//     `on:` line, with no line); scores, statuses and findings do not move for the citation alone;
//     from 2026-11-13 (goal_cejel_v27_b3_unread_ci_config_disclosure, operator ruling of 13 Nov on
//     item C of the publishing-rule change: disclose only, refs #517), where the publishing rule
//     leaves `default_branch_ci_depth` at 0 and a workflow it discounted targets pull requests or
//     the default branch (so v17 counts above 0 on the same commit), B3's note ends with one
//     sentence naming each CI configuration outside the list Cejel reads as CI (`.travis.yml`,
//     `.drone.yml`, `bitbucket-pipelines.yml` and `appveyor.yml` at the scan root, and any file
//     under `.buildkite/`) as "a CI configuration Cejel does not read", in path order, as many as
//     the note's limit leaves room for and then a count of the rest, or nothing where not even the
//     count fits; the files are matched by path, never read or credited, and a monorepo root's are
//     not listed (the scan reads only the root's lockfiles, CI workflows and dependency-update
//     configuration); note text only, so no score, status, finding, composite or verdict moves;
//     from 2026-11-19 (goal_cejel_v27_b3_cites_every_workflow_read, refs #600), B3's evidence cites
//     every CI workflow it read, one pointer each, up to 16: first each credited one (counted toward
//     `default_branch_ci_depth`, at the line `workflowTargetsDefaultBranch` matched, or toward
//     `ci_script_depth` only, at the first line naming a test, lint, type-check or build command),
//     its label saying what it earned; then each read that earns neither, at its one `on:` line;
//     then each not counted under v27, with the label and line above. The read-count pointer
//     ("CI workflow (N workflow files read; M cited)") is at the first one cited, counts the ones
//     cited, and adds "K not cited (citation limit 16)" past the limit; it is silent, as before,
//     where every workflow read is cited and none was withheld or delegated. Evidence only: no
//     score, status, finding, composite or verdict moves;
//     from 2026-11-19 (goal_cejel_v27_b2_b3_housekeeping_and_publishing_depth, operator rulings of
//     19 Nov on items B and C of #748, refs #600, #536, #565), B2 and B3 share two more reasons a
//     workflow earns no CI credit, through the one predicate (`uncreditedCiWorkflowReason`): a
//     workflow whose every step is checkout, print, `actions/labeler`, `actions/stale` or
//     `actions/first-interaction` (pinned by tag or SHA, with only `with:` keys taking text,
//     labels, globs or numbers) or a `gh pr comment`, `gh issue comment` or `gh pr edit
//     --add-label/--remove-label` line whose every argument is inert text, cited at its first such
//     step as one that "only labels, comments on or closes issues and pull requests"
//     (`actions/github-script` stays counted: its script is inline code); and a workflow file in a
//     subfolder of `.github/workflows/`, which GitHub does not run, cited by path; and a
//     publishing workflow the rule above discounts still counts toward `default_branch_ci_depth`
//     (never `ci_script_depth`, and B2 is unchanged) where `workflowTargetsDefaultBranch` accepts
//     it and one counted workflow whose `on:` names a pull-request trigger runs both a test and a
//     lint command outside comments (for this condition only, a lint command also includes `npm run
//     lint`, `pnpm [run] lint`, `yarn lint` and `bun run lint` where the root or a declared
//     workspace package has a `lint` script, and `biome check` or `biome lint`), its pointer and
//     B3's note saying so; the accepted cost is that on such a repository v27 no longer resists
//     #517's evasion of making a release workflow run on every push to the default branch without
//     its gate;
//   - A1: conftest.py is not a concrete test file (not cited as one, and rated hollow where it
//     asserts; from 2026-11-01 test_to_source_ratio counts it as test surface, as v17 does), and
//     an unconditional run-wide pytest skip
//     (a collection hook that skips or clears every item, or a module-level pytestmark skip)
//     marks the test files in its scope hollow (from 2026-10-27 the hook's skip marker may also be
//     the name "skip", or a name bound once to pytest.mark.skip before the loop); from 2026-10-28
//     (freeze change F2) so is a test file whose every test carries its own unconditional skip
//     (Python: @pytest.mark.skip, @unittest.skip(...), skipif/skipIf with the literal True, or a
//     name bound once to pytest.mark.skip, on the test or its class; JavaScript/TypeScript:
//     it.skip, test.skip, xit, xtest, or inside a describe.skip/xdescribe), named in a warning,
//     and (freeze change F3-d, F3-e, F3-f) never where the reader may not see every test: a
//     `runTest`, a call or an attribute assignment outside function bodies (Python), JSX, or a call
//     outside test-case and hook bodies that is not a test, suite or hook global (JavaScript),
//     and (the #610 review residuals, 2026-10-29) a Python decorator anywhere in the file that is
//     not a skip form or a pytest mark, or a Python module that names `load_tests`; from 2026-11-01
//     (goal_cejel_v27_a1_test_count_overmatch_2026-11-01) A1's note and evidence name each file
//     these rules rate hollow, with the rule (from 2026-11-19,
//     goal_cejel_v27_a1_fixture_data_not_cited_as_test_2026-11-19, item B, those citations come
//     before the detected test files, so the metric-derived A1 finding, which cites A1's first
//     pointer, cites the first of them; from the same date, item A, a detected test file under
//     fixtures/ or __fixtures__/, or named *.fixture.* or *.fixtures.*, with no assertion by the
//     share's own reading is cited as "Test support scaffolding (fixture data with no test in it),
//     not a test file" in its place in the list; citation only, so no score, status, finding
//     count, severity or summary moves), and no rule claims where its condition is not read:
//     a hook without an `items` parameter, or a skip that sits inside another mark's arguments in
//     pytestmark; from 2026-11-02 (goal_cejel_v27_a1_test_count_overmatch_v2_2026-11-02, which
//     supersedes #621; as fixed after the #626 review) a rule is withheld only on evidence; and
//     from 2026-11-02 (goal_cejel_v27_a1_restore_proof_and_hookwrapper_2026-11-02, #631, #632,
//     #634; as revised from 2026-11-02 by goal_cejel_v27_a1_restore_proof_v2_2026-11-02, which
//     supersedes #638) every collection hook that touches `items` (or calls exec, eval, getattr,
//     globals or the like) reaches one of three outcomes, none by default: (1) deselects, where
//     the reader proves it leaves `items` empty, and the rule applies; (2) restores, and the rule
//     is withheld and said, only where every statement of the hook's body is on an allowlist and
//     nothing else is in it: a copy binding S = list(items), items[:], items.copy(), [*items] or
//     tuple(items) before anything empties the list, with S mentioned at most once more (list
//     and tuple only where the module binds neither name anywhere; sorted is never a copy); an
//     emptying items.clear(), del items[:] or items[:] = []; a restore after it, items.extend(S),
//     items += S, items[:] = S or items[:] = S[:]; a call of a same-file helper that is a plain,
//     undecorated, synchronous def at module level, defined once, named nowhere else in the module
//     at any indent or in any string, with two parameters, whose body is only an optional
//     docstring, an optional emptying of one parameter and one restore of it from the other; and
//     a docstring. No report call is on it (config.hook.pytest_deselected, print, logging: each
//     runs code outside those steps), and a body that passes is still not credited where its
//     conftest.py may rebind a name the allowlist trusts without spelling it (a star import,
//     setattr or delattr, builtins or __builtins__, sys.modules, a module __getattr__, exec, eval,
//     compile, globals, vars or locals, __dict__, __import__ or importlib, an uncalled attribute
//     named list or tuple, or any attribute named after the helper), from the #644 review at
//     bca7ebfbf. Only that conftest.py is read for those names. From 2026-11-03
//     (goal_cejel_v27_a1_gaps_2026-11-03, item A, part of cejel #646; the #655 review) a copy that
//     calls a builtin (S = list(items) or tuple(items), or a strict helper restoring from list(src)
//     or tuple(src)) is credited only where no file the repository tracks, in any directory
//     (vendor/, build/, dist/, venv/ and coverage/ included; outside Git, every file but .git), may
//     replace the builtin: a Python source (.py, .pyw, .pyx, .pxd, .pxi) that, read under NFKC in
//     code, strings and comments alike, names builtins anywhere (f_builtins too), modules,
//     __dict__, __globals__, __getattr__, __getattribute__, __setattr__, __delattr__, __import__,
//     importlib, setattr, delattr, getattr, attrgetter, _getframe, currentframe, f_globals,
//     f_locals, f_back, tb_frame, gi_frame, cr_frame, ag_frame, gc, ctypes, __subclasses__, pickle,
//     marshal, runpy, __loader__ or __spec__, or exec, eval, compile, globals, vars or locals not as
//     an attribute, or an attribute named list or tuple that is not called; a .pyc, .pyo, .so, .pyd,
//     .egg, .whl, .zip or .pth file; a source that is not a regular file, is past the content-read
//     limit, is a Git LFS pointer or whose path git quotes; or files that cannot be listed.
//     Otherwise the hook is not read, named with that statement and the file ("hook not read:
//     `<statement>` in <path> calls a builtin, which <file> may replace", or "..., and the
//     repository's files could not be listed"). items[:], items.copy() and [*items] call no builtin
//     and stay credited. A module installed from outside the repository (an entry-point plugin, a
//     sitecustomize, a .pth file in site-packages) and a route to builtins the list does not name
//     are not read. From 2026-11-19 (goal_cejel_v27_a1_builtin_copy_withhold_2026-11-17, cejel
//     #664, the operator's ruling of 17 Nov, option B) such a copy is never credited, because the
//     credit rested on modules the scan cannot see: the hook is not read, named with that statement
//     ("hook not read: `<statement>` in <path> copies the collected items through a builtin, which
//     v27 does not credit"), and no file is searched or named. A failed tracked-file listing no
//     longer adds the "full tracked-file inventory" scan limitation, since nothing is listed.
//     items[:], items.copy() and [*items] are read as before.
//     The list reading must agree that the items are back; (3) not
//     read, for anything else that empties or may empty the list (a lambda, a nested, decorated or
//     async def, sorted, a slice that is not the whole list, another name bound to the list, an
//     f-string field, exec or getattr, an append, an imported or unseen helper, a method, a use
//     inside a loop, a session.items, a global or nonlocal, an if, return, second yield or other
//     statement the conditional rule stops, an unknown decorator), and the rule makes no claim
//     while A1's note names the hook ("hook not read: `<reason>` in <path>") and its evidence
//     cites the def. A source proven empty (an empty literal, range(0), a zero-length slice
//     x[:0] or x[k:k], a name whose binding to one is its first mention in the hook, or a copy
//     taken after the clear) adds nothing. conftest.py is tokenised as Python reads it (strings,
//     f-string fields, comments, brackets and backslash continuations), so the body ends where
//     Python ends it and a comment or docstring naming the hook binds nothing. A hookwrapper
//     (hookwrapper=True or wrapper=True) is read as the code after its single top-level yield,
//     and a def whose parameters run onto later lines is read as the hook. A hook that rebinds
//     `items` at top level to a copy the reader reads (items = list(items)) before the clear keeps
//     its withhold; any other statement that may bind `items` at or before its emptying (items =
//     copy.copy(items), a for target) is not read, never rated hollow. A hook that deselects or
//     skips everything rates every collected test file hollow, not only those under its
//     directory, since pytest calls it with every collected item, where the run collecting the
//     file also collects the hook's directory (and nothing in the repository may stop pytest
//     collecting it: a directory pytest skips by default, collect_ignore or pytest_ignore_collect);
//     a run that does not is said as a withhold. Paths in
//     A1's note holding ", ", "; ", " (", a backtick or a double quote are written in double
//     quotes with \ and " escaped, and the note says how many files or hooks it names past the
//     eight evidence pointers carry none; a pytest setting
//     only for a file a pytest run collects where the setting is in force for that run (the plain
//     pytest at the root, or a command starting with pytest in a CI step with its
//     working-directory, env and if, a reached Makefile or justfile target, or a running tox
//     environment's commands; each set up as pytest 9 does: the first configuration file in
//     pytest's order walking up from its paths, its root, confcutdir, collected files, flags,
//     addopts, -o and PYTEST_ADDOPTS) and the value leaves pytest's default reading (python_files
//     that may match conftest.py withholds the conftest rule, python_functions or python_classes
//     reaching names not starting with test or Test the Python per-test reader, -p no:skipping
//     every skip rule); and a hook for a file a run collects with --noconftest or a confcutdir
//     strictly below the hook's directory, where pytest does not load it. Every withhold is said in
//     A1's note ("<rule> not applied: <reason>"), never silently. From 2026-11-03
//     (goal_cejel_v27_a1_pytest_runs_and_config_2026-11-02, #633, #643) the runs read also include
//     a noxfile's session.run("pytest", ...) with literal arguments, `tox -- <args>` passed into
//     {posargs}, a tox factor-conditional command line for an environment whose factors meet it,
//     variables the same Makefile defines (and literal justfile variables), justfile recipes with
//     parameters, `hatch run [env:]script` through the hatch scripts of hatch.toml or pyproject.toml,
//     and a local composite action's steps; a run whose arguments or directory cannot be known from
//     the repository (nox posargs, read from 2026-11-03 as below, `tox -- $VAR`, a Makefile variable it does not define or a make
//     command sets, a justfile parameter, an expression or `cd` to a variable, -c outside the
//     repository, --pyargs, a working-directory expression, Jenkins dir(), a reusable workflow in
//     another repository, or an option the reader does not know before a word that may be its
//     value or a path; after the review of #648, also a make variable set by !=, define, inside a
//     conditional, for one target or by a ?= default a CI file may replace (from 2026-11-04 not
//     PYTEST_ADDOPTS, whose environment is read as below), hatch test, a TOXENV
//     Cejel cannot resolve, a step action whose with: input runs pytest, and every pytest run in a
//     workflow that names both $GITHUB_ENV and PYTEST_ADDOPTS or checks out into a path:) is named in A1's
//     note as "pytest run not read: `<reason>` in <path>" (#644's
//     not-read clause, for a run), and switches off every removal rule for every file, since any
//     option may be in force for any file it collects. Any other remote step action is read as running
//     no pytest: nearly every workflow uses one. A Makefile's := value is expanded where it is
//     assigned, as make does; make and hatch expansion each stop at a fixed budget, past which the
//     run is not read. --cov takes its value only where the next word does not start with
//     `-` (pytest-cov's nargs="?"), testpaths globs are expanded as glob.glob does, and the
//     configuration search follows determine_setup (a setup.py at or above the common ancestor is
//     the root before the per-argument search). A run that finds no configuration file in the
//     repository may read one above its root, which the scan cannot see; A1's note says so once
//     where a file is rated hollow on such a run, and nothing is rated on what it might hold. Two
//     choices, confirmed by the operator on 2026-11-04 (#633 item D): a plain `pytest` at the root
//     always counts as a run, as the documented default invocation, so the root configuration is
//     always in force; and a Makefile `PYTEST_ADDOPTS = ...` without export is not read where make
//     runs with no PYTEST_ADDOPTS in its environment, since make does not pass it to a recipe
//     (#626's first pass, 892a95a40, read it; an `export PYTEST_ADDOPTS` line, a bare `export` or
//     .EXPORT_ALL_VARIABLES exports it, and `pytest $(PYTEST_ADDOPTS)` or
//     `PYTEST_ADDOPTS="$(PYTEST_ADDOPTS)" pytest` in the recipe passes it). From 2026-11-04
//     (goal_cejel_v27_a1_makefile_addopts_environment_2026-11-04, item A) a CI make command run
//     with PYTEST_ADDOPTS in its environment (workflow, job or step env:, a leading assignment, an
//     `env` prefix, an earlier `export` in the same run:, or a non-GitHub CI file's variables key)
//     is read against the Makefile in the directory it runs in (after cd and -C; with -f, any
//     directory), from the targets it names: make then passes PYTEST_ADDOPTS to every recipe,
//     exported or not, with the Makefile's value where it assigns one with =, := or ::= (a +=
//     appends it to the environment's), and the environment's where it assigns with ?=, not at all,
//     or make runs with -e (an override assignment still wins). A make command whose environment
//     Cejel cannot read (a workflow naming $GITHUB_ENV and PYTEST_ADDOPTS, an env: expression, a
//     value holding $ or a backtick) leaves the pytest runs its targets reach not read; a value on
//     make's command line stays not read, as before. At most 16 distinct environments are read per
//     Makefile; the rest are read as one not known. A ?= default of PYTEST_ADDOPTS is no longer
//     not known because a CI file names it, where every mention of PYTEST_ADDOPTS in the CI files is
//     one these readers read: an env: entry read for a run step, an export word, a leading
//     assignment or env prefix on a make command, a non-GitHub CI file's first variables or env key
//     (as a key, not a shell assignment), or, in a workflow the $GITHUB_ENV rule covers, a mention on
//     a line naming GITHUB_ENV. From 2026-11-05 (goal_cejel_v27_a1_addopts_not_known_2026-11-05,
//     item B, #673), where a CI file names PYTEST_ADDOPTS anywhere else (a script a step runs with it
//     set, bash -c, a comment, an expression elsewhere in the file), a ?= default of it is not known
//     again, and the pytest runs its targets reach are named not read, as before 2026-11-04; an
//     exported =, := or += assignment keeps the reading above. From 2026-11-10
//     (goal_cejel_v27_a1_addopts_assignment_not_known_2026-11-10, item A, #674; the operator's ruling
//     of 10 Nov reverses the 2026-11-05 text for this case), an =, :=, ::= or += assignment of
//     PYTEST_ADDOPTS the Makefile does not export (no export on the line, no export PYTEST_ADDOPTS
//     line, no bare export, no .EXPORT_ALL_VARIABLES) is read the way a ?= default is: make passes
//     it to a recipe only where the variable is already in make's environment, so where a CI file
//     names PYTEST_ADDOPTS anywhere those readers do not read, the value is not known; where every
//     mention is read, each CI make command's environment is read as above. From 2026-11-10 too
//     (goal_cejel_v27_a1_addopts_review_fixes_698_2026-11-10, the review of #698): an env: entry
//     (step, job or workflow) counts as read only where every step it applies to is a run step
//     running nothing but CI make commands the reader reads; a $GITHUB_ENV write (the rule by name)
//     only where the file holds no uses: step and every run step of the file does, an echo or printf
//     write itself aside; an export only where no other
//     command follows it in the run; a non-GitHub CI file's variables or env key only where each of
//     its commands is such a make command. Any other command (a script, a launcher, pytest, an
//     install, anything the reader does not follow) may run make with the variable, so the mention
//     is not read. Where a Makefile assigns PYTEST_ADDOPTS unexported (?=, =, :=, ::= or +=) and a
//     CI mention is not read, the pytest runs its targets reach are named "pytest run not read:
//     `<the mention's line, trimmed>` in <CI file>", pointed at that line (the first line naming
//     PYTEST_ADDOPTS outside the entries read and the run steps whose every mention is read); a
//     value on make's command line is still named first, as "pytest run not read: `PYTEST_ADDOPTS`
//     in <Makefile>". An exported ?= keeps that clause too. A Makefile assignment led by spaces is
//     read; a tab-led line is a recipe line. From 2026-11-10 too (the fix round on #710, item A,
//     blocker 2 of the re-review at 9ad037b1d): a uses: step (a local composite action among them) is
//     a step the reader does not follow, so an env: entry that reaches one, at any level, is a
//     mention not read, as is a $GITHUB_ENV write in a file that holds one. The rule is strict: a
//     mention that reaches any step other than a make command the reader reads (an install, set -e,
//     echo, actions/checkout) leaves the runs not read, which withholds on some files that are truly
//     hollow; cejel #713 narrows it from 2026-11-20 for two step kinds only (item F below). From
//     2026-11-05 (item A, #669) a pytest run on a
//     GitHub Actions step whose step, job or workflow env: sets PYTEST_ADDOPTS by an expression (the
//     most specific level that sets it decides, so a step literal over a job expression is read),
//     run directly, as a module or through a launcher A1 follows (a hatch script takes the step's
//     environment), and with no PYTEST_ADDOPTS set on the command itself, is named "pytest run not
//     read: `PYTEST_ADDOPTS: <value as written>` in <workflow>", pointed at the entry's line.
//     goal_cejel_v27_a1_addopts_shapes_2026-11-17 (#705 option B, ruling of 17 Nov; #713 and #661,
//     ruling of 19 Nov), one sentence per item. Item A: from 2026-11-20 a Makefile export is read as
//     GNU make reads it (`export` then names exports each name, so `export FOO PYTEST_ADDOPTS` exports
//     it; `export NAME <op> value` exports NAME only, the words after the operator being its value),
//     and a name list holding $, several names before an operator, an unexport naming PYTEST_ADDOPTS,
//     a bare unexport, or an export, unexport or .EXPORT_ALL_VARIABLES that may reach it inside a
//     conditional or a define leaves it not known, never exported: the runs its targets reach are
//     named "pytest run not read: `<the line, trimmed>` in <Makefile>", pointed at that line, after a
//     CI mention not read and a value on make's command line. Item B: from 2026-11-20 the first line
//     naming PYTEST_ADDOPTS as a word in a file of A1's file list of a kind the nox rule below names
//     (not a CI file, Makefile, justfile, tox.ini, noxfile or read local action) is a mention not
//     read: a run named "pytest run not read: `<the line, trimmed>` in <path>" and pointed at it
//     leaves every run not read, since no reader shows a run out of its reach, and a Makefile ?= or
//     unexported assignment is not known with it as the reason, unless a CI mention not read is
//     named first, as before; a Git LFS pointer among those files is such a mention, named `Git LFS
//     pointer`, and the search, read for one word, makes no criterion abstain. Item C: from 2026-11-20 a running tox environment's setenv of
//     PYTEST_ADDOPTS (its own or [testenv]'s) reaches the make commands of its commands_pre,
//     commands and commands_post, and the runs their targets reach are named "pytest run not read:
//     `PYTEST_ADDOPTS=<value as written>` in <tox.ini>", pointed at the setenv entry; the value is
//     not carried to the recipe. Item D: from 2026-11-20 a Makefile holding an include, -include or
//     sinclude directive outside a recipe has the runs its targets reach named with the first
//     directive and pointed at it, after a value on make's command line; the included file is not
//     read. Item F (#713): from 2026-11-20 a step command that provably runs neither make nor pytest
//     (set, true, :, exit, an echo or printf naming neither GITHUB_ENV nor GITHUB_PATH, or a pip
//     install naming only index packages, no requirements or constraints file, editable install,
//     URL or path; none with a substitution or a redirection) no longer makes a mention not read;
//     any other step, a uses: step such as actions/checkout included, keeps the strict reading.
//     Item G (#661): from 2026-11-20 the nox empty-posargs set is kept and pinned: where every CI nox
//     command passes a path, it is the only run with the call's own options over the other files.
//     MAKEFLAGS in the environment and a justfile run with
//     PYTEST_ADDOPTS in its environment are not read. Each setting, command-line and not-read clause
//     carries an evidence pointer at its line, sharing the eight with the hooks, the rest counted; a
//     CI environment's value reaching a recipe points at the CI line that sets it.
//     From 2026-11-04 (item C, #634 item 3) a pytest_collection_modifyitems defined as a method of a
//     class in a conftest.py, whose body names items, is named "hook not read:
//     `<Class>.pytest_collection_modifyitems` in <path>", with a pointer at the method's def; it is
//     not read, and the files keep v17's reading. A hook class in a module that is not a
//     conftest.py is not searched.
//     From 2026-11-03 (goal_cejel_v27_a1_gaps_2026-11-03, items B and C, cejel #649; the #655
//     review) a noxfile's *session.posargs holds the words after `--` of each CI, recipe or tox nox
//     command (nox, python -m nox, uvx, uv run or pipx run nox), read as tox's posargs are (the
//     empty set always, at most 16 distinct literal sets); the noxfiles are read after tox's
//     commands. A word holding $, a backtick or braces, a set past the 16th, a nox command another
//     word runs (poetry run, env, hatch run, pdm run, uv run --with, uvx with options; not after
//     install or add), and the first line of any other file in A1's file list that can run nox (a
//     .sh, .bash, .zsh, .ksh, .fish, .ps1, .psm1, .bat, .cmd, .py, .pyw, .toml, .cfg, .ini, .yml,
//     .yaml or .json file, a Dockerfile, a Containerfile or a file with no extension; not a
//     noxfile, tox.ini, a CI file, a Makefile or justfile, or a read local action) naming nox as it
//     would be run (not import nox or from nox in Python; elsewhere not a dependency, a key or a
//     bare nox at the end of its line; not after install or add in the same command) is a run not
//     read, named with that command, once per read and counted against the nox budget. From
//     2026-11-10 (goal_cejel_v27_a1_addopts_assignment_not_known_2026-11-10, item B, #653) the tox
//     reader takes a budget of the same kind and size (4,096, one unit per run read plus the words
//     put in, counted across every tox.ini of the read, apart from the nox count): a tox.ini line
//     holding {posargs} past it is named "pytest run not read: `<the line>` in <tox.ini>", and none
//     of its runs is read. From 2026-11-10 too (the review of #698, item C) the count is one unit per
//     run read plus the words put in times the {posargs} on the line, and the line is also charged
//     its {posargs} count times the characters put in (each word's characters and one separator,
//     per set), against 262,144 characters across the read; past either, the line is not read. The
//     nox reader copies no text into a call, and takes no character charge. A long option the reader does not
//     know, before a word, is looked up in the repository's conftest.py files, CRLF read as LF and
//     every call on a line: declared by .addoption("--name", ...) with action store_true,
//     store_false, count, store_const or append_const it takes no value and the word is a path;
//     with any other literal action, or none, it takes the word; declared nowhere, with **kwargs, a
//     non-literal action or nargs=, or twice with different readings, the run stays not read, as
//     does every such option where any conftest.py declares an option through a name or *args;
//   - every criterion: a read of a Git LFS pointer is a content-read skip, so the criterion that
//     read it abstains as a read failure instead of scoring the pointer text, unless its
//     collector made a critical finding (it then scores as under v17). From 2026-11-19 (#519
//     follow-up, item A) the abstention cites, in the criterion's evidence, each pointer path
//     attributed to it, labelled as a Git LFS pointer whose content is not in this checkout, and
//     its note says how many pointers it rests on; the read-failure scan limitation then says
//     contentReadSummary lists no file paths and the abstaining criteria cite the pointer paths,
//     in place of "file paths are intentionally omitted". Scores, statuses and finding counts are
//     unchanged by this. From the same date (item B) A2 keeps its not-applicable result, as under
//     v17, where its collector reached it from the content it read and every pointer attributed
//     to it is at a path whose real content A2's applicability checks do not read (not a
//     .gitignore, an env-format file, an implementation file, a credential-shaped path, or a file
//     of a type Cejel reads as content, which the committed-secret scan reads as text); A2 then
//     names the pointers in a disclosure and is left out of contentReadSummary.affectedCriteria.
//     B4 does the same, since both its not-applicable gates decide from paths alone and the only
//     content it reads on either is an audit file's, for its evidence hash. A3's, A5's and B6's
//     gates read content a pointer could hold (entry points, workflows and Dockerfiles; claim
//     and reconciliation documents; SQL, source and governance files), and B1's and B5's read
//     nothing, so their not-applicable results are still replaced by the abstention. From
//     2026-11-20 (operator ruling on #753) a scored A3 whose only skips are Git LFS pointer reads
//     abstains only where unread content could still change its rating: where a read of a pointer
//     was attributed to no metric, or to a metric below its maximum; otherwise it keeps v17's
//     score, status, metrics, findings and evidence, cites the pointers after that evidence, and
//     names them in one disclosure, and a not-applicable A3 still abstains;
//   - A4: under library norms, lockfile_coverage is 0 rather than omitted when the repository's
//     own CI (or, from 2026-10-26, its tox configuration) requires a lockfile and none is
//     committed, and (#520, 2026-10-26) under any norms that requirement is a warning finding
//     citing the requiring line (from 2026-10-27 a requiring step stands when every step that may
//     write the lockfile comes after it in the same job, a writer after it on its own line
//     joined only by && included, and a pip install with --require-hashes
//     requires its requirements file; a requirement an earlier action Cejel did not read may meet
//     is not determined, and scores no zero; from 2026-10-28, freeze change F3-a, a command run in
//     the background with a single `&` states no requirement);
//   - A2 and B2: on a shallow clone, A2 abstains unless a confirmed critical secret finding
//     stands. Since the v27 freeze change F1 (operator decision 2026-10-28) B2 follows the
//     operator's 26/27 Oct rule for shallow clones, as under every other rubric since #604: it
//     withholds only its pull-request merge ratio when fewer commits are visible than its window
//     reads, and is scored on the checked-out files, or abstains where none of them is credited.
//     A2's abstention after a failed history read is a read failure. From 2026-11-11
//     (goal_cejel_git_failure_states_its_limitation_2026-11-10, #574 item 3, as fixed after the
//     review of b67489a96) a scan reads its history depth once (readHistoryDepthAnswer) and A2, B2,
//     the report-level abstention and the shallow disclosure all use that one answer; where git's
//     check fails, the depth is read from the shallow file git itself reads. A check failing for
//     a reason other than an expected absence (a timeout, an output limit, a failed run) is stated
//     as a scan limitation under every rubric. Under v27 it is a new cause of two abstentions only
//     where the repository's files cannot settle the depth either, both following #560's pattern
//     for A2 on a failed history read: A2 counts it as a failed history read, and B2, where fewer
//     commits are visible than its window reads, abstains as a read failure, in the composite at 0
//     (B2_SHALLOW_CHECK_FAILED_NOTE), not out of the composite as F1's shallow-only abstention was
//     (operator ruling of 11 Nov, item B): a failed read may lower a score but never raise it.
//     The report then abstains under every rubric with the unknown-depth reason. F1 also left A2's
//     shallow-only abstention out of the composite (reason shallow_history), and its second pass
//     capped the verdict at the band the composite would reach with it counted as 0. Both are
//     removed by the operator's ruling of 1 Nov: taking A2 out of the average moved the composite
//     toward the other criteria, so it could fall below the same commit's full-clone composite.
//   - a shallow clone (operator ruling of 1 Nov): the scan gives no composite and no verdict. The
//     report abstains (verdict insufficient_source, every headline score null) with the reason
//     WITAN_V27_SHALLOW_HISTORY_REASON (history-depth.ts), which names shallow_history and tells
//     the reader to run git fetch --unshallow (or check out with full history, for example
//     fetch-depth: 0 in actions/checkout) and scan again. Each criterion is still read and shown,
//     with A2's and B2's shallow notes. The exit status is an abstained verdict's. No report
//     carries verdictCap any more. A full clone is unaffected. Where git cannot report the depth,
//     readHistoryDepthAnswer reads it from the repository's .git files, and where those cannot settle it
//     the report abstains the same way with WITAN_V27_HISTORY_DEPTH_UNKNOWN_REASON. Until the
//     operator's ruling of 2 Nov a directory with no .git entry was scored as before; it now
//     abstains with noGitHistoryAbstentionReason, as under every rubric, and the ruling gives every
//     other rubric this whole shallow-clone and unknown-depth abstention too.
// Every other abstention is a read failure, kept in the composite at 0, and each other change only
// lowers a metric, adds a zero-valued one or adds a finding, which can only cap a score (A1's
// test_to_source_ratio and non-hollow share are both measured over v17's test list, so excluding
// conftest.py moves neither denominator nor the ratio). So on a full clone no score,
// status, composite or verdict can rise against v17 for the same commit (against the earlier v27,
// A4 rises where that zero is withdrawn). On a shallow clone there is no composite or verdict to
// rise or fall; v27's history criteria are compared with the same commit's full clone, not with
// v17 on the truncated input, and every other criterion with v17 as on a full clone
// (src/witan/__tests__/v27-no-rise.ts). The measured
// before/after is in
// leaderboard/RUBRIC_CHANGELOG.md and docs/reviews/v27-false-assurance-closure-2026-10-19.md.
// The name collides with the unrelated `useV27Detectors` detector-generation flag in
// repo-signals.ts (free-core detector v27, which every rubric since v8 uses); the rubric gate is
// spelt `usesV27...` to keep the two apart. The public default remains v17; callers must opt in
// explicitly. This declaration carries no precision or recall claim, and no holdout has run.
export const WITAN_RUBRIC_VERSION_V27 = 'witan-rubric-v27-prospective-2026-10-19';

// Prospective successor to v27. V28 inherits v27 whole (operator rulings 35 and 36, 20 Nov 2026;
// goal_cejel_v28_declaration_and_a1_readings_2026-11-20): v17's detector closure, through the
// same comparisons in src/witan/repo-signals.ts and src/witan/scoring.ts (each chain naming
// WITAN_RUBRIC_VERSION_V27 also names WITAN_RUBRIC_VERSION_V28, and none naming V18-V26 does),
// and v27's one gate, which v28 reaches through `usesV27FalseAssuranceGate` (true for V27 and V28;
// `usesV27FalseAssuranceClosure` itself is unchanged and is called nowhere else). What v28 changes
// is gated on WITAN_RUBRIC_VERSION_V28 alone, through `usesV28OwnReadings`. The first card's
// readings are A1's (`readV28A1Readings`):
//   - Item B: the coverage check counts coverage as configured where, for a configured runner the
//     reading can name, a test command in a tracked manifest, script, recipe, tox `commands` or CI
//     step passes that runner's coverage flag (`--coverage` for jest, vitest, react-scripts and
//     flutter; `--cov` or `--cov=...` for pytest, also in pytest's own `addopts`;
//     `--collect:"XPlat Code Coverage"` or `/p:CollectCoverage=true` for `dotnet test`; a command is
//     read only up to a bare `--`, after which words are passed on, not read as its options), where the
//     runner's tracked config file declares coverage (a vitest `coverage` block, jest
//     `collectCoverage: true`, also in jest.config.json), or where the project declares the
//     runner's coverage plug-in (pytest-cov in pyproject.toml, setup.cfg, setup.py, a Pipfile or a
//     requirements file; coverlet in a .NET test project). Each source is cited as coverage
//     evidence at its line. A file under docs/ or a Markdown, reStructuredText or AsciiDoc file is
//     never a source. `coverage_percent` reads only what it read under v27, so a flag with no
//     threshold leaves it where it was.
//   - Item C: a repository is lean only where every configured runner is lean. Where Node's
//     built-in runner and a runner that is not lean are both configured, the no-coverage finding
//     applies to the other runner's suite and cites its first test file, and the lean evidence is
//     still cited.
//   - Item D: a .csproj, .fsproj or .vbproj referencing Microsoft.NET.Test.Sdk, xunit, NUnit or
//     MSTest, `flutter_test` in a pubspec.yaml's dev_dependencies, and a package.json script that
//     runs `react-scripts test` are configured runners, each cited at the line that establishes
//     it. A .NET or Flutter project counts as test-runner configuration and a react-scripts script
//     as a test command in verification_script_ratio, as the runners recognised before do, and
//     both A1 findings that depend on a configured runner (no coverage, no test files) apply.
// Items B and C only withdraw or add an info finding and add evidence, so neither moves a score on
// its own; item D's runner credit can raise A1.
// The second v28 card (goal_cejel_v28_a3_health_readings_and_a2_pem_2026-11-20, operator rulings 35
// and 36) adds A3 and A2 readings, each gated on `usesV28OwnReadings` too, one dated sentence each:
//   - A3 item A (21 Nov 2026): every runtime Dockerfile, by the definition v20's finding used, is
//     checked for a healthcheck, and is covered by its own active HEALTHCHECK, by a tracked compose
//     file's active `healthcheck:` for a service whose `build:` resolves to it, or by a tracked
//     manifest's liveness or readiness probe for a container whose image a tracked compose service
//     or skaffold artifact builds from it, a link not resolved from tracked files crediting nothing;
//     each uncovered one gets v20's info finding, citing it, and each covering source is cited at
//     its line (`readV28RuntimeHealthcheckCoverage`), whatever a build/typecheck branch decides; a
//     Git LFS pointer among the files it reads makes A3 abstain under v27's pointer gate, which v28
//     carries, and the abstained A3 is kept in the composite at 0.
//   - A3 item B (21 Nov 2026): v20's finding for a production HTTP entrypoint that handles requests
//     but declares no health or readiness route is carried, read against v27's server entrypoint or
//     v20's direct HTTP one, and withheld where a file the route reading would read was withheld.
//   - A2 item C (21 Nov 2026): A2 reads PEM private keys with v23's grammar through v23's own code
//     paths, in the current tree and in history, so a key it finds makes A2 ratable wherever it would
//     under v23.
//   - A3 item D (21 Nov 2026): v20's build/typecheck-script finding is not carried and never fires.
// Neither A3 item changes A3's applicability, which stays v27's, or a metric: items A, B and D only
// add or withhold an info finding, cite evidence, or abstain A3 at 0 on a pointer, so A3 never rises
// by them. Item C adds a critical
// finding, and where a PEM key is A2's only surface it makes A2 scored where v27 kept it not
// applicable, which changes which criteria the composite averages. So v28 may score above v27 only
// by items B to D of the A1 readings, by A2 item C and by the A5 reading below, and each fixture
// that does is counted, with its item, in leaderboard/RUBRIC_CHANGELOG.md and pinned in
// src/witan/__tests__/v28-a1-readings.test.ts and v28-a3-a2-readings.test.ts, whose no-rise tests
// fail on any other rise, the not-applicable exit included.
// A5 (20 Dec 2026): goal_cejel_v28_a5_claim_status_tightening_2026-12-09 (operator rulings of 9 Dec)
// narrows v28's A5 claim-status reading (`readV28A5ClaimStatus`). Headings, status columns and tick
// marks only find candidate passages; a candidate earns credit only where it ties a first-party
// claim (a `Claim | Outcome | Evidence` table, a table column headed by a root manifest name or
// declared bin/script alias or corroborated README heading, or a prose sentence) and a complete
// outcome to a tracked non-doc, non-CI repository file through one of three connections:
// a named test (pytest node id, `#L<n>` test definition, or `#<name>` test function whose name holds
// every word of a subject of at most four words), a recorded result (a JSON entry with a measurement
// or pass/fail field, a configuration field and a revision that is HEAD or an ancestor of it), or
// an implementation guard (an anchored enforcing statement for a boundary outcome whose string literal
// holds every word of the subject). Each claim source's validated entries form one record, cited at
// its first entry; mirrors and copies count only where they add an entry identity no counted record
// carries. At least one counted record withdraws the claim-reconciliation finding and counts toward
// reconciliation_artifact_depth beside Cejel-format artifacts (the third way v28 may score above v27,
// on A5 and the scores A5 feeds only); it only narrows the first A5 reading, so it never raises v28.
// The third v28 card (goal_cejel_v28_a2_pem_context_and_lfs_2026-12-09, operator rulings of 8 and
// 9 Dec) adds two A2 readings, each gated on `usesV28OwnReadings`:
//   - A2 item E (16 Dec 2026): a PEM private key item C finds, in the current tree or in history, at
//     a path `isV28NonProductionPath` holds for is an info finding worded as a test/fixture key, and
//     does not make A2 applicable: where it is A2's only surface, A2's applicability is v27's and
//     the info finding is still reported. The predicate holds where isTestOrFixturePath does; where a
//     directory is named 3rdparty, third_party, third-party, thirdparty, vendor or vendored, or is
//     named ci; or where a directory or the file name has a whole word (split at -, _, ., spaces, a
//     lower-to-upper case change and a letter-digit change) among test, tests, testing, testdata,
//     spec, specs, fixture, fixtures, demo, demos, example, examples, sample, samples, dummy, fake,
//     mock and mocks. Such a key never ends the scan, so it hides no secret v27 would find. Every
//     other secret kind keeps isTestOrFixturePath, and v23 is unchanged;
//     item E only narrows item C, so it never raises v28 above v27.
//   - A2 item F was withdrawn before merge: the secret scanner reads asset-named files as text,
//     so their extensions cannot show that an LFS pointer is irrelevant to a scored A2.
// The fourth v28 card (goal_cejel_v28_a3_findings_scope_2026-12-09, operator rulings of 9 Dec)
// narrows two A3 findings under `usesV28OwnReadings`; the third proposed reading was withdrawn:
//   - A3 (19 Dec 2026): the second card's item A finding for a runtime Dockerfile no source gives a
//     healthcheck is still reported with its evidence, but it no longer caps A3
//     (WITAN_V28_UNCOVERED_RUNTIME_DOCKERFILE_SUMMARY, left out of capScoreForFindings' info cap
//     under v28 alone; v20's finding of the same text keeps its cap). It only removes a cap that
//     v28's own item A added, and v27 has no such finding, so it can raise v28 against v28 as
//     main had it, but never above v27.
//   - A3 (19 Dec 2026): the second card's item B health-route finding fires only where the
//     entrypoint's path is not one `isV28NonProductionPath` holds for and a run configuration in
//     the tree names it (`findV28RunConfigurationNaming`): a package.json's `scripts` values,
//     `main`, `start` or `bin`, a Procfile line, a Dockerfile CMD or ENTRYPOINT line, a compose
//     service-level `command` or `entrypoint`, or a fly.toml `[processes]` command, whose command text holds the entrypoint's path
//     relative to the configuration's directory as a whole path token; the configuration is cited
//     at its line. Withdrawing the last capped finding can raise A3 against prior v28, but not
//     above v27, which has no such finding.
//   - A3 (19 Dec 2026): the proposed rollback file-type exception was withdrawn. An extension
//     cannot establish what an LFS pointer hides; v28 retains v27's reader and abstention guard.
// The rc.5 card (goal_cejel_v28_rc5_test_ci_scope_2026-12-19, operator direction of 19 Dec: v28
// only, v27 unchanged) corrects two inherited readings and adds one report-only reading, each gated
// on `usesV28OwnReadings`:
//   - A1 item A (19 Dec 2026): first card item D's Flutter credit narrows. A `flutter_test` dev
//     dependency alone earns nothing. A repository earns at most one Flutter runner-configuration
//     credit, however many manifests qualify, for a pubspec.yaml with that dependency, not beneath a
//     test, example, demo, fixture, sample, mock, vendored or CI directory (`isV28NonProductionPath`)
//     nor a template or generated one, whose own package (by path; a nested pubspec.yaml is another
//     package) holds a tracked, readable (regular, within the content limit, not an LFS pointer)
//     `test/**/*_test.dart` with a recognised declaration: an uncommented `test(` or `testWidgets(`
//     call registered in a supported top-level main or nested group, with a literal description and
//     function literal, no `skip:` other than `false` on it or an enclosing group, and no library
//     `@Skip(`. Its body must read as asserting and contain a direct `expect(` on a nonliteral
//     subject. Uncertain registration, exits and assertion control flow are declined. Anything else,
//     earns nothing, including qualified or `.skip` group calls. Parsing refuses inputs beyond
//     64 nested interpolations or two million
//     bracket, argument and assertion-scan work units. The manifest and test are cited; a test's existence is not
//     evidence that it ran or passed. Without an eligible test this Flutter reading adds no credit,
//     so a dependency alone neither softens v27's no-concrete-test finding nor lifts its score.
//     .NET and react-scripts credit is unchanged. This narrows existing v28 item D; qualifying
//     Flutter tests can still raise v28 over v27 by item D, and item B below can raise it too.
//   - A1 item B (19 Dec 2026): a conftest.py that the pytest collection analysis establishes as
//     support (no run directly targets it, no python_files in force for a run that collects it may
//     match it, and no such run may read configuration above the root) leaves both the numerator and the
//     denominator of `non_hollow_test_share`; it is cited as support, not as a test, and A1's note
//     says how many were left out. Where python_files may match it or collection cannot be ruled
//     out, v27's treatment stands, except a directly targeted conftest is treated as a test module;
//     hook, skip and deselection rules still govern the tests. A repository of support files alone
//     keeps v27's zero; `test_to_source_ratio` is unchanged. This
//     can raise A1, and through it code trust and the composite, above v27.
//   - B3 item C (19 Dec 2026): a bounded, offline reading of connected GitHub Actions workflows
//     (`readV28ConnectedWorkflows`): a `workflow_run` name that exactly one inventoried workflow
//     carries, and a local `uses: ./.github/workflows/...` whose tracked path is readable, each cited at
//     the referencing line with the workflow it resolves to; an upstream-success requirement only
//     where every recognized publishing job's own `if:` has a top-level `&&` term
//     `github.event.workflow_run.conclusion == 'success'`; other triggers are named and their
//     checks are not established, so the overall release gate is not established. Traversal is
//     bounded; unresolved, ambiguous, dynamic, unread, untracked, unplaced and cyclic references
//     are disclosed as not resolved. Evidence only:
//     no B3 metric, finding, note or score moves, and #517's release-without-gate rule is unchanged.
// The public default remains v17; callers must opt in explicitly. This declaration carries
// no precision or recall claim, and no holdout or calibration has run.
export const WITAN_RUBRIC_VERSION_V28 = 'witan-rubric-v28-prospective-2026-11-20';

// Calibration-claim policy. The shared/public default is deliberately decoupled from rubric
// iteration: prospective rubrics are available only by explicit opt-in — a committed evaluation
// harness, or (on main after 0.4.4) the unreleased public
// `cejel scan --rubric-pin <version>` flag (src/index.ts) —
// and inherit no precision, recall, false-positive-rate, or other calibration claim from v17.
// Promotion to public default requires a fresh authenticated untouched holdout and a separately
// recorded default decision; `--rubric-pin` does not itself constitute that decision.
export const WITAN_LAST_CALIBRATED_RUBRIC_VERSION = WITAN_RUBRIC_VERSION_V17;
export const WITAN_PROSPECTIVE_RUBRIC_VERSIONS = Object.freeze([
  WITAN_RUBRIC_VERSION_V18,
  WITAN_RUBRIC_VERSION_V19,
  WITAN_RUBRIC_VERSION_V20,
  WITAN_RUBRIC_VERSION_V21,
  WITAN_RUBRIC_VERSION_V22,
  WITAN_RUBRIC_VERSION_V23,
  WITAN_RUBRIC_VERSION_V24,
  WITAN_RUBRIC_VERSION_V25,
  WITAN_RUBRIC_VERSION_V26,
  WITAN_RUBRIC_VERSION_V27,
  WITAN_RUBRIC_VERSION_V28,
] as const);

// The complete set of rubric identifiers a caller may explicitly select: the calibrated default
// plus every wired prospective rubric. This is deliberately narrower than "every rubric version
// this package has ever implemented" (v0-v16 remain load-bearing for historical fixtures and
// regression tests, but are not offered as a live selection) — it is the same "callers must opt
// in explicitly" set every V18-V27 constant above documents.
export const WITAN_SELECTABLE_RUBRIC_VERSIONS = Object.freeze([
  WITAN_LAST_CALIBRATED_RUBRIC_VERSION,
  ...WITAN_PROSPECTIVE_RUBRIC_VERSIONS,
] as const);

/**
 * Fail closed on an explicitly supplied rubric selector that isn't wired. Passing an unwired or
 * misspelled rubric string must not silently fall through to whatever default `createWitanReport`
 * happens to apply to an unrecognized version string — that produces a certificate whose
 * `rubricVersion` field states a rubric that did not actually run. Absence is not covered here:
 * an absent selector legitimately takes the default, checked by the caller before invoking this.
 */
export function assertSelectableRubricVersion(rubricVersion: string): void {
  if ((WITAN_SELECTABLE_RUBRIC_VERSIONS as readonly string[]).includes(rubricVersion)) return;
  throw new Error(
    `Cejel: unrecognized rubric version: "${rubricVersion}". Accepted values: ${WITAN_SELECTABLE_RUBRIC_VERSIONS.join(', ')}.`,
  );
}

/** True for any rubric that has not cleared the calibration gate (currently v18-v28). */
export function isProspectiveRubricVersion(rubricVersion: string): boolean {
  return (WITAN_PROSPECTIVE_RUBRIC_VERSIONS as readonly string[]).includes(rubricVersion);
}

/**
 * Human-facing warning for a prospective-rubric certificate — terminal, HTML, and Markdown
 * renderers. Deliberately never attached to report.json/attestation.json/badge.json: adding a
 * field to those schemas would change their shape for every scan, including the calibrated
 * default, which is exactly the default-path behavior change `--rubric-pin` must never cause.
 * Those artifacts already name the exact rubric that ran via the existing `rubricVersion` field;
 * any downstream consumer can call `isProspectiveRubricVersion` on it. summary.json carries a
 * plain-words restatement of it, `plainSummary.prospectiveNotice` (src/plain-summary.ts), present
 * only when the rubric is prospective; this exact text is not written to summary.json.
 */
export const PROSPECTIVE_RUBRIC_NOTICE =
  'PROSPECTIVE / UNCALIBRATED RUBRIC — this rubric has not cleared a calibration gate. Scores, verdicts, and findings produced under it carry no precision/recall claim and are not comparable to a calibrated certificate.';
