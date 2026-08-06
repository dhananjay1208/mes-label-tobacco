# MES ↔ Barcode Printer & Labeling Integration Workshop — Tobacco Edition

An interactive training workshop on how a Manufacturing Execution System
drives barcode printers, coders and verifiers — built around the fictional
**Meridian Tobacco Company, Plant 4 Riverside**, with **real** standards and
tools: ZPL, TCP 9100, GS1-128, SSCC, DotCode, BarTender, NiceLabel, Zebra,
Cognex, ISO/IEC 15416.

Login: `mes` / `dec25` (instructor security code available from your trainer).

## What you'll learn

1. **Where labels live** — the five marking points from packer to palletizer:
   pack DotCodes, carton codes, case GS1-128 labels, pallet SSCCs, and why the
   tax stamp is NOT a printed label.
2. **The interface contract** — five real message exchanges: a raw ZPL print
   job over TCP 9100, printer health (~HS/SGD/SNMP), verify-&-grade results,
   the template store/version handshake, and the BarTender middleware pattern.
3. **Tools & technology** — ZPL and the direct print path, GS1 identifiers
   (with the SSCC check-digit arithmetic worked end-to-end), label software
   and middleware — plus a table of the real products behind each role.
4. **ZPL Playground** — edit live ZPL and watch the label render (the Code 128
   is genuinely scannable from your screen), merge MES order fields into a
   template, and run three guided "break it" failures.
5. **The Live Label Line** — a deterministic print-&-apply + verify simulation:
   ribbon-out, no-read reprints, a duplicate serial, and a stale template
   printing grade-A labels that lie — truth vs what the MES recorded, under
   three reconciliation modes.
6. **The Case Label That Lied** — a five-step incident walkthrough from
   verify-event forensics to the config that catches it on case #1.
7. **The configuration checklist** — the eight configurations every
   MES-labeling integration needs: templates, pools, data mapping, serials,
   verify thresholds, reprint policy, error buffering, label stock.

## Suggested workshop flow (~90 min)

Sections 1–4 guided (~40 min) → Playground hands-on (15 min) → Live Line
experiments (15 min) → Case study (10 min) → Config-checklist debrief against
your own plant (10 min).

## Running locally

```bash
npm install     # if it hangs: see CLAUDE.md for the IPv6 workaround
npm run dev     # http://localhost:8080
npm test        # 22 engine tests (GS1, Code 128, ZPL, simulation)
npm run build   # static build → dist/
```

## Sibling apps in the tobacco training pack

- **ForgeMES Studio** — practice the aggregation/Track & Trace configuration:
  https://forgemes-tobacco.netlify.app
- **MES-PLC Workshop** — the same interface thinking one level down:
  https://mesplctobacco.netlify.app

*Training environment · fictional company & brands · no real production data.*
