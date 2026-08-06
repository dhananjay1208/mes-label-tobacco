import { describe, it, expect } from 'vitest';
import { gs1CheckDigit, validateSscc18, parseElementString } from '../gs1';
import { WORLD } from '@/data/world';

describe('gs1', () => {
  it('computes the canonical SSCC check digit (the worked example)', () => {
    // Weight-3 sum 96 + weight-1 sum 31 = 127 → (10 - 7) mod 10 = 3
    expect(gs1CheckDigit('00358412770009845')).toBe(3);
  });

  it('validates the full canonical SSCC-18 and its parts', () => {
    const r = validateSscc18(WORLD.labels.ssccFull);
    expect(r.ok).toBe(true);
    expect(r.parts).toEqual({
      extension: '0',
      companyPrefix: '0358412',
      serialRef: '770009845',
      check: '3',
    });
    expect(validateSscc18('003584127700098454').ok).toBe(false);
    expect(validateSscc18('003584127700098').ok).toBe(false); // the 15-char display form is NOT a valid SSCC
  });

  it('validates the case GTIN-14 check digit', () => {
    expect(gs1CheckDigit(WORLD.labels.caseGtin14.slice(0, 13))).toBe(Number(WORLD.labels.caseGtin14[13]));
  });

  it('parses the canonical case element string cleanly', () => {
    const parsed = parseElementString(WORLD.labels.caseElementString);
    expect(parsed.map((p) => p.ai)).toEqual(['01', '10', '21']);
    expect(parsed.every((p) => !p.error)).toBe(true);
    expect(parsed[2].value).toBe('CS-8842-31');
  });

  it('parses the pallet element string incl. SSCC and count', () => {
    const parsed = parseElementString(WORLD.labels.palletElementString);
    expect(parsed.map((p) => p.ai)).toEqual(['00', '02', '37', '10']);
    expect(parsed.every((p) => !p.error)).toBe(true);
  });

  it('flags a non-GS1 blob (the missing-FNC1 lesson)', () => {
    const parsed = parseElementString('0120358412000311108842');
    expect(parsed).toHaveLength(1);
    expect(parsed[0].error).toMatch(/No \(AI\) groups/);
  });

  it('flags the wrong-AI trap: (10) typed as (11) becomes a date', () => {
    const parsed = parseElementString('(01)20358412000311(11)8842');
    const eleven = parsed.find((p) => p.ai === '11');
    expect(eleven?.label).toMatch(/Production date/);
    expect(eleven?.error).toMatch(/exactly 6/); // 8842 is not a valid YYMMDD
  });
});
