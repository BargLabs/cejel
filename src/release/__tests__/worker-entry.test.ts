// @cejel/cejel/release loads where hosted runs it: a Cloudflare Worker with nodejs_compat. The entry
// is bundled as the package build bundles it (neutral platform, node:crypto left to the runtime),
// then run in a bare VM context: no process, no Buffer, no require beyond node:crypto, no fetch. It
// must load there, build a record, render the certificate and read a range through a fetch it is
// given, with the same bytes as the Node build of the same sources.

import * as nodeCrypto from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { build } from 'tsup';
import { beforeAll, describe, expect, it } from 'vitest';

import * as nodeEntry from '../index.js';
import { REPO, claimRecordBytes, gateRecordBytes, readRange } from './fixtures/release.js';

type Entry = typeof nodeEntry;

/** The Node built-ins a Worker with nodejs_compat gives this entry. The entry may ask for no other. */
const WORKER_BUILTINS = new Set(['node:crypto']);

let bundle = '';
let requested: string[] = [];
let worker: Entry;

beforeAll(async () => {
  const outDir = mkdtempSync(join(tmpdir(), 'cejel-release-worker-'));
  await build({
    config: false,
    entry: { index: 'src/release/index.ts' },
    format: ['cjs'],
    platform: 'neutral',
    target: 'es2022',
    external: ['node:crypto'],
    removeNodeProtocol: false,
    outDir,
    silent: true,
    dts: false,
    clean: false,
    splitting: false,
  });
  const file = readdirSync(outDir).find((f) => f.endsWith('.js') || f.endsWith('.cjs'));
  if (file === undefined) throw new Error('no bundle written');
  bundle = readFileSync(join(outDir, file), 'utf8');

  const module = { exports: {} as Record<string, unknown> };
  const context = vm.createContext({
    module,
    exports: module.exports,
    require: (id: string) => {
      requested.push(id);
      if (!WORKER_BUILTINS.has(id)) throw new Error(`a Worker does not provide ${id}`);
      return nodeCrypto;
    },
    // The web globals a Worker has, and nothing Node-only.
    TextEncoder,
    TextDecoder,
    URL,
    console,
  });
  vm.runInContext(bundle, context, { filename: 'release-worker.cjs' });
  worker = module.exports as unknown as Entry;
}, 120_000);

const input = () => ({
  repository: REPO,
  apiUrl: 'https://api.github.com',
  readAt: '2026-12-14T12:00:00Z',
  tool: { name: 'cejel', version: '0.0.0-test' },
  release: 'v1.1.0',
  previous: 'v1.0.0',
});

function make(entry: Entry) {
  const record = entry.buildReleaseRecord({
    ...input(),
    range: readRange([12, 13]),
    gate: entry.parseGateRecord(new Uint8Array(gateRecordBytes({ statuses: { lessons_hold: 'context' } })), 'darz-record.json'),
    claims: [entry.parseClaimRecord(new Uint8Array(claimRecordBytes({ pullRequest: 13, verdict: 'fail' })), 'claim-13.json')],
  });
  const { sha256, bytes } = entry.serializeReleaseRecord(record);
  return {
    sha256,
    record: new TextDecoder().decode(bytes),
    statement: new TextDecoder().decode(entry.serializeReleaseStatement(entry.buildReleaseStatement(record))),
    certificate: entry.renderReleaseCertificate(record),
    terminal: entry.renderReleaseTerminal(record),
  };
}

describe('the release entry in a Worker-like context', () => {
  it('asks for no Node built-in but node:crypto, and touches no process, Buffer or global fetch', () => {
    expect(requested.every((id) => WORKER_BUILTINS.has(id))).toBe(true);
    expect(requested).toContain('node:crypto');
    const requires = [...bundle.matchAll(/\brequire\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1]);
    expect(new Set(requires)).toEqual(new Set(['node:crypto']));
    expect(bundle).not.toMatch(/\bprocess\.(?:env|argv|cwd|exit)\b/);
    expect(bundle).not.toMatch(/\bBuffer\.from\b/);
  });

  it('builds the record and renders the certificate with the same bytes as Node', () => {
    const inWorker = make(worker);
    const inNode = make(nodeEntry);
    expect(inWorker).toEqual(inNode);
    expect(JSON.parse(inWorker.record).summary.result).toBe('failed');
  });

  it('reads a range through the fetch it is given', async () => {
    const calls: string[] = [];
    const respond = (body: unknown) => ({ status: 200, headers: { get: () => null }, text: async () => JSON.stringify(body) });
    const fetch: nodeEntry.FetchLike = async (url) => {
      calls.push(url);
      if (url.endsWith('/commits/v1.1.0')) return respond({ sha: 'a'.repeat(40) });
      if (url.includes('/tags')) return respond([]);
      if (url.includes('/pulls')) return respond([]);
      return { status: 404, headers: { get: () => null }, text: async () => '' };
    };
    const range = await worker.readReleaseRange({ repo: REPO, release: 'v1.1.0', fetch });
    expect(range.status).toBe('read');
    expect(range.basis).toBe('release_commit_only');
    expect(calls.every((u) => u.startsWith('https://api.github.com/'))).toBe(true);
  });

  it('parses a range file and refuses a bad one with ReleaseInputError', () => {
    const good = new TextEncoder().encode(JSON.stringify(readRange([12])));
    expect(worker.parseReleaseRange(good, 'range.json').pullRequests).toHaveLength(1);
    expect(() => worker.parseReleaseRange(new TextEncoder().encode('{}'), 'range.json')).toThrow(/release range|repository/);
  });
});
