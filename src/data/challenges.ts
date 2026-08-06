import type { Challenge, TrueFalseQ, ConfigChecklistItem } from './types';

export const SUCCESS_FACTORS = [
  {
    title: 'Three Loops, Always',
    text: 'Print job down, printer status across, verify result back — an integration missing a loop loses labels silently',
    iconBgClass: 'bg-red-100',
    iconTextClass: 'text-red-600',
    icon: 'Zap',
  },
  {
    title: 'Templates Under Governance',
    text: 'Versioned, CRC-verified, deployed from one library — never hand-copied to a printer again',
    iconBgClass: 'bg-orange-100',
    iconTextClass: 'text-orange-600',
    icon: 'Scale',
  },
  {
    title: 'Content Over Cosmetics',
    text: 'Decode-and-compare every label against MES-expected values — the only check that catches a beautiful lie',
    iconBgClass: 'bg-leaf-100',
    iconTextClass: 'text-leaf-700',
    icon: 'GitBranch',
  },
];

// The team's actual ask: the eight configurations every MES ↔ labeling
// integration needs. Rendered as accordions in the Config & Close section.
export const CONFIG_CHECKLIST: ConfigChecklistItem[] = [
  {
    id: 'templates',
    title: '1 · Template versioning & ownership',
    what: 'Every label layout lives in one library with a version, a CRC, an approver and a change log. Printers hold verified copies; recalls are version-pinned; stores are CRC-readback-checked.',
    why: 'The Case Study: recall-by-name with no version pin let v13 masquerade as v14 for 560 cases. Flash survives everything — manage it or it manages you.',
    plant4Example: 'LBL-CASE-STD v14 (CRC 0x7A21C4D9) in the labelsvc librarian; SGD file.crc32 checked at every store and each shift start.',
  },
  {
    id: 'pools',
    title: '2 · Printer pool & failover',
    what: 'Define which printers are interchangeable, the failover order, and how the job response reports which engine actually printed. Keep the spare flashed with the SAME template versions.',
    why: 'A dead printer at case 31 of a pallet is a line stop unless the spare takes over in seconds — and an unmanaged spare is where stale templates hide.',
    plant4Example: 'POOL-CASE = PRN-CP1 → PRN-CP1B; the middleware response carries printerUsed so odometers and audits reconcile.',
  },
  {
    id: 'mapping',
    title: '3 · Data mapping (MES field → label field)',
    what: 'A governed map from MES fields (order, SKU, lot, serial, GTIN) to template slots (^FN numbers) and barcode AIs — reviewed whenever the template or the message changes.',
    why: 'The playground\'s (10)→(11) exercise: one wrong AI and your lot becomes their production date. Silently. Everything still scans.',
    plant4Example: 'ORDER→^FN1, LOT→^FN2+AI(10), SERIAL→^FN3+AI(21), GTIN→AI(01) — one table, under change control.',
  },
  {
    id: 'serials',
    title: '4 · Serial & range allocation',
    what: 'Two authorities, explicitly configured: issuer ranges for pack UIs (consumed, monitored for depletion, never invented), MES-generated sequences for carton/case/SSCC under the company GS1 prefix (no gaps, no duplicates, survive restarts).',
    why: 'Running out of issuer range stops the line legally, not just technically; a duplicated SSCC is two pallets with one identity at customs.',
    plant4Example: 'UIR-DOM-01/UIR-EXP-01 from ID-ISSUER for packs; SSCC serial reference sequence under prefix 0358412 owned by the MES.',
  },
  {
    id: 'verify',
    title: '5 · Verify thresholds & reactions',
    what: 'Grade policy (pass ≥ C, warn < B), no-read handling, and — non-negotiable — content verification: decode every label and compare against the MES-expected values for that unit.',
    why: 'Grade thresholds catch a dying printhead days early; content-compare catches the lying label on case #1 instead of case #560.',
    plant4Example: 'SCAN-CP1: pass ≥ 1.5, warn < 2.5, no-read → auto-void + reprint, contentMatch = ON for (01)(10)(21).',
  },
  {
    id: 'reprint',
    title: '6 · Reprint/void policy & duplicate reconciliation',
    what: 'The MES owns every void and reprint as a record; jobs carry idempotency keys; reconciliation continuously proves printed = applied + voided and one verify record per physical case.',
    why: 'The Live Line\'s :133 incident: one hand reprint, two verify records, a 41-label pallet manifest — unless reconciliation votes it out.',
    plant4Example: 'jobId LBL-YYYYMMDD-#### on every request; event-driven reconciliation votes duplicates out within a tick.',
  },
  {
    id: 'errors',
    title: '7 · Error handling & buffering',
    what: 'Status polling with dispatch gating (never feed a printer in error), alarms on the warnings (ribbon low, media low), and store-and-forward buffering for every event that feeds the repository.',
    why: 'The ribbon-out vs ribbon-low story: the same event is a non-issue or a line stop depending on whether anyone was listening. And a repository event lost in a network blip is a pallet held at customs later.',
    plant4Example: 'SGD poll 10 s on POOL-CASE + PRN-PZ1; TT-REPO events buffered locally and replayed with original timestamps.',
  },
  {
    id: 'materials',
    title: '8 · Label stock as lot-tracked material',
    what: 'Labels and ribbon are materials with lots, consumption records and line-side stock rules — exactly like blanks and tax stamps. Consumption ties label lots to case serials.',
    why: 'A bad label-stock lot (adhesive, coating) surfaces as a grade drift days later — genealogy from case serial back to label lot is how you scope the recall.',
    plant4Example: 'LBL-CASE, LBL-PALLET, RIB-WAX-RES — lotTracked, consumed at CP1/PZ1, linked per pallet.',
  },
];

export const CHALLENGES: Challenge[] = [
  {
    id: 'grade-drift',
    title: 'Grade Drift & Printhead Life',
    description:
      'Printheads wear in printed centimetres. The verifier grade slides from A toward C over days — and the first hard failure arrives mid-pallet on a Friday night',
    solution:
      'Trend the grade per printer, alarm at the warn threshold (< B), schedule head changes on the odometer, and let the pool absorb the swap. The grade sparkline in the Live Line is this control chart.',
    impact: 'High',
    category: 'Hardware',
  },
  {
    id: 'dup-serials',
    title: 'Duplicate Serials from Retries',
    description:
      'Network blips, watched-folder re-submissions and operator hand-reprints all create the same defect: two labels claiming one identity',
    solution:
      'Idempotent jobIds end-to-end, reprints only through the MES (voiding the original), and continuous reconciliation of printed vs applied vs verified counts. Fault 6220 should be a logged non-event, not a customs discovery.',
    impact: 'Critical',
    category: 'Integration',
  },
  {
    id: 'template-sprawl',
    title: 'Template Sprawl Across the Fleet',
    description:
      'Forty printers, three vendors, fifteen years of layouts — and nobody can say which template version printed any given case last month',
    solution:
      'One librarian (BarTender/NiceLabel), versions with CRCs, deployment as a handshake, per-job version recorded on the print record. An audit query, not an archaeology project.',
    impact: 'High',
    category: 'Governance',
  },
  {
    id: 'verifier-bypass',
    title: 'Verifier Bypass Culture',
    description:
      'The verifier faults, production is waiting, and someone bridges it "just for this shift". Every label since is unproven',
    solution:
      'Treat the verifier as a quality gate with the same discipline as a checkweigher: bypass requires authorization, is logged, time-boxed, and triggers 100% retrospective sampling. The MES refuses verify-less pallets for repository reporting.',
    impact: 'Critical',
    category: 'Quality',
  },
  {
    id: 'repo-latency',
    title: 'Repository Latency vs Ship-No-Scan',
    description:
      'The pallet is wrapped, the truck is waiting — and the TT-REPO dispatch event is still in the store-and-forward buffer because the WAN is down',
    solution:
      'Buffer-and-retry with original timestamps, a shipping gate that checks event confirmation (not just event creation), and an explicit business rule for outage shipping. "The pallet held at customs" is what the missing rule costs.',
    impact: 'High',
    category: 'Compliance',
  },
];

export const QUIZ_QUESTIONS: TrueFalseQ[] = [
  {
    id: 'q1',
    question: 'A grade-A label is always a correct label.',
    answer: false,
    explanation:
      'FALSE: ISO 15416 grades print quality — contrast, modulation, decodability. The Case Study\'s 560 wrong labels all graded A. Content correctness needs decode-and-compare against MES-expected values.',
  },
  {
    id: 'q2',
    question: 'A clean TCP close on port 9100 confirms the label was printed and applied.',
    answer: false,
    explanation:
      'FALSE: The raw port confirms bytes reached the printer\'s buffer — nothing more. Proof of printing comes from the status channel; proof of application and correctness comes from the verifier.',
  },
  {
    id: 'q3',
    question: 'The SSCC check digit is computed mod-10 with 3-1 alternating weights over the first 17 digits.',
    answer: true,
    explanation:
      'TRUE: Weight 3 on the rightmost payload digit, alternating leftward. For 00358412770009845: weighted sum 127 → check digit 3. The playground widget runs this arithmetic on anything you paste.',
  },
  {
    id: 'q4',
    question: 'If the issuer UI range runs low mid-shift, the MES should generate temporary pack UIs under the company prefix until new ranges arrive.',
    answer: false,
    explanation:
      'FALSE: Pack UIs come ONLY from the national ID issuer — EU TPD law. The MES consumes ranges and monitors depletion; inventing pack codes is a compliance incident, not a workaround. (Carton/case/SSCC codes are a different authority: those the MES does generate.)',
  },
  {
    id: 'q5',
    question: 'With store-and-forward buffering, a pallet can legally ship while its SSCC dispatch event is still queued for the repository.',
    answer: false,
    explanation:
      'FALSE: Buffering protects the DATA, not the shipment. Customs resolves the SSCC against the repository — an unconfirmed pallet is "the pallet held at customs". The shipping gate must check event CONFIRMATION.',
  },
];
