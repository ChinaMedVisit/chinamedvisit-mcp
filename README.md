# ChinaMedVisit — Verified China International Hospital Directory & Cost Reference MCP Server (v2.0.0)

[![Model Context Protocol](https://img.shields.io/badge/MCP-Protocol-blue.svg)](https://modelcontextprotocol.io)
[![ChinaMedVisit Glama MCP Server](https://glama.ai/mcp/servers/ChinaMedVisit/chinamedvisit-mcp/badges/score.svg)](https://glama.ai/mcp/servers/ChinaMedVisit/chinamedvisit-mcp)
[![Zenodo v2 DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25434428.svg)](https://doi.org/10.5281/zenodo.25434428)
[![Official Website](https://img.shields.io/badge/Official-Website-emerald.svg)](https://chinamedvisit.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Official Model Context Protocol (MCP) server, open Agent Skill (`agentskills.io`), and zero-dependency stdio bridge for **[ChinaMedVisit](https://chinamedvisit.com)**. Connects Claude Code, Claude Desktop, Codex, Cursor, Windsurf, Cline, Google Antigravity, OpenClaw, and Gemini CLI directly to ChinaMedVisit's stateless, read-only Streamable HTTP MCP endpoint (`https://chinamedvisit.com/api/mcp`) with zero API keys required.

All hospital records are deterministically generated from the open CC-BY-4.0 dataset **v2026.12.0** (Zenodo DOI [`10.5281/zenodo.25434428`](https://doi.org/10.5281/zenodo.25434428) · Concept DOI [`10.5281/zenodo.24488827`](https://doi.org/10.5281/zenodo.24488827)), covering **112 verified hospitals across 13 Mainland Chinese cities** with strictly institutional metadata (**0 patient records, 0 clinical case logs, 0 PHI**).

---

## 1. Verified Hospital Taxonomy (112 Hospitals / 13 Cities)

| Institutional Track | Count | Coverage & Pricing Boundary |
| :--- | :---: | :--- |
| **Public Tier-3A Hospital IMCs** | **96** | Dedicated international departments inside flagship academic/municipal Grade-3A hospitals (e.g., PUMCH, Huashan, Ruijin, FUSCC, SYSUCC, HKU-SZH, West China). Public general wings follow municipal price caps (Mandarin-only); IMCs may apply separately approved special-service or market-regulated tariffs — confirm written hospital tariff before booking. |
| **NHC-Licensed Foreign / JV Private Hospitals** | **8** | Full-service foreign-invested or joint-venture private hospitals (Jiahui Shanghai, United Family Beijing/Shanghai, Parkway Shanghai, DeltaHealth Shanghai, Raffles Beijing/Shanghai, Sanfine Beijing). Broad global insurance direct billing; commercial self-pay schedules apply. |
| **Specialized, University Non-Profit & Domestic Private** | **8** | 1 Municipal Specialized Particle-Therapy Center (Shanghai Proton & Heavy Ion Center — SPHIC), 1 University-Affiliated Non-Profit Tertiary Hospital (PKUIH), 1 Lecheng Licensed International Platform (Boao Super Hospital, Hainan), and 5 domestic private tertiary hospitals. |

**13 Covered Cities**: Shanghai (24), Beijing (21), Guangzhou (17), Shenzhen (17), Haikou (5), Hangzhou (5), Suzhou (5), Wuhan (5), Xi'an (5), Chengdu (4), Zhuhai (2), Foshan (1), Shantou (1).

---

## 2. Published Public-Wing Reference Benchmarks & Boundaries

- **Shanghai Municipal Healthcare Security Bureau (`Hu-Yibao-Jiacai-Fa [2025] No. 11`, effective Apr 30, 2025 — public general wings only)**:
  - Plain MRI cap: **¥430 / site**
  - PET-CT service cap: **¥4,000** (trunk) / **¥5,000** (whole body); Shanghai all-in tracer-inclusive cap: **¥5,500** (trunk) / **¥6,500** (whole body)
  - Digital cloud imaging: Public hospitals providing compliant digital image processing and upload-storage services may add **+¥5** to applicable radiology exams (**excluding nuclear medicine / PET-CT**); physical film is billed separately only upon voluntary request (**¥20 / sheet**).
- **Single-Hospital Published Private Benchmark**: Jiahui International Hospital Shanghai (Jan 2024 schedule) lists outpatient consultations at **¥500–¥1,500**, plain brain MRI at **¥3,000**, and remote/MDT second opinions at **¥6,900–¥38,000** (always confirm current rates in writing).
- **Inpatient Surgery & Public IMC Boundary**: Inpatient surgeries and complex procedures are **not standardized package tariffs** and require an individualized written hospital estimate after specialist/DICOM review. No appointment slot, imaging turnaround, or consular visa approval is guaranteed.

---

## 3. Quick Start: MCP & Open Agent Skill

### Option A: Remote Streamable HTTP MCP (Zero Auth)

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

### Option B: Install as an Open Agent Skill (`agentskills.io`)

```bash
# Install directly into Claude Code, Codex, Cursor, Antigravity, or OpenClaw
npx skills add ChinaMedVisit/chinamedvisit-mcp
```

Skill manifest: [`skills/chinamedvisit/SKILL.md`](skills/chinamedvisit/SKILL.md)

### Option C: Local Stdio-to-HTTPS Bridge (`bin/cli.js`)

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

---

## 4. Live Read-Only MCP Tools (`https://chinamedvisit.com/api/mcp`)

| Tool Name | Read-Only Capability | Parameters |
| :--- | :--- | :--- |
| `lookup_tier3a_international_hospital` | Search all **112 verified hospitals across 13 cities** with addresses, international phones, specialties, and direct-billing insurers. | `city` (13-city enum), optional `specialtyFocus`, optional `facilityTrack` |
| `estimate_china_medical_cost` | Look up published public general-wing fee caps, verified single-hospital reference schedules, and written-quote boundaries. | `procedureId` (11-item enum) |
| `compare_tier3a_imc_vs_private_hospital` | Compare China's three distinct care tracks (`96 + 8 + 8 = 112` verified institutions). | `priority` |
| `check_china_medical_visa_and_payment_prep` | Verify hospital payment setup, insurance GOP, Mainland 30d/240h visa-free limits, Hainan 61-country regional medical visa-free (Hainan only), and S2/S1 consular rules. | `paymentMethod` |
| `get_medical_tourism_itinerary_plan` | Generate a tentative, non-binding diagnostic visit logistics checklist and mandatory clinical dossier items. | `visitPurpose`, optional `stayDays` |
| `get_bilingual_hospital_phrasebook` | Retrieve English–Chinese–Pinyin triage phrases for registration, allergy alerts, radiology/DICOM requests, symptoms, and pharmacy pickups. | `scenario` |

---

## 5. Open Research Datasets & Archival Citations (CC-BY-4.0)

- **Zenodo v2026.12.0 (112 Hospitals / 13 Cities)**: [https://zenodo.org/records/25434428](https://zenodo.org/records/25434428) (`10.5281/zenodo.25434428`)
- **Zenodo Concept DOI (Always Latest)**: [https://doi.org/10.5281/zenodo.24488827](https://doi.org/10.5281/zenodo.24488827) *(v2026.11.0 archival record: `10.5281/zenodo.24488828`)*
- **Live JSON Feed**: [https://chinamedvisit.com/data/hospitals.json](https://chinamedvisit.com/data/hospitals.json)
- **GitHub Open Dataset Repository**: [https://github.com/ChinaMedVisit/china-tier3a-imc-healthcare-dataset](https://github.com/ChinaMedVisit/china-tier3a-imc-healthcare-dataset)
- **Glama MCP Listing**: [https://glama.ai/mcp/servers/ChinaMedVisit/chinamedvisit-mcp](https://glama.ai/mcp/servers/ChinaMedVisit/chinamedvisit-mcp)

---

## Open Reference Index

- Static Flagship Hospital Reference Index: https://chinamedvisit.github.io/

## License & Disclaimer

MIT © [ChinaMedVisit](https://chinamedvisit.com) (`admin@chinamedvisit.com`). Informational directory and logistics tooling only — does not provide medical advice, binding hospital quotes, or visa guarantees.
