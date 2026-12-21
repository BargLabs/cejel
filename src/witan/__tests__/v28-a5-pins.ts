// goal_cejel_v28_a5_claim_status_tightening_2026-12-09: what v28-a5-claim-status-main-pins.json
// pins for each A5 fixture under v17, v27 and v28, as origin/main (8a318f99c) scored it. The pins
// were captured from main's scoring code at this change's red-tests commit, whose scoring code is
// main's. Under v17 and v27 the projection must stay equal; under v28 no score may rise above it.

import type { WitanReport } from '../schemas.js';

export interface V28A5Pin {
  readonly overallScore: number | null;
  readonly codeTrustScore: number | null;
  readonly processTrustScore: number | null;
  readonly a5: {
    readonly score: number | null;
    readonly status: string;
    readonly findings: readonly { readonly severity: string; readonly summary: string }[];
    readonly metrics: readonly { readonly name: string; readonly value: number }[];
    readonly evidence: readonly { readonly path?: string; readonly line?: number | null; readonly label: string }[];
  };
}

export function projectV28A5Pin(report: WitanReport): V28A5Pin {
  const a5 = report.criteria.find(({ id }) => id === 'A5');
  if (!a5) throw new Error('no A5 criterion');
  return {
    overallScore: report.overallScore ?? null,
    codeTrustScore: report.codeTrustScore ?? null,
    processTrustScore: report.processTrustScore ?? null,
    a5: {
      score: a5.score ?? null,
      status: a5.status,
      findings: a5.findings.map(({ severity, summary }) => ({ severity, summary })),
      metrics: (a5.metrics ?? []).map(({ name, value }) => ({ name, value })),
      evidence: a5.evidence.map(({ path, line, label }) => ({ path, ...(line === undefined ? {} : { line }), label })),
    },
  };
}
