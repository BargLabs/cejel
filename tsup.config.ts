import { defineConfig } from 'tsup';

import { bundleMetafilePlugin } from './scripts/sbom/metafile-plugin.mjs';

// The published `cejel` bin must run under plain `node` via `npx @cejel/cejel`. This
// package ships with empty `dependencies` (see package.json) — there is no node_modules
// resolve step for a real npm dependency at install time, so tsup's default bundling
// (everything reachable from the entry point, including `zod`) is what makes the
// published dist runnable standalone. Second entry: the MCP stdio server bin
// (dist/mcp/index.js) — same bundling story, same offline guarantee.
// Second build: the release library entry, `@cejel/cejel/release` (src/release/index.ts), for
// hosted. It loads in a Cloudflare Worker with nodejs_compat, so it has none of the CLI's banner
// (node:module's createRequire), no shims, and a neutral platform: the build fails if anything in
// it reaches a Node built-in other than node:crypto, which stays an import for the runtime to give.
export default defineConfig([
  {
    entry: [
      'src/index.ts',
      'src/calibration/llm-detector.ts',
      'src/mcp/index.ts',
      'src/packs/decision-contracts/index.ts',
    ],
    format: ['esm'],
    platform: 'node',
    target: 'node18',
    shims: true,
    banner: {
      js: `#!/usr/bin/env node
import { createRequire as __cejelCreateRequire } from 'node:module';
const require = __cejelCreateRequire(import.meta.url);`,
    },
    // Every output but dist/release/, which the second build below writes, so the two builds can
    // run in either order.
    clean: ['!release/**'],
    // Writes .build/metafiles/package.json, the input list the bundle SBOM is generated from.
    esbuildPlugins: [bundleMetafilePlugin('package')],
  },
  {
    entry: { 'release/index': 'src/release/index.ts' },
    format: ['esm'],
    platform: 'neutral',
    target: 'es2022',
    external: ['node:crypto'],
    // Keep the node: prefix: a Worker resolves node:crypto, and tsup would otherwise strip it.
    removeNodeProtocol: false,
    dts: { entry: { 'release/index': 'src/release/index.ts' }, compilerOptions: { incremental: false, composite: false } },
    clean: false,
    esbuildPlugins: [bundleMetafilePlugin('package-release')],
  },
]);
