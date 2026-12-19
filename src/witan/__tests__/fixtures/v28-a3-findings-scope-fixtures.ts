// Synthetic repositories for the v28 A3 findings-scope card (goal_cejel_v28_a3_findings_scope,
// operator rulings of 9 Dec 2026). Every file below is written for these tests; none is copied from
// a real repository. Each fixture is one commit.

import { lfsPointerFor } from './false-assurance-fixtures.js';

export interface V28A3FindingsScopeFixture {
  readonly name: string;
  readonly commits: readonly Readonly<Record<string, string | null>>[];
}

const CI_WORKFLOW = (name: string) =>
  `name: ${name}\non:\n  push:\n    branches: [main]\n  pull_request:\njobs:\n  ${name}:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci\n      - run: npm test\n`;

const EXPRESS_SERVER =
  "const express = require('express');\nconst health = require('./src/routes/health');\nconst logger = require('./src/logger');\nconst app = express();\nhealth(app);\napp.get('/', (req, res) => { logger.info('root'); res.send('ok'); });\napp.listen(process.env.PORT || 3000);\n";

const DOCKERFILE_WITHOUT_HEALTHCHECK = [
  'FROM node:20-slim',
  'WORKDIR /app',
  'COPY . .',
  'RUN npm ci --omit=dev',
  'USER node',
  'EXPOSE 3000',
  'CMD ["node", "server.js"]',
  '',
].join('\n');

const NODE_TEST =
  "const test = require('node:test');\nconst assert = require('node:assert');\n\ntest('ok', () => {\n  assert.strictEqual(1, 1);\n});\n";

// A service whose A3 metrics are every production-readiness check, five of six workflow and deploy
// signals, four observability files and four rollback notes, and whose one runtime Dockerfile has
// no healthcheck from any source.
const SERVICE_AT_3_9: Readonly<Record<string, string>> = {
  'package.json': `${JSON.stringify({ name: 'svc', version: '1.0.0', main: 'server.js', scripts: { build: 'tsc -p .', start: 'node server.js', test: 'node --test' }, dependencies: { express: '4.19.2', pino: '9.0.0' } }, null, 2)}\n`,
  'README.md': '# svc\n',
  LICENSE: 'MIT\n',
  'server.js': EXPRESS_SERVER,
  'src/routes/health.js': "module.exports = (app) => app.get('/health', (req, res) => res.json({ status: 'ok' }));\n",
  'src/middleware/error.js':
    "module.exports = function errorHandler(err, req, res, next) {\n  res.status(500).json({ error: 'internal' });\n};\n",
  'src/logger.js': "const pino = require('pino');\nmodule.exports = pino();\n",
  'src/metrics.js': "const logger = require('./logger');\nmodule.exports = { count: (name) => logger.info({ metric: name }) };\n",
  'src/tracing.js': "const logger = require('./logger');\nmodule.exports = (requestId) => logger.child({ requestId });\n",
  'src/audit.js': "const logger = require('./logger');\nmodule.exports = (event) => logger.info({ audit: event });\n",
  'migrations/001_init.sql': '-- rollback: DROP TABLE accounts;\nCREATE TABLE accounts (id INT);\n',
  'migrations/002_orders.sql': '-- rollback: DROP TABLE orders;\nCREATE TABLE orders (id INT);\n',
  'migrations/003_items.sql': '-- rollback: DROP TABLE items;\nCREATE TABLE items (id INT);\n',
  'migrations/004_notes.sql': '-- rollback: DROP TABLE notes;\nCREATE TABLE notes (id INT);\n',
  '.env.example': 'PORT=3000\nDATABASE_URL=\n',
  '.github/workflows/ci.yml': CI_WORKFLOW('ci'),
  '.github/workflows/lint.yml': CI_WORKFLOW('lint'),
  '.github/workflows/nightly.yml': CI_WORKFLOW('nightly'),
  'fly.toml': 'app = "synthetic-svc"\n\n[http_service]\n  internal_port = 3000\n',
  Dockerfile: DOCKERFILE_WITHOUT_HEALTHCHECK,
  'test/server.test.js': NODE_TEST,
};

/** Item A: the healthcheck finding is reported, and under v28 it no longer caps A3. */
export const V28_A3_SCOPE_ITEM_A_FIXTURES: readonly V28A3FindingsScopeFixture[] = [
  { name: 'v28-a3scope-a-uncovered-dockerfile-metrics-3-9', commits: [SERVICE_AT_3_9] },
  {
    // The same service with no health route: the entrypoint handles requests directly and declares
    // none, so the health-route info finding, which the package.json start script's entrypoint
    // earns, still caps A3.
    name: 'v28-a3scope-a-health-route-finding-still-caps',
    commits: [
      {
        ...SERVICE_AT_3_9,
        'src/routes/health.js': null,
        'server.js':
          "const http = require('node:http');\nconst logger = require('./src/logger');\nhttp.createServer((request, response) => { logger.info(request.url); response.end('ok'); }).listen(3000);\n",
      },
    ],
  },
];

const DIRECT_HTTP_NO_ROUTE =
  "import http from 'node:http';\nhttp.createServer((request, response) => response.end(request.method)).listen(5300);\n";
// A deploy target that names no entrypoint, so A3 applies without a run configuration naming one.
const VERCEL_JSON = '{ "version": 2 }\n';

/** Item B: the health-route finding fires only where a run configuration names the entrypoint. */
export const V28_A3_SCOPE_ITEM_B_FIXTURES: readonly V28A3FindingsScopeFixture[] = [
  {
    name: 'v28-a3scope-b-root-start-script-names-entrypoint',
    commits: [
      {
        'package.json': '{\n  "name": "svc",\n  "scripts": {\n    "build": "node scripts/build.js",\n    "start": "node server/index.js"\n  }\n}\n',
        'scripts/build.js': "console.log('build');\n",
        'server/index.js': DIRECT_HTTP_NO_ROUTE,
        'vercel.json': VERCEL_JSON,
      },
    ],
  },
  {
    name: 'v28-a3scope-b-no-run-configuration',
    commits: [
      {
        'package.json': '{\n  "name": "svc",\n  "scripts": {\n    "build": "node scripts/build.js"\n  }\n}\n',
        'scripts/build.js': "console.log('build');\n",
        'server/index.js': DIRECT_HTTP_NO_ROUTE,
        'vercel.json': VERCEL_JSON,
      },
    ],
  },
  {
    name: 'v28-a3scope-b-mock-api-entrypoint',
    commits: [
      {
        'package.json': '{\n  "name": "svc",\n  "scripts": {\n    "build": "node scripts/build.js"\n  }\n}\n',
        'scripts/build.js': "console.log('build');\n",
        'mock-api/package.json': '{\n  "name": "mock-api",\n  "scripts": {\n    "start": "node server.js"\n  }\n}\n',
        'mock-api/server.js': DIRECT_HTTP_NO_ROUTE,
        'vercel.json': VERCEL_JSON,
      },
    ],
  },
  {
    name: 'v28-a3scope-b-web-package-runs-file-name',
    commits: [
      {
        'package.json': '{\n  "name": "svc",\n  "scripts": {\n    "build": "node scripts/build.js"\n  }\n}\n',
        'scripts/build.js': "console.log('build');\n",
        'web/package.json': '{\n  "name": "web",\n  "scripts": {\n    "start": "node server.mjs"\n  }\n}\n',
        'web/server.mjs': DIRECT_HTTP_NO_ROUTE,
        'vercel.json': VERCEL_JSON,
      },
    ],
  },
  {
    name: 'v28-a3scope-b-same-name-elsewhere',
    commits: [
      {
        'package.json': '{\n  "name": "svc",\n  "scripts": {\n    "build": "node scripts/build.js"\n  }\n}\n',
        'scripts/build.js': "console.log('build');\n",
        'src/ui/package.json': '{\n  "name": "ui",\n  "scripts": {\n    "start": "node bin/server.js"\n  }\n}\n',
        'src/ui/server.js': DIRECT_HTTP_NO_ROUTE,
        'vercel.json': VERCEL_JSON,
      },
    ],
  },
  {
    // dist/ is outside the scanned inventory, so the entrypoint the Dockerfile names is lib/app.js.
    name: 'v28-a3scope-b-dockerfile-cmd-names-entrypoint',
    commits: [
      {
        'package.json': '{\n  "name": "svc",\n  "scripts": {\n    "build": "node scripts/build.js"\n  }\n}\n',
        'scripts/build.js': "console.log('build');\n",
        'lib/app.js': DIRECT_HTTP_NO_ROUTE,
        Dockerfile: 'FROM node:22-alpine\nWORKDIR /srv\nCOPY . .\nCMD ["node", "lib/app.js"]\n',
        'vercel.json': VERCEL_JSON,
      },
    ],
  },
];

const ITEM_C_SERVICE: Readonly<Record<string, string>> = {
  'package.json': `${JSON.stringify({ name: 'svc', version: '1.0.0', main: 'server.js', scripts: { build: 'tsc -p .', start: 'node server.js', test: 'node --test' }, dependencies: { express: '4.19.2' } }, null, 2)}\n`,
  'README.md': '# svc\n',
  LICENSE: 'MIT\n',
  'server.js': "const express = require('express');\nconst app = express();\napp.get('/', (req, res) => res.send('ok'));\napp.listen(process.env.PORT || 3000);\n",
  'migrations/001_init.sql': '-- rollback: DROP TABLE accounts;\nCREATE TABLE accounts (id INT);\n',
  '.github/workflows/ci.yml': CI_WORKFLOW('ci'),
  Procfile: 'web: node server.js\n',
  'test/server.test.js': NODE_TEST,
};

/** Item C: a docs/ file is read for rollback_safety_depth only where it can be read as text. */
export const V28_A3_SCOPE_ITEM_C_FIXTURES: readonly V28A3FindingsScopeFixture[] = [
  {
    name: 'v28-a3scope-c-docs-design-file-pointer',
    commits: [
      {
        ...ITEM_C_SERVICE,
        '.gitattributes': '*.fig filter=lfs diff=lfs merge=lfs -text\n',
        'docs/design/brand.fig': lfsPointerFor('binary design file bytes'),
      },
    ],
  },
  {
    name: 'v28-a3scope-c-docs-rollback-note',
    commits: [
      {
        ...ITEM_C_SERVICE,
        '.gitattributes': '*.fig filter=lfs diff=lfs merge=lfs -text\n',
        'docs/design/brand.fig': lfsPointerFor('binary design file bytes'),
        'docs/rollback.md': '# Rollback\n\nTo roll back, redeploy the previous release.\n',
      },
    ],
  },
];

export const V28_A3_SCOPE_FIXTURES: readonly V28A3FindingsScopeFixture[] = [
  ...V28_A3_SCOPE_ITEM_A_FIXTURES,
  ...V28_A3_SCOPE_ITEM_B_FIXTURES,
  ...V28_A3_SCOPE_ITEM_C_FIXTURES,
];
