import type { GlossaryTerm, UniqueCard } from './types';

export const KEY_TAKEAWAYS = [
  'Labeling is a three-loop contract: print job down, printer status across, verify result back — any missing loop loses labels silently',
  'Grade proves print quality; content-compare proves truth — they are different checks with different configurations, and you need both',
  'Templates are controlled documents: one library, versions, CRC readback on every store, version pin on every recall',
  'Two serial authorities, never confused: issuer ranges for pack UIs (the law), MES sequences under the GS1 prefix for cartons, cases and SSCCs',
  'Reconcile continuously: printed = applied + voided, one verify record per physical unit — duplicates are voted out in seconds, not found at customs',
  'The status channel is your early warning: ribbon-low handled at the pallet break is invisible; ribbon-out at case 31 is a line stop',
];

export const UNIQUE_CARDS: UniqueCard[] = [
  {
    title: 'DotCode at 500/min',
    text: 'Cigarette packs move too fast for most symbologies — DotCode exists because inkjet dots on curved foil at packer speed is a genuinely hard printing problem. Symbology choice is a physics decision.',
  },
  {
    title: 'Two Label Grammars, One Line',
    text: 'Pack UIs follow issuer grammar (MTC4-D-######, EU TPD); case and pallet codes follow GS1 grammar under prefix 0358412. The same MES manages both authorities without ever mixing them.',
  },
  {
    title: 'The Tax Stamp Is Not a Label',
    text: 'It looks like labeling, but the stamp is a fiscal document on a reel — a lot-tracked MATERIAL. Wrong reel = mandatory report + supervised destruction. Knowing which marks are printed and which are consumed is tobacco-specific literacy.',
  },
  {
    title: 'Every Label Is a Legal Claim',
    text: 'The SSCC on the pallet is what customs resolves; the pack UI is what the repository audits. In tobacco, label integration errors are not cosmetic defects — they are regulatory events with case numbers.',
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  // Languages & transport
  { term: 'ZPL', definition: 'Zebra Programming Language - the text label language (^XA...^XZ) streamed to Zebra printers; diffable, versionable, auditable.' },
  { term: 'SBPL', definition: 'SATO Barcode Printer Language - SATO\'s equivalent of ZPL. Middleware translates between vendor dialects.' },
  { term: 'Raw port 9100', definition: 'The TCP "raw printing" port: bytes in, labels out, no acknowledgement. Fast, universal, and blind - hence status and verify loops.' },
  { term: 'LPR/LPD & IPP', definition: 'Queue-based network printing protocols (ports 515/631) - the alternatives where raw 9100 is blocked by policy.' },
  { term: 'SGD', definition: 'Set-Get-Do - Zebra\'s variable interface (! U1 getvar "media.status") for status and configuration, riding the same socket as print jobs.' },
  { term: '~HS Host Status', definition: 'The classic Zebra status query: three comma-separated strings with POSITIONAL fields - off-by-one parsing reads the wrong flag.' },
  { term: 'SNMP Printer-MIB', definition: 'Network-side printer monitoring via standard OIDs - the vendor-neutral watchdog beside SGD.' },
  { term: 'Stored format (^DF/^XF)', definition: 'ZPL templates stored on printer flash (^DF) and recalled by name (^XF) with only variable data per job - fast, and the versioning trap of the Case Study.' },
  { term: '^FN numbered field', definition: 'A template merge slot - the recall job supplies ^FN1, ^FN2... values, the stored layout supplies everything else.' },
  // Hardware
  { term: 'Print engine', definition: 'A printer built to live inside an applicator (Zebra ZE511, SATO S84NX) - the printing half of a print & apply station.' },
  { term: 'Print & apply (LPA)', definition: 'Label-print-apply: print engine + tamp/blow applicator that labels product in motion - PRN-CP1 at the case packer.' },
  { term: 'Thermal transfer vs direct thermal', definition: 'Ribbon-based printing (durable, needs RIB-WAX-RES) vs heat-sensitive stock (fades, no ribbon). Case labels are thermal transfer.' },
  { term: 'Printhead wear', definition: 'Heads die in printed centimetres - watch odometer.total_print_length and the verifier grade trend, not the calendar.' },
  { term: 'Coder (CIJ/TIJ/laser)', definition: 'Continuous/thermal inkjet or laser markers (Videojet, Domino, Markem-Imaje) coding packs and cartons at line speed - printing without labels.' },
  { term: 'Verifier', definition: 'A camera/scanner that grades barcode quality against ISO standards (Cognex, Omron Microscan LVS) - and, configured properly, checks content too.' },
  // GS1 & identity
  { term: 'GS1', definition: 'The global standards body for supply-chain identification - GTINs, SSCCs, Application Identifiers, and the barcodes that carry them.' },
  { term: 'Application Identifier (AI)', definition: 'The numeric prefix that says what a data element means: (01) GTIN, (10) lot, (21) serial, (00) SSCC, (37) count.' },
  { term: 'FNC1', definition: 'The special character that puts Code 128 into GS1 mode and terminates variable-length AIs - drop it and the lot swallows the serial.' },
  { term: 'GTIN', definition: 'Global Trade Item Number - what the item IS. The case GTIN-14 20358412000311 = indicator 2 + prefix 0358412 + item ref + check digit.' },
  { term: 'SSCC', definition: 'Serial Shipping Container Code - the 18-digit pallet license plate: extension + GS1 prefix + serial reference + check digit. Customs resolves it against the repository.' },
  { term: 'GS1-128', definition: 'Code 128 in GS1 mode: FNC1-led element strings with AIs - the case and pallet label workhorse.' },
  { term: 'DataMatrix', definition: '2D matrix symbology for small spaces and 2D scanning - graded under ISO/IEC 15415.' },
  { term: 'DotCode', definition: 'The dot-matrix symbology used for pack UIs - one of the few codes printable at full packer speed on moving product.' },
  { term: 'Check digit', definition: 'Mod-10 with 3-1 alternating weights over the payload - the arithmetic every scanner runs and the playground widget demonstrates.' },
  { term: 'Element string', definition: 'The decoded GS1 content of a barcode: (01)20358412000311(10)8842(21)CS-8842-31 - what downstream systems believe.' },
  // Quality & process
  { term: 'ISO/IEC 15416 / 15415', definition: 'The barcode print-quality grading standards (linear / 2D): A-F letter grades, lowest parameter wins. Plant 4 policy: pass ≥ C, warn < B.' },
  { term: 'Content verification', definition: 'Decoding every label and comparing against MES-expected values - the only check that catches a perfectly printed wrong label.' },
  { term: 'Void / reprint', definition: 'The controlled response to a failed or unreadable label: MES voids the record, issues a reprint, reconciles the counts - never a hand reprint outside the system.' },
  { term: 'Idempotent jobId', definition: 'A unique job key that makes retries safe - the same request twice must not print two labels (fault 6220).' },
  { term: 'Reconciliation', definition: 'Continuously proving printed = applied + voided and one verify record per unit - event-driven finds a duplicate in seconds; pallet-close, at the pallet; nothing, at customs.' },
  { term: 'Serialization vs aggregation', definition: 'Serialization gives units identity (pack UIs); aggregation records containment (pack→carton→case→pallet). This workshop prints and verifies; ForgeMES Studio practices the aggregation.' },
  { term: 'ID issuer / EU repository', definition: 'The national authority that issues pack UI ranges, and the TPD 2018/574 repository (TT-REPO) every production, aggregation and dispatch event reports to.' },
];

export const NEXT_STEPS = [
  { emoji: '🏷️', title: 'Audit Your Label Points', text: 'Map every marking point in your plant: who prints it, from which data, verified by what — the marking map is step one' },
  { emoji: '🧪', title: 'Replay the Playground', text: 'Take the case-label ZPL to your own bench printer — the same text prints on any Zebra; scan it with your phone' },
  { emoji: '🚀', title: 'ForgeMES Studio', text: 'Practice the aggregation side — track points, serialization config, repository reporting — at forgemes-tobacco.netlify.app' },
];
