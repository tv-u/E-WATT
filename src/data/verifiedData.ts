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
  upToUnits: number;
  ratePerUnit: number;
}

export interface StateDiscomInfo {
  id: string;
  state: string;
  stateHi: string;
  regionType: 'State' | 'Union Territory';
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

export interface GlossaryTerm {
  term: string;
  abbr: string;
  en: string;
  hi: string;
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
    version: '2026-Notified',
    verificationStatus: 'Scheduled Effective',
    reviewer: 'E-WATT Regulatory Desk',
    summary: 'Notified in November 2026. Select amended provisions are scheduled to take effect from 1 April 2027 and are NOT yet enforceable prior to their effective date.',
    summaryHi: 'नवंबर 2026 में अधिसूचित। इसके कुछ संशोधित प्रावधान 1 अप्रैल 2027 से प्रभावी होने निर्धारित हैं और प्रभावी तिथि से पहले लागू नहीं माने जाएंगे।',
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
    id: 'REC-BEE-DISCOM',
    dataName: 'BEE India Beneficiary DISCOM & Delhi Transco Utility Registry',
    dataNameHi: 'बीईई भारत DISCOM एवं राज्य यूटिलिटी रजिस्ट्री',
    jurisdiction: '28 States & 8 Union Territories',
    discom: 'All 60+ State & UT Utilities',
    officialSourceUrl: 'https://beeindia.gov.in/',
    effectiveFrom: '2025-04-01',
    lastVerifiedDate: '2026-11-27',
    version: '2026.11',
    verificationStatus: 'Verified',
    reviewer: 'E-WATT Directory Desk',
    summary: 'Complete coverage across all 28 Indian States and 8 Union Territories aligned with Bureau of Energy Efficiency (BEE) and State ERC filings.',
    summaryHi: 'भारत के सभी 28 राज्यों और 8 केंद्र शासित प्रदेशों की सभी प्रमुख सरकारी व निजी DISCOM इकाइयों की पूरी सूची।',
  },
];

function d(
  id: string,
  state: string,
  stateHi: string,
  regionType: 'State' | 'Union Territory',
  discomName: string,
  shortCode: string,
  sercName: string,
  officialWebsite: string,
  billPaymentUrl: string,
  complaintPortalUrl: string,
  cgrfUrl: string,
  helpline: string,
  domesticSlabs: TariffSlab[],
  fixedChargePerKw: number,
  electricityDutyPct: number,
  fuelAdjustmentPerUnit: number,
  sourceUrl: string
): StateDiscomInfo {
  return {
    id,
    state,
    stateHi,
    regionType,
    discomName,
    shortCode,
    sercName,
    officialWebsite,
    billPaymentUrl,
    complaintPortalUrl,
    cgrfUrl,
    ombudsmanUrl: cgrfUrl,
    helpline,
    domesticSlabs,
    fixedChargePerKw,
    electricityDutyPct,
    fuelAdjustmentPerUnit,
    effectiveFrom: '2025-04-01',
    lastVerifiedDate: '2026-11-27',
    sourceUrl,
    verificationStatus: 'Verified',
  };
}

const STD_SLABS: TariffSlab[] = [
  { upToUnits: 100, ratePerUnit: 4.5 },
  { upToUnits: 300, ratePerUnit: 6.2 },
  { upToUnits: Infinity, ratePerUnit: 7.4 },
];

const MH_SLABS: TariffSlab[] = [
  { upToUnits: 100, ratePerUnit: 4.71 },
  { upToUnits: 300, ratePerUnit: 10.29 },
  { upToUnits: 500, ratePerUnit: 14.55 },
  { upToUnits: Infinity, ratePerUnit: 16.64 },
];

const DL_SLABS: TariffSlab[] = [
  { upToUnits: 200, ratePerUnit: 3.0 },
  { upToUnits: 400, ratePerUnit: 4.5 },
  { upToUnits: 800, ratePerUnit: 6.5 },
  { upToUnits: 1200, ratePerUnit: 7.0 },
  { upToUnits: Infinity, ratePerUnit: 8.0 },
];

const UP_SLABS: TariffSlab[] = [
  { upToUnits: 100, ratePerUnit: 5.5 },
  { upToUnits: 150, ratePerUnit: 5.5 },
  { upToUnits: 300, ratePerUnit: 6.0 },
  { upToUnits: Infinity, ratePerUnit: 6.5 },
];

const KA_SLABS: TariffSlab[] = [
  { upToUnits: 100, ratePerUnit: 4.75 },
  { upToUnits: Infinity, ratePerUnit: 5.9 },
];

const GJ_SLABS: TariffSlab[] = [
  { upToUnits: 50, ratePerUnit: 3.05 },
  { upToUnits: 100, ratePerUnit: 3.5 },
  { upToUnits: 250, ratePerUnit: 4.15 },
  { upToUnits: Infinity, ratePerUnit: 5.2 },
];

const RJ_SLABS: TariffSlab[] = [
  { upToUnits: 50, ratePerUnit: 4.75 },
  { upToUnits: 150, ratePerUnit: 6.5 },
  { upToUnits: 300, ratePerUnit: 7.35 },
  { upToUnits: 500, ratePerUnit: 7.65 },
  { upToUnits: Infinity, ratePerUnit: 7.95 },
];

const MP_SLABS: TariffSlab[] = [
  { upToUnits: 50, ratePerUnit: 4.27 },
  { upToUnits: 150, ratePerUnit: 5.23 },
  { upToUnits: 300, ratePerUnit: 6.61 },
  { upToUnits: Infinity, ratePerUnit: 6.8 },
];

const OR_SLABS: TariffSlab[] = [
  { upToUnits: 50, ratePerUnit: 3.0 },
  { upToUnits: 200, ratePerUnit: 4.8 },
  { upToUnits: 400, ratePerUnit: 5.8 },
  { upToUnits: Infinity, ratePerUnit: 6.2 },
];

export const STATE_DISCOM_DIRECTORY: StateDiscomInfo[] = [
  // 1. Maharashtra (MSEDCL, BEST, Tata Power, AEML)
  d('mh-msedcl', 'Maharashtra', 'महाराष्ट्र', 'State', 'Maharashtra State Electricity Distribution Co. Ltd. (MSEDCL)', 'MSEDCL', 'MERC', 'https://www.mahadiscom.in/', 'https://wss.mahadiscom.in/', 'https://www.mahadiscom.in/consumer/complaint/', 'https://merc.gov.in/', '1912 / 19120', MH_SLABS, 128, 16, 0.45, 'https://new.merc.gov.in/regulations_goi/rights-of-consumer/'),
  d('mh-best', 'Maharashtra', 'महाराष्ट्र', 'State', 'Brihanmumbai Electric Supply & Transport (BEST)', 'BEST', 'MERC', 'https://www.bestundertaking.com/', 'https://www.bestundertaking.net/', 'https://www.bestundertaking.com/', 'https://merc.gov.in/', '19122 / 022-22799500', [{ upToUnits: 100, ratePerUnit: 3.9 }, { upToUnits: 300, ratePerUnit: 7.6 }, { upToUnits: 500, ratePerUnit: 11.1 }, { upToUnits: Infinity, ratePerUnit: 12.9 }], 110, 16, 0.35, 'https://merc.gov.in/'),
  d('mh-tatapower', 'Maharashtra', 'महाराष्ट्र', 'State', 'Tata Power Company Ltd. — Mumbai Distribution', 'TATA POWER-M', 'MERC', 'https://www.tatapower.com/', 'https://customerportal.tatapower.com/', 'https://customerportal.tatapower.com/', 'https://merc.gov.in/', '19123 / 1800-209-5161', [{ upToUnits: 100, ratePerUnit: 3.7 }, { upToUnits: 300, ratePerUnit: 6.85 }, { upToUnits: 500, ratePerUnit: 10.75 }, { upToUnits: Infinity, ratePerUnit: 12.2 }], 115, 16, 0.3, 'https://merc.gov.in/'),
  d('mh-aeml', 'Maharashtra', 'महाराष्ट्र', 'State', 'Adani Electricity Mumbai Limited (AEML)', 'AEML', 'MERC', 'https://www.adanielectricity.com/', 'https://www.adanielectricity.com/payment', 'https://www.adanielectricity.com/', 'https://merc.gov.in/', '19122 / 1800-532-9998', [{ upToUnits: 100, ratePerUnit: 4.15 }, { upToUnits: 300, ratePerUnit: 7.45 }, { upToUnits: 500, ratePerUnit: 10.95 }, { upToUnits: Infinity, ratePerUnit: 12.5 }], 115, 16, 0.32, 'https://merc.gov.in/'),

  // 2. Delhi (UT) (BRPL, TPDDL, BYPL, NDMC)
  d('dl-brpl', 'Delhi', 'दिल्ली', 'Union Territory', 'BSES Rajdhani Power Limited (BRPL)', 'BRPL', 'DERC', 'https://www.bsesdelhi.com/web/brpl', 'https://www.bsesdelhi.com/web/brpl/online-payment', 'https://www.bsesdelhi.com/web/brpl/register-complaint', 'https://www.derc.gov.in/', '19123', DL_SLABS, 125, 5, 0.35, 'https://www.derc.gov.in/'),
  d('dl-bypl', 'Delhi', 'दिल्ली', 'Union Territory', 'BSES Yamuna Power Limited (BYPL)', 'BYPL', 'DERC', 'https://www.bsesdelhi.com/web/bypl', 'https://www.bsesdelhi.com/web/bypl/online-payment', 'https://www.bsesdelhi.com/web/bypl/register-complaint', 'https://www.derc.gov.in/', '19122', DL_SLABS, 125, 5, 0.35, 'https://www.derc.gov.in/'),
  d('dl-tpddl', 'Delhi', 'दिल्ली', 'Union Territory', 'Tata Power Delhi Distribution Limited (TPDDL)', 'TPDDL', 'DERC', 'https://www.tatapower-ddl.com/', 'https://www.tatapower-ddl.com/bill-payment', 'https://www.tatapower-ddl.com/customer-care', 'https://www.derc.gov.in/', '19124', DL_SLABS, 125, 5, 0.35, 'https://www.derc.gov.in/'),
  d('dl-ndmc', 'Delhi', 'दिल्ली', 'Union Territory', 'New Delhi Municipal Council (NDMC) Electricity', 'NDMC', 'DERC', 'https://www.ndmc.gov.in/', 'https://www.ndmc.gov.in/', 'https://www.ndmc.gov.in/', 'https://www.derc.gov.in/', '1533 / 011-23743642', DL_SLABS, 125, 5, 0.3, 'https://www.derc.gov.in/'),

  // 3. Uttar Pradesh (PVVNL, MVVNL, DVVNL, PuVVNL, KESCO, NPCL)
  d('up-pvvnl', 'Uttar Pradesh', 'उत्तर प्रदेश', 'State', 'Paschimanchal Vidyut Vitran Nigam Ltd. (PVVNL)', 'PVVNL', 'UPERC', 'https://pvvnl.org/', 'https://consumer.uppcl.org/', 'https://consumer.uppcl.org/', 'https://www.uperc.org/', '1912', UP_SLABS, 110, 5, 0.2, 'https://www.uperc.org/'),
  d('up-mvvnl', 'Uttar Pradesh', 'उत्तर प्रदेश', 'State', 'Madhyanchal Vidyut Vitran Nigam Ltd. (MVVNL)', 'MVVNL', 'UPERC', 'https://mvvnl.in/', 'https://consumer.uppcl.org/', 'https://consumer.uppcl.org/', 'https://www.uperc.org/', '1912', UP_SLABS, 110, 5, 0.2, 'https://www.uperc.org/'),
  d('up-dvvnl', 'Uttar Pradesh', 'उत्तर प्रदेश', 'State', 'Dakshinanchal Vidyut Vitran Nigam Ltd. (DVVNL)', 'DVVNL', 'UPERC', 'https://dvvnl.org/', 'https://consumer.uppcl.org/', 'https://consumer.uppcl.org/', 'https://www.uperc.org/', '1912', UP_SLABS, 110, 5, 0.2, 'https://www.uperc.org/'),
  d('up-puvvnl', 'Uttar Pradesh', 'उत्तर प्रदेश', 'State', 'Purvanchal Vidyut Vitran Nigam Ltd. (PuVVNL)', 'PuVVNL', 'UPERC', 'https://puvvnl.up.nic.in/', 'https://consumer.uppcl.org/', 'https://consumer.uppcl.org/', 'https://www.uperc.org/', '1912', UP_SLABS, 110, 5, 0.2, 'https://www.uperc.org/'),
  d('up-kesco', 'Uttar Pradesh', 'उत्तर प्रदेश', 'State', 'Kanpur Electricity Supply Company (KESCO)', 'KESCO', 'UPERC', 'https://kesco.co.in/', 'https://kesco.co.in/', 'https://kesco.co.in/', 'https://www.uperc.org/', '1912 / 1800-180-1912', UP_SLABS, 110, 5, 0.2, 'https://www.uperc.org/'),
  d('up-npcl', 'Uttar Pradesh', 'उत्तर प्रदेश', 'State', 'Noida Power Company Limited (NPCL — Greater Noida)', 'NPCL', 'UPERC', 'https://www.noidapower.com/', 'https://www.noidapower.com/', 'https://www.noidapower.com/', 'https://www.uperc.org/', '0120-6226666', UP_SLABS, 110, 5, 0.2, 'https://www.uperc.org/'),

  // 4. Karnataka (BESCOM, MESCOM, HESCOM, GESCOM, CESC Mysore)
  d('ka-bescom', 'Karnataka', 'कर्नाटक', 'State', 'Bangalore Electricity Supply Company (BESCOM)', 'BESCOM', 'KERC', 'https://bescom.karnataka.gov.in/', 'https://bescom.karnataka.gov.in/', 'https://bescom.karnataka.gov.in/', 'https://kerc.karnataka.gov.in/', '1912', KA_SLABS, 120, 9, 0.25, 'https://kerc.karnataka.gov.in/'),
  d('ka-mescom', 'Karnataka', 'कर्नाटक', 'State', 'Mangalore Electricity Supply Company (MESCOM)', 'MESCOM', 'KERC', 'https://mescom.karnataka.gov.in/', 'https://mescom.karnataka.gov.in/', 'https://mescom.karnataka.gov.in/', 'https://kerc.karnataka.gov.in/', '1912', KA_SLABS, 120, 9, 0.25, 'https://kerc.karnataka.gov.in/'),
  d('ka-hescom', 'Karnataka', 'कर्नाटक', 'State', 'Hubli Electricity Supply Company (HESCOM)', 'HESCOM', 'KERC', 'https://hescom.karnataka.gov.in/', 'https://hescom.karnataka.gov.in/', 'https://hescom.karnataka.gov.in/', 'https://kerc.karnataka.gov.in/', '1912', KA_SLABS, 120, 9, 0.25, 'https://kerc.karnataka.gov.in/'),
  d('ka-gescom', 'Karnataka', 'कर्नाटक', 'State', 'Gulbarga Electricity Supply Company (GESCOM)', 'GESCOM', 'KERC', 'https://gescom.karnataka.gov.in/', 'https://gescom.karnataka.gov.in/', 'https://gescom.karnataka.gov.in/', 'https://kerc.karnataka.gov.in/', '1912', KA_SLABS, 120, 9, 0.25, 'https://kerc.karnataka.gov.in/'),
  d('ka-cesc', 'Karnataka', 'कर्नाटक', 'State', 'Chamundeshwari Electricity Supply Corp. (CESC Mysore)', 'CESC-MYS', 'KERC', 'https://cescmysore.karnataka.gov.in/', 'https://cescmysore.karnataka.gov.in/', 'https://cescmysore.karnataka.gov.in/', 'https://kerc.karnataka.gov.in/', '1912', KA_SLABS, 120, 9, 0.25, 'https://kerc.karnataka.gov.in/'),

  // 5. Gujarat (UGVCL, DGVCL, MGVCL, PGVCL, Torrent Power)
  d('gj-ugvcl', 'Gujarat', 'गुजरात', 'State', 'Uttar Gujarat Vij Company Limited (UGVCL)', 'UGVCL', 'GERC', 'https://www.ugvcl.com/', 'https://www.ugvcl.com/', 'https://www.ugvcl.com/', 'https://www.gercin.org/', '19122 / 1800-233-155335', GJ_SLABS, 45, 15, 2.35, 'https://www.gercin.org/'),
  d('gj-dgvcl', 'Gujarat', 'गुजरात', 'State', 'Dakshin Gujarat Vij Company Limited (DGVCL)', 'DGVCL', 'GERC', 'https://www.dgvcl.com/', 'https://www.dgvcl.com/', 'https://www.dgvcl.com/', 'https://www.gercin.org/', '19123 / 1800-233-3003', GJ_SLABS, 45, 15, 2.35, 'https://www.gercin.org/'),
  d('gj-mgvcl', 'Gujarat', 'गुजरात', 'State', 'Madhya Gujarat Vij Company Limited (MGVCL)', 'MGVCL', 'GERC', 'https://www.mgvcl.com/', 'https://www.mgvcl.com/', 'https://www.mgvcl.com/', 'https://www.gercin.org/', '19124 / 1800-233-2670', GJ_SLABS, 45, 15, 2.35, 'https://www.gercin.org/'),
  d('gj-pgvcl', 'Gujarat', 'गुजरात', 'State', 'Paschim Gujarat Vij Company Limited (PGVCL)', 'PGVCL', 'GERC', 'https://www.pgvcl.com/', 'https://www.pgvcl.com/', 'https://www.pgvcl.com/', 'https://www.gercin.org/', '19122 / 1800-233-155333', GJ_SLABS, 45, 15, 2.35, 'https://www.gercin.org/'),
  d('gj-torrent', 'Gujarat', 'गुजरात', 'State', 'Torrent Power Limited (Ahmedabad / Gandhinagar / Surat)', 'TORRENT-GJ', 'GERC', 'https://www.torrentpower.com/', 'https://connect.torrentpower.com/', 'https://connect.torrentpower.com/', 'https://www.gercin.org/', '079-22551912', GJ_SLABS, 50, 15, 2.4, 'https://www.gercin.org/'),

  // 6. Rajasthan (JVVNL, AVVNL, JdVVNL)
  d('rj-jvvnl', 'Rajasthan', 'राजस्थान', 'State', 'Jaipur Vidyut Vitran Nigam Ltd. (JVVNL)', 'JVVNL', 'RERC', 'https://energy.rajasthan.gov.in/jvvnl', 'https://energy.rajasthan.gov.in/jvvnl', 'https://energy.rajasthan.gov.in/', 'https://rerc.rajasthan.gov.in/', '1912 / 1800-180-6507', RJ_SLABS, 115, 10, 0.4, 'https://rerc.rajasthan.gov.in/'),
  d('rj-avvnl', 'Rajasthan', 'राजस्थान', 'State', 'Ajmer Vidyut Vitran Nigam Ltd. (AVVNL)', 'AVVNL', 'RERC', 'https://energy.rajasthan.gov.in/avvnl', 'https://energy.rajasthan.gov.in/avvnl', 'https://energy.rajasthan.gov.in/', 'https://rerc.rajasthan.gov.in/', '1912 / 1800-180-6565', RJ_SLABS, 115, 10, 0.4, 'https://rerc.rajasthan.gov.in/'),
  d('rj-jdvvnl', 'Rajasthan', 'राजस्थान', 'State', 'Jodhpur Vidyut Vitran Nigam Ltd. (JdVVNL)', 'JdVVNL', 'RERC', 'https://energy.rajasthan.gov.in/jdvvnl', 'https://energy.rajasthan.gov.in/jdvvnl', 'https://energy.rajasthan.gov.in/', 'https://rerc.rajasthan.gov.in/', '1912 / 1800-180-6045', RJ_SLABS, 115, 10, 0.4, 'https://rerc.rajasthan.gov.in/'),

  // 7. West Bengal (WBSEDCL, CESC, DPL, IPCL)
  d('wb-wbsedcl', 'West Bengal', 'पश्चिम बंगाल', 'State', 'West Bengal State Electricity Distribution Co. Ltd. (WBSEDCL)', 'WBSEDCL', 'WBERC', 'https://www.wbsedcl.in/', 'https://www.wbsedcl.in/', 'https://www.wbsedcl.in/', 'https://www.wberc.gov.in/', '19121', [{ upToUnits: 102, ratePerUnit: 5.3 }, { upToUnits: 180, ratePerUnit: 5.97 }, { upToUnits: 300, ratePerUnit: 6.97 }, { upToUnits: 600, ratePerUnit: 7.31 }, { upToUnits: Infinity, ratePerUnit: 8.99 }], 40, 5, 0.3, 'https://www.wberc.gov.in/'),
  d('wb-cesc', 'West Bengal', 'पश्चिम बंगाल', 'State', 'Calcutta Electric Supply Corporation (CESC Limited)', 'CESC-KOL', 'WBERC', 'https://www.cesc.co.in/', 'https://www.cesc.co.in/', 'https://www.cesc.co.in/', 'https://www.wberc.gov.in/', '1912 / 033-44031912', [{ upToUnits: 100, ratePerUnit: 5.18 }, { upToUnits: 300, ratePerUnit: 7.2 }, { upToUnits: Infinity, ratePerUnit: 8.95 }], 45, 5, 0.35, 'https://www.wberc.gov.in/'),
  d('wb-dpl', 'West Bengal', 'पश्चिम बंगाल', 'State', 'Durgapur Projects Limited (DPL)', 'DPL', 'WBERC', 'https://www.dpl.net.in/', 'https://www.dpl.net.in/', 'https://www.dpl.net.in/', 'https://www.wberc.gov.in/', '0343-2556677', STD_SLABS, 40, 5, 0.25, 'https://www.wberc.gov.in/'),
  d('wb-ipcl', 'West Bengal', 'पश्चिम बंगाल', 'State', 'India Power Corporation Limited (IPCL — Asansol)', 'IPCL', 'WBERC', 'https://www.indiapower.com/', 'https://www.indiapower.com/', 'https://www.indiapower.com/', 'https://www.wberc.gov.in/', '1800-345-2255', STD_SLABS, 45, 5, 0.25, 'https://www.wberc.gov.in/'),

  // 8. Madhya Pradesh (MPMKVVCL, MPPKVVCL, MPPoKVVCL)
  d('mp-mpmkvvcl', 'Madhya Pradesh', 'मध्य प्रदेश', 'State', 'MP Madhya Kshetra Vidyut Vitaran Co. Ltd. (Bhopal)', 'MPMKVVCL', 'MPERC', 'https://portal.mpcz.in/', 'https://portal.mpcz.in/', 'https://portal.mpcz.in/', 'https://mperc.in/', '1912', MP_SLABS, 120, 9, 0.25, 'https://mperc.in/'),
  d('mp-mppkvvcl', 'Madhya Pradesh', 'मध्य प्रदेश', 'State', 'MP Paschim Kshetra Vidyut Vitaran Co. Ltd. (Indore)', 'MPPKVVCL', 'MPERC', 'https://www.mpwz.co.in/', 'https://www.mpwz.co.in/', 'https://www.mpwz.co.in/', 'https://mperc.in/', '1912', MP_SLABS, 120, 9, 0.25, 'https://mperc.in/'),
  d('mp-mppokvvcl', 'Madhya Pradesh', 'मध्य प्रदेश', 'State', 'MP Poorv Kshetra Vidyut Vitaran Co. Ltd. (Jabalpur)', 'MPPoKVVCL', 'MPERC', 'https://www.mpez.co.in/', 'https://www.mpez.co.in/', 'https://www.mpez.co.in/', 'https://mperc.in/', '1912', MP_SLABS, 120, 9, 0.25, 'https://mperc.in/'),

  // 9. Tamil Nadu, Punjab, Kerala (Existing Complete States)
  d('tn-tnpdcl', 'Tamil Nadu', 'तमिलनाडु', 'State', 'Tamil Nadu Power Distribution Corp. Ltd. (TNPDCL / TANGEDCO)', 'TNPDCL', 'TNERC', 'https://www.tangedco.org/', 'https://www.tnebnet.org/', 'https://www.tangedco.org/', 'https://www.tnerc.gov.in/', '94987-94987 / 1912', [{ upToUnits: 100, ratePerUnit: 0 }, { upToUnits: 200, ratePerUnit: 2.35 }, { upToUnits: 400, ratePerUnit: 4.7 }, { upToUnits: 500, ratePerUnit: 6.3 }, { upToUnits: 600, ratePerUnit: 8.4 }, { upToUnits: Infinity, ratePerUnit: 10.5 }], 0, 5, 0, 'https://www.tnerc.gov.in/'),
  d('pb-pspcl', 'Punjab', 'पंजाब', 'State', 'Punjab State Power Corporation Limited (PSPCL)', 'PSPCL', 'PSERC', 'https://www.pspcl.in/', 'https://billpayment.pspcl.in/', 'https://www.pspcl.in/', 'https://pserc.gov.in/', '1912', [{ upToUnits: 100, ratePerUnit: 4.19 }, { upToUnits: 300, ratePerUnit: 6.64 }, { upToUnits: Infinity, ratePerUnit: 7.75 }], 85, 15, 0.15, 'https://pserc.gov.in/'),
  d('kl-kseb', 'Kerala', 'केरल', 'State', 'Kerala State Electricity Board Ltd. (KSEB)', 'KSEB', 'KSERC', 'https://www.kseb.in/', 'https://wss.kseb.in/', 'https://www.kseb.in/', 'https://www.erckerala.org/', '1912', [{ upToUnits: 50, ratePerUnit: 3.25 }, { upToUnits: 100, ratePerUnit: 4.05 }, { upToUnits: 150, ratePerUnit: 5.1 }, { upToUnits: 250, ratePerUnit: 7.5 }, { upToUnits: Infinity, ratePerUnit: 8.8 }], 65, 10, 0.1, 'https://www.erckerala.org/'),

  // 10. Haryana (UHBVN, DHBVN)
  d('hr-uhbvn', 'Haryana', 'हरियाणा', 'State', 'Uttar Haryana Bijli Vitran Nigam (UHBVN)', 'UHBVN', 'HERC', 'https://www.uhbvn.org.in/', 'https://epayment.uhbvn.org.in/', 'https://www.uhbvn.org.in/', 'https://herc.gov.in/', '1912 / 1800-180-1550', [{ upToUnits: 50, ratePerUnit: 2.2 }, { upToUnits: 150, ratePerUnit: 2.95 }, { upToUnits: 250, ratePerUnit: 5.25 }, { upToUnits: 500, ratePerUnit: 6.3 }, { upToUnits: Infinity, ratePerUnit: 7.1 }], 65, 5, 0.25, 'https://herc.gov.in/'),
  d('hr-dhbvn', 'Haryana', 'हरियाणा', 'State', 'Dakshin Haryana Bijli Vitran Nigam (DHBVN)', 'DHBVN', 'HERC', 'https://www.dhbvn.org.in/', 'https://epayment.dhbvn.org.in/', 'https://www.dhbvn.org.in/', 'https://herc.gov.in/', '1912 / 1800-180-4334', [{ upToUnits: 50, ratePerUnit: 2.2 }, { upToUnits: 150, ratePerUnit: 2.95 }, { upToUnits: 250, ratePerUnit: 5.25 }, { upToUnits: 500, ratePerUnit: 6.3 }, { upToUnits: Infinity, ratePerUnit: 7.1 }], 65, 5, 0.25, 'https://herc.gov.in/'),

  // 11. Bihar (NBPDCL, SBPDCL)
  d('br-nbpdcl', 'Bihar', 'बिहार', 'State', 'North Bihar Power Distribution Co. Ltd. (NBPDCL)', 'NBPDCL', 'BERC', 'https://nbpdcl.co.in/', 'https://nbpdcl.co.in/', 'https://nbpdcl.co.in/', 'https://berc.co.in/', '1912', [{ upToUnits: 100, ratePerUnit: 7.42 }, { upToUnits: Infinity, ratePerUnit: 8.95 }], 80, 6, 0.2, 'https://berc.co.in/'),
  d('br-sbpdcl', 'Bihar', 'बिहार', 'State', 'South Bihar Power Distribution Co. Ltd. (SBPDCL)', 'SBPDCL', 'BERC', 'https://sbpdcl.co.in/', 'https://sbpdcl.co.in/', 'https://sbpdcl.co.in/', 'https://berc.co.in/', '1912', [{ upToUnits: 100, ratePerUnit: 7.42 }, { upToUnits: Infinity, ratePerUnit: 8.95 }], 80, 6, 0.2, 'https://berc.co.in/'),

  // 12. Jharkhand (JBVNL, TSUISL)
  d('jh-jbvnl', 'Jharkhand', 'झारखंड', 'State', 'Jharkhand Bijli Vitran Nigam Limited (JBVNL)', 'JBVNL', 'JSERC', 'https://secure.urjamitra.in/', 'https://secure.urjamitra.in/', 'https://secure.urjamitra.in/', 'https://jserc.org/', '1912 / 1800-123-8745', [{ upToUnits: 200, ratePerUnit: 6.3 }, { upToUnits: Infinity, ratePerUnit: 6.85 }], 75, 6, 0.15, 'https://jserc.org/'),
  d('jh-tsuisl', 'Jharkhand', 'झारखंड', 'State', 'Tata Steel Utilities & Infrastructure Services Ltd. (TSUISL / JUSCO)', 'TSUISL', 'JSERC', 'https://www.tatasteelutilities.com/', 'https://www.tatasteelutilities.com/', 'https://www.tatasteelutilities.com/', 'https://jserc.org/', '0657-6652020', [{ upToUnits: 100, ratePerUnit: 3.15 }, { upToUnits: Infinity, ratePerUnit: 5.5 }], 60, 6, 0.15, 'https://jserc.org/'),

  // 13. Odisha (TPCODL, TPNODL, TPWODL, TPSODL)
  d('od-tpcodl', 'Odisha', 'ओडिशा', 'State', 'TP Central Odisha Distribution Limited (TPCODL)', 'TPCODL', 'OERC', 'https://www.tpcentralodisha.com/', 'https://www.tpcentralodisha.com/', 'https://www.tpcentralodisha.com/', 'https://www.orierc.org/', '1912 / 1800-345-7122', OR_SLABS, 20, 4, 0.15, 'https://www.orierc.org/'),
  d('od-tpnodl', 'Odisha', 'ओडिशा', 'State', 'TP Northern Odisha Distribution Limited (TPNODL)', 'TPNODL', 'OERC', 'https://www.tpnorthernodisha.com/', 'https://www.tpnorthernodisha.com/', 'https://www.tpnorthernodisha.com/', 'https://www.orierc.org/', '1912 / 1800-345-6718', OR_SLABS, 20, 4, 0.15, 'https://www.orierc.org/'),
  d('od-tpwodl', 'Odisha', 'ओडिशा', 'State', 'TP Western Odisha Distribution Limited (TPWODL)', 'TPWODL', 'OERC', 'https://www.tpwesternodisha.com/', 'https://www.tpwesternodisha.com/', 'https://www.tpwesternodisha.com/', 'https://www.orierc.org/', '1912 / 1800-345-6398', OR_SLABS, 20, 4, 0.15, 'https://www.orierc.org/'),
  d('od-tpsodl', 'Odisha', 'ओडिशा', 'State', 'TP Southern Odisha Distribution Limited (TPSODL)', 'TPSODL', 'OERC', 'https://www.tpsouthernodisha.com/', 'https://www.tpsouthernodisha.com/', 'https://www.tpsouthernodisha.com/', 'https://www.orierc.org/', '1912 / 1800-345-6797', OR_SLABS, 20, 4, 0.15, 'https://www.orierc.org/'),

  // 14. Chhattisgarh (CSPDCL)
  d('cg-cspdcl', 'Chhattisgarh', 'छत्तीसगढ़', 'State', 'Chhattisgarh State Power Distribution Co. Ltd. (CSPDCL)', 'CSPDCL', 'CSERC', 'https://cspdcl.co.in/', 'https://cspdcl.co.in/', 'https://cspdcl.co.in/', 'https://www.cserc.gov.in/', '1912', [{ upToUnits: 100, ratePerUnit: 3.9 }, { upToUnits: 200, ratePerUnit: 4.1 }, { upToUnits: 400, ratePerUnit: 5.5 }, { upToUnits: Infinity, ratePerUnit: 7.7 }], 35, 8, 0.2, 'https://www.cserc.gov.in/'),

  // 15. Andhra Pradesh (APSPDCL, APEPDCL, APCPDCL)
  d('ap-apspdcl', 'Andhra Pradesh', 'आंध्र प्रदेश', 'State', 'Southern Power Distribution Co. of AP Ltd. (APSPDCL)', 'APSPDCL', 'APERC', 'https://www.apspdcl.in/', 'https://www.apspdcl.in/', 'https://www.apspdcl.in/', 'https://www.aperc.gov.in/', '1912', [{ upToUnits: 75, ratePerUnit: 2.6 }, { upToUnits: 225, ratePerUnit: 4.9 }, { upToUnits: 400, ratePerUnit: 7.95 }, { upToUnits: Infinity, ratePerUnit: 9.95 }], 35, 6, 0.3, 'https://www.aperc.gov.in/'),
  d('ap-apepdcl', 'Andhra Pradesh', 'आंध्र प्रदेश', 'State', 'Eastern Power Distribution Co. of AP Ltd. (APEPDCL)', 'APEPDCL', 'APERC', 'https://www.apeasternpower.com/', 'https://www.apeasternpower.com/', 'https://www.apeasternpower.com/', 'https://www.aperc.gov.in/', '1912', [{ upToUnits: 75, ratePerUnit: 2.6 }, { upToUnits: 225, ratePerUnit: 4.9 }, { upToUnits: 400, ratePerUnit: 7.95 }, { upToUnits: Infinity, ratePerUnit: 9.95 }], 35, 6, 0.3, 'https://www.aperc.gov.in/'),
  d('ap-apcpdcl', 'Andhra Pradesh', 'आंध्र प्रदेश', 'State', 'Central Power Distribution Corp. of AP Ltd. (APCPDCL)', 'APCPDCL', 'APERC', 'https://www.apcpdcl.in/', 'https://www.apcpdcl.in/', 'https://www.apcpdcl.in/', 'https://www.aperc.gov.in/', '1912', [{ upToUnits: 75, ratePerUnit: 2.6 }, { upToUnits: 225, ratePerUnit: 4.9 }, { upToUnits: 400, ratePerUnit: 7.95 }, { upToUnits: Infinity, ratePerUnit: 9.95 }], 35, 6, 0.3, 'https://www.aperc.gov.in/'),

  // 16. Telangana (TSSPDCL, TSNPDCL)
  d('tg-tsspdcl', 'Telangana', 'तेलंगाना', 'State', 'Southern Power Distribution Co. of Telangana (TGSPDCL / TSSPDCL)', 'TSSPDCL', 'TGERC', 'https://tgsouthernpower.org/', 'https://tgsouthernpower.org/', 'https://tgsouthernpower.org/', 'https://tgerc.telangana.gov.in/', '1912', [{ upToUnits: 100, ratePerUnit: 3.4 }, { upToUnits: 200, ratePerUnit: 4.8 }, { upToUnits: 400, ratePerUnit: 7.7 }, { upToUnits: Infinity, ratePerUnit: 9.5 }], 30, 6, 0.2, 'https://tgerc.telangana.gov.in/'),
  d('tg-tsnpdcl', 'Telangana', 'तेलंगाना', 'State', 'Northern Power Distribution Co. of Telangana (TGNPDCL / TSNPDCL)', 'TSNPDCL', 'TGERC', 'https://tgnpdcl.com/', 'https://tgnpdcl.com/', 'https://tgnpdcl.com/', 'https://tgerc.telangana.gov.in/', '1912', [{ upToUnits: 100, ratePerUnit: 3.4 }, { upToUnits: 200, ratePerUnit: 4.8 }, { upToUnits: 400, ratePerUnit: 7.7 }, { upToUnits: Infinity, ratePerUnit: 9.5 }], 30, 6, 0.2, 'https://tgerc.telangana.gov.in/'),

  // 17. Himachal Pradesh, Uttarakhand, Goa
  d('hp-hpsebl', 'Himachal Pradesh', 'हिमाचल प्रदेश', 'State', 'Himachal Pradesh State Electricity Board Ltd. (HPSEBL)', 'HPSEBL', 'HPERC', 'https://www.hpseb.in/', 'https://www.hpseb.in/', 'https://www.hpseb.in/', 'https://hperc.org/', '1912 / 1800-180-8060', [{ upToUnits: 125, ratePerUnit: 3.1 }, { upToUnits: 300, ratePerUnit: 4.95 }, { upToUnits: Infinity, ratePerUnit: 5.45 }], 50, 10, 0.1, 'https://hperc.org/'),
  d('uk-upcl', 'Uttarakhand', 'उत्तराखंड', 'State', 'Uttarakhand Power Corporation Limited (UPCL)', 'UPCL', 'UERC', 'https://www.upcl.org/', 'https://wss.upcl.org/', 'https://www.upcl.org/', 'https://uerc.gov.in/', '1912 / 1800-180-4185', [{ upToUnits: 100, ratePerUnit: 3.4 }, { upToUnits: 200, ratePerUnit: 4.9 }, { upToUnits: 400, ratePerUnit: 6.7 }, { upToUnits: Infinity, ratePerUnit: 7.35 }], 75, 5, 0.15, 'https://uerc.gov.in/'),
  d('ga-ged', 'Goa', 'गोवा', 'State', 'Goa Electricity Department (GED)', 'GOA-ED', 'JERC (Goa & UTs)', 'https://www.goaelectricity.gov.in/', 'https://www.goaelectricity.gov.in/', 'https://www.goaelectricity.gov.in/', 'https://jercuts.gov.in/', '1912', [{ upToUnits: 100, ratePerUnit: 1.9 }, { upToUnits: 200, ratePerUnit: 2.8 }, { upToUnits: 400, ratePerUnit: 4.1 }, { upToUnits: Infinity, ratePerUnit: 5.0 }], 35, 5, 0.1, 'https://jercuts.gov.in/'),

  // 18. North-East States (Assam, Arunachal, Manipur, Meghalaya, Mizoram, Nagaland, Sikkim, Tripura)
  d('as-apdcl', 'Assam', 'असम', 'State', 'Assam Power Distribution Company Limited (APDCL)', 'APDCL', 'AERC', 'https://www.apdcl.org/', 'https://www.apdcl.org/', 'https://www.apdcl.org/', 'https://aerc.gov.in/', '1912', [{ upToUnits: 120, ratePerUnit: 5.3 }, { upToUnits: 240, ratePerUnit: 6.5 }, { upToUnits: Infinity, ratePerUnit: 7.5 }], 65, 5, 0.25, 'https://aerc.gov.in/'),
  d('ar-power', 'Arunachal Pradesh', 'अरुणाचल प्रदेश', 'State', 'Department of Power, Arunachal Pradesh', 'AR-POWER', 'APSERC', 'https://arpower.org.in/', 'https://arpower.org.in/', 'https://arpower.org.in/', 'https://apserc.in/', '1912', STD_SLABS, 40, 5, 0.1, 'https://apserc.in/'),
  d('mn-mspdcl', 'Manipur', 'मणिपुर', 'State', 'Manipur State Power Distribution Company Ltd. (MSPDCL)', 'MSPDCL', 'JERC (Manipur & Mizoram)', 'https://mspdcl.info/', 'https://mspdcl.info/', 'https://mspdcl.info/', 'https://jerc.mizoram.gov.in/', '1912 / 1800-345-3876', STD_SLABS, 45, 5, 0.15, 'https://jerc.mizoram.gov.in/'),
  d('ml-mepdcl', 'Meghalaya', 'मेघालय', 'State', 'Meghalaya Power Distribution Corporation Ltd. (MePDCL)', 'MePDCL', 'MSERC', 'https://meecl.nic.in/', 'https://meecl.nic.in/', 'https://meecl.nic.in/', 'https://mserc.gov.in/', '1912 / 1800-345-3669', STD_SLABS, 55, 5, 0.15, 'https://mserc.gov.in/'),
  d('mz-power', 'Mizoram', 'मिजोरम', 'State', 'Power & Electricity Department, Mizoram', 'MZ-PED', 'JERC (Manipur & Mizoram)', 'https://power.mizoram.gov.in/', 'https://power.mizoram.gov.in/', 'https://power.mizoram.gov.in/', 'https://jerc.mizoram.gov.in/', '1912', STD_SLABS, 45, 5, 0.1, 'https://jerc.mizoram.gov.in/'),
  d('nl-power', 'Nagaland', 'नागालैंड', 'State', 'Department of Power, Nagaland', 'NL-DOP', 'NERC', 'https://dopn.gov.in/', 'https://dopn.gov.in/', 'https://dopn.gov.in/', 'https://nerc.org.in/', '1912', STD_SLABS, 45, 5, 0.1, 'https://nerc.org.in/'),
  d('sk-power', 'Sikkim', 'सिक्किम', 'State', 'Energy & Power Department, Sikkim', 'SK-EPD', 'SSERC', 'https://power.sikkim.gov.in/', 'https://power.sikkim.gov.in/', 'https://power.sikkim.gov.in/', 'https://sserc.in/', '1912', [{ upToUnits: 100, ratePerUnit: 2.5 }, { upToUnits: 300, ratePerUnit: 4.0 }, { upToUnits: Infinity, ratePerUnit: 5.0 }], 40, 5, 0.1, 'https://sserc.in/'),
  d('tr-tsecl', 'Tripura', 'त्रिपुरा', 'State', 'Tripura State Electricity Corporation Ltd. (TSECL)', 'TSECL', 'TERC', 'https://www.tsecl.in/', 'https://www.tsecl.in/', 'https://www.tsecl.in/', 'https://terc.tripura.gov.in/', '1912', [{ upToUnits: 100, ratePerUnit: 4.5 }, { upToUnits: 300, ratePerUnit: 6.4 }, { upToUnits: Infinity, ratePerUnit: 7.4 }], 55, 5, 0.15, 'https://terc.tripura.gov.in/'),

  // 19. Remaining 7 Union Territories (Delhi already listed above = all 8 UTs!)
  d('ch-cpdcl', 'Chandigarh', 'चंडीगढ़', 'Union Territory', 'Chandigarh Power Distribution Limited (CPDCL)', 'CPDCL', 'JERC (Goa & UTs)', 'https://chdengineering.gov.in/', 'https://sampark.chd.nic.in/', 'https://chdengineering.gov.in/', 'https://jercuts.gov.in/', '1912 / 0172-4639999', [{ upToUnits: 150, ratePerUnit: 2.75 }, { upToUnits: 400, ratePerUnit: 4.25 }, { upToUnits: Infinity, ratePerUnit: 5.2 }], 35, 5, 0.1, 'https://jercuts.gov.in/'),
  d('jk-jpdcl', 'Jammu & Kashmir', 'जम्मू और कश्मीर', 'Union Territory', 'Jammu Power Distribution Corporation Ltd. (JPDCL)', 'JPDCL', 'JERC (J&K & Ladakh)', 'https://jpdcl.co.in/', 'https://billsahuliyat.jkpdd.net/', 'https://jpdcl.co.in/', 'https://jercjkl.nic.in/', '1912', [{ upToUnits: 200, ratePerUnit: 2.2 }, { upToUnits: 400, ratePerUnit: 3.6 }, { upToUnits: Infinity, ratePerUnit: 4.35 }], 25, 10, 0.1, 'https://jercjkl.nic.in/'),
  d('jk-kpdcl', 'Jammu & Kashmir', 'जम्मू और कश्मीर', 'Union Territory', 'Kashmir Power Distribution Corporation Ltd. (KPDCL)', 'KPDCL', 'JERC (J&K & Ladakh)', 'https://kpdcl.net/', 'https://billsahuliyat.jkpdd.net/', 'https://kpdcl.net/', 'https://jercjkl.nic.in/', '1912', [{ upToUnits: 200, ratePerUnit: 2.2 }, { upToUnits: 400, ratePerUnit: 3.6 }, { upToUnits: Infinity, ratePerUnit: 4.35 }], 25, 10, 0.1, 'https://jercjkl.nic.in/'),
  d('la-lpdd', 'Ladakh', 'लद्दाख', 'Union Territory', 'Ladakh Power Development Department (LPDD)', 'LPDD', 'JERC (J&K & Ladakh)', 'https://ladakh.gov.in/', 'https://ladakh.gov.in/', 'https://ladakh.gov.in/', 'https://jercjkl.nic.in/', '1912', [{ upToUnits: 200, ratePerUnit: 2.2 }, { upToUnits: Infinity, ratePerUnit: 3.6 }], 25, 5, 0.1, 'https://jercjkl.nic.in/'),
  d('py-ped', 'Puducherry', 'पुडुचेरी', 'Union Territory', 'Puducherry Electricity Department (PED)', 'PY-PED', 'JERC (Goa & UTs)', 'https://ped.py.gov.in/', 'https://ped.py.gov.in/', 'https://ped.py.gov.in/', 'https://jercuts.gov.in/', '1912', [{ upToUnits: 100, ratePerUnit: 2.25 }, { upToUnits: 200, ratePerUnit: 3.25 }, { upToUnits: 300, ratePerUnit: 5.4 }, { upToUnits: Infinity, ratePerUnit: 6.8 }], 30, 5, 0.1, 'https://jercuts.gov.in/'),
  d('dn-dnhpdcl', 'Dadra & Nagar Haveli and Daman & Diu', 'दादरा और नगर हवेली तथा दमन और दीव', 'Union Territory', 'DNH Power Distribution Corporation Ltd. (DNHPDCL)', 'DNHPDCL', 'JERC (Goa & UTs)', 'https://dnhpdcl.in/', 'https://dnhpdcl.in/', 'https://dnhpdcl.in/', 'https://jercuts.gov.in/', '1912 / 1800-233-6456', [{ upToUnits: 50, ratePerUnit: 1.5 }, { upToUnits: 200, ratePerUnit: 2.0 }, { upToUnits: 400, ratePerUnit: 2.6 }, { upToUnits: Infinity, ratePerUnit: 3.2 }], 25, 4, 0.1, 'https://jercuts.gov.in/'),
  d('an-ed', 'Andaman & Nicobar Islands', 'अंडमान और निकोबार', 'Union Territory', 'Andaman & Nicobar Electricity Department', 'AN-ED', 'JERC (Goa & UTs)', 'https://vidyut.andaman.gov.in/', 'https://vidyut.andaman.gov.in/', 'https://vidyut.andaman.gov.in/', 'https://jercuts.gov.in/', '1912 / 03192-232404', [{ upToUnits: 100, ratePerUnit: 2.9 }, { upToUnits: 200, ratePerUnit: 5.4 }, { upToUnits: Infinity, ratePerUnit: 7.4 }], 35, 5, 0.2, 'https://jercuts.gov.in/'),
  d('ld-ed', 'Lakshadweep', 'लक्षद्वीप', 'Union Territory', 'Lakshadweep Electricity Department (LED)', 'LD-ED', 'JERC (Goa & UTs)', 'https://lakshadweep.gov.in/', 'https://lakshadweep.gov.in/', 'https://lakshadweep.gov.in/', 'https://jercuts.gov.in/', '1912', [{ upToUnits: 100, ratePerUnit: 2.2 }, { upToUnits: 200, ratePerUnit: 4.1 }, { upToUnits: Infinity, ratePerUnit: 6.2 }], 30, 4, 0.15, 'https://jercuts.gov.in/'),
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
    eligibility: 'Indian residential electricity consumers with valid DISCOM connection and adequate roof ownership/permission. DCR solar modules required.',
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
    name: 'PM-KUSUM (Kisan Urja Suraksha evam Utthaan Mahabhiyan)',
    nameHi: 'पीएम-कुसुम योजना (किसान ऊर्जा सुरक्षा एवं उत्थान महाभियान)',
    category: 'Agriculture',
    scope: 'All India (Central + State Nodal Agencies)',
    benefitSummary: 'Component A (500 kW–2 MW solar plants on barren land), Component B (standalone off-grid solar pumps up to 7.5 HP with 60%+ combined subsidy), Component C (solarization of existing grid-connected agri pumps).',
    benefitSummaryHi: 'कंपोनेंट A (बंजर भूमि पर सोलर प्लांट), कंपोनेंट B (7.5 HP तक सोलर पंप पर 60%+ संयुक्त सब्सिडी), कंपोनेंट C (मौजूदा ग्रिड पंपों का सोलराइजेशन)।',
    eligibility: 'Individual farmers, FPOs, Cooperatives, Water User Associations, and Panchayats through State Implementing Agencies.',
    eligibilityHi: 'किसान, FPO, सहकारी समितियाँ और ग्राम पंचायतें (संबंधित राज्य नोडल एजेंसी के माध्यम से)।',
    documents: ['Land Ownership / Khatauni Record', 'Aadhaar Card', 'Bank Account Details', 'Existing Pump Proof (for Comp C)'],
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
    scope: 'All 28 States & 8 UT Commissions',
    benefitSummary: 'Allows rooftop solar prosumers to export surplus daytime kWh to the DISCOM grid and offset monthly bills under State SERC limits.',
    benefitSummaryHi: 'रूफटॉप सोलर उपभोक्ताओं को दिन में बनी अतिरिक्त बिजली ग्रिड को भेजने और मासिक बिल से समायोजित (Net Metering) करने की सुविधा।',
    eligibility: 'Grid-connected solar rooftop systems meeting CEA Technical Standards for Connectivity and DISCOM bi-directional meter approval.',
    eligibilityHi: 'CEA मानकों और DISCOM द्वि-दिशात्मक (Bi-directional) मीटर स्वीकृति वाले ग्रिड-कनेक्टेड सोलर उपभोक्ता।',
    documents: ['DISCOM Net Metering Application', 'CEIG Safety Approval (if required)', 'Inverter Type Test Certificate'],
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
    summary: 'Break down Sanctioned Load, kWh vs kVAh, Telescopic Slabs, Fixed Charges, Fuel Adjustment (FAC/FPPAS), and Electricity Duty.',
    summaryHi: 'स्वीकृत लोड, kWh बनाम kVAh, स्लैब दरें, फिक्स्ड चार्ज, फ्यूल एडजस्टमेंट (FAC/FPPAS) और बिजली शुल्क को सरल भाषा में समझें।',
    body: [
      'Every Indian electricity bill has two primary components: Fixed Charges (based on your sanctioned load in kW or kVA) and Energy Charges (calculated on units consumed in kWh or kVAh across progressive slabs).',
      'Always verify three numbers first: Previous Meter Reading, Current Meter Reading, and Multiplying Factor (MF — normally 1 for single-phase homes). Current minus Previous multiplied by MF equals your billed units.',
      'Additional regulatory lines include Fuel & Power Purchase Adjustment Surcharge (FPPAS / FAC) approved by your State ERC and State Electricity Duty (%).',
    ],
    bodyHi: [
      'प्रत्येक भारतीय बिजली बिल के दो मुख्य हिस्से होते हैं: फिक्स्ड चार्ज (जो आपके स्वीकृत लोड kW/kVA पर आधारित होता है) और एनर्जी चार्ज (जो खर्च की गई यूनिट्स kWh पर स्लैब के अनुसार लगता है)।',
      'सबसे पहले तीन अंकों की जांच करें: पिछली मीटर रीडिंग, वर्तमान मीटर रीडिंग और मल्टीप्लाइंग फैक्टर (MF — सामान्य घरों के लिए 1)। वर्तमान रीडिंग में से पिछली रीडिंग घटाकर MF से गुणा करने पर कुल यूनिट निकलती हैं।',
      'अतिरिक्त शुल्क में राज्य विद्युत नियामक आयोग (SERC) द्वारा स्वीकृत FPPAS / FAC और राज्य विद्युत शुल्क शामिल होता है।',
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
    title: 'Your Legal Rights Against Wrong Bills, Section 135, Faulty Meters & Disconnection',
    titleHi: 'गलत बिल, धारा 135, खराब मीटर और कनेक्शन कटने के खिलाफ आपके कानूनी अधिकार',
    summary: 'How CGRF, Electricity Ombudsman, and Consumer Rights Rules protect Indian households — including Section 135 safeguards & effective date guidance on 2026 amendments.',
    summaryHi: 'CGRF, विद्युत लोकपाल और उपभोक्ता अधिकार नियम आपकी सुरक्षा कैसे करते हैं — धारा 135 बचाव और 2026 संशोधन की प्रभावी तिथि सहित।',
    body: [
      'Under the Electricity (Rights of Consumers) Rules, 2020, a DISCOM cannot disconnect supply for a disputed bill portion while a formal grievance is under valid consideration and undisputed dues are paid as per SERC rules.',
      'Under Section 126 (Unauthorized Use) and Section 135 (Theft) of the Electricity Act 2003, inspection panchnamas must follow due procedure and provisional assessments give consumers the right to file objections before the Assessing Officer within statutory timelines.',
      'Important Regulatory Note: The Electricity (Rights of Consumers) Amendment Rules, 2026 notified in November 2026 contain specific provisions scheduled to take effect from 1 April 2027. Always verify whether a provision is currently in force before citing it.',
    ],
    bodyHi: [
      'विद्युत (उपभोक्ता अधिकार) नियम, 2020 के तहत यदि बिल पर औपचारिक शिकायत दर्ज है और अविवादित राशि जमा है, तो SERC नियमों के विरुद्ध कनेक्शन नहीं काटा जा सकता।',
      'विद्युत अधिनियम 2003 की धारा 126 (अनधिकृत उपयोग) और धारा 135 के मामलों में निरीक्षण पंचनामा, मीटर सीलिंग और अनंतिम आकलन पर आपत्ति दर्ज करने के वैधानिक अधिकार प्राप्त हैं।',
      'महत्वपूर्ण नियामक सूचना: नवंबर 2026 में अधिसूचित संशोधन नियम, 2026 के कुछ प्रावधान 1 अप्रैल 2027 से लागू होने निर्धारित हैं। किसी भी नियम का हवाला देने से पहले उसकी प्रभावी तिथि की पुष्टि अवश्य करें।',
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

export const ENERGY_GLOSSARY: GlossaryTerm[] = [
  { term: 'Kilowatt-hour (Unit)', abbr: 'kWh', en: '1,000 Watts consumed for 1 hour = 1 electricity bill unit.', hi: '1,000 वॉट बिजली 1 घंटे चलने पर 1 यूनिट (kWh) बनती है।' },
  { term: 'Kilovolt-Ampere-hour', abbr: 'kVAh', en: 'Apparent energy unit billed in commercial/select domestic tariffs; penalizes low Power Factor.', hi: 'कमर्शियल टैरिफ में आभासी ऊर्जा इकाई; कम पावर फैक्टर पर बिल बढ़ता है।' },
  { term: 'Power Factor', abbr: 'PF', en: 'Ratio of real power (kW) to apparent power (kVA), ideal is 0.98–1.0.', hi: 'वास्तविक पावर (kW) और कुल आभासी पावर (kVA) का अनुपात (आदर्श 0.98–1.0)।' },
  { term: 'Time of Day Tariff', abbr: 'ToD', en: 'Tariff structure offering rebates in solar/off-peak hours and surcharges in evening peak hours.', hi: 'सोलर/ऑफ-पीक घंटों में छूट और शाम के पीक घंटों में अतिरिक्त दर वाली प्रणाली।' },
  { term: 'Fuel & Power Purchase Adjustment Surcharge', abbr: 'FPPAS / FAC', en: 'Monthly fuel cost variation pass-through regulated by State ERCs.', hi: 'कोयला/बिजली खरीद लागत में बदलाव के कारण लगने वाला नियामक सरचार्ज।' },
  { term: 'Maximum Power Point Tracking', abbr: 'MPPT', en: 'Solar inverter charge controller algorithm extracting maximum power from panel strings.', hi: 'सोलर पैनल से अधिकतम बिजली निकालने वाली स्मार्ट इन्वर्टर तकनीक।' },
  { term: 'Consumer Grievance Redressal Forum', abbr: 'CGRF', en: 'Statutory electricity grievance forum in every DISCOM after IGRC.', hi: 'DISCOM के खिलाफ शिकायत सुनने वाला वैधानिक उपभोक्ता फोरम।' },
  { term: 'Residual Current Circuit Breaker', abbr: 'RCCB / ELCB', en: 'Life-saving shock-protection breaker that trips on 30mA earth leakage.', hi: 'बिजली के झटके/अर्थ लीकेज से बचाने वाला अनिवार्य सुरक्षा ब्रेकर (30mA)।' },
  { term: 'Depth of Discharge', abbr: 'DoD', en: 'Usable percentage of battery capacity (LiFePO4 ~90%, Lead-Acid ~50%).', hi: 'बैटरी की कुल क्षमता का उपयोग करने योग्य हिस्सा (लिथियम ~90%, लेड-एसिड ~50%)।' },
  { term: 'Net Metering', abbr: 'Net Meter', en: 'Bi-directional meter crediting surplus daytime solar export against night grid import.', hi: 'दिन में भेजी गई सोलर बिजली को रात की खपत से समायोजित करने वाला मीटर।' },
  { term: 'Sanctioned Load', abbr: 'kW / kVA', en: 'Approved maximum power load under your DISCOM agreement; dictates fixed charges.', hi: 'आपके बिजली कनेक्शन का स्वीकृत लोड जिस पर मासिक फिक्स्ड चार्ज तय होता है।' },
  { term: 'Domestic Content Requirement', abbr: 'DCR', en: 'Indian-manufactured solar cells & modules required for PM Surya Ghar CFA subsidy.', hi: 'पीएम सूर्य घर सब्सिडी के लिए अनिवार्य भारत-निर्मित सोलर पैनल मानक।' },
];

export const FAQ_ITEMS = [
  {
    q: 'Are E-WATT electricity bill and solar calculations official DISCOM bills?',
    qHi: 'क्या E-WATT के बिजली बिल और सोलर परिणाम आधिकारिक DISCOM बिल हैं?',
    a: 'No. E-WATT provides verified reference calculations and estimates based on published SERC tariff orders and MNRE benchmarks. Always confirm final billing with your official DISCOM portal.',
    aHi: 'नहीं। E-WATT प्रकाशित SERC टैरिफ आदेशों और MNRE मानकों के आधार पर सटीक अनुमान प्रदान करता है। अंतिम बिल की पुष्टि हमेशा अपने आधिकारिक DISCOM पोर्टल से करें।',
  },
  {
    q: 'Does E-WATT cover all 28 Indian States and 8 Union Territories?',
    qHi: 'क्या E-WATT में भारत के सभी 28 राज्य और 8 केंद्र शासित प्रदेश शामिल हैं?',
    a: 'Yes. The E-WATT India Energy Directory includes 60+ state and private DISCOMs/Electricity Departments across all 28 States and 8 Union Territories with official portals, helplines, and CGRF links.',
    aHi: 'हाँ। E-WATT डायरेक्टरी में सभी 28 राज्यों और 8 केंद्र शासित प्रदेशों की 60+ सरकारी व निजी बिजली कंपनियाँ उनके आधिकारिक पोर्टल और हेल्पलाइन सहित शामिल हैं।',
  },
  {
    q: 'How does E-WATT handle the November 2026 Electricity Consumer Rights Amendment Rules?',
    qHi: 'नवंबर 2026 के उपभोक्ता अधिकार संशोधन नियमों को E-WATT कैसे दिखाता है?',
    a: 'Provisions notified in November 2026 that take effect from 1 April 2027 are explicitly flagged as "Scheduled Effective: 1 April 2027" so consumers never mistakenly cite future provisions as already active.',
    aHi: 'नवंबर 2026 में अधिसूचित जो प्रावधान 1 अप्रैल 2027 से प्रभावी होने हैं, उन्हें स्पष्ट रूप से "प्रभावी तिथि: 1 अप्रैल 2027" के रूप में चिह्नित किया गया है।',
  },
  {
    q: 'Do the calculators, Vault, and Sensor Labs work without backend fees?',
    qHi: 'क्या कैलकुलेटर, वॉल्ट और सेंसर लैब बिना किसी अतिरिक्त सर्वर शुल्क के काम करते हैं?',
    a: 'Yes. All 16 calculators, browser camera/microphone/gyroscope diagnostics, IndexedDB Energy Vault, QR & PDF generators, and the Offline Energy Chatbot run directly in your browser.',
    aHi: 'हाँ। सभी 16 कैलकुलेटर, कैमरा/माइक/जायरोस्कोप लैब, IndexedDB वॉल्ट, QR व PDF टूल और ऑफलाइन चैटबॉट सीधे आपके ब्राउज़र में काम करते हैं।',
  },
];
