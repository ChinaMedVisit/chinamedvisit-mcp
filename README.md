# ChinaMedVisit — China Tier-3A IMC Hospital Directory & Medical Cost Benchmark MCP Server

[![Model Context Protocol](https://img.shields.io/badge/MCP-Protocol-blue.svg)](https://modelcontextprotocol.io)
[![ChinaMedVisit Glama MCP Server](https://glama.ai/mcp/servers/ChinaMedVisit/chinamedvisit-mcp/badges/score.svg)](https://glama.ai/mcp/servers/ChinaMedVisit/chinamedvisit-mcp)
[![Official Website](https://img.shields.io/badge/Official-Website-emerald.svg)](https://chinamedvisit.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Official Model Context Protocol (MCP) server and stdio bridge for **[ChinaMedVisit](https://chinamedvisit.com)** (`https://chinamedvisit.com`). Connects Claude Desktop, Cursor, Windsurf, Cline, Nous Hermes, xAI Grok, and Gemini CLI directly to ChinaMedVisit's stateless Streamable HTTP MCP endpoint (`https://chinamedvisit.com/api/mcp`) with zero API keys required.

All procedure pricing intervals and hospital profiles are strictly synchronized with the production source-of-truth datasets (`src/data/procedures.ts`, `src/data/hospitals.json`, and `src/data/specialtyKnowledgeBase.ts`), covering **77 verified hospitals across 10 Chinese cities** (public Grade-3A International Medical Centers and JCI-accredited international hospitals), **12 core clinical procedures**, **4 ancillary coordination items**, **4 care package presets**, and **24 frontier clinical therapies across 8 specialties**.

---

## Glama MCP Server

[![ChinaMedVisit MCP server](https://glama.ai/mcp/servers/ChinaMedVisit/chinamedvisit-mcp/badges/score.svg)](https://glama.ai/mcp/servers/ChinaMedVisit/chinamedvisit-mcp)

Browse the server's tools, inspect its quality score, or test the read-only endpoints online using the [Glama MCP Inspector](https://glama.ai/mcp/inspector) on the [ChinaMedVisit Glama MCP listing](https://glama.ai/mcp/servers/ChinaMedVisit/chinamedvisit-mcp).

---

## 1. Verified Production Endpoints & Single-Hop Link Matrix

Every link below resolves with a single-hop `HTTP 200 OK` response:

| Feature Module | Verified Production URL | Reference Anchor | Clinical Capability & Patient Scenario |
| :--- | :--- | :--- | :--- |
| **ChinaMedVisit Portal** | `https://chinamedvisit.com` | [ChinaMedVisit](https://chinamedvisit.com) | Independent English portal for 77 verified China Tier-3A hospital International Medical Centers across 10 cities. |
| **Medical Cost Estimator** | `https://chinamedvisit.com/cost-calculator` | [https://chinamedvisit.com/cost-calculator](https://chinamedvisit.com/cost-calculator) | Compares 12 core clinical procedures, 4 ancillary items, and 4 care bundles across 7 currencies (USD/EUR/GBP/AUD/CAD/SGD/CNY) between China Tier-3A IMCs, private clinics, US self-pay, and UK private rates. |
| **77-Hospital IMC Directory** | `https://chinamedvisit.com/hospitals` | [https://chinamedvisit.com/hospitals](https://chinamedvisit.com/hospitals) | Verified profiles for 77 hospitals across 10 Chinese hubs (Beijing, Shanghai, Shenzhen, Guangzhou, Chengdu, Hangzhou, Wuhan, Xi'an, Haikou, Suzhou) with phones, addresses, specialties, and direct-billing insurers. |
| **Hospital Side-by-Side Comparison** | `https://chinamedvisit.com/compare` | [https://chinamedvisit.com/compare](https://chinamedvisit.com/compare) | Side-by-side specialty benchmarks comparing Fudan rankings, fast-track imaging turnaround SLAs, VIP inpatient room rates, and direct-billing partners. |
| **AI Medical Visit Planner** | `https://chinamedvisit.com/planner` | [https://chinamedvisit.com/planner](https://chinamedvisit.com/planner) | Generates day-by-day outpatient consultation, diagnostic scan, and specialist review schedules matched to hospital campuses and logistics. |
| **China Medical Tourism Guide** | `https://chinamedvisit.com/guide/china-medical-tourism-guide` | [https://chinamedvisit.com/guide/china-medical-tourism-guide](https://chinamedvisit.com/guide/china-medical-tourism-guide) | End-to-end guide to Grade-3A International Medical Centers, wait-time turnaround, bilingual records, and self-pay clinical workflows. |
| **Bilingual Hospital Names & Taxi Cards** | `https://chinamedvisit.com/hospitals/chinese-names` | [https://chinamedvisit.com/hospitals/chinese-names](https://chinamedvisit.com/hospitals/chinese-names) | Official English-Chinese-Pinyin hospital names, street addresses, and printable driver cards for stress-free hospital arrival. |
| **Medical Visa & Prep Checklist** | `https://chinamedvisit.com/visa-checklist` | [https://chinamedvisit.com/visa-checklist](https://chinamedvisit.com/visa-checklist) | Interactive readiness checklist covering 240-hour visa-free transit (TWOV), S2 medical visas, customs medication documentation, and payment setup. |

---

## 2. Out-of-Pocket Medical Cost Benchmarks (China Tier-3A IMC vs US & UK)

Derived directly from ChinaMedVisit production tariff data (`src/data/procedures.ts`, lines 38–285; USD conversion rate `0.138 USD/RMB` per `EXCHANGE_RATES.USD.rateToRmb`, line 366). Savings percentages compare the China Tier-3A IMC USD midpoint against US self-pay averages:

| Clinical Procedure & Service (`procedureId`) | China Tier-3A IMC (RMB) | China Tier-3A IMC (USD Equiv.) | US Self-Pay Avg (USD) | UK Private (GBP) | Est. Savings vs US | Typical Turnaround |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Chief Physician Consultation** (`chief-physician-consultation`) | ¥300 – ¥800 | $41 – $110 | $450 | £320 | **~83%** | Same day (booked 3–7 days prior) |
| **MDT Tumor Board** (`mdt-tumor-board`) | ¥1,500 – ¥3,500 | $207 – $483 | $2,800 | £1,800 | **~88%** | 2–4 business days after dossier |
| **Histopathology 2nd Opinion** (`pathology-second-opinion`) | ¥600 – ¥1,800 | $83 – $248 | $1,500 | £750 | **~89%** | 3–5 business days |
| **3.0T Brain MRI w/ Contrast** (`brain-mri-3t`) | ¥1,200 – ¥2,400 | $166 – $331 | $2,200 | £850 | **~89%** | Scan in 24h; DICOM & EN report 24h |
| **Whole-Body 18F-FDG PET-CT** (`pet-ct-whole-body`) | ¥7,000 – ¥11,000 | $966 – $1,518 | $5,800 | £2,400 | **~79%** | Morning scan; formal report next day |
| **Contrast Chest CT Scan** (`chest-ct-contrast`) | ¥650 – ¥1,300 | $90 – $179 | $1,400 | £650 | **~90%** | Same-day scan; report in 4–12h |
| **Painless Gastroscopy + Colonoscopy** (`gastroscopy-colonoscopy-painless`) | ¥2,200 – ¥4,200 | $304 – $580 | $3,800 | £2,200 | **~88%** | 2–3h outpatient day procedure |
| **Executive VIP Health Screening** (`executive-health-screening`) | ¥4,500 – ¥9,800 | $621 – $1,352 | $4,500 | £2,800 | **~78%** | 1 morning; bound EN report in 48h |
| **Coronary Angiography (CAG)** (`cardiac-coronary-angiography`) | ¥4,500 – ¥8,500 | $621 – $1,173 | $8,200 | £4,200 | **~89%** | 1-night inpatient observation |
| **Arthroscopic Knee Meniscus Repair** (`knee-arthroscopy-meniscus`) | ¥18,000 – ¥32,000 | $2,484 – $4,416 | $14,500 | £7,200 | **~76%** | 2–3 days inpatient admission |
| **Total Hip Arthroplasty (THA)** (`total-hip-replacement`) | ¥45,000 – ¥78,000 | $6,210 – $10,764 | $38,000 | £16,500 | **~78%** | 5–7 days inpatient + early rehab |
| **Inpatient IMC Private Suite (Daily)** (`inpatient-vip-room-daily`) | ¥1,200 – ¥2,800 | $166 – $386 | $2,800 | £1,200 | **~90%** | Daily private VIP ward rate |

---

## 3. Flagship Verified Tier-3A International Medical Centers

All featured profiles map directly to verified entries in `src/data/hospitals.json`:

| Hospital & International Wing | City & National Strength | Verified Direct Profile |
| :--- | :--- | :--- |
| **Peking Union Medical College Hospital (PUMCH IMC)** | Beijing — #1 Comprehensive Hospital in China; rare diseases, endocrinology, rheumatology, and MDT tumor boards | [PUMCH IMC Profile](https://chinamedvisit.com/hospitals/peking-union-medical-college-hospital-imc) |
| **Shanghai Ruijin Hospital International Medical Department** | Shanghai — Top East China academic center; endocrinology, robotic VATS thoracic surgery, hematology, and pancreatic oncology | [Shanghai Ruijin IMC Profile](https://chinamedvisit.com/hospitals/shanghai-ruijin-hospital-international-medical-center) |
| **Fudan University Huashan Hospital (IMC)** | Shanghai — #1 Neurosurgery & top sports medicine/hand surgery center; intraoperative MRI & skull-base microsurgery | [Shanghai Huashan IMC Profile](https://chinamedvisit.com/hospitals/shanghai-huashan-hospital-international-medical-center) |
| **Beijing Tiantan Hospital (IMC)** | Beijing — National Medical Center for Neurological Disorders; skull-base tumors, NF2 acoustic neuroma, and neuro-interventions | [Beijing Tiantan IMC Profile](https://chinamedvisit.com/hospitals/beijing-tiantan-hospital-international-medical-center) |
| **The University of Hong Kong-Shenzhen Hospital (IMC)** | Shenzhen — ACHS & JCI accredited; native English/Cantonese governance, Western clinical guidelines, and direct billing | [HKU-Shenzhen IMC Profile](https://chinamedvisit.com/hospitals/the-university-of-hong-kong-shenzhen-hospital-imc) |

---

## 4. International Billing, Compliance & Official Support Channels

- **Insurance & Reimbursement**: Verified Tier-3A International Medical Centers issue itemized VAT medical receipts, bilingual discharge summaries, official red-seal medical archives (`病案专用章`), and uncompressed DICOM imaging CDs/USBs compatible with major global insurers (Cigna Global, Bupa Global, Allianz Care, AXA, Aetna International, MSH International).
- **Payment Infrastructure**: Major IMC cashiers accept Visa, Mastercard, UnionPay, bank transfers, CNY cash, and foreign-card-linked mobile wallets.
- **Official Contact Channels**: Website ([ChinaMedVisit](https://chinamedvisit.com)) · Email (`admin@chinamedvisit.com`) · WhatsApp Desk (`+1 940-237-3609`) · Telegram (`@ChinaMedVisit`).

---

## 5. Quick Start, Streamable HTTP & Stdio Bridge

### Option A: Remote Streamable HTTP (Recommended — Claude Desktop / Cursor / Windsurf)

```json
{
  "mcpServers": {
    "chinamedvisit": {
      "type": "streamable-http",
      "url": "https://chinamedvisit.com/api/mcp"
    }
  }
}
```

### Option B: Zero-Dependency CLI (`npx chinamedvisit-cli`)

```bash
# List all live read-only MCP tools
npx chinamedvisit-cli tools

# Run deterministic 3.0T Brain MRI cost comparison sample
npx chinamedvisit-cli demo

# Invoke any MCP tool with custom JSON arguments
npx chinamedvisit-cli call estimate_china_medical_cost '{"procedureId":"brain-mri-3t"}'
```

### Option C: Local MCP Stdio-to-HTTPS Bridge (`bin/cli.js`)

For MCP hosts that require a `stdio` transport process, point your client to `bin/cli.js` (requires Node.js 18+ with zero external dependencies):

```json
{
  "mcpServers": {
    "chinamedvisit": {
      "command": "node",
      "args": ["/path/to/chinamedvisit-mcp/bin/cli.js"]
    }
  }
}
```

### Live MCP Tools (`https://chinamedvisit.com/api/mcp`)

| Tool Name | Read-Only Capability | Required Input |
| :--- | :--- | :--- |
| `estimate_china_medical_cost` | Compare out-of-pocket costs in RMB/USD/GBP across China Tier-3A IMCs, private clinics, US averages, and UK private rates. | `procedureId` (enum of 11 core procedures) |
| `lookup_tier3a_international_hospital` | Look up verified public Tier-3A hospital IMCs by major Chinese hub city and optional specialty keyword. | `city` (`Beijing`, `Shanghai`, `Guangzhou`, `Shenzhen`, `Chengdu`) |
| `get_medical_tourism_itinerary_plan` | Generate a day-by-day diagnostic and specialist consultation itinerary with required medical dossier items. | `visitPurpose`, optional `stayDays` |
| `get_bilingual_hospital_phrasebook` | Retrieve English-Chinese-Pinyin triage phrases for registration, allergy alerts, radiology scans, pain, and pharmacy pickups. | `scenario` |
| `check_china_medical_visa_and_payment_prep` | Verify IMC payment methods (foreign cards, linked wallets, cash, international insurance) and 240h TWOV vs S2 medical visa rules. | `paymentMethod` |
| `compare_tier3a_imc_vs_private_hospital` | Compare China academic public Tier-3A IMCs against foreign private clinics by cost, surgical depth, wait time, and English support. | `priority` |

---

## 6. Open Research Datasets & Archival Citations (CC-BY-4.0)

- **Zenodo Open Dataset (DOI)**: [https://zenodo.org/records/24488828](https://zenodo.org/records/24488828) (`10.5281/zenodo.24488828`, Concept DOI `10.5281/zenodo.24488827`)
- **Figshare Archival Mirror (DOI)**: [https://doi.org/10.6084/m9.figshare.35099296.v1](https://doi.org/10.6084/m9.figshare.35099296.v1)
- **Hugging Face Dataset**: [https://huggingface.co/datasets/ChinaMedVisit/china-tier3a-imc-medical-costs-2026](https://huggingface.co/datasets/ChinaMedVisit/china-tier3a-imc-medical-costs-2026)
- **GitHub Research Repository**: [https://github.com/ChinaMedVisit/china-tier3a-imc-healthcare-dataset](https://github.com/ChinaMedVisit/china-tier3a-imc-healthcare-dataset)

---

## License

MIT © [ChinaMedVisit](https://chinamedvisit.com)

## Open Reference Index

- Static Flagship Hospital Reference Index: https://chinamedvisit.github.io/
