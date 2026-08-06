import type { CaseStep } from './types';

export const SCENARIO = {
  title: 'Scenario: The Case Label That Lied',
  description:
    'Tuesday, 06:40: the night shift swapped PRN-CP1\'s printhead after the wear alarms. Thursday, 14:10: the 3PL\'s inbound scanner rejects fourteen Meridian pallets — every case label decodes lot 8817, last month\'s Gold Leaf order. The physical cases are Silver Crest, lot 8842. Every verify record in the MES says PASS, grade A. Walk the incident end to end: what the verifier really proved, where label content actually comes from, the root cause, the containment, and the one configuration that would have caught it on the first case.',
  stats: [
    { value: '14', label: 'Pallets Held at the 3PL', colorClass: 'text-red-600' },
    { value: '560', label: 'Cases With Wrong Labels', colorClass: 'text-orange-600' },
    { value: 'A', label: 'Grade on Every Label', colorClass: 'text-leaf-700' },
    { value: '1', label: 'Stale Template (v13)', colorClass: 'text-purple-600' },
  ],
};

export const LINE_STATIONS = [
  'CP1 Case Packer',
  'PRN-CP1 Print & Apply',
  'SCAN-CP1 Verifier',
  'PZ1 Palletizer',
  'Warehouse',
  '3PL Inbound',
];

export const CASE_STEPS: CaseStep[] = [
  {
    step: 1,
    title: 'What did the verifier actually prove?',
    description:
      'First instinct: "the verifier passed 560 bad labels — it must be broken." Pull one verify event and look at what it really says.',
    question: 'Every verify record shows PASS with grade A. Can the labels still be wrong?',
    options: [
      'No — grade A means the label is correct',
      'Yes — ISO 15416 grades PRINT QUALITY; content correctness needs a separate decode-and-compare against MES-expected values',
      'Only if the scanner was miscalibrated',
      'Only if someone tampered with the verify events',
    ],
    correct: 'Yes — ISO 15416 grades PRINT QUALITY; content correctness needs a separate decode-and-compare against MES-expected values',
    explanation:
      'The grade answers "how well is this barcode printed?" — contrast, modulation, decodability. It never asks "is this the RIGHT data?". Plant 4\'s content-compare was configured for the pack cameras but not for SCAN-CP1 — so the case verifier graded beautifully printed lies, honestly.',
    dataExample: {
      type: 'Verify Event (Thursday 09:12)',
      fields: [
        { label: 'grade', value: '3.7 (A)' },
        { label: 'decoded (10)', value: '8817  ← last month\'s lot' },
        { label: 'MES-expected (10)', value: '8842' },
        { label: 'contentMatch', value: 'NOT CONFIGURED for SCAN-CP1' },
        { label: 'disposition', value: 'PASS' },
      ],
    },
  },
  {
    step: 2,
    title: 'Where does label content actually come from?',
    description:
      'The MES print jobs for Thursday all carry the right data — ORDER PO-88412, LOT 8842. So how did 8817 reach the label?',
    question: 'The per-case jobs send only ^FN variable data and recall the template by name (^XF E:LBLCASE.ZPL). What does that make the printer?',
    options: [
      'A pure output device — it prints exactly what each job sends',
      'A second, unmanaged content source: whatever template its flash holds supplies every field the job does NOT send',
      'A backup of the label library',
      'Irrelevant — content always comes from the MES',
    ],
    correct: 'A second, unmanaged content source: whatever template its flash holds supplies every field the job does NOT send',
    explanation:
      'Template v14 binds the lot into ^FN2 from the job. v13 — last month\'s layout — carried the lot as a STATIC ^FD default from the 8817 rollout test. Recall-by-name happily used v13: the job\'s correct data filled the fields v13 exposed, and v13\'s frozen lot filled the rest. The printer is a data store, and nobody was managing it.',
    dataExample: {
      type: 'Template Registry vs Printer Flash',
      fields: [
        { label: 'Library LBL-CASE-STD', value: 'v14 · CRC 0x7A21C4D9' },
        { label: 'PRN-CP1 E:LBLCASE.ZPL', value: 'v13 · CRC 0x19E4B002  ✗ MISMATCH' },
        { label: 'v13 lot field', value: '^FD8842 → static ^FD8817 (test rollout leftover)' },
        { label: 'v14 lot field', value: '^FN2 (merged from the job)' },
      ],
    },
  },
  {
    step: 3,
    title: 'Root cause',
    description:
      'The head swap is the trigger, not the cause. The service laptop re-flashed the printer from its local folder — restoring the template that laptop last held: v13.',
    question: 'What is the actual root cause of 560 wrong labels?',
    options: [
      'The technician who used an old service laptop',
      'The printhead swap procedure',
      'Recall-by-name with no version pin and no CRC readback — v13 could masquerade as v14 indefinitely',
      'Zebra printers retaining flash through power cycles',
    ],
    correct: 'Recall-by-name with no version pin and no CRC readback — v13 could masquerade as v14 indefinitely',
    explanation:
      'Blaming the technician fixes nothing — flash persistence and old service laptops are permanent facts of plant life. The integration gap is that the MES recalled E:LBLCASE.ZPL by NAME and never verified WHICH version answered. One SGD file.crc32 readback at shift start — two lines of code — makes the masquerade impossible.',
    dataExample: {
      type: 'Timeline',
      fields: [
        { label: 'Tue 06:40', value: 'Head swap; service laptop re-flashes E: with v13' },
        { label: 'Tue 06:55', value: 'First case prints — grade A, lot 8817, PASS' },
        { label: 'Tue–Thu', value: '560 cases, 14 pallets, all "clean" in the MES' },
        { label: 'Thu 14:10', value: '3PL inbound scan: lot mismatch vs ASN — pallets held' },
      ],
    },
  },
  {
    step: 4,
    title: 'Containment',
    description:
      'Fourteen pallets sit in the 3PL\'s quarantine bay. More may be mid-transit. The plant needs a scope, fast.',
    question: 'How do you scope and contain the damage?',
    options: [
      'Ship the pallets — the barcodes scan fine and the cases are physically correct',
      'Recall every pallet shipped this month to be safe',
      'Time-window the exposure via MES genealogy (head swap → detection), hold and relabel those cases with verified content, and send correction events to TT-REPO',
      'Relabel only the fourteen pallets the 3PL caught',
    ],
    correct: 'Time-window the exposure via MES genealogy (head swap → detection), hold and relabel those cases with verified content, and send correction events to TT-REPO',
    explanation:
      'The MES knows exactly which case serials PRN-CP1 labeled between the swap and the detection — that IS the exposure list, no guessing in either direction. Each case gets a fresh verified label; the repository gets corrections so the aggregation record matches physical reality again. "It scans fine" is how wrong data propagates.',
    dataExample: {
      type: 'Containment Checklist',
      fields: [
        { label: 'Exposure window', value: 'Tue 06:55 – Thu 14:10 (PRN-CP1 only)' },
        { label: 'Affected cases', value: '560 serials CS-8842-###  (14 pallets + 0 in transit)' },
        { label: 'Action', value: 'Hold → relabel with content-verify ON → release' },
        { label: 'TT-REPO', value: 'Correction events per relabeled case' },
      ],
    },
  },
  {
    step: 5,
    title: 'Prevention — which control catches it EARLIEST?',
    description:
      'The retro: three candidate controls, all worth having. The question is which one turns a 560-case incident into a one-case blip.',
    question: 'Which control catches a stale template FIRST?',
    options: [
      'A revised head-swap SOP with a template re-flash step',
      'CRC readback + version pin on every template store and at shift start',
      'Content verification at SCAN-CP1 — decode every label and compare against MES-expected values',
      'Quarterly template audits across all printers',
    ],
    correct: 'Content verification at SCAN-CP1 — decode every label and compare against MES-expected values',
    explanation:
      'The CRC handshake PREVENTS this specific path, and the SOP helps — but content verification catches EVERY content failure, whatever the cause: stale template, wrong data mapping, middleware bug, hand-typed override. It would have voided case #1 seconds after the swap. Defense in depth: CRC pinning to prevent, content-compare to catch, SOP to reinforce — the same layering as a PLC recipe download\'s readback verify.',
    dataExample: {
      type: 'Config Changes Raised',
      fields: [
        { label: 'SCAN-CP1', value: 'contentMatch = ON (compare (01)(10)(21) vs MES)' },
        { label: 'Template store', value: 'CRC readback mandatory before pool-enable' },
        { label: 'Shift start', value: 'file.crc32 check per pool printer' },
        { label: 'Maps to checklist', value: 'Items 1, 5 and 7 in the next section' },
      ],
    },
  },
];

export const INSIGHT_CARDS = [
  {
    title: 'Grade ≠ Content',
    text: 'The verifier graded honestly; nobody asked it the second question. Print quality and content truth are separate checks with separate configurations — an integration needs both.',
  },
  {
    title: 'The Printer Is a Data Store',
    text: 'Flash survives everything, service laptops carry history, and recall-by-name trusts whatever answers. Manage printer-resident templates like the controlled documents they are — versioned, CRC-verified, audited.',
  },
];

export const COMPLETION = {
  checklist: ['Content verification configured at SCAN-CP1', 'Template CRC handshake enforced', 'Genealogy-scoped containment complete'],
  closing:
    '💡 A label is a claim about physical product. Printing it well is engineering; proving it tells the truth is integration — and the second part is what this workshop exists for.',
};
