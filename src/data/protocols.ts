// "How It Works" deep-dive content (Tools & Technology section).
// Three technology stacks explained mechanically: architecture, a typical
// flow step by step, key concepts, strengths/limits, and Plant 4 usage.

export interface ProtocolConcept {
  term: string;
  text: string;
}

export interface ProtocolDeepDive {
  id: 'zpl' | 'gs1' | 'middleware';
  name: string;
  tagline: string;
  intro: string;
  archBoxes: { label: string; caption: string; color: string }[]; // literal Tailwind classes
  howTitle: string;
  steps: string[];
  concepts: ProtocolConcept[];
  strengths: string[];
  limits: string[];
  plant4: string;
}

export const PROTOCOL_DEEP_DIVES: ProtocolDeepDive[] = [
  {
    id: 'zpl',
    name: 'ZPL & the Direct Print Path',
    tagline: 'A text language for labels, streamed to a raw socket since the 1980s',
    intro:
      'ZPL (Zebra Programming Language) describes a label as plain text: ^XA starts a format, ^FO positions the cursor in printer DOTS, ^FD carries data, ^BC draws a Code 128, ^XZ prints. The MES (or its middleware) streams that text to TCP port 9100 — the "raw port" — and the printer renders it. SATO\'s SBPL, Honeywell\'s DPL and others are dialects of the same idea. The alternative is a Windows printer driver, which turns your label into an opaque image: it prints, but you can no longer diff it, version it, or prove what was in the barcode.',
    archBoxes: [
      { label: 'MES', caption: 'job builder', color: 'bg-leaf-100 text-leaf-800' },
      { label: 'ZPL', caption: 'text format', color: 'bg-blue-100 text-blue-800' },
      { label: '9100', caption: 'raw TCP', color: 'bg-amber-100 text-amber-800' },
      { label: 'PRN', caption: 'render + print', color: 'bg-tobacco-100 text-tobacco-700' },
      { label: 'SGD', caption: 'status back-channel', color: 'bg-purple-100 text-purple-800' },
    ],
    howTitle: 'How one case label happens (MES → PRN-CP1)',
    steps: [
      'The MES merges order data (PO-88412, lot 8842, serial CS-8842-31) into the ZPL — either into a full format or into ^FN slots of a stored template.',
      'It opens tcp://prn-cp1.mp4.local:9100 and streams the text. The socket accepts bytes; nothing more is promised.',
      'The printer parses ^XA…^XZ, renders the label at its native dpi — the SAME ZPL prints half-size on a 300 dpi head vs 203 dpi, because ^FO coordinates are dots, not millimetres.',
      'The applicator tamps the label onto the case; SCAN-CP1 reads it back (that loop is the verify-result exchange).',
      'In parallel, the MES polls ~HS / SGD status every 10 s — pause, ribbon out, head open — and stops dispatching to a printer that cannot print.',
      'Alternatives on the wire: LPR/LPD (port 515) and IPP where raw 9100 is blocked; a Windows driver via the spooler when someone insists — at the cost of losing the diffable text.',
    ],
    concepts: [
      { term: '^XA … ^XZ envelope', text: 'Everything between them is one label format; multiple formats can be streamed back-to-back on one socket' },
      { term: 'Dots & dpi', text: '^FO60,340 means 60 dots right, 340 down. 203 dpi ≈ 8 dots/mm, 300 dpi ≈ 12 — layouts are per-resolution, which is why template libraries track the target printer model' },
      { term: 'Stored formats ^DF / ^XF', text: 'Store the layout once on the printer, recall by name with only variable data — 80% less traffic, plus the versioning question the template-download exchange answers' },
      { term: 'Drivers vs direct', text: 'A driver rasterises on the PC and hides the content; direct ZPL is deterministic, version-controllable text. Serialized labeling almost always goes direct (or via middleware that goes direct)' },
    ],
    strengths: [
      'Plain text — diffable, loggable, auditable down to the barcode data',
      'Universally supported by industrial print engines and print-&-apply units',
      'Stored formats make per-label jobs tiny and layouts governable',
    ],
    limits: [
      'No application-level acknowledgement on the raw port — status and verify loops are mandatory',
      'Dialect per vendor (ZPL/SBPL/DPL) — middleware earns its keep translating',
      'Coordinates in dots make templates resolution-specific',
    ],
    plant4:
      'PRN-CP1/PRN-CP1B (Zebra ZE511 print engines, 300 dpi) label every case; PRN-PZ1 (ZT411, 203 dpi) prints pallet SSCCs. All three listen on port 9100 and answer SGD on the same socket.',
  },
  {
    id: 'gs1',
    name: 'GS1 for Labeling',
    tagline: 'The identifier system that lets a case label mean the same thing everywhere',
    intro:
      'GS1 is why a scanner in your warehouse, your 3PL and Bulgarian customs all read the same case label the same way. Application Identifiers (AIs) prefix every data element — (01) GTIN, (10) lot, (21) serial, (00) SSCC — and the FNC1 character marks where variable-length values end. The same element string can ride different carriers: GS1-128 (a Code 128 in GS1 mode) on cases and pallets, DataMatrix where space is tight, and DotCode on cigarette packs — the one symbology fast enough for inkjet coding on curved foil at 500 packs per minute.',
    archBoxes: [
      { label: 'GTIN', caption: 'what the item IS', color: 'bg-leaf-100 text-leaf-800' },
      { label: 'AI', caption: '(01)(10)(21)(00)…', color: 'bg-blue-100 text-blue-800' },
      { label: '128', caption: 'GS1-128 carrier', color: 'bg-amber-100 text-amber-800' },
      { label: 'SSCC', caption: 'the pallet license plate', color: 'bg-tobacco-100 text-tobacco-700' },
      { label: 'REPO', caption: 'EU repository resolves it', color: 'bg-purple-100 text-purple-800' },
    ],
    howTitle: 'Decoding the Plant 4 pallet SSCC, digit by digit',
    steps: [
      'The label says (00)003584127700098453 — AI (00) announces "an SSCC follows", always exactly 18 digits.',
      'Digit 1 is the EXTENSION digit (0) — a free digit the allocator uses to multiply its serial capacity.',
      'Digits 2–8 are Meridian\'s GS1 COMPANY PREFIX: 0358412. Every code the plant issues under GS1 carries it — that is what makes the codes globally unique.',
      'Digits 9–17 are the SERIAL REFERENCE: 770009845 — assigned by the MES when the 40th case closes the pallet. The MES owns this sequence; running it without gaps or duplicates is an MES configuration.',
      'Digit 18 is the CHECK DIGIT: weight the 17 payload digits 3-1-3-1… from the right, sum them (96 + 31 = 127), and the check is what lifts the sum to the next multiple of ten: 3. A scanner computes the same arithmetic on every read.',
      'Note the display trap: ForgeMES list views truncate this SSCC to 15 characters (003584127700098). The wire and the label are ALWAYS 18 digits — the playground\'s check-digit widget lets you prove it.',
    ],
    concepts: [
      { term: 'Application Identifier + FNC1', text: '(01) is fixed 14 digits, so the next AI follows immediately; (10) lot is variable, so FNC1 must terminate it. Drop that FNC1 and the scanner reads lot+serial as one 30-character blob' },
      { term: 'GTIN-14 & the indicator digit', text: 'The case GTIN 20358412000311 starts with indicator 2 = a packaging level of the same product. Same prefix, same check-digit arithmetic as the SSCC' },
      { term: 'Symbology choice', text: 'GS1-128 for linear scanning on cases/pallets; DataMatrix for small/2D; DotCode for high-speed inkjet on packs — the data model stays identical across all three' },
      { term: 'Serial authority', text: 'Pack UIs come ONLY from the national ID issuer (EU TPD law — the MES consumes ranges). Carton/case/SSCC codes are MES-generated under the company prefix. Two different authorities, one label stack' },
    ],
    strengths: [
      'One identifier grammar from pack to pallet to customs',
      'Check digits and FNC1 structure make many data errors machine-detectable',
      'Carrier-independent: the same element string rides 128, DataMatrix or DotCode',
    ],
    limits: [
      'Fixed vs variable length rules must be encoded correctly — tools help, understanding prevents',
      'The AI table is large; a wrong AI is still a syntactically valid label (see the playground\'s (10)→(11) exercise)',
      'GS1 says nothing about print quality or content truth — that is the verifier\'s job',
    ],
    plant4:
      'Cases carry (01)20358412000311 (10)8842 (21)CS-####; pallets carry (00)SSCC-18 (02)GTIN (37)40 (10)lot. Pack UIs are DotCode from issuer ranges UIR-DOM-01 / UIR-EXP-01 — a different authority by law.',
  },
  {
    id: 'middleware',
    name: 'Label Software & Middleware',
    tagline: 'BarTender, NiceLabel, Loftware — the governed layer between MES fields and printer dialects',
    intro:
      'Label software began as designers (draw the label, bind named fields) and grew into integration platforms: BarTender\'s Integration Builder and NiceLabel\'s Automation watch for triggers — an HTTP call, a dropped file, a database row — merge the data into an approved template, pick a printer from a pool, and answer with a job status. For the MES this collapses "speak four printer dialects and manage forty flash memories" into "POST these fields to labelsvc". The trade: one more system, and the governance question of who owns the template.',
    archBoxes: [
      { label: 'MES', caption: 'trigger + fields', color: 'bg-leaf-100 text-leaf-800' },
      { label: 'INT', caption: 'Integration Builder', color: 'bg-blue-100 text-blue-800' },
      { label: 'LIB', caption: 'template librarian', color: 'bg-purple-100 text-purple-800' },
      { label: 'POOL', caption: 'POOL-CASE + spare', color: 'bg-amber-100 text-amber-800' },
      { label: 'PRN', caption: 'ZPL to the engine', color: 'bg-tobacco-100 text-tobacco-700' },
    ],
    howTitle: 'How a middleware print request runs (ForgeMES → labelsvc)',
    steps: [
      'The MES POSTs named fields (ORDER, LOT, SERIAL, GTIN) plus a jobId and the template version it expects to http://labelsvc.mp4.local:8080/Integration/CaseLabel.',
      'The integration validates the request — unknown fields, missing serial, version mismatch → refused with a reason, not guessed at.',
      'It merges the data into LBL-CASE-STD.btw v14 from the librarian — the approved, versioned layout with change history and sign-off.',
      'It selects a printer from POOL-CASE: PRN-CP1 unless it is in error, then PRN-CP1B — and generates the printer\'s native language (ZPL here; SBPL if the spare were a SATO).',
      'It answers the MES: jobId, status PRINTED/FAILED, printerUsed, templateVersion — a real acknowledgement the raw port never gave.',
      'Legacy variant: the MES drops a CSV into a watched folder instead. It still works — but folder retries re-submit files, so the jobId idempotency rule matters twice as much.',
    ],
    concepts: [
      { term: 'Template lifecycle', text: 'Design → approve → version → deploy → retire, with an audit trail. The librarian is the single source of truth; printers and integrations hold verified copies' },
      { term: 'Printer pools & failover', text: 'A pool is a policy: which engines are equivalent, what happens on error, and how the answer reports which member actually printed' },
      { term: 'Trigger patterns', text: 'HTTP/REST for new integrations; file drop and database watch for the twenty-year-old ones that still run half the world\'s labels' },
      { term: 'Who owns the template?', text: 'Engineering? Quality? IT? The org question every labeling project must answer — because a label layout is a controlled document the moment serialization or compliance touches it' },
    ],
    strengths: [
      'MES speaks fields, not printer dialects — and gets real job status back',
      'Templates become governed assets with versions, approvals and audit',
      'Pools, failover and multi-vendor fleets handled in one place',
    ],
    limits: [
      'One more critical system — cluster it, monitor it, back up the library',
      'Idempotency is still YOUR job — the jobId contract prevents duplicate labels',
      'Latency-sensitive stations (packer-speed coding) stay direct; middleware suits case/pallet rates',
    ],
    plant4:
      'labelsvc.mp4.local runs BarTender Integration Builder owning LBL-CASE-STD and LBL-PLT-SSCC, printing to POOL-CASE (PRN-CP1 → PRN-CP1B failover) and PRN-PZ1. Pack-UI coding stays direct — 500 packs/min does not wait for HTTP.',
  },
];
