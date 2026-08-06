import { describe, it, expect } from 'vitest';
import {
  CODE128_WIDTHS, encodeGs1_128, encodeZplFd, CODE_B_SWITCH, START_C, STOP, FNC1,
} from '../zpl/code128';
import { WORLD } from '@/data/world';

const moduleSum = (w: string) => w.split('').reduce((s, c) => s + Number(c), 0);

describe('code128', () => {
  it('has a structurally valid width table (catches transcription typos)', () => {
    expect(CODE128_WIDTHS).toHaveLength(107);
    for (let v = 0; v <= 105; v++) {
      expect(CODE128_WIDTHS[v], `value ${v}`).toMatch(/^\d{6}$/);
      expect(moduleSum(CODE128_WIDTHS[v]), `value ${v} modules`).toBe(11);
    }
    expect(CODE128_WIDTHS[106]).toMatch(/^\d{7}$/);
    expect(moduleSum(CODE128_WIDTHS[106])).toBe(13);
  });

  it('encodes the pallet SSCC exactly as the frozen vector', () => {
    const r = encodeGs1_128(`(00)${WORLD.labels.ssccFull}`);
    expect(r.error).toBeUndefined();
    // Start C · FNC1 · pairs 00 00 35 84 12 77 00 09 84 53 · check 101 · stop
    expect(r.values).toEqual([105, 102, 0, 0, 35, 84, 12, 77, 0, 9, 84, 53, 101, 106]);
    expect(r.human).toBe('00003584127700098453');
  });

  it('auto-switches subsets for the mixed case label and stays valid', () => {
    const r = encodeGs1_128(WORLD.labels.caseElementString);
    expect(r.error).toBeUndefined();
    expect(r.values[0]).toBe(START_C);
    expect(r.values[1]).toBe(FNC1);
    expect(r.values).toContain(CODE_B_SWITCH); // 'CS-…' forces subset B
    expect(r.values[r.values.length - 1]).toBe(STOP);
    // Verify the checksum symbol independently.
    const body = r.values.slice(0, -2);
    let sum = body[0];
    for (let p = 1; p < body.length; p++) sum += body[p] * p;
    expect(r.values[r.values.length - 2]).toBe(sum % 103);
    // Every emitted width string is a real table entry.
    expect(r.widths.every((w, i) => (r.values[i] === STOP ? moduleSum(w) === 13 : moduleSum(w) === 11))).toBe(true);
  });

  it('encodes ZPL ^FD data with subset escapes (>; >8 >6)', () => {
    const r = encodeZplFd('>;>80120358412000311108842>8>621CS-8842-31');
    expect(r.error).toBeUndefined();
    expect(r.human).toBe('0120358412000311108842' + '21CS-8842-31');
    expect(r.values[0]).toBe(START_C);
    expect(r.values.filter((v) => v === FNC1)).toHaveLength(2);
  });
});
