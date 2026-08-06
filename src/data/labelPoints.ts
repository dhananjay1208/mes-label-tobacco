import type { SystemBox, LabelPoint, PainBenefitCard } from './types';

export const MES_BOX: SystemBox = {
  name: 'ForgeMES',
  subtitle: 'The data authority (Level 3)',
  description:
    'Every correct label starts as MES data. The MES knows which order runs, which SKU, which lot, which serial comes next — and records what the verifiers saw.',
  functions: [
    'Allocates serials: consumes issuer UI ranges for packs, generates CT-/CS-/SSCC codes under the company GS1 prefix',
    'Owns label templates and their versions (LBL-CASE-STD v14, CRC-checked)',
    'Merges order/SKU/lot data into print jobs and picks the printer from the pool',
    'Records verify results, owns the void/reprint policy, reconciles counts',
    'Reports serialized aggregation to the EU repository (TT-REPO)',
  ],
};

export const MARKING_BOX: SystemBox = {
  name: 'The Marking & Verify Layer',
  subtitle: 'Printers, coders, applicators, cameras (Level 2/1)',
  description:
    'The devices that put marks on product and read them back. They know print quality and media state — and nothing about orders, lots or markets.',
  functions: [
    'Integrated packer printheads code every pack (DotCode) at 500 packs/min',
    'PRN-CP1 print & apply engine labels every case; PRN-PZ1 prints pallet SSCCs',
    'CAM-PK3/PK5 verify every pack UI; SCAN-CT3/CT5, SCAN-CP1, SCAN-PZ1 read every aggregation level',
    'Report status upward: ribbon low, head open, media out, verify grades',
    'Never invent data — a printer prints what it is sent (or what it has stored…)',
  ],
};

// The five marking points along the line, packer → palletizer.
export const LABEL_POINTS: LabelPoint[] = [
  {
    id: 'pack',
    station: 'PK3 / PK5 — packers',
    deviceIds: ['CAM-PK3', 'CAM-PK5'],
    marking: 'Pack UI',
    symbology: 'DotCode',
    contentExample: 'MTC4-D-000481',
    ownedBy: 'Codes from the national ID issuer (UIR-DOM-01 / UIR-EXP-01) — the MES consumes ranges, it never invents pack codes',
    colorClass: 'border-leaf-700',
    text: 'The packer\'s integrated printhead codes every pack at full line speed; the camera reads every code back and voids failures. Printhead wear is fault 2205 — the canonical 240-unreadable-packs incident. This is EU TPD territory: an unverified pack that ships is a repository rejection later.',
  },
  {
    id: 'carton',
    station: 'CT3 / CT5 — cartoners',
    deviceIds: ['SCAN-CT3', 'SCAN-CT5'],
    marking: 'Carton code',
    symbology: 'DataMatrix',
    contentExample: 'CT-8842-118',
    ownedBy: 'MES-generated aggregation code — 10 pack UIs become one carton identity',
    colorClass: 'border-leaf-700',
    text: 'The first aggregation level: the scanner confirms which 10 packs entered which carton. The carton code is the parent the repository uses when a recall walks the tree.',
  },
  {
    id: 'case',
    station: 'CP1 — case packer',
    deviceIds: ['PRN-CP1', 'PRN-CP1B', 'SCAN-CP1'],
    marking: 'Case label — THE CENTERPIECE',
    symbology: 'GS1-128',
    contentExample: '(01)20358412000311(10)8842(21)CS-8842-31',
    ownedBy: 'MES merges order data into template LBL-CASE-STD v14; PRN-CP1 (Zebra ZE511) prints & applies; SCAN-CP1 grades and content-checks',
    colorClass: 'border-tobacco-600',
    text: 'This station is what this workshop is about: a raw ZPL job over TCP 9100, an applicator tamp, a verifier read, and a result event back to the MES. Fifty cartons — 500 serialized packs — stand behind every one of these labels.',
  },
  {
    id: 'pallet',
    station: 'PZ1 — palletizer',
    deviceIds: ['PRN-PZ1', 'SCAN-PZ1'],
    marking: 'Pallet logistic label',
    symbology: 'GS1-128 (SSCC)',
    contentExample: '(00)003584127700098453 (02)20358412000311 (37)40',
    ownedBy: 'MES assigns the SSCC under GS1 prefix 0358412 when the 40th case closes the pallet',
    colorClass: 'border-tobacco-600',
    text: 'The pallet\'s license plate. The warehouse scans it, the carrier scans it, and customs resolves it against the EU repository — a pallet whose SSCC never reached TT-REPO is legally unshippable, paperwork or not.',
  },
  {
    id: 'stamp',
    station: 'PK3 / PK5 — tax stamps',
    deviceIds: ['STAMP-DOM', 'STAMP-EXP'],
    marking: 'Tax stamp — NOT a printed label',
    symbology: 'Pre-printed fiscal reel',
    contentExample: 'Reel lot TS-D-4471 (domestic) / TS-E-0092 (export)',
    ownedBy: 'A lot-tracked MATERIAL consumed at the packer (500/case) — the MES verifies the right reel is loaded for the market',
    colorClass: 'border-red-400',
    text: 'The trap everyone eventually meets: the stamp is not printed by your printers — it is a fiscal document on a reel. Load the domestic reel on an export run and you get the €38,000 lesson: wrong-market packs are a mandatory report to the fiscal authority and supervised destruction, not scrap.',
  },
];

export const PAIN_CARDS: PainBenefitCard[] = [
  {
    title: 'Hand-Typed Label Data',
    text: 'An operator types the lot number at the case station keyboard. One transposed digit and 40 cases carry an identity the genealogy has never heard of.',
  },
  {
    title: 'Template Nobody Can Trace',
    text: 'Forty printers, each hand-loaded with "the" template over the years. Which version printed last Tuesday\'s cases? Nobody can say.',
  },
  {
    title: 'Grade-Only Verification',
    text: 'The verifier checks that the barcode is pretty, not that it is true. A perfectly printed wrong label sails through every check.',
  },
  {
    title: 'Reprints That Double-Count',
    text: 'A jammed applicator, a hand reprint, and now two verify records claim the same case. The pallet manifest says 41 cases; the forklift counts 40.',
  },
];

export const BENEFIT_CARDS: PainBenefitCard[] = [
  {
    title: 'Variable Data From the Order',
    text: 'The MES merges order, SKU, lot and serial into the template — the keyboard is gone, and every field traces to a transaction.',
  },
  {
    title: 'Version-Pinned Templates',
    text: 'Templates live in the label-management library, versioned and CRC-checked on every download. A printer cannot silently run last year\'s layout.',
  },
  {
    title: 'Content-Verified Labels',
    text: 'The verifier decodes every label and compares it to what the MES expected — grade AND truth, per case, in real time.',
  },
  {
    title: 'A Reconciled Void/Reprint Trail',
    text: 'Every void, reprint and duplicate is an event the MES resolves. Applied labels, verify records and pallet manifests agree — always.',
  },
];

export const CROSSLINK_CALLOUT = {
  heading: 'Where this workshop hands over',
  body: 'Aggregation itself — pack → carton → case → pallet → repository — is ForgeMES Studio\'s Track & Trace module; practice configuring it at forgemes-tobacco.netlify.app. This workshop owns the layer underneath: how the marks get printed, verified and reconciled in the first place.',
};
