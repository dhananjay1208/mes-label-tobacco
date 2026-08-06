import { describe, it, expect } from 'vitest';
import { tokenize, substitute } from '../zpl/tokenizer';
import { render } from '../zpl/renderer';

const CASE_ZPL = `^XA
^CI28^PW812^LL1218
^FO40,40^GB732,150,3^FS
^FO60,64^A0N,36,36^FDMERIDIAN TOBACCO - PLANT 4^FS
^FO60,270^A0N,28,28^FDLOT: \${LOT}   CASE: \${SERIAL}^FS
^BY3,3,140
^FO60,340^BCN,140,Y,N,N^FD>;>80120358412000311108842>8>621CS-8842-31^FS
^XZ`;

describe('zpl tokenizer + renderer', () => {
  it('tokenizes the case label into the expected command stream', () => {
    const { commands, unsupported } = tokenize(substitute(CASE_ZPL, { LOT: '8842', SERIAL: 'CS-8842-31' }));
    expect(unsupported).toEqual([]);
    const cmds = commands.map((c) => c.cmd);
    expect(cmds).toEqual(['XA', 'CI', 'PW', 'LL', 'FO', 'GB', 'FS', 'FO', 'A0', 'FD', 'FS', 'FO', 'A0', 'FD', 'FS', 'BY', 'FO', 'BC', 'FD', 'FS', 'XZ']);
    const fd = commands.filter((c) => c.cmd === 'FD');
    expect(fd[1].params[0]).toBe('LOT: 8842   CASE: CS-8842-31');
  });

  it('leaves unknown ${VARS} in place so the gap is visible', () => {
    expect(substitute('^FD${NOPE}^FS', { LOT: 'x' })).toBe('^FD${NOPE}^FS');
  });

  it('collects unsupported commands honestly', () => {
    const { unsupported } = tokenize('^XA^FB400,2^FDwrapped^FS^XZ');
    expect(unsupported).toEqual(['FB']);
  });

  it('renders text, box and a real barcode element', () => {
    const model = render(tokenize(substitute(CASE_ZPL, { LOT: '8842', SERIAL: 'CS-8842-31' })).commands);
    expect(model.width).toBe(812);
    expect(model.height).toBe(1218);
    const kinds = model.elements.map((e) => e.kind);
    expect(kinds).toContain('box');
    expect(kinds).toContain('text');
    expect(kinds).toContain('barcode128');
    const bc = model.elements.find((e) => e.kind === 'barcode128');
    expect(bc && bc.kind === 'barcode128' && bc.code.values.length).toBeGreaterThan(10);
    expect(bc && bc.kind === 'barcode128' && bc.moduleWidth).toBe(3);
  });
});
