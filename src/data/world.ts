// The shared Meridian Tobacco fictional world.
// Canonical IDs and numbers reused across the whole tobacco training kit —
// keep consistent with Apps\TOBACCO-MES-CONTEXT.md and mes-functions-tobacco.
// All companies, brands and people are fictional.

export const WORLD = {
  company: 'Meridian Tobacco Company',
  plantName: 'Plant 4 Riverside',
  plantCode: '4000',

  brands: {
    domestic: 'SILVER-CREST-KS',
    export: 'SILVER-CREST-EXP',
    menthol: 'Blue Valley Menthol',
    hundreds: 'Gold Leaf 100s',
    slims: 'Monarch Slims',
  },

  ids: {
    order: 'PO-88412',
    aufnr: '000004488412',
    baleLots: ['BL-77812', 'BL-77826', 'BL-77840'],
    blendBatch: 'SC-CB-2417',
    cutFillerLot: 'CF-8812',
    paperLot: 'CP-1142',
    filterRodLot: 'FR-2216',
    stampDomestic: 'TS-D-4471',
    stampExport: 'TS-E-0092',
    packUi: 'MT4-8842-1173-0092',
    cartonUi: 'CT-8842-118',
    caseUi: 'CS-8842-31',
    sscc: '003584127700098',
    recipe: 'R-SC-07 v12',
    makerRun: 'M3-0724-A',
  },

  equipment: {
    maker: 'MAKER-03',
    packer: 'PACKER-03',
    palletizer: 'PAL-01',
    line: 'PLANT_4000_LINE_3',
  },

  // Level 2/1 landscape — machine codes & addresses.
  // Secondary codes and OPC grammar match ForgeMES Studio's DEVICE_CATALOG
  // (Apps\mes-config-studio-tobacco\src\data\customer.js) — never contradict it.
  // Primary codes are not in that catalog and are defined here.
  opc: {
    endpointPattern: 'opc.tcp://{code}-plc.mp4.local:4840',
    mk3: 'opc.tcp://mk3-plc.mp4.local:4840',
    pk3: 'opc.tcp://pk3-plc.mp4.local:4840',
    res3: 'opc.tcp://res3-plc.mp4.local:4840',
    checkweigher: 'serial://COM3/checkweigher',
    dry2Modbus: 'modbus.tcp://dry2-plc.mp4.local:502',
    edgePrimary: 'EG-PRI-01',
    edgeFinishing: 'EG-FIN-01',
    broker: 'mqtt://uns.mp4.local:1883',
    historian: 'MP4-HIST',
  },

  primaryEquipment: {
    dcc: 'DCC1',
    casing: 'CAS1',
    cutter: 'CUT1',
    dryer: 'DRY2',
    topFlavor: 'TF1',
    casingKitchen: 'CK1',
    silos: ['SILO-1', 'SILO-2', 'SILO-3', 'SILO-4'],
  },

  // Canonical state words (same values as ForgeMES Studio)
  stateWords: [
    { word: 1, meaning: 'Running' },
    { word: 2, meaning: 'Starved' },
    { word: 3, meaning: 'Blocked' },
    { word: 4, meaning: 'Fault' },
    { word: 5, meaning: 'Changeover' },
    { word: 6, meaning: 'Idle' },
  ],

  faultCodes: {
    4102: 'Filter rod jam (feed)',
    4311: 'Paper splice fault',
    4501: 'Glue system fault',
    2205: 'UI printhead fault (PK3)',
    // Labeling faults (this app's canon amendment, approved 2026-08-06)
    6101: 'Ribbon out (PRN-CP1)',
    6102: 'Label web break / label low (PRN-CP1)',
    6210: 'Verifier no-read burst (SCAN-CP1)',
    6220: 'Duplicate serial detected (reprint reconciliation)',
    6305: 'Template version mismatch (PRN-CP1)',
  } as Record<number, string>,

  // -------------------------------------------------------------------------
  // Labeling canon (introduced by mes-label-tobacco, DK-approved 2026-08-06).
  // Pack UIs stay the packers' integrated printheads + CAM-PK3/PK5 (existing
  // canon — the MES consumes issuer ranges, it never invents pack codes).
  // Aggregation codes (CT-/CS-/SSCC) are MES-generated under Meridian's own
  // GS1 company prefix — that distinction is a lesson in this app.
  // -------------------------------------------------------------------------
  labels: {
    gs1CompanyPrefix: '0358412',
    // Full SSCC-18: ext 0 + prefix 0358412 + serial ref 770009845 + check 3
    // (mod-10: weight-3 sum 96 + weight-1 sum 31 = 127 → check 3).
    ssccFull: '003584127700098453',
    ssccDisplayNote:
      'ForgeMES list views and legacy HMI columns truncate the SSCC to 15 characters for display; the wire/label format is always 18 digits.',
    caseGtin14: '20358412000311', // indicator 2 + prefix + item ref 00031 + check 1
    lot: '8842',
    caseElementString: '(01)20358412000311(10)8842(21)CS-8842-31',
    palletElementString: '(00)003584127700098453(02)20358412000311(37)40(10)8842',
    printers: [
      { id: 'PRN-CP1', desc: 'Case print & apply engine (Zebra ZE511, 300 dpi)', attachedTo: 'CP1', host: 'tcp://prn-cp1.mp4.local:9100' },
      { id: 'PRN-CP1B', desc: 'Case print & apply engine B — hot spare', attachedTo: 'CP1', host: 'tcp://prn-cp1b.mp4.local:9100' },
      { id: 'PRN-PZ1', desc: 'Pallet SSCC printer (Zebra ZT411, 203 dpi)', attachedTo: 'PZ1', host: 'tcp://prn-pz1.mp4.local:9100' },
    ],
    pool: 'POOL-CASE',
    middleware: 'http://labelsvc.mp4.local:8080',
    verifiers: {
      packCameras: ['CAM-PK3', 'CAM-PK5'],   // DotCode print & verify (existing canon)
      cartonScanners: ['SCAN-CT3', 'SCAN-CT5'],
      caseScanner: 'SCAN-CP1',                // doubles as the case-label verifier
      palletScanner: 'SCAN-PZ1',
    },
    templates: {
      case: { id: 'LBL-CASE-STD', version: 14, staleVersion: 13, storedAs: 'E:LBLCASE.ZPL' },
      pallet: { id: 'LBL-PLT-SSCC', version: 6, storedAs: 'E:LBLPLT.ZPL' },
    },
    materials: { caseLabels: 'LBL-CASE', palletLabels: 'LBL-PALLET', ribbon: 'RIB-WAX-RES' },
    grading: {
      scaleNote: 'ISO/IEC 15416 — A 3.5–4.0 · B 2.5–3.49 · C 1.5–2.49 · D 0.5–1.49 · F <0.5',
      passMin: 1.5,   // pass ≥ C
      warnBelow: 2.5, // warn below B
      policy:
        'No-read or grade < C → auto-void + reprint. Content mismatch (decoded AIs ≠ MES-expected) → hard fail regardless of grade.',
    },
  },

  numbers: {
    shiftMinutes: 450,
    makerRatedCpm: 10000,
    sticksPerPack: 20,
    packsPerCarton: 10,
    cartonsPerCase: 50,
    sticksPerMastercase: 10000,
    oeeBefore: 66.6,
    oeeAfter: 83.4,
    badMondayCost: '€442,300',
    goodMondayCost: '€6,800',
  },
} as const;
