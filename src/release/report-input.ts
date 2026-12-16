// Cejel's own report.json, read for the release certificate's codebase rating section.
//
// The record names the report by its file name and the SHA-256 of its bytes, so the rating a
// certificate shows is bound to the record (and to any signature over it). Read a report with
// readCejelReport, which takes the digest from the bytes, and give the same value to
// buildReleaseRecord and to renderReleaseCertificate.

import { createHash } from 'node:crypto';

import { type WitanReport, WitanReportSchema } from '../witan/schemas.js';
import { ReleaseInputError } from './errors.js';

/** A Cejel report as the release record and certificate take it: its name, the SHA-256 of its bytes, and the report. */
export interface ReleaseReportInput {
  name: string;
  sha256: string;
  report: WitanReport;
}

/** Read Cejel's report.json. Anything that is not one is refused, never rated from. */
export function parseCejelReport(bytes: Uint8Array, name: string): WitanReport {
  let doc: unknown;
  try {
    doc = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new ReleaseInputError(`${name} is not UTF-8 JSON`);
  }
  const parsed = WitanReportSchema.safeParse(doc);
  if (!parsed.success) throw new ReleaseInputError(`${name} is not a Cejel report.json`);
  return parsed.data;
}

/** Read Cejel's report.json with the SHA-256 of its bytes, as the release record names it. */
export function readCejelReport(bytes: Uint8Array, name: string): ReleaseReportInput {
  const report = parseCejelReport(bytes, name);
  return { name, sha256: createHash('sha256').update(bytes).digest('hex'), report };
}
