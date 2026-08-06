# CLAUDE.md — mes-label-tobacco

MES ↔ Barcode Printer / Labeling integration training workshop for
tobacco/cigarette manufacturing (fictional Meridian Tobacco Company, Plant 4
Riverside). Built 2026-08-06 by forking `Apps\mes-plc-tobacco` (the L3↔L2
sibling) and re-authoring everything for the labeling/marking layer.
Deliverable #11 of the tobacco pack.

Vite 5 + React 18 + **TypeScript** + Tailwind 3.4 + shadcn/ui (stock kit under
`src/components/ui/`, do not edit) + **vitest** (the family's first TS app with
tests — the label engines demand them). Single route; `src/pages/Index.tsx`
holds the `currentSection` switch over 8 sections. Deploys to Netlify
(`netlify.toml`, SPA redirect). Repo: `dhananjay1208/mes-label-tobacco` ·
Netlify site `meslabeltobacco`.

## Product concept (do not drift from this)

The labeling-side sibling of mes-plc-tobacco: participants learn how an MES
drives barcode printers, coders and verifiers — the interface mechanics, the
required configurations, and the real tools involved. 8 sections: Overview →
**Where Labels Live** (the marking map) → **The Interface Contract** (5
exchanges) → Tools & Technology (3 deep-dives + real-tools table) → **ZPL
Playground** (live editor + real Code 128 render) → **The Live Label Line**
(print-apply-verify tick sim) → Case Study ("The Case Label That Lied") →
Configuration & Glossary (the 8-item config checklist). Real standards and
real vendor names (Zebra/ZPL, SATO, BarTender, NiceLabel, GS1, Cognex);
the plant and its MES (ForgeMES) stay fictional.

## Architecture contract

- **ALL content lives in `src/data/*.ts`; components are presentation only** —
  with TWO deliberate exceptions, both vitest-covered:
  1. Pure engines live in `src/lib/`: `gs1.ts` (check digits, AI parsing),
     `zpl/code128.ts` (REAL GS1-128 encoding — 107-entry width table,
     subset B/C auto-switch, checksum), `zpl/tokenizer.ts` + `zpl/renderer.ts`
     (the playground's ZPL subset), `labelLineSim.ts` (the sim's pure
     `step(prev)`).
  2. `LiveLineSection.tsx` owns ONLY the gated `setInterval`; physics are in
     the lib. Sim CONFIG (script, fault map, state colors) stays in
     `data/liveLine.ts`.
- Frozen test vector (do not change without re-deriving): encoding
  `(00)003584127700098453` → Start C(105) FNC1(102) pairs 00 00 35 84 12 77
  00 09 84 53 → weighted sum 2882 → check symbol 101 → Stop(106).
- The sim is **deterministic**: no RNG, no `Date.now` — sine ripple + scripted
  incidents at ticks 28/52/97/133/168 (windows avoid multiples of 15 so
  batch-15s reconciliation visibly lags). Loop 240 ticks = one 40-case pallet.
- `src/data/types.ts` — `MessageType` union: `print-job | printer-status |
  verify-result | template-download | middleware-trigger`. `SignalRow` columns
  are `{tag, address, dataType, format, trigger}` (renamed from the donor's
  scale/rate). `trap: true` rows get the tobacco highlight.
- ZPL subset (tokenizer KNOWN set): `XA XZ FO FS FD FN CF A0 BY BC BX GB PW
  LL CI DF XF`. `^FB` and true DataMatrix encoding are DECLARED NON-GOALS —
  DataMatrix renders as a labeled illustrative placeholder; unknown commands
  surface as "unsupported" chips. Do not silently widen the subset.
- Login gate: user `mes`, default password `dec25` (localStorage
  `mesLabelTobaccoPass`), instructor code `1208`, session flag
  `mesLabelTobaccoAuth`.
- `caseStudy.ts` `correct` values must be exact string copies of an
  `options[]` entry.

## Domain rules from DK (owner) — MUST respect

- **Identity law (canon):** ORDER → RUN → pack UI printed & verified ONLY at
  the packer → aggregation pack → carton (×10) → case (×50 cartons) → pallet
  SSCC (×40 cases). Never show a UI before the packer.
- **Serial authority:** pack UIs come ONLY from ID-ISSUER ranges (UIR-DOM-01
  `MTC4-D-…` / UIR-EXP-01 `MTC4-E-…`) — "the MES consumes ranges, it never
  invents codes". Aggregation codes (CT-/CS-/SSCC) are MES-generated under
  **GS1 company prefix 0358412**. Never blur the two authorities.
- **Labeling canon THIS app introduced (recorded in TOBACCO-MES-CONTEXT §11,
  reuse — never contradict):** printers PRN-CP1/PRN-CP1B (Zebra ZE511,
  300 dpi, pool POOL-CASE) on CP1 and PRN-PZ1 (ZT411, 203 dpi) on PZ1;
  endpoints `tcp://prn-*.mp4.local:9100`; middleware
  `http://labelsvc.mp4.local:8080` (BarTender Integration Builder);
  SSCC-18 `003584127700098453` (the 15-char `003584127700098` in older apps
  is a DISPLAY TRUNCATION — never call it a full SSCC); case GTIN-14
  `20358412000311`; case label `(01)+(10)+(21)`, pallet `(00)+(02)+(37)+(10)`;
  templates LBL-CASE-STD v14 (stale v13 = the case-study incident) /
  LBL-PLT-SSCC v6; grading pass ≥ C (1.5), warn < B (2.5), content mismatch =
  hard fail; fault codes 6101/6102/6210/6220/6305 (+ existing 2205 for pack
  printheads); materials LBL-CASE / LBL-PALLET / RIB-WAX-RES (lotTracked).
- Machine codes and devices match ForgeMES Studio's catalog
  (`Apps\mes-config-studio-tobacco\src\data\customer.js`): CP1, PZ1, PK3/PK5,
  CAM-PK3/PK5, SCAN-CT3/CT5/CP1/PZ1. Never invent parallel IDs.
- **Never duplicate ForgeMES Studio's Track & Trace configuration exercises**
  (aggregation levels, track points, repository config) — cross-link
  forgemes-tobacco.netlify.app instead. This app owns printing/verifying;
  ForgeMES owns aggregation practice.
- Color rule: **MES = leaf green (`leaf-700`), printer/marking devices =
  tobacco orange (`tobacco-600`)**; the stale-template content-mismatch is
  **purple** in the sim.
- Never-block quizzes; fictional brands only; never build Tailwind classes
  from template strings (literal class fields in data).

## Stack & commands

```bash
npm install    # HANGS on this machine (IPv6). Workaround that worked: copy
               # missing packages from a sibling's node_modules (vitest tree
               # came from mes-config-studio-tobacco). --local-address may
               # also hang — verify before trusting it.
npm run dev    # port 8080 (clashes with the other TS siblings — run one)
npm run build  # vite build only — no type check!
npx tsc -p tsconfig.app.json --noEmit   # run this too; TS strict is OFF
npm test       # vitest — 22 tests: gs1, code128, zpl tokenizer/renderer, sim
```

Deploy = `git push` to main (Netlify auto-builds). Do NOT use the Netlify MCP
deploy tool. PowerShell multiline commits: `git commit -F <tempfile>`.

## Verification

`npm run build` + `npx tsc --noEmit` + `npm test` must pass. Browser smoke:
login (new strapline) → Overview tiles → Label Points (5 marking cards, tax
stamp marked "NOT a printed label") → Interface Contract: all 5 flows render
both viewer tabs, ⚠ trap rows amber, quizzes wrong-first continue → Tools:
drag-drop, 3 deep-dive tabs, real-tools table → **Playground**: case preset
renders bars + human line; edit LOT field → preview updates; break-it #2
(FNC1) turns the GS1 panel red; check-digit widget gives 3 for
00358412770009845 → **Live Label Line**: Start → :28 ribbon-low warn, :52
ribbon-out fault (queue grows), :97 no-read reprints (printed > applied),
:133 duplicate serial, :168–:201 purple content-mismatch cells while the MES
strip stays green; recon-mode switch changes the MES strip cadence;
Pause/Reset clean; navigate away+back = no runaway interval → Case study 5
steps (wrong-first continues) → Config & Close: 8 checklist accordions, T/F
quiz, glossary search "FNC1" → new tab shows the gate again.
