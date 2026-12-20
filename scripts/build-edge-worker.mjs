import fs from 'node:fs';
import path from 'node:path';

const DATASET_JSON = 'E:/Soft/misc/open-datasets/china-tier3a-imc-healthcare-dataset/hospitals.json';
const OUT_WORKER = 'E:/Soft/misc/mcp-repos/chinamedvisit-mcp-org/edge-worker/worker.mjs';

const raw = JSON.parse(fs.readFileSync(DATASET_JSON, 'utf8'));
const allHospitals = Array.isArray(raw) ? raw : (raw.hospitals || []);
if (allHospitals.length < 100) {
  throw new Error(`Expected >=100 hospitals in dataset, got ${allHospitals.length}`);
}

const CITIES = [...new Set(allHospitals.map((h) => h.city).filter(Boolean))].sort();
const COMPACT_HOSPITALS = allHospitals.map((h) => ({
  slug: h.slug,
  name: h.name,
  zh: h.nameZh || '',
  city: h.city,
  track: h.facilityTrack || 'public_tier3a_imc',
  tier: h.tier || 'Tier-3A Public Hospital IMC',
  ownership: h.ownership || '',
  address: h.address || '',
  phone: h.phone || '',
  languages: Array.isArray(h.languages) ? h.languages : ['English', 'Mandarin'],
  specialties: [...new Set([...(h.keySpecialties || []), ...(h.departments || [])])].slice(0, 8),
  directBilling: Array.isArray(h.directBillingInsurers) ? h.directBillingInsurers.slice(0, 6) : [],
  directBillingStatus: h.directBillingStatus || 'call_to_confirm',
  payment: Array.isArray(h.paymentMethods) ? h.paymentMethods.slice(0, 5) : [],
  verifiedDate: h.verifiedDate || '2026-12-16',
  url: h.profileUrl || `https://chinamedvisit.com/hospitals/${h.slug}`,
}));

const TRACK_COUNTS = COMPACT_HOSPITALS.reduce((acc, h) => {
  acc[h.track] = (acc[h.track] || 0) + 1;
  return acc;
}, {});

const AUTH_PROOF = 'v=MCPv1; k=ed25519; p=KNDPaJWFxJLy7wcvarRK/zcLl0rhM6S0xyYH8FQKwD8=';
const GLAMA_JSON = JSON.stringify(
  {
    $schema: 'https://glama.ai/mcp/schemas/connector.json',
    maintainers: [{ email: 'admin@chinamedvisit.com' }],
  },
  null,
  2,
);

const OPENAPI_JSON = JSON.stringify(
  {
    openapi: '3.0.3',
    info: {
      title: 'ChinaMedVisit — Official Public REST & MCP API',
      version: '2.0.0',
      description:
        'Read-only China international hospital directory (112 verified hospitals across 13 cities, Zenodo DOI 10.5281/zenodo.25434428), published public-cap reference benchmarks, tentative visit planning checklists, and bilingual hospital communication cards.',
      contact: {
        name: 'ChinaMedVisit',
        url: 'https://chinamedvisit.com',
        email: 'admin@chinamedvisit.com',
      },
    },
    servers: [
      {
        url: 'https://chinamedvisit.com',
        description: 'Global Cloudflare Edge Gateway',
      },
    ],
    paths: {
      '/api/v1/me': {
        get: {
          summary: 'Verify ChinaMedVisit Service Health & Dataset Version',
          responses: { '200': { description: 'Public service health & dataset metadata' } },
        },
      },
      '/api/mcp': {
        post: {
          summary: 'Streamable HTTP JSON-RPC 2.0 MCP Endpoint',
          responses: { '200': { description: 'JSON-RPC response' } },
        },
      },
    },
  },
  null,
  2,
);

const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0284c7"/>
        <stop offset="100%" stop-color="#0d9488"/>
      </linearGradient>
    </defs>
    <rect width="512" height="512" rx="116" fill="#0B1120"/>
    <rect x="20" y="20" width="472" height="472" rx="98" fill="url(#g)" opacity="0.18" stroke="url(#g)" stroke-width="8"/>
    <circle cx="256" cy="230" r="145" fill="url(#g)" opacity="0.22"/>
    <g transform="translate(136, 105) scale(10)" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </g>
    <rect x="96" y="392" width="320" height="54" rx="27" fill="#0F172A" stroke="url(#g)" stroke-width="4"/>
    <text x="256" y="427" font-family="'Segoe UI', Arial, sans-serif" font-size="24" font-weight="800" fill="#F8FAFC" text-anchor="middle" letter-spacing="1">3A VIP</text>
  </svg>`;

const MCP_TOOLS = [
  {
    name: 'estimate_china_medical_cost',
    title: 'China Hospital Published Fee Cap & Reference Cost Lookup',
    description:
      'Look up published Chinese municipal public general-wing radiology/outpatient fee caps (e.g., Shanghai Hu-Yibao-Jiacai-Fa [2025] No. 11) and verified single-hospital reference schedules alongside written-quote boundaries for public IMCs, private hospitals, and inpatient procedures.',
    inputSchema: {
      type: 'object',
      properties: {
        procedureId: {
          type: 'string',
          enum: [
            'chief-physician-consultation',
            'mdt-tumor-board',
            'pathology-second-opinion',
            'brain-mri-3t',
            'pet-ct-whole-body',
            'chest-ct-contrast',
            'gastroscopy-colonoscopy-painless',
            'executive-health-screening',
            'cardiac-coronary-angiography',
            'knee-arthroscopy-meniscus',
            'total-hip-replacement',
          ],
          description: 'Standard medical consultation, diagnostic scan, or procedure slug',
        },
      },
      required: ['procedureId'],
    },
    annotations: {
      title: 'China Hospital Published Fee Cap & Reference Cost Lookup',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'lookup_tier3a_international_hospital',
    title: 'China Verified International Hospital Directory (112 Hospitals / 13 Cities)',
    description:
      'Search 112 verified international hospitals across 13 Mainland Chinese cities (96 public Tier-3A Hospital IMCs, 8 NHC-licensed foreign/JV private hospitals, and 8 specialized/university/domestic private hospitals including SPHIC, PKUIH, and Boao Lecheng) with addresses, international phones, specialties, and direct-billing insurers. Source dataset DOI: 10.5281/zenodo.25434428.',
    inputSchema: {
      type: 'object',
      properties: {
        city: {
          type: 'string',
          enum: CITIES,
          description: 'Destination Chinese medical hub city (13 verified cities)',
        },
        specialtyFocus: {
          type: 'string',
          description:
            'Optional clinical specialty or hospital keyword (e.g. "oncology", "neurology", "orthopedics", "ophthalmology", "cardiology", "pediatrics", "proton", "tcm")',
        },
        facilityTrack: {
          type: 'string',
          enum: ['all', 'public_tier3a_imc', 'foreign_private', 'specialized_or_other'],
          description: 'Optional legal/ownership track filter (defaults to "all")',
        },
      },
      required: ['city'],
    },
    annotations: {
      title: 'China Verified International Hospital Directory (112 Hospitals / 13 Cities)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'get_medical_tourism_itinerary_plan',
    title: 'China Outpatient & Diagnostic Visit Logistics Planner (Tentative)',
    description:
      'Generate a tentative non-binding logistical checklist and typical multi-day sequence for an outpatient evaluation or diagnostic workup in China (subject to hospital clinical triage and department availability; no guaranteed turnaround times) plus mandatory medical dossier items.',
    inputSchema: {
      type: 'object',
      properties: {
        visitPurpose: {
          type: 'string',
          enum: ['executive_checkup', 'oncology_second_opinion', 'orthopedic_surgical', 'neurology_workup'],
          description: 'Primary visit planning objective',
        },
        stayDays: {
          type: 'integer',
          description: 'Planned travel window in days (e.g. 3, 5, 10)',
        },
      },
      required: ['visitPurpose'],
    },
    annotations: {
      title: 'China Outpatient & Diagnostic Visit Logistics Planner (Tentative)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'get_bilingual_hospital_phrasebook',
    title: 'English-Chinese Bilingual Hospital Communication & Triage Cards',
    description:
      'Retrieve practical English-Chinese-Pinyin hospital communication phrases for registration desks, symptom description, drug allergy alerts, radiology consent & raw DICOM CD requests, and pharmacy pickups.',
    inputSchema: {
      type: 'object',
      properties: {
        scenario: {
          type: 'string',
          enum: ['registration_desk', 'allergy_emergency', 'radiology_scan', 'pain_symptoms', 'pharmacy_dosage'],
          description: 'Hospital communication scenario',
        },
      },
      required: ['scenario'],
    },
    annotations: {
      title: 'English-Chinese Bilingual Hospital Communication & Triage Cards',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'check_china_medical_visa_and_payment_prep',
    title: 'China Hospital Payment, Direct-Billing & Medical Entry Policy Check',
    description:
      'Verify hospital payment methods (international cards at IMC counters, Alipay/WeChat Pay binding, cash, insurance GOP) and current China entry rules distinguishing Mainland 30-day/240h visa-free policies (which do not list medical care), Hainan 61-country regional medical visa-free (Hainan Province only), and consular S2/S1 medical visas.',
    inputSchema: {
      type: 'object',
      properties: {
        paymentMethod: {
          type: 'string',
          enum: ['foreign_credit_card', 'alipay_wechat_linked', 'cash_cny', 'international_insurance'],
          description: 'Preferred settlement method',
        },
      },
      required: ['paymentMethod'],
    },
    annotations: {
      title: 'China Hospital Payment, Direct-Billing & Medical Entry Policy Check',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'compare_tier3a_imc_vs_private_hospital',
    title: 'China Three-Track Hospital Comparison (Public IMC vs Foreign Private vs Specialized)',
    description:
      'Compare Mainland China’s three distinct international care tracks across all 112 verified hospitals: 96 Public Tier-3A Hospital IMCs, 8 NHC-licensed foreign/JV private hospitals, and 8 specialized/university/domestic private centers (such as SPHIC, PKUIH, and Boao Lecheng).',
    inputSchema: {
      type: 'object',
      properties: {
        priority: {
          type: 'string',
          enum: ['lowest_cost_top_academic', 'english_concierge', 'complex_surgery', 'fast_routine_checkup'],
          description: 'Patient decision priority',
        },
      },
      required: ['priority'],
    },
    annotations: {
      title: 'China Three-Track Hospital Comparison (Public IMC vs Foreign Private vs Specialized)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
];

const workerSource = `// Auto-generated from ChinaMedVisit Open Dataset v2026.12.0 (112 hospitals / 13 cities)
// Zenodo v2 DOI: 10.5281/zenodo.25434428 | Concept DOI: 10.5281/zenodo.24488827
// Non-clinical informational directory only — no medical advice, no guaranteed slot/turnaround/visa outcomes.

const DATASET_VERSION = '2026.12.0';
const DATASET_DOI = '10.5281/zenodo.25434428';
const DATASET_URL = 'https://zenodo.org/records/25434428';
const SERVICE_VERSION = '2.0.0';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, Mcp-Session-Id',
  'Content-Type': 'application/json; charset=utf-8'
};

const MCP_TOOLS = ${JSON.stringify(MCP_TOOLS, null, 2)};

const HOSPITALS_112 = ${JSON.stringify(COMPACT_HOSPITALS)};

const TRACK_COUNTS = ${JSON.stringify(TRACK_COUNTS)};

const AUTH_PROOF = ${JSON.stringify(AUTH_PROOF)};
const GLAMA_JSON = ${JSON.stringify(GLAMA_JSON)};
const OPENAPI_JSON = ${JSON.stringify(OPENAPI_JSON)};
const ICON_SVG = ${JSON.stringify(ICON_SVG)};

function matchTrackFilter(track, filter) {
  if (!filter || filter === 'all') return true;
  if (filter === 'public_tier3a_imc') return track === 'public_tier3a_imc';
  if (filter === 'foreign_private' || filter === 'foreign_private_international') {
    return track === 'foreign_private_international';
  }
  if (filter === 'specialized_or_other') {
    return track !== 'public_tier3a_imc' && track !== 'foreign_private_international';
  }
  return true;
}

function handleToolCall(name, args = {}) {
  switch (name) {
    case 'estimate_china_medical_cost': {
      const db = {
        'chief-physician-consultation': {
          name: 'Chief Physician Outpatient Consultation',
          zh: '主任医师 / 特需国际门诊',
          publicGeneralWingCapRmb: 'Shanghai public general-wing cap: ¥50 (chief) / ¥40 (associate chief) / ¥25 (standard); Mandarin-only general wing',
          publicImcTariffNote: 'Public Tier-3A IMC special-service registration fees are separately set by each hospital (commonly ¥300–¥1,200+ depending on hospital & specialist rank; confirm written hospital tariff)',
          privatePublishedBenchmarkRmb: 'Jiahui International Hospital Shanghai published schedule (Jan 2024): ¥500–¥1,500 outpatient consultation; confirm current rates in writing',
          typicalSchedulingNote: 'Subject to specialist clinic schedule; no guaranteed slot lock',
          sourceGuideUrl: 'https://chinamedvisit.com/guide/china-hospital-cost-for-foreigners'
        },
        'mdt-tumor-board': {
          name: 'Multi-Disciplinary Team (MDT) / Remote Second Opinion',
          zh: '多学科专家联合会诊 (MDT) / 远程二诊',
          publicGeneralWingCapRmb: 'Not a standardized general-wing cap item',
          publicImcTariffNote: 'Public Tier-3A IMC fees vary by hospital and specialist panel — no uniform publicly listed tariff across all 96 public IMCs; request a written hospital quote before payment',
          privatePublishedBenchmarkRmb: 'Single-hospital published benchmark: Jiahui International Hospital remote/MDT schedules list ¥6,900–¥38,000 depending on scope; other centers vary',
          typicalSchedulingNote: 'Requires complete pathology + raw DICOM review prior to scheduling; no guaranteed turnaround',
          sourceGuideUrl: 'https://chinamedvisit.com/guide/china-remote-second-opinion-cost'
        },
        'pathology-second-opinion': {
          name: 'Histopathology Slide & Biopsy Review',
          zh: '病理切片会诊',
          publicGeneralWingCapRmb: 'Varies by municipal pathology staining/IHC item schedule (general wing)',
          publicImcTariffNote: 'International department pathology re-cuts, IHC markers, and molecular panels are billed per item — request a written hospital quote',
          privatePublishedBenchmarkRmb: 'Quoted per specimen/panel in writing by receiving hospital pathology lab',
          typicalSchedulingNote: 'Depends on slide quality and whether repeat IHC staining is ordered; no guaranteed turnaround',
          sourceGuideUrl: 'https://chinamedvisit.com/guide/china-remote-second-opinion-cost'
        },
        'brain-mri-3t': {
          name: '3.0T Brain MRI (Plain vs Contrast)',
          zh: '3.0T 颅脑核磁共振',
          publicGeneralWingCapRmb: 'Shanghai Hu-Yibao-Jiacai-Fa [2025] No. 11 public general-wing plain MRI cap: ¥430/site (optional compliant cloud imaging +¥5; physical film ¥20/sheet only if requested); contrast agent & special sequences billed separately',
          publicImcTariffNote: 'Public IMCs may apply separately approved special-service or market-regulated tariffs where applicable — confirm service classification and written hospital tariff before booking',
          privatePublishedBenchmarkRmb: 'Jiahui International Hospital Shanghai published schedule (Jan 2024): ¥3,000 plain brain MRI / ¥5,000 contrast brain MRI; call to confirm current rates',
          typicalSchedulingNote: 'Subject to scanner slot availability; no guaranteed turnaround',
          sourceGuideUrl: 'https://chinamedvisit.com/guide/mri-scan-cost-china'
        },
        'pet-ct-whole-body': {
          name: '18F-FDG PET-CT Oncology Scan (Trunk vs Whole-Body)',
          zh: '18F-FDG PET-CT 肿瘤检查',
          publicGeneralWingCapRmb: 'Shanghai Hu-Yibao-Jiacai-Fa [2025] No. 11 public general-wing cap (Shanghai only): service fee ¥4,000 (trunk) / ¥5,000 (whole body); Shanghai all-in tracer-inclusive cap ¥5,500 (trunk) / ¥6,500 (whole body); nuclear medicine excluded from +¥5 cloud add-on; physical film ¥20/sheet if requested',
          publicImcTariffNote: 'Outside Shanghai public general wings and across public IMCs, tariffs vary by province, tracer type, and special-service classification — confirm written hospital quote before booking',
          privatePublishedBenchmarkRmb: 'Call hospital directly to confirm written PET-CT quote (availability varies by private campus)',
          typicalSchedulingNote: 'Subject to radiotracer production and scanner schedule; no guaranteed turnaround',
          sourceGuideUrl: 'https://chinamedvisit.com/guide/pet-ct-scan-cost-china-cancer-staging'
        },
        'chest-ct-contrast': {
          name: 'Chest CT Scan (Plain vs Contrast)',
          zh: '胸部 CT 检查',
          publicGeneralWingCapRmb: 'Municipal public general-wing CT fee caps apply to standard Mandarin general wings (Shanghai compliant cloud upload +¥5; optional physical film ¥20/sheet)',
          publicImcTariffNote: 'Public IMC special-service imaging tariffs vary by hospital and contrast agent — confirm written hospital tariff before booking',
          privatePublishedBenchmarkRmb: 'Call private international hospital directly for written current fee schedule',
          typicalSchedulingNote: 'Subject to radiology queue and contrast clearance; no guaranteed turnaround',
          sourceGuideUrl: 'https://chinamedvisit.com/guide/china-hospital-cost-for-foreigners'
        },
        'gastroscopy-colonoscopy-painless': {
          name: 'Sedated Gastroscopy & Colonoscopy',
          zh: '无痛胃肠镜检查',
          publicGeneralWingCapRmb: 'Public general-wing endoscopy, anesthesia, pre-sedation ECG/bloodwork, and biopsy pathology are billed as itemized provincial schedule components',
          publicImcTariffNote: 'No uniform published all-in IMC endoscopy package across all public hospitals — request a written itemized hospital quote including anesthesia and polypectomy/pathology contingencies',
          privatePublishedBenchmarkRmb: 'Call private international hospital directly for written endoscopy fee quote',
          typicalSchedulingNote: 'Requires prior anesthesia clearance, bowel prep, and adult escort at discharge; no guaranteed turnaround',
          sourceGuideUrl: 'https://chinamedvisit.com/guide/china-hospital-cost-for-foreigners'
        },
        'executive-health-screening': {
          name: 'Comprehensive Health Checkup',
          zh: '国际部全面健康体检',
          publicGeneralWingCapRmb: 'Preventive checkup packages are priced per hospital package tier rather than a single municipal cap',
          publicImcTariffNote: 'Varies widely by city, hospital IMC, and whether MRI/CT/endoscopy add-ons are included — confirm written package list and pricing directly with the hospital',
          privatePublishedBenchmarkRmb: 'Private international hospitals publish modular checkup tiers; confirm current pricing in writing',
          typicalSchedulingNote: 'Advance booking recommended (especially before holidays); report translation timing varies by hospital',
          sourceGuideUrl: 'https://chinamedvisit.com/guide/china-hospital-cost-for-foreigners'
        },
        'cardiac-coronary-angiography': {
          name: 'Coronary Angiography / Interventional Cardiology Workup',
          zh: '冠状动脉造影 / 心血管评估',
          publicGeneralWingCapRmb: 'Inpatient/catheterization procedures depend on consumables, stent/catheter selection, and clinical findings — no standardized all-in package price',
          publicImcTariffNote: 'Call hospital IMC to confirm individualized written pre-admission estimate after cardiologist review of prior imaging and ECG/echo records',
          privatePublishedBenchmarkRmb: 'Individualized written hospital estimate required (e.g., DeltaHealth Shanghai / private cardiac centers)',
          typicalSchedulingNote: 'Requires in-person cardiologist evaluation and admission clearance; no guaranteed schedule',
          sourceGuideUrl: 'https://chinamedvisit.com/hospitals/specialty/cardiology'
        },
        'knee-arthroscopy-meniscus': {
          name: 'Arthroscopic Knee Procedure',
          zh: '关节镜膝关节手术',
          publicGeneralWingCapRmb: 'Inpatient/day-surgery procedures are not standardized package tariffs',
          publicImcTariffNote: 'Requires individualized written hospital estimate after orthopedic surgeon review of raw DICOM MRI and in-person examination',
          privatePublishedBenchmarkRmb: 'Individualized written surgical estimate required from the treating hospital',
          typicalSchedulingNote: 'Operating dates are confirmed only after in-person surgeon evaluation; no guaranteed turnaround',
          sourceGuideUrl: 'https://chinamedvisit.com/hospitals/specialty/orthopedics'
        },
        'total-hip-replacement': {
          name: 'Total Hip / Knee Arthroplasty (Joint Replacement)',
          zh: '全髋 / 膝关节置换手术',
          publicGeneralWingCapRmb: 'Inpatient surgical episodes are not standardized package tariffs (implant hardware, inpatient ward tier, anesthesia, and rehab are itemized)',
          publicImcTariffNote: 'Call hospital IMC for an individualized written pre-admission estimate after orthopedic specialist review of raw DICOM imaging and clinical eligibility',
          privatePublishedBenchmarkRmb: 'Individualized written surgical estimate required directly from the hospital',
          typicalSchedulingNote: 'Requires in-person exam, fit-to-fly planning, and post-op mobility recovery determined by the treating surgeon; no guaranteed timeline',
          sourceGuideUrl: 'https://chinamedvisit.com/hospitals/specialty/orthopedics'
        }
      };
      const pid = Object.prototype.hasOwnProperty.call(db, args.procedureId) ? args.procedureId : 'pet-ct-whole-body';
      const p = db[pid];
      return {
        procedureId: pid,
        procedureName: p.name,
        chineseName: p.zh,
        publicGeneralWingCapRmb: p.publicGeneralWingCapRmb,
        publicImcTariffNote: p.publicImcTariffNote,
        privatePublishedBenchmarkRmb: p.privatePublishedBenchmarkRmb,
        typicalSchedulingNote: p.typicalSchedulingNote,
        fxReferenceNote: 'Reference conversion only (~7.25 RMB per $1 USD as of Dec 2026); hospitals bill in RMB and final charges require a written hospital estimate.',
        disclaimer: 'Informational reference only — not a guaranteed quote or standardized inpatient package price.',
        sourceGuideUrl: p.sourceGuideUrl,
        calculatorUrl: 'https://chinamedvisit.com/cost-calculator',
        datasetDoi: DATASET_DOI
      };
    }
    case 'lookup_tier3a_international_hospital': {
      const reqCity = String(args.city || '').trim();
      const kw = String(args.specialtyFocus || '').trim().toLowerCase();
      const trackFilter = String(args.facilityTrack || 'all').trim();

      let matches = HOSPITALS_112.filter((h) => h.city.toLowerCase() === reqCity.toLowerCase());
      matches = matches.filter((h) => matchTrackFilter(h.track, trackFilter));

      let specialtyMatched = true;
      if (kw && kw !== 'general' && kw !== 'all') {
        const kwTokens = kw.split(/[\\s,/]+/).filter((t) => t.length >= 2);
        const bySpec = matches.filter((h) => {
          const hay = [h.name, h.zh, h.tier, ...(h.specialties || [])].join(' ').toLowerCase();
          return kwTokens.some((t) => hay.includes(t));
        });
        if (bySpec.length > 0) {
          matches = bySpec;
        } else {
          specialtyMatched = false;
        }
      }

      const citySlug = reqCity.toLowerCase().replace(/'/g, '-').replace(/\\s+/g, '-');
      return {
        city: reqCity || 'Unspecified',
        specialtyFilter: args.specialtyFocus || 'all',
        facilityTrackFilter: trackFilter,
        specialtyExactMatchFound: specialtyMatched,
        matchedCount: matches.length,
        totalDirectoryHospitals: HOSPITALS_112.length,
        totalVerifiedCities: 13,
        directoryTaxonomyCounts: TRACK_COUNTS,
        matchedHospitals: matches.slice(0, 25),
        cityHubUrl: reqCity ? \`https://chinamedvisit.com/hospitals/city/\${citySlug}\` : 'https://chinamedvisit.com/hospitals',
        hospitalsDirectoryUrl: 'https://chinamedvisit.com/hospitals',
        datasetDoi: DATASET_DOI,
        datasetUrl: DATASET_URL,
        disclaimer: 'Public directory information verified from official hospital and municipal health commission sources. Always confirm current English clinic hours, direct-billing eligibility, and written tariffs directly with the hospital before travel.'
      };
    }
    case 'get_medical_tourism_itinerary_plan': {
      const stayDays = Number(args.stayDays) > 0 ? Math.min(30, Math.round(Number(args.stayDays))) : 5;
      return {
        visitPurpose: args.visitPurpose || 'oncology_second_opinion',
        plannedStayDays: stayDays,
        tentativeSequence: [
          'Pre-Departure (1–3 weeks ahead): Compile chronological clinical summary, pathology reports, current medication dosages, and raw uncompressed DICOM imaging files; confirm written hospital registration instructions and entry visa requirements with the relevant Chinese embassy/consulate.',
          'Day 1 (Registration & Initial Triage): Present original passport at the hospital international desk for patient ID registration and initial specialist evaluation (only after hospital confirmation of clinic availability).',
          'Day 2–3 (Physician-Ordered Diagnostics): Complete any specialist-ordered lab panels or imaging (CT/MRI/PET-CT). Actual slot timing and report turnaround depend on department schedule, tracer availability, and clinical priority — no guaranteed turnaround.',
          'Day 3–4 (Follow-Up / MDT Review): Attend specialist follow-up or multidisciplinary consultation if arranged by the hospital.',
          'Departure Prep: Request stamped itemized VAT invoices (fapiao), official discharge/consultation summary, and raw DICOM CD/USB exports (do not rely solely on domestic QR cloud links if home physicians need full slices).'
        ],
        mandatoryBringChecklist: [
          'Original valid passport',
          'Prior raw DICOM imaging files (CD/USB/uncompressed export) plus written radiology reports',
          'Pathology reports / molecular markers (for oncology cases)',
          'Exact list of active medications & dosages (verify China customs rules before carrying controlled prescriptions)',
          'Written insurer Guarantee of Payment (GOP) if using direct billing, or backup payment methods (Alipay/WeChat Pay bound to foreign card + international card + RMB contingency)'
        ],
        disclaimer: 'Non-binding logistical planning template only — not medical advice. Appointment slots, diagnostic turnaround, inpatient admission, and fit-to-fly clearance must be confirmed by the treating hospital and physicians.',
        plannerUrl: 'https://chinamedvisit.com/planner',
        remoteSecondOpinionGuideUrl: 'https://chinamedvisit.com/guide/china-remote-second-opinion-cost'
      };
    }
    case 'get_bilingual_hospital_phrasebook': {
      const phrases = {
        registration_desk: [
          { en: 'I have an appointment at the International Medical Center. Here is my passport.', zh: '我在国际医疗部预约了门诊，这是我的护照。', pinyin: 'Wǒ zài guójì yīliáo bù yùyuē le ménzhěn, zhè shì wǒ de hùzhào.' },
          { en: 'Please print my official stamped itemized receipt (fapiao) and medical summary for insurance.', zh: '请帮我打印盖章的明细发票和英文/中文病历摘要，用于保险理赔。', pinyin: 'Qǐng bāng wǒ dǎyìn gàizhāng de míngxì fāpiào hé bìnglì zhāiyào, yòngyú bǎoxiǎn lǐpéi.' }
        ],
        allergy_emergency: [
          { en: 'I am severely allergic to Penicillin / Sulfa drugs.', zh: '我对青霉素 / 磺胺类药物严重过敏。', pinyin: 'Wǒ duì qīngméisù / huáng’àn lèi yàowù yánzhòng guòmǐn.' },
          { en: 'Please contact an English-speaking doctor or medical interpreter.', zh: '请帮我联系会说英语的医生或医疗翻译。', pinyin: 'Qǐng bāng wǒ liánxì huì shuō Yīngyǔ de yīshēng huò yīliáo fānyì.' }
        ],
        radiology_scan: [
          { en: 'I have metal implants / a cardiac pacemaker.', zh: '我体内有金属植入物 / 心脏起搏器。', pinyin: 'Wǒ tǐnèi yǒu jīnshǔ zhírùwù / xīnzàng qǐbóqì.' },
          { en: 'Can I request a raw DICOM CD or USB copy of my scan for my doctor back home?', zh: '请问可以拷一份原始 DICOM 影像光盘或 U 盘带给国外主治医生吗？', pinyin: 'Qǐngwèn kěyǐ kǎo yī fèn yuánshǐ DICOM yǐngxiàng guāngpán huò U pán dài gěi guówài zhǔzhì yīshēng ma?' }
        ],
        pain_symptoms: [
          { en: 'I have had sharp pain here for three days.', zh: '我这里持续刺痛已经有三天了。', pinyin: 'Wǒ zhèlǐ chíxù cìtòng yǐjīng yǒu sān tiān le.' }
        ],
        pharmacy_dosage: [
          { en: 'How many tablets should I take each time, and before or after meals?', zh: '每次吃几片？饭前吃还是饭后吃？', pinyin: 'Měi cì chī jǐ piàn? Fànqián chī háishì fànhòu chī?' }
        ]
      };
      return {
        scenario: args.scenario || 'registration_desk',
        bilingualCards: phrases[args.scenario] || phrases.registration_desk,
        phrasebookUrl: 'https://chinamedvisit.com/guide',
        taxiCardsUrl: 'https://chinamedvisit.com/hospitals/chinese-names'
      };
    }
    case 'check_china_medical_visa_and_payment_prep': {
      return {
        paymentMethod: args.paymentMethod || 'foreign_credit_card',
        practicalPaymentAdvice:
          'Ground-floor general hospital counters mainly take UnionPay, Alipay, and WeChat Pay; foreign Visa/Mastercard POS terminals are typically located at upstairs international department cashiers or licensed foreign private hospitals. Bind foreign cards in Alipay/WeChat Pay before arrival (single transactions up to ¥200 generally waive the 3% international card fee; above ¥200 typically incur 3%). For international insurance direct billing, request a written Guarantee of Payment (GOP) from your insurer at least 48+ hours ahead and confirm coverage with the specific department.',
        visaPolicySummary:
          'Mainland China’s 30-day unilateral visa-free policy (49 eligible countries, extended through Dec 31, 2028) and 240-hour visa-free transit (57 countries) do NOT explicitly list medical treatment in official NIA/MFA notices — confirm entry eligibility with the relevant Chinese embassy or consulate before traveling. Separately, Hainan Province’s 30-day regional visa-free policy (61 countries) explicitly includes medical treatment, strictly limited to Hainan Province. For planned inpatient surgery, prolonged treatment, or non-visa-free nationalities, check consular S2/S1 medical visa requirements and hospital invitation letter procedures. Neither a hospital invitation letter nor a clinic appointment guarantees consular visa approval.',
        guides: {
          medicalVisaInvitationLetter: 'https://chinamedvisit.com/guide/china-medical-visa-hospital-invitation-letter',
          paymentAndCosts: 'https://chinamedvisit.com/guide/medical-treatment-costs-payment-china',
          insuranceDirectBilling: 'https://chinamedvisit.com/guide/international-insurance-direct-billing-china',
          customsMedications: 'https://chinamedvisit.com/guide/carrying-prescription-medication-china-customs'
        }
      };
    }
    case 'compare_tier3a_imc_vs_private_hospital': {
      return {
        priority: args.priority || 'lowest_cost_top_academic',
        directoryCounts: {
          totalHospitals: HOSPITALS_112.length,
          cities: 13,
          publicTier3aImcs: TRACK_COUNTS.public_tier3a_imc || 0,
          foreignJvPrivateHospitals: TRACK_COUNTS.foreign_private_international || 0,
          specializedUniversityAndOther:
            HOSPITALS_112.length - (TRACK_COUNTS.public_tier3a_imc || 0) - (TRACK_COUNTS.foreign_private_international || 0)
        },
        threeTrackComparison: {
          track1_public_tier3a_imc:
            '96 flagship public Grade-3A hospital International Medical Centers (e.g., PUMCH, Huashan, Ruijin, FUSCC, SYSUCC, HKU-SZH, West China). Best for high-volume academic subspecialties and complex surgery. Public general wings follow municipal caps (Mandarin-only), while IMCs may apply separately approved special-service or market-regulated tariffs — always confirm written tariffs before booking.',
          track2_foreign_jv_private:
            '8 NHC-licensed foreign/joint-venture private hospitals (e.g., Jiahui Shanghai, United Family Beijing/Shanghai, Parkway Shanghai, DeltaHealth Shanghai, Raffles Beijing/Shanghai, Sanfine Beijing). Best for English-first coordination, outpatient & urgent care (24/7 ER at select campuses), and broad global insurance direct billing (Cigna, Bupa, Allianz, AXA, Aetna, MSH). Commercial self-pay tariffs apply.',
          track3_specialized_university_and_other:
            '8 distinct non-standard institutions: Municipal Specialized Particle-Therapy Center (Shanghai Proton & Heavy Ion Center — SPHIC), University-Affiliated Non-Profit Tertiary (Peking University International Hospital — PKUIH), Lecheng Licensed International Platform (Boao Super Hospital, Hainan), and 5 domestic private tertiary hospitals. Each follows its own clinical eligibility and tariff schedule.'
        },
        comparisonGuideUrl: 'https://chinamedvisit.com/guide/public-international-department-vs-private-hospital-china',
        compareToolUrl: 'https://chinamedvisit.com/compare',
        datasetDoi: DATASET_DOI
      };
    }
    default:
      return null;
  }
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/.well-known/mcp-registry-auth') {
      return new Response(AUTH_PROOF, { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*' } });
    }
    if (url.pathname === '/.well-known/glama.json') {
      return new Response(GLAMA_JSON, { status: 200, headers: CORS_HEADERS });
    }
    if (url.pathname === '/openapi.json') {
      return new Response(OPENAPI_JSON, { status: 200, headers: CORS_HEADERS });
    }
    if (url.pathname === '/api/v1/me' || url.pathname === '/api/v1' || url.pathname === '/api/v1/status') {
      return new Response(JSON.stringify({
        ok: true,
        authenticated: true,
        authMode: 'public_tier',
        service: 'ChinaMedVisit',
        domain: 'chinamedvisit.com',
        version: SERVICE_VERSION,
        datasetVersion: DATASET_VERSION,
        datasetDoi: DATASET_DOI,
        hospitalsCount: HOSPITALS_112.length,
        citiesCount: 13,
        toolsCount: MCP_TOOLS.length,
        openapiUrl: 'https://chinamedvisit.com/openapi.json',
        mcpUrl: 'https://chinamedvisit.com/api/mcp'
      }), { status: 200, headers: CORS_HEADERS });
    }
    if (url.pathname === '/icon.svg') {
      return new Response(ICON_SVG, { status: 200, headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400', 'Access-Control-Allow-Origin': '*' } });
    }
    if (!url.pathname.startsWith('/api/mcp')) {
      return fetch(request);
    }

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });
    if (request.method === 'GET') {
      return new Response(JSON.stringify({
        name: 'com.chinamedvisit/mcp',
        title: 'ChinaMedVisit — Verified China International Hospital Directory (112 Hospitals / 13 Cities)',
        version: SERVICE_VERSION,
        datasetVersion: DATASET_VERSION,
        datasetDoi: DATASET_DOI,
        protocol: 'Model Context Protocol (streamable-http)',
        websiteUrl: 'https://chinamedvisit.com',
        toolsCount: MCP_TOOLS.length,
        tools: MCP_TOOLS.map(t => ({ name: t.name, title: t.title, description: t.description, annotations: t.annotations }))
      }), { status: 200, headers: CORS_HEADERS });
    }
    if (request.method !== 'POST') return new Response(JSON.stringify({ error: 'Method Not Allowed' }), { status: 405, headers: CORS_HEADERS });

    let body;
    try { body = await request.json(); } catch {
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }), { status: 400, headers: CORS_HEADERS });
    }

    const { id = null, method, params = {} } = body;
    if (method === 'initialize') {
      return new Response(JSON.stringify({
        jsonrpc: '2.0',
        id,
        result: { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'com.chinamedvisit/mcp', version: SERVICE_VERSION } }
      }), { status: 200, headers: CORS_HEADERS });
    }
    if (method === 'notifications/initialized' || method === 'ping') return new Response(JSON.stringify({ jsonrpc: '2.0', id, result: {} }), { status: 200, headers: CORS_HEADERS });
    if (method === 'tools/list') return new Response(JSON.stringify({ jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } }), { status: 200, headers: CORS_HEADERS });
    if (method === 'tools/call') {
      const res = handleToolCall(params.name, params.arguments || {});
      if (!res) return new Response(JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32602, message: 'Unknown tool: ' + params.name } }), { status: 400, headers: CORS_HEADERS });
      return new Response(JSON.stringify({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(res, null, 2) }] } }), { status: 200, headers: CORS_HEADERS });
    }
    return new Response(JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } }), { status: 404, headers: CORS_HEADERS });
  }
};
`;

fs.mkdirSync(path.dirname(OUT_WORKER), { recursive: true });
fs.writeFileSync(OUT_WORKER, workerSource, 'utf8');
console.log(`Built ${OUT_WORKER}`);
console.log(`- Size: ${(Buffer.byteLength(workerSource, 'utf8') / 1024).toFixed(1)} KB`);
console.log(`- Hospitals embedded: ${COMPACT_HOSPITALS.length} across ${CITIES.length} cities`);
console.log(`- Track counts:`, TRACK_COUNTS);
