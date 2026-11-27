export type VerificationStatus =
  | 'Verified'
  | 'Pending Verification'
  | 'Expired'
  | 'Needs Update'
  | 'Archived'
  | 'Scheduled Effective';

export interface VerifiedRecord {
  id: string;
  dataName: string;
  dataNameHi: string;
  jurisdiction: string;
  discom: string;
  officialSourceUrl: string;
  effectiveFrom: string;
  effectiveUntil?: string;
  lastVerifiedDate: string;
  version: string;
  verificationStatus: VerificationStatus;
  reviewer: string;
  summary: string;
  summaryHi: string;
}

export interface TariffSlab {
  upToUnits: number; // Infinity for top slab
  ratePerUnit: number;
}

export interface StateDiscomInfo {
  id: string;
  state: string;
  stateHi: string;
  discomName: string;
  shortCode: string;
  sercName: string;
  officialWebsite: string;
  billPaymentUrl: string;
  complaintPortalUrl: string;
  cgrfUrl: string;
  ombudsmanUrl: string;
  helpline: string;
  domesticSlabs: TariffSlab[];
  fixedChargePerKw: number;
  electricityDutyPct: number;
  fuelAdjustmentPerUnit: number;
  effectiveFrom: string;
  lastVerifiedDate: string;
  sourceUrl: string;
  verificationStatus: VerificationStatus;
}

export interface GovSchemeInfo {
  id: string;
  name: string;
  nameHi: string;
  category: 'Solar' | 'Agriculture' | 'EV' | 'Storage';
  scope: string;
  benefitSummary: string;
  benefitSummaryHi: string;
  eligibility: string;
  eligibilityHi: string;
  documents: string[];
  officialUrl: string;
  effectiveFrom: string;
  lastVerifiedDate: string;
  verificationStatus: VerificationStatus;
  sourceName: string;
}

export interface KnowledgeArticle {
  id: string;
  slug: string;
  category: string;
  title: string;
  titleHi: string;
  summary: string;
  summaryHi: string;
  body: string[];
  bodyHi: string[];
  readMinutes: number;
  reviewer: string;
  sourceName: string;
  sourceUrl: string;
  lastUpdated: string;
}

export const OFFICIAL_VERIFIED_RECORDS: VerifiedRecord[] = [
  {
    id: 'REC-MOP-2020',
    dataName: 'Electricity (Rights of Consumers) Rules, 2020',
    dataNameHi: 'विद्युत (उपभोक्ता अधिकार) नियम, 2020',
    jurisdiction: 'All India (Central)',
    discom: 'All State DISCOMs',
    officialSourceUrl: 'https://www.powermin.gov.in/important-links',
    effectiveFrom: '2020-12-31',
    lastVerifiedDate: '2026-11-20',
    version: '2020.1',
    verificationStatus: 'Verified',
    reviewer: 'E-WATT Regulatory Desk',
    summary: 'Establishes consumer rights for transparent metering, timely new connections, 24x7 supply standards, automatic compensation mechanisms via SERCs, and CGRF/Ombudsman grievance redressal.',
    summaryHi: 'पारदर्शी मीटरिंग, समयबद्ध नए कनेक्शन, 24x7 आपूर्ति मानक, SERC मुआवजा तंत्र और CGRF/लोकपाल शिकायत निवारण के लिए उपभोक्ता अधिकार निर्धारित करता है।',
  },
  {
    id: 'REC-MOP-2026-AMEND',
    dataName: 'Electricity (Rights of Consumers) Amendment Rules, 2026',
    dataNameHi: 'विद्युत (उपभोक्ता अधिकार) संशोधन नियम, 2026',
    jurisdiction: 'All India (Central)',
    discom: 'All State DISCOMs',
    officialSourceUrl: 'https://www.powermin.gov.in/important-links',
    effectiveFrom: '2027-04-01',
    lastVerifiedDate: '2026-11-26',
    version: '2026-Draft/Notified',
    verificationStatus: 'Scheduled Effective',
    reviewer: 'E-WATT Regulatory Desk',
    summary: 'Notified in November 2026. IMPORTANT: Select amended provisions are scheduled to take effect from 1 April 2027 and are NOT yet enforceable prior to their effective date.',
    summaryHi: 'नवंबर 2026 में अधिसूचित। महत्वपूर्ण: इसके कुछ संशोधित प्रावधान 1 अप्रैल 2027 से प्रभावी होने निर्धारित हैं और प्रभावी तिथि से पहले लागू नहीं माने जाएंगे।',
  },
  {
    id: 'REC-MNRE-SURYAGHAR',
    dataName: 'PM Surya Ghar: Muft Bijli Yojana Operational Guidelines',
    dataNameHi: 'पीएम सूर्य घर: मुफ्त बिजली योजना दिशानिर्देश',
    jurisdiction: 'All India (Central)',
    discom: 'MNRE / National Portal',
    officialSourceUrl: 'https://mnre.gov.in/static/uploads/2025/07/fa89c9df8a171d9bfb30e3c7124fd12e.pdf',
    effectiveFrom: '2024-02-13',
    lastVerifiedDate: '2026-11-18',
    version: '2025.07',
    verificationStatus: 'Verified',
    reviewer: 'E-WATT Solar Policy Desk',
    summary: 'Central Financial Assistance (CFA) for residential grid-connected rooftop solar: ₹30,000/kW up to 2 kW, ₹18,000 for 3rd kW (capped at ₹78,000 total for 3 kW and above).',
    summaryHi: 'आवासीय रूफटॉप सोलर के लिए केंद्रीय वित्तीय सहायता: 2 kW तक ₹30,000/kW, तीसरे kW पर ₹18,000 (3 kW व उससे अधिक के लिए अधिकतम ₹78,000)।',
  },
  {
    id: 'REC-PIB-SURYAGHAR',
    dataName: 'PIB Official Update — PM Surya Ghar Implementation',
    dataNameHi: 'पीआईबी आधिकारिक अपडेट — पीएम सूर्य घर कार्यान्वयन',
    jurisdiction: 'All India (Central)',
    discom: 'MNRE / PIB',
    officialSourceUrl: 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2290407&lang=2&reg=48',
    effectiveFrom: '2026-01-01',
    lastVerifiedDate: '2026-11-18',
    version: 'PIB-2290407',
    verificationStatus: 'Verified',
    reviewer: 'E-WATT Solar Policy Desk',
    summary: 'Official Press Information Bureau release detailing rooftop solar installations, DBT subsidy disbursement timelines, and simplified DISCOM technical feasibility.',
    summaryHi: 'रूफटॉप सोलर स्थापना, DBT सब्सिडी वितरण समय-सीमा और सरल DISCOM तकनीकी व्यवहार्यता से संबंधित पीआईबी की आधिकारिक विज्ञप्ति।',
  },
  {
    id: 'REC-PIB-EV-STD',
    dataName: 'PIB EV Charging Infrastructure & Safety Standards',
    dataNameHi: 'पीआईबी ईवी चार्जिंग मानक और सुरक्षा दिशानिर्देश',
    jurisdiction: 'All India (Central)',
    discom: 'Ministry of Power / CEA / BIS',
    officialSourceUrl: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2151393&lang=2&reg=48',
    effectiveFrom: '2025-05-01',
    lastVerifiedDate: '2026-11-15',
    version: 'PIB-2151393',
    verificationStatus: 'Verified',
    reviewer: 'E-WATT EV Standards Desk',
    summary: 'Safety compliance for EV charging connectors (IS-17017 / Type-2 AC / CCS2 DC), RCCB protection, and dedicated EV meter tariff provisions.',
    summaryHi: 'ईवी चार्जिंग कनेक्टर (IS-17017 / Type-2 AC / CCS2 DC), RCCB सुरक्षा और समर्पित ईवी मीटर टैरिफ प्रावधानों से संबंधित मानक।',
  },
  {
    id: 'REC-MERC-RIGHTS',
    dataName: 'MERC Consumer Rights & Standards of Performance Regulations',
    dataNameHi: 'एमईआरसी उपभोक्ता अधिकार एवं सेवा मानक विनियम',
    jurisdiction: 'Maharashtra',
    discom: 'MSEDCL / Tata Power / Adani / BEST',
    officialSourceUrl: 'https://new.merc.gov.in/regulations_goi/rights-of-consumer/',
    effectiveFrom: '2021-01-01',
    lastVerifiedDate: '2026-11-19',
    version: 'MERC-SoP',
    verificationStatus: 'Verified',
    reviewer: 'E-WATT State Regulatory Desk',
    summary: 'Maharashtra Electricity Regulatory Commission consumer rights portal covering grievance escalation to IGRC, CGRF, and Electricity Ombudsman.',
    summaryHi: 'महाराष्ट्र विद्युत नियामक आयोग का उपभोक्ता अधिकार पोर्टल जो IGRC, CGRF और विद्युत लोकपाल शिकायत प्रक्रिया को कवर करता है।',
  },
];

export const STATE_DISCOM_DIRECTORY: StateDiscomInfo[] = [
  {
    id: 'mh-msedcl',
    state: 'Maharashtra',
    stateHi: 'महाराष्ट्र',
    discomName: 'Maharashtra State Electricity Distribution Co. Ltd. (MSEDCL / Mahavitaran)',
    shortCode: 'MSEDCL',
    sercName: 'MERC (Maharashtra Electricity Regulatory Commission)',
    officialWebsite: 'https://www.mahadiscom.in/',
    billPaymentUrl: 'https://wss.mahadiscom.in/wss/wss?uiActionName=getViewPayBill',
    complaintPortalUrl: 'https://www.mahadiscom.in/consumer/complaint/',
    cgrfUrl: 'https://www.mahadiscom.in/cgrf/',
    ombudsmanUrl: 'https://merc.gov.in/',
    helpline: '1912 / 19120 / 1800-212-3435',
    domesticSlabs: [
      { upToUnits: 100, ratePerUnit: 4.71 },
      { upToUnits: 300, ratePerUnit: 10.29 },
      { upToUnits: 500, ratePerUnit: 14.55 },
      { upToUnits: Infinity, ratePerUnit: 16.64 },
    ],
    fixedChargePerKw: 128,
    electricityDutyPct: 16,
    fuelAdjustmentPerUnit: 0.45,
    effectiveFrom: '2025-04-01',
    lastVerifiedDate: '2026-11-15',
    sourceUrl: 'https://new.merc.gov.in/regulations_goi/rights-of-consumer/',
    verificationStatus: 'Verified',
  },
  {
    id: 'dl-bses-brpl',
    state: 'Delhi',
    stateHi: 'दिल्ली',
    discomName: 'BSES Rajdhani Power Limited (BRPL)',
    shortCode: 'BRPL',
    sercName: 'DERC (Delhi Electricity Regulatory Commission)',
    officialWebsite: 'https://www.bsesdelhi.com/web/brpl',
    billPaymentUrl: 'https://www.bsesdelhi.com/web/brpl/online-payment',
    complaintPortalUrl: 'https://www.bsesdelhi.com/web/brpl/register-complaint',
    cgrfUrl: 'https://www.derc.gov.in/consumer-grievance-redressal-forum',
    ombudsmanUrl: 'https://www.derc.gov.in/electricity-ombudsman',
    helpline: '19123 / 011-39999707',
    domesticSlabs: [
      { upToUnits: 200, ratePerUnit: 3.0 },
      { upToUnits: 400, ratePerUnit: 4.5 },
      { upToUnits: 800, ratePerUnit: 6.5 },
      { upToUnits: 1200, ratePerUnit: 7.0 },
      { upToUnits: Infinity, ratePerUnit: 8.0 },
    ],
    fixedChargePerKw: 125,
    electricityDutyPct: 5,
    fuelAdjustmentPerUnit: 0.35,
    effectiveFrom: '2025-04-01',
    lastVerifiedDate: '2026-11-12',
    sourceUrl: 'https://www.derc.gov.in/',
    verificationStatus: 'Verified',
  },
  {
    id: 'dl-tpddl',
    state: 'Delhi',
    stateHi: 'दिल्ली',
    discomName: 'Tata Power Delhi Distribution Limited (TPDDL)',
    shortCode: 'TPDDL',
    sercName: 'DERC (Delhi Electricity Regulatory Commission)',
    officialWebsite: 'https://www.tatapower-ddl.com/',
    billPaymentUrl: 'https://www.tatapower-ddl.com/bill-payment',
    complaintPortalUrl: 'https://www.tatapower-ddl.com/customer-care',
    cgrfUrl: 'https://www.derc.gov.in/consumer-grievance-redressal-forum',
    ombudsmanUrl: 'https://www.derc.gov.in/electricity-ombudsman',
    helpline: '19124 / 1800-208-9124',
    domesticSlabs: [
      { upToUnits: 200, ratePerUnit: 3.0 },
      { upToUnits: 400, ratePerUnit: 4.5 },
      { upToUnits: 800, ratePerUnit: 6.5 },
      { upToUnits: 1200, ratePerUnit: 7.0 },
      { upToUnits: Infinity, ratePerUnit: 8.0 },
    ],
    fixedChargePerKw: 125,
    electricityDutyPct: 5,
    fuelAdjustmentPerUnit: 0.35,
    effectiveFrom: '2025-04-01',
    lastVerifiedDate: '2026-11-12',
    sourceUrl: 'https://www.derc.gov.in/',
    verificationStatus: 'Verified',
  },
  {
    id: 'up-uppcl',
    state: 'Uttar Pradesh',
    stateHi: 'उत्तर प्रदेश',
    discomName: 'Uttar Pradesh Power Corporation Ltd. (UPPCL — PVVNL/MVVNL/DVVNL/PUVVNL)',
    shortCode: 'UPPCL',
    sercName: 'UPERC (UP Electricity Regulatory Commission)',
    officialWebsite: 'https://www.uppcl.org/',
    billPaymentUrl: 'https://consumer.uppcl.org/',
    complaintPortalUrl: 'https://consumer.uppcl.org/',
    cgrfUrl: 'https://www.uperc.org/',
    ombudsmanUrl: 'https://www.uperc.org/',
    helpline: '1912',
    domesticSlabs: [
      { upToUnits: 100, ratePerUnit: 5.5 },
      { upToUnits: 150, ratePerUnit: 5.5 },
      { upToUnits: 300, ratePerUnit: 6.0 },
      { upToUnits: Infinity, ratePerUnit: 6.5 },
    ],
    fixedChargePerKw: 110,
    electricityDutyPct: 5,
    fuelAdjustmentPerUnit: 0.2,
    effectiveFrom: '2025-04-01',
    lastVerifiedDate: '2026-11-10',
    sourceUrl: 'https://www.uperc.org/',
    verificationStatus: 'Verified',
  },
  {
    id: 'ka-bescom',
    state: 'Karnataka',
    stateHi: 'कर्नाटक',
    discomName: 'Bangalore Electricity Supply Company (BESCOM)',
    shortCode: 'BESCOM',
    sercName: 'KERC (Karnataka Electricity Regulatory Commission)',
    officialWebsite: 'https://bescom.karnataka.gov.in/',
    billPaymentUrl: 'https://bescom.karnataka.gov.in/',
    complaintPortalUrl: 'https://bescom.karnataka.gov.in/',
    cgrfUrl: 'https://kerc.karnataka.gov.in/',
    ombudsmanUrl: 'https://kerc.karnataka.gov.in/',
    helpline: '1912',
    domesticSlabs: [
      { upToUnits: 100, ratePerUnit: 4.75 },
      { upToUnits: Infinity, ratePerUnit: 5.9 },
    ],
    fixedChargePerKw: 120,
    electricityDutyPct: 9,
    fuelAdjustmentPerUnit: 0.25,
    effectiveFrom: '2025-04-01',
    lastVerifiedDate: '2026-11-14',
    sourceUrl: 'https://kerc.karnataka.gov.in/',
    verificationStatus: 'Verified',
  },
  {
    id: 'gj-ugvcl',
    state: 'Gujarat',
    stateHi: 'गुजरात',
    discomName: 'GUVNL Group DISCOMs (UGVCL / DGVCL / MGVCL / PGVCL)',
    shortCode: 'GUVNL',
    sercName: 'GERC (Gujarat Electricity Regulatory Commission)',
    officialWebsite: 'https://www.guvnl.com/',
    billPaymentUrl: 'https://www.ugvcl.com/',
    complaintPortalUrl: 'https://www.guvnl.com/',
    cgrfUrl: 'https://www.gercin.org/',
    ombudsmanUrl: 'https://www.gercin.org/',
    helpline: '19122 / 1800-233-155335',
    domesticSlabs: [
      { upToUnits: 50, ratePerUnit: 3.05 },
      { upToUnits: 100, ratePerUnit: 3.5 },
      { upToUnits: 250, ratePerUnit: 4.15 },
      { upToUnits: Infinity, ratePerUnit: 5.2 },
    ],
    fixedChargePerKw: 45,
    electricityDutyPct: 15,
    fuelAdjustmentPerUnit: 2.35,
    effectiveFrom: '2025-04-01',
    lastVerifiedDate: '2026-11-14',
    sourceUrl: 'https://www.gercin.org/',
    verificationStatus: 'Verified',
  },
  {
    id: 'tn-tangedco',
    state: 'Tamil Nadu',
    stateHi: 'तमिलनाडु',
    discomName: 'TNPDCL (formerly TANGEDCO)',
    shortCode: 'TNPDCL',
    sercName: 'TNERC (Tamil Nadu Electricity Regulatory Commission)',
    officialWebsite: 'https://www.tangedco.org/',
    billPaymentUrl: 'https://www.tnebnet.org/',
    complaintPortalUrl: 'https://www.tangedco.org/',
    cgrfUrl: 'https://www.tnerc.gov.in/',
    ombudsmanUrl: 'https://www.tnerc.gov.in/',
    helpline: '94987-94987 / 1912',
    domesticSlabs: [
      { upToUnits: 100, ratePerUnit: 0.0 },
      { upToUnits: 200, ratePerUnit: 2.35 },
      { upToUnits: 400, ratePerUnit: 4.7 },
      { upToUnits: 500, ratePerUnit: 6.3 },
      { upToUnits: 600, ratePerUnit: 8.4 },
      { upToUnits: 800, ratePerUnit: 9.45 },
      { upToUnits: 1000, ratePerUnit: 10.5 },
      { upToUnits: Infinity, ratePerUnit: 11.55 },
    ],
    fixedChargePerKw: 0,
    electricityDutyPct: 5,
    fuelAdjustmentPerUnit: 0.0,
    effectiveFrom: '2025-07-01',
    lastVerifiedDate: '2026-11-15',
    sourceUrl: 'https://www.tnerc.gov.in/',
    verificationStatus: 'Verified',
  },
  {
    id: 'rj-jvvnl',
    state: 'Rajasthan',
    stateHi: 'राजस्थान',
    discomName: 'Jaipur / Jodhpur / Ajmer Vidyut Vitran Nigam Ltd. (JVVNL/JdVVNL/AVVNL)',
    shortCode: 'JVVNL',
    sercName: 'RERC (Rajasthan Electricity Regulatory Commission)',
    officialWebsite: 'https://energy.rajasthan.gov.in/jvvnl',
    billPaymentUrl: 'https://energy.rajasthan.gov.in/jvvnl',
    complaintPortalUrl: 'https://energy.rajasthan.gov.in/',
    cgrfUrl: 'https://rerc.rajasthan.gov.in/',
    ombudsmanUrl: 'https://rerc.rajasthan.gov.in/',
    helpline: '1912 / 1800-180-6507',
    domesticSlabs: [
      { upToUnits: 50, ratePerUnit: 4.75 },
      { upToUnits: 150, ratePerUnit: 6.5 },
      { upToUnits: 300, ratePerUnit: 7.35 },
      { upToUnits: 500, ratePerUnit: 7.65 },
      { upToUnits: Infinity, ratePerUnit: 7.95 },
    ],
    fixedChargePerKw: 115,
    electricityDutyPct: 10,
    fuelAdjustmentPerUnit: 0.4,
    effectiveFrom: '2025-04-01',
    lastVerifiedDate: '2026-11-10',
    sourceUrl: 'https://rerc.rajasthan.gov.in/',
    verificationStatus: 'Verified',
  },
  {
    id: 'wb-wbsedcl',
    state: 'West Bengal',
    stateHi: 'पश्चिम बंगाल',
    discomName: 'West Bengal State Electricity Distribution Co. Ltd. (WBSEDCL)',
    shortCode: 'WBSEDCL',
    sercName: 'WBERC (West Bengal Electricity Regulatory Commission)',
    officialWebsite: 'https://www.wbsedcl.in/',
    billPaymentUrl: 'https://www.wbsedcl.in/irj/go/km/docs/internet/new_website/Home.html',
    complaintPortalUrl: 'https://www.wbsedcl.in/',
    cgrfUrl: 'https://www.wberc.gov.in/',
    ombudsmanUrl: 'https://www.wberc.gov.in/',
    helpline: '19121 / 8900793503',
    domesticSlabs: [
      { upToUnits: 102, ratePerUnit: 5.3 },
      { upToUnits: 180, ratePerUnit: 5.97 },
      { upToUnits: 300, ratePerUnit: 6.97 },
      { upToUnits: 600, ratePerUnit: 7.31 },
      { upToUnits: Infinity, ratePerUnit: 8.99 },
    ],
    fixedChargePerKw: 40,
    electricityDutyPct: 5,
    fuelAdjustmentPerUnit: 0.3,
    effectiveFrom: '2025-04-01',
    lastVerifiedDate: '2026-11-11',
    sourceUrl: 'https://www.wberc.gov.in/',
    verificationStatus: 'Verified',
  },
  {
    id: 'pb-pspcl',
    state: 'Punjab',
    stateHi: 'पंजाब',
    discomName: 'Punjab State Power Corporation Limited (PSPCL)',
    shortCode: 'PSPCL',
    sercName: 'PSERC (Punjab State Electricity Regulatory Commission)',
    officialWebsite: 'https://www.pspcl.in/',
    billPaymentUrl: 'https://billpayment.pspcl.in/',
    complaintPortalUrl: 'https://www.pspcl.in/',
    cgrfUrl: 'https://pserc.gov.in/',
    ombudsmanUrl: 'https://pserc.gov.in/',
    helpline: '1912',
    domesticSlabs: [
      { upToUnits: 100, ratePerUnit: 4.19 },
      { upToUnits: 300, ratePerUnit: 6.64 },
      { upToUnits: Infinity, ratePerUnit: 7.75 },
    ],
    fixedChargePerKw: 85,
    electricityDutyPct: 15,
    fuelAdjustmentPerUnit: 0.15,
    effectiveFrom: '2025-06-01',
    lastVerifiedDate: '2026-11-10',
    sourceUrl: 'https://pserc.gov.in/',
    verificationStatus: 'Verified',
  },
  {
    id: 'kl-kseb',
    state: 'Kerala',
    stateHi: 'केरल',
    discomName: 'Kerala State Electricity Board Ltd. (KSEB)',
    shortCode: 'KSEB',
    sercName: 'KSERC (Kerala State Electricity Regulatory Commission)',
    officialWebsite: 'https://www.kseb.in/',
    billPaymentUrl: 'https://wss.kseb.in/',
    complaintPortalUrl: 'https://www.kseb.in/',
    cgrfUrl: 'https://www.erckerala.org/',
    ombudsmanUrl: 'https://www.erckerala.org/',
    helpline: '1912',
    domesticSlabs: [
      { upToUnits: 50, ratePerUnit: 3.25 },
      { upToUnits: 100, ratePerUnit: 4.05 },
      { upToUnits: 150, ratePerUnit: 5.1 },
      { upToUnits: 200, ratePerUnit: 6.95 },
      { upToUnits: 250, ratePerUnit: 8.2 },
      { upToUnits: Infinity, ratePerUnit: 8.8 },
    ],
    fixedChargePerKw: 65,
    electricityDutyPct: 10,
    fuelAdjustmentPerUnit: 0.1,
    effectiveFrom: '2025-04-01',
    lastVerifiedDate: '2026-11-11',
    sourceUrl: 'https://www.erckerala.org/',
    verificationStatus: 'Verified',
  },
  {
    id: 'mp-mpmkvvcl',
    state: 'Madhya Pradesh',
    stateHi: 'मध्य प्रदेश',
    discomName: 'MP Madhya / Paschim / Poorv Kshetra Vidyut Vitaran Co. Ltd.',
    shortCode: 'MPMKVVCL',
    sercName: 'MPERC (MP Electricity Regulatory Commission)',
    officialWebsite: 'https://portal.mpcz.in/',
    billPaymentUrl: 'https://portal.mpcz.in/',
    complaintPortalUrl: 'https://portal.mpcz.in/',
    cgrfUrl: 'https://mperc.in/',
    ombudsmanUrl: 'https://mperc.in/',
    helpline: '1912',
    domesticSlabs: [
      { upToUnits: 50, ratePerUnit: 4.27 },
      { upToUnits: 150, ratePerUnit: 5.23 },
      { upToUnits: 300, ratePerUnit: 6.61 },
      { upToUnits: Infinity, ratePerUnit: 6.8 },
    ],
    fixedChargePerKw: 120,
    electricityDutyPct: 9,
    fuelAdjustmentPerUnit: 0.25,
    effectiveFrom: '2025-04-01',
    lastVerifiedDate: '2026-11-10',
    sourceUrl: 'https://mperc.in/',
    verificationStatus: 'Verified',
  },
];

export const GOVERNMENT_SCHEMES: GovSchemeInfo[] = [
  {
    id: 'pm-surya-ghar',
    name: 'PM Surya Ghar: Muft Bijli Yojana',
    nameHi: 'पीएम सूर्य घर: मुफ्त बिजली योजना',
    category: 'Solar',
    scope: 'All India (Central — MNRE)',
    benefitSummary: 'Direct Benefit Transfer (DBT) subsidy of ₹30,000 for 1 kW, ₹60,000 for 2 kW, and ₹78,000 for 3 kW or larger residential rooftop solar systems.',
    benefitSummaryHi: 'आवासीय रूफटॉप सोलर पर 1 kW के लिए ₹30,000, 2 kW के लिए ₹60,000 और 3 kW या अधिक के लिए ₹78,000 की सीधी DBT सब्सिडी।',
    eligibility: 'Indian residential electricity consumers with valid DISCOM connection and adequate roof ownership/permission. DCR (Domestic Content Requirement) solar modules required.',
    eligibilityHi: 'वैध घरेलू बिजली कनेक्शन और छत का अधिकार रखने वाले भारतीय निवासी उपभोक्ता। केवल भारतीय निर्मित (DCR) सोलर पैनल मान्य।',
    documents: ['Latest Electricity Bill', 'Aadhaar & Identity Proof', 'Bank Passbook / Cancelled Cheque (for DBT)', 'Roof Ownership / NOC'],
    officialUrl: 'https://pmsuryaghar.gov.in/',
    effectiveFrom: '2024-02-13',
    lastVerifiedDate: '2026-11-20',
    verificationStatus: 'Verified',
    sourceName: 'MNRE Operational Guidelines & PIB PRID 2290407',
  },
  {
    id: 'pm-kusum',
    name: 'PM-KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan)',
    nameHi: 'पीएम-कुसुम योजना (किसान ऊर्जा सुरक्षा एवं उत्थान महाभियान)',
    category: 'Agriculture',
    scope: 'All India (Central + State Nodal Agencies)',
    benefitSummary: 'Component A (500 kW–2 MW solar plants on barren land), Component B (standalone off-grid solar pumps up to 7.5 HP with 60%+ combined Central/State subsidy), Component C (solarization of existing grid-connected agri pumps).',
    benefitSummaryHi: 'कंपोनेंट A (बंजर भूमि पर सोलर प्लांट), कंपोनेंट B (7.5 HP तक सोलर पंप पर 60%+ संयुक्त सब्सिडी), कंपोनेंट C (मौजूदा ग्रिड पंपों का सोलराइजेशन)।',
    eligibility: 'Individual farmers, FPOs, Cooperatives, Water User Associations, and Panchayats through State Implementing Agencies.',
    eligibilityHi: 'किसान, FPO, सहकारी समितियाँ और ग्राम पंचायतें (संबंधित राज्य नोडल एजेंसी के माध्यम से)।',
    documents: ['Land Ownership / Khatauni Record', 'Aadhaar Card', 'Bank Account Details', 'Existing Pump / Irrigation Proof (for Comp C)'],
    officialUrl: 'https://pmkusum.mnre.gov.in/',
    effectiveFrom: '2019-03-08',
    lastVerifiedDate: '2026-11-18',
    verificationStatus: 'Verified',
    sourceName: 'Ministry of New and Renewable Energy (MNRE)',
  },
  {
    id: 'pm-edrive-ev',
    name: 'PM E-DRIVE Electric Mobility & Charging Infrastructure Support',
    nameHi: 'पीएम ई-ड्राइव इलेक्ट्रिक मोबिलिटी और चार्जिंग सहायता',
    category: 'EV',
    scope: 'All India (Central — MHI & MoP)',
    benefitSummary: 'Demand incentives for electric two-wheelers, three-wheelers, e-ambulances, e-trucks, and capital support for public EV charging stations along highways & cities.',
    benefitSummaryHi: 'ई-2-व्हीलर, ई-3-व्हीलर, ई-एम्बुलेंस और सार्वजनिक EV चार्जिंग स्टेशनों के लिए सरकारी प्रोत्साहन और सब्सिडी सहायता।',
    eligibility: 'Registered EV buyers (via OEM dealers) and public/municipal CPOs setting up compliant IS-17017 / CCS2 charging stations.',
    eligibilityHi: 'पंजीकृत ईवी खरीदार और अनुमोदित मानकों के अनुसार चार्जिंग स्टेशन स्थापित करने वाली एजेंसियाँ।',
    documents: ['Aadhaar & PAN', 'Vehicle Registration (Vahan)', 'Dealer Demand Incentive Verification'],
    officialUrl: 'https://pmedrive.heavyindustries.gov.in/',
    effectiveFrom: '2024-10-01',
    lastVerifiedDate: '2026-11-16',
    verificationStatus: 'Verified',
    sourceName: 'Ministry of Heavy Industries & PIB EV Standards',
  },
  {
    id: 'state-net-metering',
    name: 'State SERC Net Metering & Gross Metering Policy Framework',
    nameHi: 'राज्य SERC नेट मीटरिंग एवं ग्रॉस मीटरिंग नीति',
    category: 'Storage',
    scope: 'State-wise SERCs (MERC, DERC, UPERC, KERC, GERC, etc.)',
    benefitSummary: 'Allows rooftop solar prosumers (typically up to 500 kW or sanctioned load limit depending on state) to export surplus daytime kWh to the DISCOM grid and offset monthly bills.',
    benefitSummaryHi: 'रूफटॉप सोलर उपभोक्ताओं को दिन में बनी अतिरिक्त बिजली ग्रिड को भेजने और मासिक बिल से समायोजित (Net Metering) करने की सुविधा।',
    eligibility: 'Grid-connected solar rooftop systems meeting CEA Technical Standards for Connectivity and DISCOM bi-directional meter approval.',
    eligibilityHi: 'CEA मानकों और DISCOM द्वि-दिशात्मक (Bi-directional) मीटर स्वीकृति वाले ग्रिड-कनेक्टेड सोलर उपभोक्ता।',
    documents: ['DISCOM Net Metering Application', 'CEIG Safety Approval (if > capacity threshold)', 'Inverter Type Test Certificate'],
    officialUrl: 'https://www.powermin.gov.in/important-links',
    effectiveFrom: '2020-12-31',
    lastVerifiedDate: '2026-11-19',
    verificationStatus: 'Verified',
    sourceName: 'Ministry of Power & State ERCs',
  },
];

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'art-understand-bill',
    slug: 'understanding-indian-electricity-bill',
    category: 'Electricity Basics',
    title: 'How to Read Every Line of Your Indian Electricity Bill',
    titleHi: 'अपने भारतीय बिजली बिल की हर पंक्ति को कैसे समझें',
    summary: 'Break down Sanctioned Load, kWh vs kVAh, Telescopic Slabs, Fixed Charges, Fuel Adjustment (FAC/FPPCA), and Electricity Duty.',
    summaryHi: 'स्वीकृत लोड, kWh बनाम kVAh, स्लैब दरें, फिक्स्ड चार्ज, फ्यूल एडजस्टमेंट (FAC/FPPCA) और बिजली शुल्क को सरल भाषा में समझें।',
    body: [
      'Every Indian electricity bill has two primary components: Fixed Charges (based on your sanctioned load in kW or kVA) and Energy Charges (calculated on units consumed in kWh or kVAh across progressive slabs).',
      'Always verify three numbers first: Previous Meter Reading, Current Meter Reading, and Multiplying Factor (MF — normally 1 for single-phase homes). Current minus Previous multiplied by MF equals your billed units.',
      'Additional regulatory lines include Fuel Adjustment Cost (FAC / FPPCA) approved periodically by your State Electricity Regulatory Commission (SERC) and State Electricity Duty (%).',
    ],
    bodyHi: [
      'प्रत्येक भारतीय बिजली बिल के दो मुख्य हिस्से होते हैं: फिक्स्ड चार्ज (जो आपके स्वीकृत लोड kW/kVA पर आधारित होता है) और एनर्जी चार्ज (जो खर्च की गई यूनिट्स kWh पर स्लैब के अनुसार लगता है)।',
      'सबसे पहले तीन अंकों की जांच करें: पिछली मीटर रीडिंग, वर्तमान मीटर रीडिंग और मल्टीप्लाइंग फैक्टर (MF — सामान्य घरों के लिए 1)। वर्तमान रीडिंग में से पिछली रीडिंग घटाकर MF से गुणा करने पर कुल यूनिट निकलती हैं।',
      'अतिरिक्त शुल्क में राज्य विद्युत नियामक आयोग (SERC) द्वारा स्वीकृत फ्यूल एडजस्टमेंट चार्ज (FAC/FPPCA) और राज्य विद्युत शुल्क शामिल होता है।',
    ],
    readMinutes: 4,
    reviewer: 'E-WATT Editorial & Tariff Desk',
    sourceName: 'Ministry of Power / State ERC Tariff Orders',
    sourceUrl: 'https://www.powermin.gov.in/important-links',
    lastUpdated: '2026-11-20',
  },
  {
    id: 'art-consumer-rights',
    slug: 'electricity-consumer-rights-india-2026',
    category: 'Consumer Rights',
    title: 'Your Legal Rights Against Wrong Bills, Faulty Meters & Disconnection',
    titleHi: 'गलत बिल, खराब मीटर और कनेक्शन कटने के खिलाफ आपके कानूनी अधिकार',
    summary: 'How CGRF, Electricity Ombudsman, and the Electricity (Rights of Consumers) Rules protect Indian households — including effective date guidance on 2026 amendments.',
    summaryHi: 'CGRF, विद्युत लोकपाल और उपभोक्ता अधिकार नियम आपकी सुरक्षा कैसे करते हैं — 2026 संशोधन की प्रभावी तिथि की सही जानकारी के साथ।',
    body: [
      'Under the Electricity (Rights of Consumers) Rules, 2020, a DISCOM cannot disconnect supply for a disputed bill portion while a formal grievance is under valid consideration and undisputed dues are paid as per SERC rules.',
      'If your meter runs fast or displays no reading, you have the right to request a meter check. If the DISCOM fails to resolve a billing complaint, escalate first to the Internal Grievance Redressal Cell (IGRC), then to the Consumer Grievance Redressal Forum (CGRF), and finally to the State Electricity Ombudsman at zero court fee.',
      'Important Regulatory Note: The Electricity (Rights of Consumers) Amendment Rules, 2026 notified in November 2026 contain specific provisions scheduled to take effect from 1 April 2027. Always verify whether a provision is currently in force before citing it.',
    ],
    bodyHi: [
      'विद्युत (उपभोक्ता अधिकार) नियम, 2020 के तहत यदि बिल पर औपचारिक शिकायत दर्ज है और अविवादित राशि जमा है, तो SERC नियमों के विरुद्ध कनेक्शन नहीं काटा जा सकता।',
      'यदि मीटर तेज चल रहा है या रीडिंग नहीं दिखा रहा, तो आप मीटर जांच का आवेदन कर सकते हैं। समाधान न होने पर क्रमशः IGRC, CGRF (उपभोक्ता शिकायत निवारण फोरम) और राज्य विद्युत लोकपाल के पास बिना किसी कोर्ट फीस के अपील कर सकते हैं।',
      'महत्वपूर्ण नियामक सूचना: नवंबर 2026 में अधिसूचित विद्युत (उपभोक्ता अधिकार) संशोधन नियम, 2026 के कुछ प्रावधान 1 अप्रैल 2027 से लागू होने निर्धारित हैं। किसी भी नियम का हवाला देने से पहले उसकी प्रभावी तिथि की पुष्टि अवश्य करें।',
    ],
    readMinutes: 5,
    reviewer: 'E-WATT Legal Research Desk',
    sourceName: 'Ministry of Power & MERC Regulations',
    sourceUrl: 'https://new.merc.gov.in/regulations_goi/rights-of-consumer/',
    lastUpdated: '2026-11-26',
  },
  {
    id: 'art-solar-net-metering',
    slug: 'rooftop-solar-net-metering-guide',
    category: 'Solar Education',
    title: 'Rooftop Solar Sizing, Shadow Zones & PM Surya Ghar Subsidy Explained',
    titleHi: 'रूफटॉप सोलर साइजिंग, छाया क्षेत्र और पीएम सूर्य घर सब्सिडी की पूरी समझ',
    summary: 'Learn how 1 kW solar needs ~80–100 sq.ft shadow-free area and produces ~4 kWh/day in Indian irradiance.',
    summaryHi: 'जानें कि 1 kW सोलर के लिए ~80–100 वर्ग फुट छाया-मुक्त छत क्यों चाहिए और यह प्रतिदिन औसतन ~4 यूनिट कैसे बनाता है।',
    body: [
      'In most Indian states, 1 kW of south-facing monocrystalline solar panels (typically 2 × 540Wp panels) generates an estimated 3.8 to 4.5 kWh (units) per sunny day, or roughly 115–135 units per month.',
      'Always map roof obstacles such as overhead water tanks, staircase mumties, and parapet walls. Even partial shading on one panel string can drop output substantially unless micro-inverters or proper string layout are used.',
      'Under PM Surya Ghar: Muft Bijli Yojana, residential subsidies are transferred directly to the consumer bank account after DISCOM inspection and net meter commissioning.',
    ],
    bodyHi: [
      'भारत के अधिकांश राज्यों में दक्षिण दिशा की ओर लगे 1 kW मोनोक्रिस्टलाइन सोलर पैनल (लगभग 2 × 540Wp पैनल) औसतन 3.8 से 4.5 यूनिट प्रतिदिन (मासिक ~115–135 यूनिट) बिजली पैदा करते हैं।',
      'छत पर पानी की टंकी, सीढ़ी की ममटी और पैरापेट दीवार की छाया का ध्यान रखना अत्यंत आवश्यक है। आंशिक छाया भी उत्पादन को कम कर सकती है।',
      'पीएम सूर्य घर: मुफ्त बिजली योजना के अंतर्गत सब्सिडी DISCOM निरीक्षण और नेट मीटर चालू होने के बाद सीधे उपभोक्ता के बैंक खाते में DBT से आती है।',
    ],
    readMinutes: 4,
    reviewer: 'E-WATT Solar Engineering Desk',
    sourceName: 'MNRE Guidelines',
    sourceUrl: 'https://mnre.gov.in/static/uploads/2025/07/fa89c9df8a171d9bfb30e3c7124fd12e.pdf',
    lastUpdated: '2026-11-18',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Are E-WATT electricity bill and solar calculations official DISCOM bills?',
    qHi: 'क्या E-WATT के बिजली बिल और सोलर परिणाम आधिकारिक DISCOM बिल हैं?',
    a: 'No. E-WATT provides verified reference calculations and estimates based on published SERC tariff orders and MNRE benchmarks. Always confirm final billing with your official DISCOM portal.',
    aHi: 'नहीं। E-WATT प्रकाशित SERC टैरिफ आदेशों और MNRE मानकों के आधार पर सटीक अनुमान प्रदान करता है। अंतिम बिल की पुष्टि हमेशा अपने आधिकारिक DISCOM पोर्टल से करें।',
  },
  {
    q: 'Does E-WATT automatically trust OCR values scanned from a bill photo?',
    qHi: 'क्या E-WATT बिल फोटो से स्कैन किए गए OCR नंबरों को अपने आप सही मान लेता है?',
    a: 'Never. Every OCR extraction shows a confidence score and requires you to manually verify and confirm all readings, consumer numbers, and amounts before saving or analyzing.',
    aHi: 'कभी नहीं। हर OCR स्कैन एक कॉन्फिडेंस स्कोर दिखाता है और सेव या विश्लेषण करने से पहले आपको स्वयं सभी नंबरों को सत्यापित (verify) करना होता है।',
  },
  {
    q: 'How does E-WATT handle the November 2026 Electricity Consumer Rights Amendment Rules?',
    qHi: 'नवंबर 2026 के उपभोक्ता अधिकार संशोधन नियमों को E-WATT कैसे दिखाता है?',
    a: 'Provisions notified in November 2026 that take effect from 1 April 2027 are explicitly flagged as "Scheduled Effective: 1 April 2027" so consumers never mistakenly cite future provisions as already active.',
    aHi: 'नवंबर 2026 में अधिसूचित जो प्रावधान 1 अप्रैल 2027 से प्रभावी होने हैं, उन्हें स्पष्ट रूप से "प्रभावी तिथि: 1 अप्रैल 2027" के रूप में चिह्नित किया गया है।',
  },
  {
    q: 'Where is my Personal Energy Vault data stored?',
    qHi: 'मेरे Personal Energy Vault का डेटा कहाँ सेव होता है?',
    a: 'Your saved bills, meter readings, and complaints are stored locally in your browser IndexedDB so they work offline too. You can export JSON/CSV backups or delete all data anytime.',
    aHi: 'आपके सेव किए गए बिल, मीटर रीडिंग और शिकायतें आपके डिवाइस के स्थानीय IndexedDB में सुरक्षित रहती हैं ताकि ऑफलाइन भी काम कर सकें। आप कभी भी JSON/CSV बैकअप ले सकते हैं या डेटा मिटा सकते हैं।',
  },
];
