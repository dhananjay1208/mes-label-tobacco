import type { ZplPreset, BreakItPrompt } from './types';

// The playground presets. ${VAR} placeholders are filled by the MES-fields
// panel (lib/zpl/tokenizer.ts substitute()) — the template-vs-variable-data
// split made physical.

export const ZPL_PRESETS: ZplPreset[] = [
  {
    id: 'case',
    name: 'Case GS1-128 label',
    zpl: `^XA
^CI28^PW812^LL1218
^FO40,40^GB732,150,3^FS
^FO60,64^A0N,36,36^FDMERIDIAN TOBACCO - PLANT 4^FS
^FO60,110^A0N,28,28^FD\${SKU_TEXT}^FS
^FO60,230^A0N,28,28^FDORDER: \${ORDER}   SKU: \${SKU}^FS
^FO60,270^A0N,28,28^FDLOT: \${LOT}   CASE: \${SERIAL}^FS
^BY3,3,140
^FO60,340^BCN,140,Y,N,N^FD>;>801\${GTIN}10\${LOT}>8>621\${SERIAL}^FS
^FO60,540^A0N,24,24^FD(01)\${GTIN}(10)\${LOT}(21)\${SERIAL}^FS
^FO40,620^GB732,2,2^FS
^FO60,650^A0N,24,24^FD50 CARTONS - 500 PACKS - 10,000 STICKS^FS
^XZ`,
    variables: [
      { key: 'ORDER', label: 'Production order', value: 'PO-88412' },
      { key: 'SKU', label: 'SKU code', value: 'SC-KS-DOM' },
      { key: 'SKU_TEXT', label: 'SKU description', value: 'SILVER CREST KS DOM - 50 CARTONS' },
      { key: 'LOT', label: 'Lot', value: '8842' },
      { key: 'SERIAL', label: 'Case serial', value: 'CS-8842-31' },
      { key: 'GTIN', label: 'Case GTIN-14', value: '20358412000311' },
    ],
    note: 'The exact job from the Interface Contract section. The barcode is a real, scannable GS1-128 — point a scanner app at your screen. Edit a field and watch the merge.',
  },
  {
    id: 'pallet',
    name: 'Pallet SSCC label',
    zpl: `^XA
^CI28^PW812^LL1218
^FO40,40^GB732,120,3^FS
^FO60,64^A0N,40,40^FDPALLET - PLANT 4 RIVERSIDE^FS
^FO60,200^A0N,28,28^FDSSCC: \${SSCC}^FS
^FO60,240^A0N,28,28^FDCONTAINS: 40 CASES \${SKU}^FS
^BY4,3,180
^FO60,320^BCN,180,Y,N,N^FD>;>800\${SSCC}^FS
^FO60,560^A0N,24,24^FD(00)\${SSCC}^FS
^FO60,620^A0N,24,24^FD(02)\${GTIN}(37)40(10)\${LOT}^FS
^XZ`,
    variables: [
      { key: 'SSCC', label: 'SSCC-18', value: '003584127700098453' },
      { key: 'SKU', label: 'SKU code', value: 'SC-KS-DOM' },
      { key: 'GTIN', label: 'Contained GTIN-14', value: '20358412000311' },
      { key: 'LOT', label: 'Lot', value: '8842' },
    ],
    note: 'The pallet\'s license plate: AI (00) with the full 18-digit SSCC — extension 0, prefix 0358412, serial reference, check digit 3. The 15-character form in ForgeMES lists is a display truncation; the label is always 18.',
  },
  {
    id: 'blank',
    name: 'Blank 4×6 canvas',
    zpl: `^XA
^CI28^PW812^LL1218
^FO60,60^A0N,32,32^FDYour label here^FS
^XZ`,
    variables: [],
    note: 'A clean 812×1218-dot canvas (4×6" at 203 dpi). Try ^FO to position, ^A0N,h,w for text, ^GB for boxes, ^BY + ^BCN + ^FD for a Code 128.',
  },
];

export const BREAK_IT_PROMPTS: BreakItPrompt[] = [
  {
    id: 'by-width',
    title: 'Break the module width (^BY)',
    prompt: 'Change ^BY3,3,140 to ^BY1,3,140 and watch the barcode shrink to a third of its width.',
    brokenZpl: `^XA
^CI28^PW812^LL1218
^FO60,230^A0N,28,28^FDORDER: PO-88412   LOT: 8842^FS
^BY1,3,140
^FO60,340^BCN,140,Y,N,N^FD>;>80120358412000311108842>8>621CS-8842-31^FS
^XZ`,
    symptom: 'The bars are now 1 dot wide. On screen it still "scans"; on a real line, ribbon wrinkle, dust and applicator distance eat 1-dot bars alive — decodability collapses and the verifier grade drops toward F.',
    lesson: 'Module width is a physics decision, not a styling choice: it trades label real estate against scan reliability. Plant 4 prints cases at ^BY3 on a 300 dpi head — wide enough to survive the applicator, narrow enough to fit 30 digits.',
  },
  {
    id: 'fnc1',
    title: 'Drop the FNC1 separator',
    prompt: 'Remove the >8 between the lot and the (21) serial — the single most common GS1-128 integration bug.',
    brokenZpl: `^XA
^CI28^PW812^LL1218
^FO60,230^A0N,28,28^FDORDER: PO-88412   LOT: 8842^FS
^BY3,3,140
^FO60,340^BCN,140,Y,N,N^FD>;>801203584120003111088422>621CS-8842-31^FS
^FO60,540^A0N,24,24^FD01203584120003111088422 1CS-8842-31^FS
^XZ`,
    symptom: 'The barcode still prints and still grades well — but a scanner now reads (10) as "88422 1CS-8842-31": the lot has swallowed the serial. The GS1 check panel below the preview shows the parse failing.',
    lesson: 'AI (10) is variable-length, so only FNC1 tells the scanner where it ends. Without it, downstream systems inherit a corrupted lot and no serial at all — and every check digit still passes, because structure and content are separate layers.',
  },
  {
    id: 'wrong-ai',
    title: 'Type the wrong AI: (10) → (11)',
    prompt: 'One keystroke in the template: the lot field\'s AI becomes (11), which means PRODUCTION DATE.',
    brokenZpl: `^XA
^CI28^PW812^LL1218
^FO60,230^A0N,28,28^FDORDER: PO-88412   LOT: 8842^FS
^BY3,3,140
^FO60,340^BCN,140,Y,N,N^FD>;>80120358412000311118842>8>621CS-8842-31^FS
^FO60,540^A0N,24,24^FD(01)20358412000311(11)8842(21)CS-8842-31^FS
^XZ`,
    symptom: 'Everything scans. The GS1 panel now decodes "8842" as a production date — and flags it, because a date must be six digits (YYMMDD). A less lucky value like 260806 would have passed silently.',
    lesson: 'A wrong AI is still a syntactically valid label. The receiving system believes the label, so your lot becomes their date — quiet data corruption that only content verification against MES-expected values reliably catches.',
  },
];

export const PLAYGROUND_INTRO = {
  heading: 'Edit ZPL, watch the label change',
  body: 'This is the exact text your MES (or its middleware) streams to port 9100. The preview renders a real Code 128 — the bars are computed by the same encoder your tests freeze, and the GS1 panel parses the human-readable line the way a scanner would. DataMatrix placeholders are illustrative; everything else is real.',
};

export const CHECKDIGIT_WIDGET = {
  heading: 'GS1 check-digit calculator',
  body: 'Paste any 17-digit SSCC payload (or 13-digit GTIN payload) and see the 3-1 weighting, the sum, and the check digit — the arithmetic every scanner runs on every read.',
  example: '00358412770009845',
};
