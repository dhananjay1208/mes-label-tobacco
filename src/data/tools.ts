import type { Mechanism, PatternCard, RealToolRow } from './types';

// Drag-drop matcher: six label-domain technologies vs their Plant 4 use.
export const MECHANISMS: Mechanism[] = [
  {
    id: 'zpl',
    name: 'ZPL',
    description: 'Zebra\'s text label language — ^XA…^XZ formats streamed to the printer, diffable and version-controllable',
    tobaccoUse: 'Every case and pallet label at Plant 4 crosses the wire as ZPL to the ZE511 and ZT411 engines',
  },
  {
    id: 'sbpl',
    name: 'SBPL',
    description: 'SATO\'s printer language — same idea as ZPL, different dialect; middleware translates between them',
    tobaccoUse: 'The reason POOL-CASE could mix vendors: the middleware speaks the dialect, the MES never does',
  },
  {
    id: 'raw9100',
    name: 'Raw TCP 9100',
    description: 'The "raw port": bytes in, labels out, no acknowledgement — fast, universal, and blind',
    tobaccoUse: 'tcp://prn-cp1.mp4.local:9100 — the print path the status and verify loops must compensate for',
  },
  {
    id: 'sgd',
    name: 'SGD / ~HS status',
    description: 'Zebra\'s Set-Get-Do variables and host-status query — the printer\'s self-report channel',
    tobaccoUse: 'media.status "ribbon low" ten minutes before fault 6101 — the difference between a reel change and a line stop',
  },
  {
    id: 'gs1128',
    name: 'GS1-128',
    description: 'Code 128 in GS1 mode: FNC1-led element strings with Application Identifiers — the logistics workhorse',
    tobaccoUse: 'The case label (01)(10)(21) and the pallet SSCC (00) — what SCAN-CP1 and every warehouse read',
  },
  {
    id: 'dotcode',
    name: 'DotCode / DataMatrix',
    description: '2D symbologies: DataMatrix for tight spaces, DotCode built for high-speed inkjet on moving product',
    tobaccoUse: 'Pack UIs at 500 packs/min on PK3/PK5 — DotCode is one of the few codes printable that fast on curved foil',
  },
];

export const REQUIREMENT_CARDS: PatternCard[] = [
  {
    title: 'Print is a three-loop contract',
    text: 'Job down, status across, verify back. An integration with only the print path is a third of an integration — and the missing two-thirds are where labels get lost.',
  },
  {
    title: 'Templates are controlled documents',
    text: 'The moment serialization or compliance touches a label, its layout needs versions, approvals and a deployment handshake — not a USB stick and good intentions.',
  },
  {
    title: 'Serials need one owner',
    text: 'Issuer ranges for packs (the law), MES sequences for cartons/cases/SSCCs (the prefix). Two authorities, zero overlap, no gaps, no duplicates — configured, not hoped for.',
  },
];

export const PATTERN_CARDS: PatternCard[] = [
  {
    title: 'Direct where fast, middleware where governed',
    text: 'Pack coding at 500/min stays on the direct path; case and pallet labels ride the middleware where templates, pools and audit live.',
  },
  {
    title: 'Verify content, not just quality',
    text: 'Grade thresholds catch a dying printhead; decode-and-compare catches a lying label. You need both, and they are different configurations.',
  },
  {
    title: 'Reconcile counts continuously',
    text: 'Printed, applied, verified, voided, reprinted — five counters that must agree per pallet. Event-driven reconciliation finds the duplicate in seconds; batch finds it at pallet close; nothing finds it later.',
  },
];

// The real-world tools table — the plant is fictional, these are not.
export const REAL_TOOLS: RealToolRow[] = [
  {
    category: 'Label printers & print engines',
    products: 'Zebra (ZE511, ZT411, ZT610), SATO (S84NX), Honeywell (PX940)',
    plant4Role: 'PRN-CP1/CP1B case print & apply engines; PRN-PZ1 pallet printer',
  },
  {
    category: 'Print & apply applicators',
    products: 'Zebra print engines inside applicators from Loveshaw, ID Technology, Weber',
    plant4Role: 'The tamp unit around PRN-CP1 that puts the label on the case',
  },
  {
    category: 'Inkjet / laser coders',
    products: 'Videojet, Domino, Markem-Imaje (CIJ, TIJ, laser)',
    plant4Role: 'The class of device coding pack UIs and carton codes at line speed',
  },
  {
    category: 'Verification & vision',
    products: 'Cognex (DataMan, In-Sight), Omron Microscan (LVS-95XX), SICK',
    plant4Role: 'CAM-PK3/PK5 pack verify; SCAN-CP1 case grade + content check',
  },
  {
    category: 'Label design & middleware',
    products: 'BarTender (Seagull Scientific), NiceLabel / Loftware, ZebraDesigner, CODESOFT',
    plant4Role: 'labelsvc.mp4.local — template library, integration triggers, printer pools',
  },
  {
    category: 'Standards bodies',
    products: 'GS1 (GTIN/SSCC/AIs/GS1-128), ISO/IEC 15416 & 15415 (grading), EU TPD 2018/574',
    plant4Role: 'The grammar of every label and the law behind every pack UI',
  },
];

export const REAL_TOOLS_NOTE =
  'Meridian Tobacco, Plant 4 and ForgeMES are fictional. Every product and standard in this table is real — these are the names you will meet in your own plant\'s labeling projects.';
