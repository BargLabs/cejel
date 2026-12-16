// Cejel's own report.json, read for the release certificate's codebase rating section.

import { type WitanReport, WitanReportSchema } from '../witan/schemas.js';
import { ReleaseInputError } from './errors.js';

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
