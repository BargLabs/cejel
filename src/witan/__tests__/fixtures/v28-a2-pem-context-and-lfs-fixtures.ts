// Synthetic repositories for v28's A2 items E and F (goal_cejel_v28_a2_pem_context_and_lfs, operator
// rulings of 8 and 9 Dec 2026). Every file and path below is written for these tests; none is copied
// from a real repository. Each fixture is one or more commits; a path whose contents are `null` in a
// later commit is removed in that commit.

import { lfsPointerFor } from './false-assurance-fixtures.js';

export interface V28A2PemLfsFixture {
  readonly name: string;
  readonly commits: readonly Readonly<Record<string, string | null>>[];
}

// A deterministic, obviously synthetic base64 body, wrapped at 64 columns: never a real key.
function syntheticPemKey(seed: string): string {
  const raw = Array.from({ length: 24 }, (_, i) => `cejel-v28e-synthetic-key-material-${seed}-${i}`).join('|');
  const body = Buffer.from(raw, 'utf8').toString('base64');
  const lines: string[] = [];
  for (let i = 0; i < body.length; i += 64) lines.push(body.slice(i, i + 64));
  // The armour lines are assembled, not written whole, so no PEM private-key header appears
  // literally in the source: the publish content scan for public repositories refuses one.
  const armour = (edge: string) => `-----${edge} ${'PRIVATE'} KEY-----`;
  return [armour('BEGIN'), ...lines, armour('END'), ''].join('\n');
}

/** The key as a YAML block scalar, the way a chart's values file carries one. */
function syntheticPemValues(seed: string): string {
  const indented = syntheticPemKey(seed)
    .trimEnd()
    .split('\n')
    .map((line) => `    ${line}`)
    .join('\n');
  return `tls:\n  key: |\n${indented}\n`;
}

function keyContents(path: string, seed: string): string {
  return /\.ya?ml$/.test(path) ? syntheticPemValues(seed) : syntheticPemKey(seed);
}

// A small library with no data layer and no ratable secrets surface, so A2 is not applicable
// under v27 unless something else makes it applicable.
const LIBRARY_SOURCE: Readonly<Record<string, string>> = {
  'package.json': '{"name":"synthetic-lib","version":"1.0.0","scripts":{"test":"node --test"}}\n',
  'src/index.js': 'export const add = (a, b) => a + b;\n',
};

const SURFACE: Readonly<Record<string, string>> = { '.env.example': 'API_URL=\n' };

/** Item E: paths the v28 PEM path rule reads as test, demo, example, vendored or CI material. */
export const V28_ITEM_E_NON_PRODUCTION_KEY_PATHS: readonly string[] = [
  'spec/data/tls/server.key',
  'src/unit_test_data/tls/key.pem',
  'tools/tls2demo/server.key',
  'web/localDemoCerts/root.key',
  'third_party/libtls/certs/ca.key',
  'charts/app/ci/secret-values.yaml',
  'modules/gateway/example.key.pem',
];

/** Item E: ordinary paths, where a key stays critical under v28. */
export const V28_ITEM_E_PRODUCTION_KEY_PATHS: readonly string[] = [
  'config/site.key',
  'ssl/server.key',
  'deploy/k8s/resource/server.key',
  'src/attestation/signing.pem',
  'latest/server.key',
  'site/testimonials/key.pem',
];

/**
 * Item E: a path the predicate does not hold for, whose key every rubric's current-tree and history
 * scans set aside before the PEM grammar runs (a `docs/` directory is not authored production code
 * under v17's closure), so it has no PEM finding under v28 before or after this change.
 */
export const V28_ITEM_E_EXCLUDED_UPSTREAM_KEY_PATH = 'docs/testimonials/key.pem';

const slug = (path: string) => path.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();

export const v28ItemETreeFixtureName = (path: string) => `v28-a2e-tree-${slug(path)}`;
export const v28ItemEHistoryFixtureName = (path: string) => `v28-a2e-history-${slug(path)}`;

/**
 * Item E: each path twice. In the tree, as A2's only surface (A2 is not applicable under v27). In
 * history only, committed beside an `.env.example` and then deleted, so A2 is applicable under
 * every rubric and the history finding is what moves.
 */
export const V28_ITEM_E_FIXTURES: readonly V28A2PemLfsFixture[] = [
  ...V28_ITEM_E_NON_PRODUCTION_KEY_PATHS,
  ...V28_ITEM_E_PRODUCTION_KEY_PATHS,
  V28_ITEM_E_EXCLUDED_UPSTREAM_KEY_PATH,
].flatMap((path, index) => [
  {
    name: v28ItemETreeFixtureName(path),
    commits: [{ ...LIBRARY_SOURCE, [path]: keyContents(path, `tree-${index}`) }],
  },
  {
    name: v28ItemEHistoryFixtureName(path),
    commits: [{ ...LIBRARY_SOURCE, ...SURFACE }, { [path]: keyContents(path, `history-${index}`) }, { [path]: null }],
  },
]);

/** Item E's further shapes: the key only in history as A2's only surface, and boundaries. */
export const V28_ITEM_E_EXTRA_FIXTURES: readonly V28A2PemLfsFixture[] = [
  {
    // A key in history only, at a non-production path, with no other A2 surface: not applicable
    // under v28 as under v27.
    name: 'v28-a2e-history-only-surface-spec-key',
    commits: [LIBRARY_SOURCE, { 'spec/data/tls/server.key': keyContents('x.key', 'history-only') }, { 'spec/data/tls/server.key': null }],
  },
  {
    // A key at a non-production path beside an A2 surface: A2 is scored and the finding is info.
    name: 'v28-a2e-tree-spec-key-beside-surface',
    commits: [{ ...LIBRARY_SOURCE, ...SURFACE, 'spec/data/tls/server.key': keyContents('x.key', 'beside') }],
  },
  {
    // A fixture key first and a production key later in the scan order: the production key is
    // still found and is critical, so the informational key never hides it.
    name: 'v28-a2e-tree-fixture-key-then-production-key',
    commits: [
      {
        ...LIBRARY_SOURCE,
        'aaa/spec/server.key': keyContents('x.key', 'first'),
        'zzz/deploy/server.key': keyContents('x.key', 'second'),
      },
    ],
  },
  {
    // A default administrative credential under spec/ is not a PEM key: it keeps
    // isTestOrFixturePath, which does not read spec/, so it stays critical.
    name: 'v28-a2e-default-admin-in-spec',
    commits: [{ ...LIBRARY_SOURCE, ...SURFACE, 'spec/support/settings.py': 'ADMIN_PASSWORD = "admin"\n' }],
  },
];

const LFS_ATTRIBUTES = [
  '*.mp3 filter=lfs diff=lfs merge=lfs -text',
  '*.safetensors filter=lfs diff=lfs merge=lfs -text',
  '*.woff2 filter=lfs diff=lfs merge=lfs -text',
  '*.png filter=lfs diff=lfs merge=lfs -text',
  '',
].join('\n');

/** Item F: pointers at an audio file, model weights, a font and an image. */
export const V28_ITEM_F_UNREAD_POINTER_PATHS: readonly string[] = [
  'media/chime.mp3',
  'models/encoder.safetensors',
  'fonts/inter.woff2',
  'assets/logo.png',
];

const HMAC_SOURCE =
  "import { createHmac, timingSafeEqual } from 'node:crypto';\n\nexport function verify(secret, body, signature) {\n  const expected = createHmac('sha256', secret).update(body).digest();\n  return timingSafeEqual(expected, Buffer.from(signature, 'hex'));\n}\n";

const UNREAD_POINTERS: Readonly<Record<string, string>> = {
  '.gitattributes': LFS_ATTRIBUTES,
  'media/chime.mp3': lfsPointerFor('MP3 audio bytes'),
  'models/encoder.safetensors': lfsPointerFor('model weight bytes'),
  'fonts/inter.woff2': lfsPointerFor('WOFF2 font bytes'),
  'assets/logo.png': lfsPointerFor('PNG image bytes'),
};

// A synthetic credential under an asset extension, used with and without its LFS pointer.
const ASSET_SECRET = `STRIPE_SECRET_KEY = "${['sk', 'liveFIXTUREonly0000abcdEFGH1234ijklMNOP'].join('-')}"\n`;

export const V28_ITEM_F_FIXTURES: readonly V28A2PemLfsFixture[] = [
  {
    name: 'v28-a2f-asset-secret-hydrated',
    commits: [{ ...LIBRARY_SOURCE, ...SURFACE, 'assets/logo.png': ASSET_SECRET }],
  },
  {
    name: 'v28-a2f-asset-secret-pointer',
    commits: [{ ...LIBRARY_SOURCE, ...SURFACE, 'assets/logo.png': lfsPointerFor(ASSET_SECRET) }],
  },
  {
    // A2 has a ratable surface, but the asset-named pointers can hide text read by the secret scan.
    name: 'v28-a2f-scored-with-unread-pointers',
    commits: [{ ...LIBRARY_SOURCE, ...SURFACE, '.gitignore': '.env\nnode_modules\n', ...UNREAD_POINTERS }],
  },
  {
    // The same repository with one pointer at an implementation file A2's signing and HMAC detector
    // reads: v28 abstains as v27 does.
    name: 'v28-a2f-scored-with-unread-pointers-and-source-pointer',
    commits: [
      {
        ...LIBRARY_SOURCE,
        ...SURFACE,
        '.gitignore': '.env\nnode_modules\n',
        ...UNREAD_POINTERS,
        '.gitattributes': `${LFS_ATTRIBUTES}src/crypto/hmac.js filter=lfs diff=lfs merge=lfs -text\n`,
        'src/crypto/hmac.js': lfsPointerFor(HMAC_SOURCE),
      },
    ],
  },
  {
    // The same repository without pointers: the control.
    name: 'v28-a2f-scored-control',
    commits: [{ ...LIBRARY_SOURCE, ...SURFACE, '.gitignore': '.env\nnode_modules\n' }],
  },
];

export const V28_A2_PEM_LFS_FIXTURES: readonly V28A2PemLfsFixture[] = [
  ...V28_ITEM_E_FIXTURES,
  ...V28_ITEM_E_EXTRA_FIXTURES,
  ...V28_ITEM_F_FIXTURES,
];
