// `cejel attest`: build the release record from a gate record and claim records, and write it with
// its SHA-256, its unsigned in-toto Statement and the release certificate.
//
// Offline, like every other cejel command: it reads the files it is given and nothing else. The
// release range (which pull requests were merged in the release) comes from GitHub, so it is given
// as a file (--range), read there by hosted or by another tool with readReleaseRange. With no range
// the record says so, and the result is at best not_known.
//
// Record, never stop: the files are written whatever the result. Only a usage error (exit 64) stops
// them being written.
//
// `cejel attest --record <release-record.json>` renders a stored record again, a record made by
// hosted included: it reads the record, refuses one that is not exactly as cejel writes it or does
// not hold together, and writes the same four files. With the same cejel version and the same
// report, the certificate has the same bytes as the one made with the record.

import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

import { refuseSymlinkedOutputs, writeOutputFiles } from '../output-files.js';
import { renderReleaseCertificate, renderReleaseTerminal } from './certificate.js';
import { ReleaseInputError } from './errors.js';
import { DEFAULT_API_URL } from './github-client.js';
import { type ReleaseRangeFile, readReleaseRangeFile } from './range.js';
import { type ReleaseReportInput, readCejelReport } from './report-input.js';
import {
  type ClaimInput,
  type GateInput,
  RELEASE_CERTIFICATE_FILE,
  RELEASE_RECORD_FILE,
  RELEASE_RECORD_STATEMENT_FILE,
  buildReleaseRecord,
  type ReleaseRecord,
  buildReleaseStatement,
  parseClaimRecord,
  parseGateRecord,
  parseReleaseRecord,
  serializeReleaseRecord,
  serializeReleaseStatement,
} from './record.js';

export const ATTEST_EXIT = { holds: 0, failed: 1, notKnown: 2, usage: 64, internal: 70 } as const;

export const RELEASE_OUTPUT_FILES = [
  RELEASE_RECORD_FILE,
  `${RELEASE_RECORD_FILE}.sha256`,
  RELEASE_RECORD_STATEMENT_FILE,
  RELEASE_CERTIFICATE_FILE,
] as const;

export const ATTEST_USAGE = `Usage: cejel attest <owner>/<repo> --release <tag|sha> --gate <file> --out <dir> [options]
       cejel attest --record <release-record.json> --out <dir> [--report <file>]

Builds the release record from what the gate check (Darz) and the claim check
(Dunstan) found for a release, and writes it with the release certificate.
Record, never stop: every gate row and claim row is carried unchanged, fail and
unverifiable included, and every pull request merged in the release is listed;
one with no claim record is not known (no_claim_record), never left out.

Offline: cejel reads only the files given. Which pull requests were merged in
the release is read from GitHub, so it is given as a file (--range). With no
range, the record says so and the result is at best not_known.

Options:
  --release <tag|sha>    the release (required)
  --previous <tag|sha>   the previous release, as the range was read
  --gate <file>          the gate record: darz-record.json or
                         darz-record.intoto.json (required)
  --claim <file>         a claim check record, its in-toto Statement JSON
                         (repeatable)
  --range <file>         the release range, as readReleaseRange returns it
  --report <file>        Cejel's report.json for the repository at the release
                         commit, for the codebase rating section; the record
                         names it by its SHA-256
  --api-url <url>        the GitHub API URL the inputs came from, used to name
                         the release commit in the Statement
                         (default ${DEFAULT_API_URL})
  --out <dir>            output directory (required)
  --record <file>        render a stored release-record.json again, one made by
                         a service such as Darz Hosted included; takes only
                         --report (the report the record names) and --out
  --help                 print this help

Writes ${RELEASE_RECORD_FILE}, ${RELEASE_RECORD_FILE}.sha256, ${RELEASE_RECORD_STATEMENT_FILE} (unsigned) and
${RELEASE_CERTIFICATE_FILE}. Signs nothing. With --record, the record is written back
byte for byte, and the certificate made by the cejel version the record names
has the same bytes as the one made with it.

Exit codes: 1 failed (a row or entry failed); 2 not known (none failed, but a
row or entry could not be checked, or a merged pull request has no claim
record); 0 holds (every row that gives a verdict passed; a context row gives
none); 64 usage error, or an input that is not what its flag takes; 70
internal error. The files are written whatever the result, except on a usage
error.
`;

export interface AttestIo {
  stdout(text: string): void;
  stderr(text: string): void;
  /** The tool version written into the record. */
  version: string;
  /** The clock; default the system clock. */
  now?: () => Date;
}

class UsageError extends Error {}

interface AttestArgs {
  mode: 'build';
  repo: string;
  release: string;
  previous: string | null;
  gate: string;
  claims: string[];
  range: string | null;
  report: string | null;
  apiUrl: string;
  out: string;
}

interface RerenderArgs {
  mode: 'record';
  record: string;
  report: string | null;
  out: string;
}

const VALUE_FLAGS = new Set(['--release', '--previous', '--gate', '--claim', '--range', '--report', '--api-url', '--out', '--record']);
const ONCE_FLAGS = new Set(['--release', '--previous', '--gate', '--range', '--report', '--api-url', '--out', '--record']);
/** Flags --record takes; every other flag, and the repository, come from the record. */
const RECORD_FLAGS = new Set(['--record', '--report', '--out']);
/** A tag name or commit SHA as git allows a ref name: no space or control character, none of ~^:?*[\\, no "..", no leading "-". */
const REF_NAME = /^(?!-)(?!.*\.\.)[^\s\x00-\x1f\x7f~^:?*[\\]+$/;
const REPO_NAME = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

function parseAttestArgs(argv: readonly string[]): AttestArgs | RerenderArgs | 'help' {
  const values = new Map<string, string>();
  const claims: string[] = [];
  const positional: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    let arg = argv[i] as string;
    let value: string | undefined;
    if (arg === '--help' || arg === '-h') return 'help';
    if (arg.startsWith('--') && arg.includes('=')) {
      value = arg.slice(arg.indexOf('=') + 1);
      arg = arg.slice(0, arg.indexOf('='));
    }
    if (!arg.startsWith('-')) {
      positional.push(arg);
      continue;
    }
    if (!VALUE_FLAGS.has(arg)) throw new UsageError(`unknown option ${arg}`);
    if (value === undefined) value = argv[++i];
    if (value === undefined || value.length === 0) throw new UsageError(`${arg} needs a value`);
    if (arg === '--claim') {
      claims.push(value);
      continue;
    }
    if (ONCE_FLAGS.has(arg) && values.has(arg)) throw new UsageError(`${arg} is given more than once`);
    if ((arg === '--release' || arg === '--previous') && !REF_NAME.test(value)) {
      throw new UsageError(`${arg} must be a tag or a commit SHA, not "${value}"`);
    }
    if (arg === '--api-url') {
      let u: URL;
      try {
        u = new URL(value);
      } catch {
        throw new UsageError('--api-url must be an https URL');
      }
      if (u.protocol !== 'https:' || u.username !== '' || u.password !== '') throw new UsageError('--api-url must be an https URL');
    }
    values.set(arg, value);
  }
  if (values.has('--record')) {
    const other = [...values.keys(), ...(claims.length > 0 ? ['--claim'] : [])].find((f) => !RECORD_FLAGS.has(f));
    if (other !== undefined) throw new UsageError(`--record takes only --report and --out; ${other} comes from the record`);
    if (positional.length > 0) throw new UsageError('--record takes no <owner>/<repo>; it comes from the record');
    if (!values.has('--out')) throw new UsageError('--out is required');
    return { mode: 'record', record: values.get('--record') as string, report: values.get('--report') ?? null, out: values.get('--out') as string };
  }
  if (positional.length !== 1) throw new UsageError('give exactly one <owner>/<repo>');
  const repo = positional[0] as string;
  if (!REPO_NAME.test(repo)) throw new UsageError(`not an <owner>/<repo>: ${repo}`);
  for (const required of ['--release', '--gate', '--out']) {
    if (!values.has(required)) throw new UsageError(`${required} is required`);
  }
  return {
    mode: 'build',
    repo,
    release: values.get('--release') as string,
    previous: values.get('--previous') ?? null,
    gate: values.get('--gate') as string,
    claims,
    range: values.get('--range') ?? null,
    report: values.get('--report') ?? null,
    apiUrl: (values.get('--api-url') ?? DEFAULT_API_URL).replace(/\/+$/, ''),
    out: values.get('--out') as string,
  };
}

function readInput(path: string, flag: string): Uint8Array {
  try {
    return readFileSync(path);
  } catch {
    throw new UsageError(`cannot read ${flag} ${path}`);
  }
}

function parseInput<T>(flag: string, path: string, parse: (bytes: Uint8Array, name: string) => T): T {
  try {
    return parse(readInput(path, flag), basename(path));
  } catch (e) {
    if (e instanceof ReleaseInputError) throw new UsageError(`${flag} ${e.message}`);
    throw e;
  }
}

/** A range given as a file must be the range of this repository and these refs. */
function checkRange({ range }: ReleaseRangeFile, a: AttestArgs): void {
  if (range.repository.toLowerCase() !== a.repo.toLowerCase()) {
    throw new UsageError(`--range is for ${range.repository}, not ${a.repo}`);
  }
  if (range.release.ref !== a.release) throw new UsageError(`--range is for release ${range.release.ref}, not ${a.release}`);
  if (a.previous !== null) {
    if (range.basis !== 'previous_flag' || range.previous?.ref !== a.previous) {
      throw new UsageError(`--range was not read from --previous ${a.previous}`);
    }
  } else if (range.basis === 'previous_flag') {
    throw new UsageError(`--range was read from a previous release (${range.previous?.ref ?? 'unknown'}); give it as --previous`);
  }
}

interface AttestInputs {
  gate: GateInput;
  claims: ClaimInput[];
  range: ReleaseRangeFile | null;
  report: ReleaseReportInput | null;
}

function readAttestInputs(a: AttestArgs): AttestInputs {
  const range = a.range === null ? null : parseInput('--range', a.range, readReleaseRangeFile);
  if (range !== null) checkRange(range, a);
  return {
    gate: parseInput('--gate', a.gate, parseGateRecord),
    claims: a.claims.map((c) => parseInput('--claim', c, parseClaimRecord)),
    range,
    report: a.report === null ? null : parseInput('--report', a.report, readCejelReport),
  };
}

const EXIT_MEANING: Readonly<Record<number, string>> = {
  0: 'every row that gives a verdict passed (context rows give none)',
  1: 'a row or entry failed',
  2: 'none failed, but a row or entry could not be checked, or a merged pull request has no claim record',
};

/** A version npm can install as given: semver, nothing a shell would read as more than one word. */
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

/** A path as one POSIX shell word. */
function shellWord(value: string): string {
  return /^[A-Za-z0-9_./:@%+=-]+$/.test(value) ? value : `'${value.replace(/'/g, `'\\''`)}'`;
}

/** Text from a record, printed on the terminal: control characters shown as `?`. */
const printable = (value: string): string => value.replace(/[\x00-\x1f\x7f-\x9f]/g, '?');

/**
 * A note when the record was built by another cejel version than this one: the certificate may then
 * differ. The command for the same bytes is printed only when the record's version is plain semver,
 * since the record may come from someone else; the paths are quoted as shell words.
 */
function versionNote(record: ReleaseRecord, version: string, a: RerenderArgs): string | null {
  if (record.tool.name === 'cejel' && record.tool.version === version) return null;
  const same =
    record.tool.name === 'cejel' && SEMVER.test(record.tool.version)
      ? ` For the same bytes, run: npx @cejel/cejel@${record.tool.version} attest --record ${shellWord(a.record)}${a.report === null ? '' : ` --report ${shellWord(a.report)}`} --out ${shellWord(a.out)}`
      : '';
  return `cejel attest: this record was built by ${printable(record.tool.name)} ${printable(record.tool.version)}; this is cejel ${version}. The certificate is made by the version that renders it, so it may differ from the one made with the record.${same}\n`;
}

/** Read the inputs and build or read the record. Throws UsageError for anything given wrong. */
function prepare(a: AttestArgs | RerenderArgs, io: AttestIo): { record: ReleaseRecord; report: ReleaseReportInput | null } {
  if (a.mode === 'record') {
    const record = parseInput('--record', a.record, parseReleaseRecord);
    const report = a.report === null ? null : parseInput('--report', a.report, readCejelReport);
    try {
      // Refuses a report the record does not name, and a missing one it does.
      renderReleaseCertificate(record, { report });
    } catch (e) {
      if (e instanceof ReleaseInputError) throw new UsageError(e.message);
      throw e;
    }
    const note = versionNote(record, io.version, a);
    if (note !== null) io.stderr(note);
    return { record, report };
  }
  const inputs = readAttestInputs(a);
  const readAt = (io.now ?? (() => new Date()))().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const record = buildReleaseRecord({
    repository: a.repo,
    apiUrl: a.apiUrl,
    readAt,
    tool: { name: 'cejel', version: io.version },
    release: a.release,
    previous: a.previous,
    range: inputs.range === null ? null : inputs.range.range,
    rangeSource: inputs.range === null ? null : { name: inputs.range.name, sha256: inputs.range.sha256 },
    gate: inputs.gate,
    claims: inputs.claims,
    report: inputs.report,
  });
  return { record, report: inputs.report };
}

/** Run `cejel attest` with the arguments after `attest`. */
export function runAttestCli(argv: readonly string[], io: AttestIo): number {
  let a: AttestArgs | RerenderArgs;
  let record: ReleaseRecord;
  let report: ReleaseReportInput | null;
  try {
    const parsed = parseAttestArgs(argv);
    if (parsed === 'help') {
      io.stdout(ATTEST_USAGE);
      return 0;
    }
    a = parsed;
    ({ record, report } = prepare(a, io));
  } catch (e) {
    if (e instanceof UsageError) {
      io.stderr(`cejel attest: ${e.message}\n\n${ATTEST_USAGE}`);
      return ATTEST_EXIT.usage;
    }
    const msg = e instanceof Error ? e.message : String(e);
    io.stderr(`cejel attest: internal error: ${msg}\n`);
    return ATTEST_EXIT.internal;
  }

  try {
    refuseSymlinkedOutputs(a.out, RELEASE_OUTPUT_FILES, 'release output');
    const decoder = new TextDecoder();
    const { bytes, sha256 } = serializeReleaseRecord(record);
    const statement = serializeReleaseStatement(buildReleaseStatement(record));
    const options = { report };

    // Written whatever the result: record, never stop.
    writeOutputFiles(
      a.out,
      [
        { name: RELEASE_RECORD_FILE, contents: decoder.decode(bytes) },
        { name: `${RELEASE_RECORD_FILE}.sha256`, contents: `${sha256}  ${RELEASE_RECORD_FILE}\n` },
        { name: RELEASE_RECORD_STATEMENT_FILE, contents: decoder.decode(statement) },
        { name: RELEASE_CERTIFICATE_FILE, contents: renderReleaseCertificate(record, options) },
      ],
      'release output',
    );

    io.stdout(renderReleaseTerminal(record, options));
    io.stdout(
      `\nWrote:\n  ${join(a.out, RELEASE_RECORD_FILE)}  sha256 ${sha256}\n  ${join(a.out, `${RELEASE_RECORD_FILE}.sha256`)}\n  ${join(a.out, RELEASE_RECORD_STATEMENT_FILE)}  unsigned in-toto Statement\n  ${join(a.out, RELEASE_CERTIFICATE_FILE)}\n`,
    );
    io.stdout(`exit ${record.exitCode}: ${EXIT_MEANING[record.exitCode]}\n`);
    return record.exitCode;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    io.stderr(`cejel attest: internal error: ${msg}\n`);
    return ATTEST_EXIT.internal;
  }
}
