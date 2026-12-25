import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { readIngestDocument } from '../ingest.js';
import { redactText } from '../../shared/redactor.js';

// Assembled at run time. A whole token-shaped literal in this public repository is reported
// by the credential scan as a leak. The value is consecutive letters and digits, not a token.
const TOKEN = ['ghp', 'ABCDEF1234567890abcdefghij'].join('_');
let scratch = '';

afterEach(() => {
  if (scratch) rmSync(scratch, { recursive: true, force: true });
  scratch = '';
});

describe('packaged shared redactor', () => {
  it('redacts credential-bearing free text and fails closed on high-entropy tokens', () => {
    expect(redactText(`scanner emitted ${TOKEN}`)).toBe('[redacted: secret]');
    expect(redactText('scanner reported https://example.invalid/?access_token=opaque-value')).toBe(
      '[redacted: secret]',
    );
    expect(redactText('token dGhpc2lzYXNlY3JldDEyMzQ1Njc4OQ pasted')).toBe('[redacted: unclassified]');
    expect(redactText('ordinary scanner result')).toBe('ordinary scanner result');
  });

  it('redacts producer and finding fields before an ingest record is returned', () => {
    scratch = mkdtempSync(join(tmpdir(), 'cejel-ingest-redaction-'));
    const path = join(scratch, 'input.json');
    writeFileSync(
      path,
      JSON.stringify({
        version: '1.1',
        tool: `scanner ${TOKEN}`,
        producer: { name: `producer ${TOKEN}`, version: TOKEN },
        subject: { repository: 'https://github.com/owner/repo', commit: '1234567890abcdef1234567890abcdef12345678' },
        signals: [
          {
            dimension: 'A2',
            findings: [
              {
                ruleId: `credential-rule-${TOKEN}`,
                severity: 'critical',
                message: `found ${TOKEN}`,
                location: 'https://example.invalid/path?access_\u0000token=opaque-value',
              },
            ],
          },
        ],
      }),
    );

    const record = readIngestDocument(path);
    const serialized = JSON.stringify(record);
    expect(serialized).not.toContain(TOKEN);
    expect(serialized).not.toContain('\\u0000');
    expect(record.identity.producers).toEqual([
      { name: '[redacted: secret]', version: '[redacted: secret]' },
    ]);
    expect(record.signals[0]?.source).toBe('[redacted: secret]');
    expect(record.signals[0]?.findings[0]).toEqual({
      ruleId: '[redacted: secret]',
      severity: 'critical',
      message: '[redacted: secret]',
      location: '[redacted: secret]',
    });
  });
});
