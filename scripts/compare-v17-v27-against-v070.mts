// Item H (goal_cejel_v28_a5_claim_status_tightening_2026-12-09):
// Compare serialized Witan reports for rubrics v17 through v27 byte for byte between a v0.7.0
// worktree and this branch on all synthetic fixtures (excluding host-symlink fixtures) and the
// behaviour corpus.
//
// Usage:
//   node --import tsx scripts/compare-v17-v27-against-v070.mts --baseline <path-to-v0.7.0-worktree>

import { readdirSync, realpathSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURES_DIR = join(ROOT, 'src/witan/__tests__/fixtures');

const args = process.argv.slice(2);
const baselineIdx = args.indexOf('--baseline');
if (baselineIdx === -1 || !args[baselineIdx + 1]) {
  process.stderr.write('usage: --baseline <path-to-v0.7.0-worktree>\n');
  process.exit(2);
}
const BASELINE = resolve(args[baselineIdx + 1] as string);

const imp = (base: string, rel: string) => import(pathToFileURL(join(base, 'src/witan', rel)).href);

const curPublic = await imp(ROOT, 'public-scan.ts');
const curAttest = await imp(ROOT, 'attestation.ts');
const curVersions = await imp(ROOT, 'rubric-version.ts');

const basePublic = await imp(BASELINE, 'public-scan.ts');
const baseAttest = await imp(BASELINE, 'attestation.ts');

const { buildFalseAssuranceFixture } = await imp(ROOT, '__tests__/fixtures/false-assurance-fixtures.ts');
const { BEHAVIOUR_CORPUS, buildBehaviourFixture } = await imp(ROOT, '__tests__/fixtures/behaviour-corpus.ts');

const rubrics: string[] = [...curVersions.WITAN_SELECTABLE_RUBRIC_VERSIONS].filter(
  (v: string) => v !== curVersions.WITAN_RUBRIC_VERSION_V28,
);

type Shaped = {
  name: string;
  commits?: unknown[];
  files?: object;
  build?: () => string;
  symlinksToHostDirectory?: object;
};

const byName = new Map<string, Shaped>();
for (const file of readdirSync(FIXTURES_DIR).filter((name) => name.endsWith('-fixtures.ts')).sort()) {
  const mod = await imp(ROOT, `__tests__/fixtures/${file}`);
  for (const value of Object.values(mod)) {
    if (!Array.isArray(value)) continue;
    for (const item of value as Shaped[]) {
      if (!item || typeof item !== 'object' || typeof item.name !== 'string') continue;
      if (!Array.isArray(item.commits) && !(item.files && typeof item.files === 'object') && typeof item.build !== 'function') {
        continue;
      }
      if (!byName.has(item.name)) byName.set(item.name, item);
    }
  }
}

const buildSynthetic = (fixture: Shaped): string =>
  Array.isArray(fixture.commits)
    ? buildFalseAssuranceFixture(fixture)
    : typeof fixture.build === 'function'
      ? fixture.build()
      : buildFalseAssuranceFixture({ name: fixture.name, commits: [fixture.files] });

let synthSame = 0;
let synthDiff = 0;
let synthSkipped = 0;
let corpusSame = 0;
let corpusDiff = 0;
const diffs: string[] = [];

function compareOne(
  set: 'synthetic' | 'corpus',
  name: string,
  dir: string,
  options: Record<string, unknown>,
): void {
  const real = realpathSync(dir);
  for (const rubricVersion of rubrics) {
    const baseReport = basePublic.scoreRepoWithPublicCejel({ ...options, repoPath: dir, rubricVersion });
    const curReport = curPublic.scoreRepoWithPublicCejel({ ...options, repoPath: dir, rubricVersion });
    const baseText: string = baseAttest.serializeWitanReport(baseReport).split(real).join('<scan>').split(dir).join('<scan>');
    const curText: string = curAttest.serializeWitanReport(curReport).split(real).join('<scan>').split(dir).join('<scan>');
    if (baseText === curText) {
      if (set === 'synthetic') synthSame += 1;
      else corpusSame += 1;
    } else {
      if (set === 'synthetic') synthDiff += 1;
      else corpusDiff += 1;
      if (diffs.length < 30) diffs.push(`${set}/${name} (${rubricVersion})`);
    }
  }
}

let done = 0;
for (const [name, fixture] of [...byName.entries()].sort(([a], [b]) => a.localeCompare(b))) {
  if (Object.keys(fixture.symlinksToHostDirectory ?? {}).length > 0) {
    synthSkipped += 1;
    continue;
  }
  let dir: string | undefined;
  try {
    dir = buildSynthetic(fixture);
    compareOne('synthetic', name, dir, {
      productSlug: 'synthetic-v28-whole',
      productDisplayName: 'Synthetic v28 whole',
      generatedAt: '2026-11-24T00:00:00.000Z',
      ingestPatterns: [],
      autoDiscoverIngest: false,
    });
  } finally {
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
  if (++done % 200 === 0) process.stderr.write(`synthetic ${done}/${byName.size - synthSkipped}\n`);
}

for (const fixture of BEHAVIOUR_CORPUS as { name: string }[]) {
  let dir: string | undefined;
  try {
    dir = buildBehaviourFixture(fixture);
    compareOne('corpus', fixture.name, dir, {
      productSlug: fixture.name,
      productDisplayName: fixture.name,
      generatedAt: '2026-11-24T00:00:00.000Z',
      ingestPatterns: [],
      autoDiscoverIngest: false,
    });
  } finally {
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
}

process.stdout.write(
  [
    `rubrics compared: ${rubrics.length} (${rubrics[0]} to ${rubrics[rubrics.length - 1]})`,
    `synthetic: ${synthSame} of ${synthSame + synthDiff} reports byte-identical (${synthSkipped} symlink fixture(s) skipped)`,
    `corpus: ${corpusSame} of ${corpusSame + corpusDiff} reports byte-identical`,
    `fields normalised: none (scan temp directory written as <scan>)`,
    ...(diffs.length > 0 ? [`diffs (${diffs.length}):`, ...diffs.map((d) => `  ${d}`)] : []),
  ].join('\n') + '\n',
);

if (synthDiff > 0 || corpusDiff > 0) process.exit(1);
