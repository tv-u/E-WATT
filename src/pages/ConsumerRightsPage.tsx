import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  FileDown,
  BookmarkCheck,
  AlertTriangle,
  CheckSquare,
  Clock,
  Scale,
  ZapOff,
  Plus,
  Trash2,
} from 'lucide-react';
import { STATE_DISCOM_DIRECTORY } from '../data/verifiedData';
import { Language } from '../services/i18n';
import { generateEwattPdf } from '../services/pdfReports';
import { putRecord } from '../services/vaultDb';

type DraftType =
  | 'wrong-bill'
  | 'faulty-meter'
  | 'meter-replacement'
  | 'new-connection'
  | 'load-change'
  | 'name-correction'
  | 'net-metering'
  | 'net-metering-agreement'
  | 'disconnection'
  | 'voltage-powercut'
  | 'electrical-accident'
  | 'rera-solar-noc'
  | 'rti'
  | 'cgrf'
  | 'ombudsman';

const DRAFT_TYPES: Array<{ id: DraftType; en: string; hi: string }> = [
  { id: 'wrong-bill', en: 'Wrong Electricity Bill Complaint', hi: 'गलत बिजली बिल शिकायत' },
  { id: 'faulty-meter', en: 'Faulty / Fast Meter Check Application', hi: 'खराब / तेज मीटर जांच आवेदन' },
  { id: 'meter-replacement', en: 'Burnt / Defective Meter Replacement', hi: 'जले या खराब मीटर बदलने का आवेदन' },
  { id: 'new-connection', en: 'New Electricity Connection Draft', hi: 'नया बिजली कनेक्शन आवेदन' },
  { id: 'load-change', en: 'Sanctioned Load Increase / Reduction', hi: 'स्वीकृत लोड बढ़ाने/घटाने का आवेदन' },
  { id: 'name-correction', en: 'Consumer Name / Category Correction', hi: 'उपभोक्ता नाम / श्रेणी सुधार आवेदन' },
  { id: 'net-metering', en: 'Solar Net Metering Delay Complaint', hi: 'सोलर नेट मीटरिंग देरी शिकायत' },
  { id: 'net-metering-agreement', en: 'Net Metering Agreement & Commissioning Notice', hi: 'नेट मीटरिंग अनुबंध व कमीशनिंग अनुरोध' },
  { id: 'rera-solar-noc', en: 'Housing Society / RERA Rooftop Solar NOC Draft', hi: 'सोसाइटी / RERA रूफटॉप सोलर NOC आवेदन' },
  { id: 'disconnection', en: 'Wrongful Disconnection Restoration', hi: 'अनुचित कनेक्शन विच्छेदन बहाली शिकायत' },
  { id: 'voltage-powercut', en: 'Voltage Fluctuation / Transformer / Power Cut', hi: 'वोल्टेज / ट्रांसफार्मर / बिजली कटौती शिकायत' },
  { id: 'electrical-accident', en: 'Electrical Accident / Equipment Damage Claim Notice', hi: 'विद्युत दुर्घटना / उपकरण क्षति सूचना' },
  { id: 'rti', en: 'RTI Application (Electricity Public Authority)', hi: 'RTI सूचना का अधिकार आवेदन' },
  { id: 'cgrf', en: 'CGRF (Consumer Grievance Forum) Complaint', hi: 'CGRF उपभोक्ता शिकायत निवारण फोरम आवेदन' },
  { id: 'ombudsman', en: 'Electricity Ombudsman Appeal Draft', hi: 'विद्युत लोकपाल (Ombudsman) अपील ड्राफ्ट' },
];

interface OutageLogItem {
  id: string;
  date: string;
  areaPin: string;
  hours: number;
  cause: string;
}

const OUTAGE_KEY = 'ewatt_outage_log_v1';

const SLA_NORMS = [
  {
    service: 'No Current / Fuse Off Call',
    serviceHi: 'फ्यूज / बिजली गुल शिकायत',
    urbanLimit: '4 – 6 Hours (MoP / SERC SoP)',
    escalationNote: 'Log ticket on 1912 before deadline; escalate to SDO/CGRF if unresolved.',
  },
  {
    service: 'Distribution Transformer Failure',
    serviceHi: 'ट्रांसफार्मर खराबी',
    urbanLimit: '24 Hours (Urban) / 48–72 Hours (Rural)',
    escalationNote: 'Track feeder complaint ID for SoP automatic compensation eligibility under SERC rules.',
  },
  {
    service: 'Billing Discrepancy (No Physical Inspection)',
    serviceHi: 'बिल त्रुटि (बिना जांच)',
    urbanLimit: 'Next Billing Cycle / 15 Days',
    escalationNote: 'Deposit undisputed portion; keep meter photo ready.',
  },
  {
    service: 'Meter Accuracy Testing',
    serviceHi: 'मीटर गति परीक्षण',
    urbanLimit: '15 – 30 Days from Fee Payment',
    escalationNote: 'Consumer is entitled to witness lab testing or install parallel check meter.',
  },
  {
    service: 'New Connection (Metro / Municipal / Rural)',
    serviceHi: 'नया कनेक्शन (मेट्रो / शहर / ग्रामीण)',
    urbanLimit: '3 Days (Metro) · 7 Days (Municipal) · 15–30 Days (Rural)',
    escalationNote: 'Applies where existing distribution network is available (MoP Rules).',
  },
];

export const ConsumerRightsPage: React.FC<{ lang: Language }> = ({ lang }) => {
  const [activeTool, setActiveTool] = useState<'drafts' | 'sla' | 'sec135-deposit' | 'outage'>('drafts');
  const [draftType, setDraftType] = useState<DraftType>('wrong-bill');
  const [draftLang, setDraftLang] = useState<'en' | 'hi'>(lang);
  const [discomId, setDiscomId] = useState(STATE_DISCOM_DIRECTORY[0].id);
  const [consumerName, setConsumerName] = useState('');
  const [consumerNumber, setConsumerNumber] = useState('');
  const [address, setAddress] = useState('');
  const [billRef, setBillRef] = useState('');
  const [issueDetails, setIssueDetails] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [checkedEvidence, setCheckedEvidence] = useState<Record<string, boolean>>({});

  // SLA tracker state
  const [complaintDate, setComplaintDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedSlaIdx, setSelectedSlaIdx] = useState(0);

  // Security deposit calculator
  const [securityDeposit, setSecurityDeposit] = useState(4500);
  const [rbiBankRate, setRbiBankRate] = useState(6.75);
  const [depositYears, setDepositYears] = useState(2);

  // Outage Logbook state
  const [outageLogs, setOutageLogs] = useState<OutageLogItem[]>(() => {
    try {
      const saved = localStorage.getItem(OUTAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [outagePin, setOutagePin] = useState('');
  const [outageHours, setOutageHours] = useState(3.5);
  const [outageCause, setOutageCause] = useState('Feeder Tripping / Unscheduled Cut');

  useEffect(() => {
    try {
      localStorage.setItem(OUTAGE_KEY, JSON.stringify(outageLogs));
    } catch {
      // ignore
    }
  }, [outageLogs]);

  const discom = STATE_DISCOM_DIRECTORY.find((d) => d.id === discomId) || STATE_DISCOM_DIRECTORY[0];

  const evidenceChecklist = [
    lang === 'hi' ? 'विवादित और पिछले 3 बिजली बिलों की प्रति' : 'Copy of disputed bill & last 3 billing cycles',
    lang === 'hi' ? 'तारीख सहित बिजली मीटर डिस्प्ले की स्पष्ट फोटो/वीडियो' : 'Date-stamped photo/video of meter kWh display',
    lang === 'hi' ? 'पिछली शिकायत संख्या (1912 / DISCOM टिकट ID)' : 'Prior DISCOM complaint ticket number (1912 / Portal ID)',
    lang === 'hi' ? 'भुगतान रसीदें (अविवादित राशि यदि लागू हो)' : 'Payment receipts (for undisputed dues where applicable)',
    lang === 'hi' ? 'नेट मीटरिंग हेतु CEIG / इन्वर्टर टाइप टेस्ट सर्टिफिकेट' : 'For Net Metering: Inverter test cert & signed agreement copy',
  ];

  const draftText = useMemo(() => {
    const titleObj = DRAFT_TYPES.find((d) => d.id === draftType) || DRAFT_TYPES[0];
    const name = consumerName.trim() || '[Consumer Full Name]';
    const cNo = consumerNumber.trim() || '[Consumer / CA / K Number]';
    const addr = address.trim() || '[Service Address & PIN]';
    const ref = billRef.trim() || '[Bill No / Prior Complaint ID / Date]';
    const details =
      issueDetails.trim() ||
      (draftLang === 'hi'
        ? 'मीटर रीडिंग और जारी किए गए बिल की राशि में स्पष्ट अंतर है / सेवा मानकों के अनुसार शीघ्र निवारण अपेक्षित है।'
        : 'There is a clear discrepancy against actual meter readings / applicable Standards of Performance requiring timely verification and correction.');

    const recipient =
      draftType === 'cgrf'
        ? `Chairperson, Consumer Grievance Redressal Forum (CGRF)\n${discom.discomName} (${discom.state})`
        : draftType === 'ombudsman'
        ? `Hon'ble Electricity Ombudsman\n${discom.sercName}`
        : draftType === 'rti'
        ? `Public Information Officer (PIO)\n${discom.discomName}`
        : draftType === 'rera-solar-noc'
        ? `President / Secretary, Resident Welfare Association (RWA)\n${addr}`
        : `Sub-Divisional Officer / Nodal Officer\n${discom.discomName}`;

    if (draftLang === 'hi') {
      return `सेवा में,
${recipient}

विषय: ${titleObj.hi} — उपभोक्ता संख्या ${cNo}

महोदय/महोदया,
मैं ${name}, पता: ${addr}, आपके ${discom.shortCode} (${discom.state}) का एक पंजीकृत विद्युत उपभोक्ता हूँ।

1. संदर्भ विवरण: ${ref}
2. समस्या / अनुरोध का विवरण: ${details}
3. नियामक आधार: ${discom.sercName} के लागू सेवा मानकों एवं विद्युत (उपभोक्ता अधिकार) नियम, 2020 के अंतर्गत समयबद्ध जांच एवं पारदर्शी निवारण का अनुरोध है।

अतः आपसे निवेदन है कि मेरे प्रकरण की जांच कर आवश्यक सुधार/अनुमति सुनिश्चित करें तथा लिखित/पोर्टल के माध्यम से सूचित करें।

संलग्नक: बिल प्रति, मीटर फोटो एवं पहचान प्रमाण।

भवदीय,
${name}
उपभोक्ता संख्या: ${cNo}
दिनांक: ${new Date().toISOString().slice(0, 10)}`;
    }

    return `To,
${recipient}

Subject: ${titleObj.en} — Consumer No: ${cNo}

Respected Sir / Madam,
I, ${name}, residing at ${addr}, am a registered electricity consumer under ${discom.shortCode} (${discom.state}).

1. Reference / Bill / Ticket Details: ${ref}
2. Statement of Grievance / Request: ${details}
3. Regulatory Context: Submitted under applicable ${discom.sercName} Standards of Performance regulations and the Electricity (Rights of Consumers) Rules, 2020 (effective since 31 Dec 2020).

I respectfully request timely verification, corrective action / approval on record, and a written resolution update as per SERC timelines.

Enclosures: Relevant electricity bills, dated meter photo, and prior complaint acknowledgements.

Sincerely,
${name}
Consumer No: ${cNo}
Date: ${new Date().toISOString().slice(0, 10)}`;
  }, [draftType, draftLang, discom, consumerName, consumerNumber, address, billRef, issueDetails]);

  const handleDownloadPdf = () => {
    const titleObj = DRAFT_TYPES.find((d) => d.id === draftType) || DRAFT_TYPES[0];
    generateEwattPdf({
      filename: `ewatt-${draftType}-${discom.shortCode.toLowerCase()}.pdf`,
      title: titleObj.en,
      subtitle: `${discom.state} · ${discom.discomName} · ${discom.sercName}`,
      sections: [
        { heading: 'Application / Grievance Draft', lines: draftText.split('\n') },
        {
          heading: 'Official Escalation & Source Metadata',
          lines: [
            `SERC Regulator: ${discom.sercName}`,
            `DISCOM Complaint Portal: ${discom.complaintPortalUrl}`,
            `CGRF Portal: ${discom.cgrfUrl}`,
            `Electricity Ombudsman: ${discom.ombudsmanUrl}`,
            `Helpline: ${discom.helpline}`,
            `Source Verified Date: ${discom.lastVerifiedDate}`,
          ],
        },
      ],
      disclaimer:
        'Legal Draft Disclaimer: This template is for consumer self-help under Electricity (Rights of Consumers) Rules, 2020 and applicable SERC rules. It does not constitute legal advice or guarantee any compensation amount or adjudication outcome. Note: Provisions of the Amendment Rules, 2026 scheduled for 1 April 2027 are not cited as active prior to their effective date.',
    });
  };

  const handleSaveComplaint = async () => {
    const titleObj = DRAFT_TYPES.find((d) => d.id === draftType) || DRAFT_TYPES[0];
    await putRecord('complaints', {
      id: `CMP-${Date.now()}`,
      createdAt: new Date().toISOString(),
      type: titleObj.en,
      state: discom.state,
      discom: discom.shortCode,
      consumerNumber: consumerNumber || 'Pending',
      status: 'Draft',
      subject: titleObj.en,
      bodyText: draftText,
    });
    setSavedNotice(
      lang === 'hi' ? 'ड्राफ्ट Personal Energy Vault में सेव हो गया।' : 'Complaint draft saved to Personal Energy Vault.'
    );
    setTimeout(() => setSavedNotice(''), 3000);
  };

  const depositInterestDue = Math.round(securityDeposit * (rbiBankRate / 100) * depositYears);
  const totalOutageHours = outageLogs.reduce((s, x) => s + x.hours, 0);
  const reliabilityScore = Math.max(0, Math.round(100 - (totalOutageHours / 720) * 100 * 3));

  const addOutage = (e: React.FormEvent) => {
    e.preventDefault();
    setOutageLogs((prev) => [
      {
        id: `OUT-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        areaPin: outagePin.trim() || 'Local Feeder',
        hours: Math.max(0.25, outageHours),
        cause: outageCause,
      },
      ...prev,
    ]);
    setOutagePin('');
  };

  const exportOutagePdf = () => {
    generateEwattPdf({
      filename: 'ewatt-outage-reliability-evidence.pdf',
      title: 'Feeder Power Outage Log & Area Reliability Evidence',
      subtitle: `Total Logged Outage: ${totalOutageHours.toFixed(1)} hrs across ${outageLogs.length} events · Reliability Index: ${reliabilityScore}/100`,
      sections: [
        {
          heading: 'Logged Outage Events',
          lines:
            outageLogs.length > 0
              ? outageLogs.map((o) => `${o.date} · ${o.areaPin} · ${o.hours} hrs · ${o.cause}`)
              : ['No outage events logged.'],
        },
      ],
      disclaimer:
        'Consumer-recorded outage log for grievance documentation before DISCOM / CGRF under SERC Standards of Performance.',
    });
  };

  const elapsedDaysSinceFiled = useMemo(() => {
    const start = new Date(complaintDate).getTime();
    if (Number.isNaN(start)) return 0;
    return Math.max(0, Math.floor((Date.now() - start) / 86400000));
  }, [complaintDate]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 08 · Consumer Rights, Legal Drafts, SLA & Outage Logbook
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'उपभोक्ता अधिकार, RTI एवं शिकायत स्टूडियो' : 'Consumer Rights, Legal Drafts & SLA Studio'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          {lang === 'hi'
            ? '15 कानूनी ड्राफ्ट, DISCOM सेवा मानक (SLA) ट्रैकर, धारा 135/सिक्योरिटी ब्याज कैलकुलेटर और पावर कट लॉगबुक।'
            : '15 bilingual complaint/RTI/NOC drafts, DISCOM SLA escalation tracker, Section 135 safeguards, deposit interest refund calculator, and outage logbook.'}
        </p>
      </div>

      {/* Explicit 2026 Amendment Effective Date Advisory */}
      <div className="rounded-2xl border border-amber-300/70 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
        <div className="space-y-1 leading-relaxed">
          <p className="font-semibold">
            {lang === 'hi'
              ? 'नियामक प्रभावी तिथि सूचना (Amendment Rules, 2026)'
              : 'Regulatory Effective-Date Notice (Amendment Rules, 2026)'}
          </p>
          <p>
            {lang === 'hi'
              ? 'नवंबर 2026 में अधिसूचित विद्युत (उपभोक्ता अधिकार) संशोधन नियम, 2026 के कई प्रावधान 1 अप्रैल 2027 से प्रभावी होंगे। E-WATT ड्राफ्ट में केवल वर्तमान में लागू नियम (2020 Rules एवं राज्य SERC SoP) ही उद्धृत किए जाते हैं।'
              : 'Select provisions of the Electricity (Rights of Consumers) Amendment Rules, 2026 (notified Nov 2026) take effect on 1 April 2027 and are NOT presented as currently enforceable. Drafts cite currently active 2020 Rules & State SERC regulations.'}
          </p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'drafts', icon: ShieldCheck, en: '15 Legal & RTI Drafts', hi: '15 शिकायत व RTI ड्राफ्ट' },
          { id: 'sla', icon: Clock, en: 'DISCOM SLA & Compensation', hi: 'SLA व मुआवजा ट्रैकर' },
          { id: 'sec135-deposit', icon: Scale, en: 'Sec 135 Guide & Deposit Interest', hi: 'धारा 135 व ब्याज गणना' },
          { id: 'outage', icon: ZapOff, en: `Outage Logbook (${outageLogs.length})`, hi: `पावर कट लॉगबुक (${outageLogs.length})` },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTool(t.id as 'drafts' | 'sla' | 'sec135-deposit' | 'outage')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                activeTool === t.id
                  ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? t.hi : t.en}</span>
            </button>
          );
        })}
      </div>

      {activeTool === 'drafts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form + Checklist */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Application / Complaint Type</span>
                <select
                  value={draftType}
                  onChange={(e) => setDraftType(e.target.value as DraftType)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                >
                  {DRAFT_TYPES.map((dt) => (
                    <option key={dt.id} value={dt.id}>
                      {lang === 'hi' ? dt.hi : dt.en}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">State & DISCOM (62 Utilities)</span>
                <select
                  value={discomId}
                  onChange={(e) => setDiscomId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                >
                  {STATE_DISCOM_DIRECTORY.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.state} — {d.shortCode} ({d.sercName.split(' ')[0]})
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Draft Language:</span>
                <button
                  type="button"
                  onClick={() => setDraftLang('en')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    draftLang === 'en' ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950' : 'border border-slate-300 dark:border-slate-700'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setDraftLang('hi')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    draftLang === 'hi' ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950' : 'border border-slate-300 dark:border-slate-700'
                  }`}
                >
                  हिंदी
                </button>
              </div>

              <input
                type="text"
                placeholder="Consumer Full Name"
                value={consumerName}
                onChange={(e) => setConsumerName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Consumer / CA / K Number"
                value={consumerNumber}
                onChange={(e) => setConsumerNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono"
              />
              <input
                type="text"
                placeholder="Service Address & PIN Code"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Bill No / Prior Ticket ID / Date"
                value={billRef}
                onChange={(e) => setBillRef(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Describe exact grievance facts (units billed vs meter reading, outage hours, etc.)"
                value={issueDetails}
                onChange={(e) => setIssueDetails(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent p-3 text-sm"
              />
            </div>

            {/* Evidence Checklist */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-3">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>{lang === 'hi' ? 'उपभोक्ता साक्ष्य एवं नेट-मीटरिंग चेकलिस्ट' : 'Consumer Evidence & Net-Metering Checklist'}</span>
              </h2>
              {evidenceChecklist.map((item) => (
                <label key={item} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(checkedEvidence[item])}
                    onChange={(e) => setCheckedEvidence({ ...checkedEvidence, [item]: e.target.checked })}
                    className="mt-0.5 rounded"
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Live Draft Preview + Escalation Links */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 font-mono">
                    {discom.state} · {discom.shortCode} · {discom.sercName} · Verified {discom.lastVerifiedDate}
                  </p>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
                    <ShieldCheck className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                    <span>{lang === 'hi' ? 'तैयार आवेदन ड्राफ्ट' : 'Generated Application Draft'}</span>
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveComplaint}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    <span>{lang === 'hi' ? 'वॉल्ट में सेव' : 'Save Draft'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>{lang === 'hi' ? 'PDF डाउनलोड' : 'Download PDF'}</span>
                  </button>
                </div>
              </div>

              {savedNotice && <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{savedNotice}</p>}

              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                {draftText}
              </pre>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-4 text-xs text-sky-600 dark:text-sky-400">
                <a href={discom.complaintPortalUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  Official DISCOM Complaint Portal ↗
                </a>
                <a href={discom.cgrfUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  CGRF Directory ↗
                </a>
                <a href={discom.ombudsmanUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  Electricity Ombudsman ↗
                </a>
                <span className="text-slate-500 font-mono">Helpline: {discom.helpline}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTool === 'sla' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'DISCOM सेवा मानक (SoP) एवं CGRF एस्कलेशन ट्रैकर' : 'DISCOM Standards of Performance (SLA) Escalation Checker'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <label className="space-y-1">
                <span className="text-slate-500">Complaint Category</span>
                <select
                  value={selectedSlaIdx}
                  onChange={(e) => setSelectedSlaIdx(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                >
                  {SLA_NORMS.map((s, idx) => (
                    <option key={s.service} value={idx}>
                      {lang === 'hi' ? s.serviceHi : s.service}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-500">Ticket Filed Date</span>
                <input
                  type="date"
                  value={complaintDate}
                  onChange={(e) => setComplaintDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm font-mono"
                />
              </label>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs space-y-1">
              <p className="font-mono text-sm font-bold text-sky-600 dark:text-sky-400">
                Elapsed Days Since Ticket: {elapsedDaysSinceFiled} day(s) · Benchmark Limit: {SLA_NORMS[selectedSlaIdx].urbanLimit}
              </p>
              <p className="text-slate-600 dark:text-slate-300">{SLA_NORMS[selectedSlaIdx].escalationNote}</p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="p-4">Service / Grievance Type</th>
                  <th className="p-4">Indicative SERC SLA</th>
                  <th className="p-4">Escalation Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {SLA_NORMS.map((n) => (
                  <tr key={n.service}>
                    <td className="p-4 font-semibold text-slate-900 dark:text-white">{lang === 'hi' ? n.serviceHi : n.service}</td>
                    <td className="p-4 font-mono text-sky-600 dark:text-sky-400">{n.urbanLimit}</td>
                    <td className="p-4 text-slate-600 dark:text-slate-400">{n.escalationNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTool === 'sec135-deposit' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'सिक्योरिटी डिपॉजिट ब्याज रिफंड कैलकुलेटर' : 'Security Deposit Interest Refund Calculator'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Under Section 47(4) of the Electricity Act, 2003, DISCOMs are required to pay annual interest on consumer security deposits (linked to the RBI Bank Rate) credited in your electricity bill.
            </p>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-500">Deposit Held (₹)</span>
                <input
                  type="number"
                  value={securityDeposit}
                  onChange={(e) => setSecurityDeposit(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2.5 py-2 font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500">RBI Rate (% p.a.)</span>
                <input
                  type="number"
                  step={0.25}
                  value={rbiBankRate}
                  onChange={(e) => setRbiBankRate(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2.5 py-2 font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500">Years Uncredited</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={depositYears}
                  onChange={(e) => setDepositYears(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2.5 py-2 font-mono"
                />
              </label>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Estimated Annual Interest Credit Due</p>
              <p className="font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">
                ₹{depositInterestDue.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'धारा 126 और धारा 135 निरीक्षण अधिकार गाइड' : 'Section 126 & Section 135 Safeguards Guide'}
            </h2>
            <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <li>1. <strong>Inspection Panchnama:</strong> Authorized inspecting officer must record load, seal status, and witness signatures on spot and hand over a copy.</li>
              <li>2. <strong>Section 126 vs Section 135:</strong> Unauthorized use (e.g., commercial use on domestic meter) falls under Sec 126 civil assessment (not criminal theft under Sec 135).</li>
              <li>3. <strong>Right to File Objections:</strong> Provisional assessment order must give at least 7 days for written objections and personal hearing before final order.</li>
              <li>4. <strong>Meter Lab Verification:</strong> Suspected tampered meters must be sealed in consumer presence and tested in an NABL/accredited lab before conclusive liability.</li>
            </ul>
          </div>
        </div>
      )}

      {activeTool === 'outage' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={addOutage}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'बिजली कटौती दर्ज करें' : 'Log Power Cut / Voltage Event'}
            </h2>
            <input
              type="text"
              placeholder="Area / Feeder / PIN Code"
              value={outagePin}
              onChange={(e) => setOutagePin(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-500">Outage Duration (Hours)</span>
                <input
                  type="number"
                  step={0.25}
                  min={0.25}
                  value={outageHours}
                  onChange={(e) => setOutageHours(Number(e.target.value) || 0.5)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2.5 py-2 font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500">Cause</span>
                <select
                  value={outageCause}
                  onChange={(e) => setOutageCause(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-2 text-xs"
                >
                  <option value="Feeder Tripping / Unscheduled Cut">Feeder Tripping</option>
                  <option value="Low Voltage / Phase Failure">Low Voltage / Phase Fail</option>
                  <option value="Transformer Fault">Transformer Fault</option>
                  <option value="Scheduled Maintenance">Maintenance</option>
                </select>
              </label>
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add to Reliability Logbook</span>
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500 font-mono">
                  Area Reliability Index: {reliabilityScore}/100 · Logged Hours: {totalOutageHours.toFixed(1)} hrs
                </p>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {lang === 'hi' ? 'क्षेत्रीय विश्वसनीयता व कटौती इतिहास' : 'Area Reliability Scoreboard & Outage Log'}
                </h2>
              </div>
              <button
                type="button"
                onClick={exportOutagePdf}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Export Evidence PDF</span>
              </button>
            </div>

            {outageLogs.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                No outages recorded yet. Log feeder cuts to generate timestamped evidence for CGRF.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {outageLogs.map((o) => (
                  <div key={o.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {o.areaPin} · {o.hours} hrs · {o.cause}
                      </p>
                      <p className="font-mono text-slate-500">{o.date}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOutageLogs((prev) => prev.filter((it) => it.id !== o.id))}
                      className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
