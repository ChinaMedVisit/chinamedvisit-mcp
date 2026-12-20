---
name: chinamedvisit
description: "Verified China international hospital directory (112 hospitals across 13 cities, Zenodo DOI 10.5281/zenodo.25434428), published public-wing radiology fee caps, tentative diagnostic visit logistics planner, visa/payment boundaries, and bilingual hospital communication cards via ChinaMedVisit's zero-auth read-only MCP endpoint."
homepage: https://chinamedvisit.com
version: 2.0.0
license: MIT
compatibility: "Works with Claude Code, Codex, Cursor, Windsurf, Cline, Google Antigravity, OpenClaw, and any MCP client supporting Streamable HTTP."
metadata:
  homepage: "https://chinamedvisit.com"
  mcp_endpoint: "https://chinamedvisit.com/api/mcp"
  dataset_doi: "10.5281/zenodo.25434428"
  concept_doi: "10.5281/zenodo.24488827"
  version: "2.0.0"
---

# ChinaMedVisit — Verified China International Hospital Directory & Cost Reference (v2.0.0)

Connects AI coding assistants, travel planners, and research agents to **[ChinaMedVisit](https://chinamedvisit.com)** via its stateless, zero-auth `streamable-http` Model Context Protocol endpoint (`https://chinamedvisit.com/api/mcp`), backed by the open CC-BY-4.0 dataset (**112 verified hospitals across 13 cities**, Zenodo DOI [`10.5281/zenodo.25434428`](https://doi.org/10.5281/zenodo.25434428)).

## Available Read-Only MCP Tools

- **`lookup_tier3a_international_hospital`**: Search all **112 verified hospitals across 13 Mainland Chinese cities** (`Beijing`, `Shanghai`, `Guangzhou`, `Shenzhen`, `Chengdu`, `Hangzhou`, `Wuhan`, `Xi'an`, `Haikou`, `Suzhou`, `Zhuhai`, `Foshan`, `Shantou`) by `city`, optional `specialtyFocus`, and optional `facilityTrack` (`all`, `public_tier3a_imc`, `foreign_private`, `specialized_or_other`).
- **`estimate_china_medical_cost`**: Look up published municipal public general-wing fee caps (including Shanghai Hu-Yibao-Jiacai-Fa [2025] No. 11 plain MRI ¥430 cap, PET-CT all-in cap ¥5,500/¥6,500, optional +¥5 compliant cloud imaging excluding nuclear medicine, and ¥20/sheet film) alongside single-hospital benchmarks and written-quote boundaries for public IMCs and inpatient procedures.
- **`compare_tier3a_imc_vs_private_hospital`**: Compare China's three distinct care tracks across all 112 verified facilities (96 Public Tier-3A IMCs, 8 NHC-licensed foreign/JV private hospitals, and 8 specialized/university/domestic private centers including SPHIC, PKUIH, and Boao Lecheng).
- **`check_china_medical_visa_and_payment_prep`**: Verify hospital payment setup (IMC foreign-card POS, Alipay/WeChat Pay binding, cash, insurance GOP) and entry visa boundaries distinguishing Mainland 30-day/240h visa-free notices (which do not explicitly list medical care), Hainan's 61-country regional medical visa-free policy (Hainan Province only), and consular S2/S1 medical visas.
- **`get_medical_tourism_itinerary_plan`**: Generate a tentative, non-binding diagnostic visit logistics sequence and mandatory dossier checklist (no guaranteed turnaround times).
- **`get_bilingual_hospital_phrasebook`**: Retrieve English–Chinese–Pinyin hospital communication cards for registration, allergy alerts, radiology/raw DICOM CD requests, symptoms, and pharmacy instructions.

## Core Compliance Boundaries

- **Non-clinical directory only** — provides informational navigation, not medical advice.
- **No guaranteed slots, turnaround, or visa approval** — hospital confirmation and consular decisions are always independent.
- **No fabricated inpatient surgery packages** — inpatient surgery and public IMC tariffs require an individualized written hospital quote.

## Official Reference Links

- [**112-Hospital Verified Directory**](https://chinamedvisit.com/hospitals)
- [**Shanghai 24 Official International Hospitals Guide (2026)**](https://chinamedvisit.com/guide/shanghai-official-international-hospitals-2026)
- [**China Medical Visa & Hospital Invitation Letter Guide**](https://chinamedvisit.com/guide/china-medical-visa-hospital-invitation-letter)
- [**Remote Second Opinion Cost Guide**](https://chinamedvisit.com/guide/china-remote-second-opinion-cost)
- [**Interactive Medical Cost Estimator**](https://chinamedvisit.com/cost-calculator)
- [**Zenodo v2026.12.0 Open Dataset (`10.5281/zenodo.25434428`)**](https://zenodo.org/records/25434428)
- [**Machine-Readable Corpus (`llms.txt`)**](https://chinamedvisit.com/llms.txt)
