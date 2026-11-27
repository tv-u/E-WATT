import React, { useMemo, useState } from 'react';
import { ShieldCheck, FileDown, BookmarkCheck, AlertTriangle, CheckSquare } from 'lucide-react';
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
  | 'disconnection'
  | 'voltage-powercut'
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
  { id: 'disconnection', en: 'Wrongful Disconnection Restoration', hi: 'अनुचित कनेक्शन विच्छेदन बहाली शिकायत' },
  { id: 'voltage-powercut', en: 'Voltage Fluctuation / Transformer / Power Cut', hi: 'वोल्टेज / ट्रांसफार्मर / बिजली कटौती शिकायत' },
  { id: 'rti', en: 'RTI Application (Electricity Public Authority)', hi: 'RTI सूचना का अधिकार आवेदन' },
  { id: 'cgrf', en: 'CGRF (Consumer Grievance Forum) Complaint', hi: 'CGRF उपभोक्ता शिकायत निवारण फोरम आवेदन' },
  { id: 'ombudsman', en: 'Electricity Ombudsman Appeal Draft', hi: 'विद्युत लोकपाल (Ombudsman) अपील ड्राफ्ट' },
];

export const ConsumerRightsPage: React.FC<{ lang: Language }> = ({ lang }) => {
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

  const discom = STATE_DISCOM_DIRECTORY.find((d) => d.id === discomId) || STATE_DISCOM_DIRECTORY[0];

  const evidenceChecklist = [
    lang === 'hi' ? 'विवादित और पिछले 3 बिजली बिलों की प्रति' : 'Copy of disputed bill & last 3 billing cycles',
    lang === 'hi' ? 'तारीख सहित बिजली मीटर डिस्प्ले की स्पष्ट फोटो/वीडियो' : 'Date-stamped photo/video of meter kWh display',
    lang === 'hi' ? 'पिछली शिकायत संख्या (1912 / DISCOM टिकट ID)' : 'Prior DISCOM complaint ticket number (1912 / Portal ID)',
    lang === 'hi' ? 'भुगतान रसीदें (अविवादित राशि यदि लागू हो)' : 'Payment receipts (for undisputed dues where applicable)',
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
        : `Sub-Divisional Officer / Nodal Billing Officer\n${discom.discomName}`;

    if (draftLang === 'hi') {
      return `सेवा में,
${recipient}

विषय: ${titleObj.hi} — उपभोक्ता संख्या ${cNo}

महोदय/महोदया,
मैं ${name}, पता: ${addr}, आपके ${discom.shortCode} (${discom.state}) का एक पंजीकृत विद्युत उपभोक्ता हूँ।

1. संदर्भ विवरण: ${ref}
2. समस्या का विवरण: ${details}
3. नियामक आधार: ${discom.sercName} के लागू सेवा मानकों एवं विद्युत (उपभोक्ता अधिकार) नियम, 2020 के अंतर्गत समयबद्ध जांच एवं पारदर्शी निवारण का अनुरोध है।

अतः आपसे निवेदन है कि मेरे प्रकरण की जांच कर आवश्यक सुधार/कार्रवाई सुनिश्चित करें तथा लिखित/पोर्टल के माध्यम से सूचित करें।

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

I respectfully request a timely verification, corrective action on record, and a written resolution update as per SERC timelines.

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
        {
          heading: 'Application / Grievance Draft',
          lines: draftText.split('\n'),
        },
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 08 · Consumer Rights & Legal Assistance
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'उपभोक्ता अधिकार, RTI एवं शिकायत जनरेटर' : 'Consumer Rights & Legal Draft Studio'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          {lang === 'hi'
            ? 'राज्य, DISCOM, SERC, CGRF और विद्युत लोकपाल के लागू नियमों के साथ हिंदी या अंग्रेजी में आवेदन तैयार करें।'
            : 'Generate structured electricity complaints, RTI applications, CGRF filings, and Ombudsman appeals mapped to your State SERC and DISCOM.'}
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
              ? 'नवंबर 2026 में अधिसूचित विद्युत (उपभोक्ता अधिकार) संशोधन नियम, 2026 के कई प्रावधान 1 अप्रैल 2027 से प्रभावी होंगे। E-WATT ड्राफ्ट में केवल वर्तमान में लागू नियम (2020 Rules एवं राज्य SERC SoP) ही उद्धृत किए जाते हैं और किसी निश्चित मुआवजे या कानूनी परिणाम का दावा नहीं किया जाता।'
              : 'Select provisions of the Electricity (Rights of Consumers) Amendment Rules, 2026 (notified Nov 2026) take effect on 1 April 2027 and are NOT presented as currently enforceable. Drafts cite currently active 2020 Rules & State SERC regulations and do not promise specific compensation or outcomes.'}
          </p>
        </div>
      </div>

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
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">State & DISCOM</span>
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
              <span>{lang === 'hi' ? 'उपभोक्ता साक्ष्य चेकलिस्ट' : 'Consumer Evidence Checklist'}</span>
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
    </div>
  );
};
