import React, { useMemo, useState } from 'react';
import {
  RotateCcw,
  BookmarkCheck,
  FileDown,
  Share2,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { CALCULATOR_CATALOG, CalculatorMeta } from '../data/calculators';
import { STATE_DISCOM_DIRECTORY } from '../data/verifiedData';
import { Language } from '../services/i18n';
import { putRecord, downloadTextFile } from '../services/vaultDb';
import { generateEwattPdf } from '../services/pdfReports';

interface CalculatorsPageProps {
  slug?: string;
  initialCategory?: string;
  navigate: (path: string) => void;
  lang: Language;
}

function formatInr(n: number) {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

function computeDiscomBill(discomId: string, units: number, sanctionedKw: number, todOffPeakPct = 0) {
  const discom = STATE_DISCOM_DIRECTORY.find((d) => d.id === discomId) || STATE_DISCOM_DIRECTORY[0];
  let remaining = Math.max(0, units);
  let prevLimit = 0;
  let energyCharge = 0;
  const slabRows: Array<{ label: string; units: number; rate: number; amount: number }> = [];

  for (const slab of discom.domesticSlabs) {
    if (remaining <= 0) break;
    const span = slab.upToUnits === Infinity ? remaining : Math.min(remaining, slab.upToUnits - prevLimit);
    const amt = span * slab.ratePerUnit;
    energyCharge += amt;
    slabRows.push({
      label: slab.upToUnits === Infinity ? `Above ${prevLimit} kWh` : `${prevLimit + 1}–${slab.upToUnits} kWh`,
      units: span,
      rate: slab.ratePerUnit,
      amount: amt,
    });
    remaining -= span;
    prevLimit = slab.upToUnits;
  }

  const fixedCharge = Math.max(0, sanctionedKw) * discom.fixedChargePerKw;
  const facCharge = Math.max(0, units) * discom.fuelAdjustmentPerUnit;
  const duty = ((energyCharge + fixedCharge) * discom.electricityDutyPct) / 100;
  const todRebate = energyCharge * (todOffPeakPct / 100) * 0.15;
  const total = Math.max(0, energyCharge + fixedCharge + facCharge + duty - todRebate);

  return { discom, energyCharge, fixedCharge, facCharge, duty, todRebate, total, slabRows };
}

export const CalculatorsPage: React.FC<CalculatorsPageProps> = ({
  slug,
  initialCategory,
  navigate,
  lang,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(CALCULATOR_CATALOG.map((c) => c.category)));
    return ['All', ...unique];
  }, []);

  const activeCalc: CalculatorMeta | undefined = slug
    ? CALCULATOR_CATALOG.find((c) => c.slug === slug)
    : undefined;

  if (activeCalc) {
    return <SingleCalculatorView calc={activeCalc} navigate={navigate} lang={lang} />;
  }

  const filtered =
    selectedCategory === 'All'
      ? CALCULATOR_CATALOG
      : CALCULATOR_CATALOG.filter((c) => c.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          {lang === 'hi' ? 'यूनिफाइड कैलकुलेटर इंजन' : 'Unified Calculator Engine'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'ऊर्जा कैलकुलेटर लाइब्रेरी (16 मॉड्यूल)' : 'Energy Calculator Library (16 Core Engines)'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {lang === 'hi'
            ? 'सभी कैलकुलेटर ऑफलाइन भी काम करते हैं। हर टूल में राज्य टैरिफ, सूत्र व्याख्या, PDF निर्यात और Vault सेव सुविधा है।'
            : 'Offline-ready energy tools covering all 28 States + 8 UTs DISCOM slabs, solar tilt/MPPT, safety wiring, prepaid runway, EV station ROI, and 3-phase balancing.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat === 'All' ? (lang === 'hi' ? 'सभी श्रेणियां' : 'All Categories') : cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => navigate(`/calculators/${c.slug}`)}
            className="group text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 hover:border-sky-500/60 transition-colors flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {lang === 'hi' ? c.categoryHi : c.category}
              </p>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400">
                {lang === 'hi' ? c.nameHi : c.name}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {lang === 'hi' ? c.shortDescHi : c.shortDesc}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-sky-600 dark:text-sky-400">
              <span>{lang === 'hi' ? 'कैलकुलेटर खोलें' : 'Open Calculator'}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

const CITY_LATITUDES: Record<string, number> = {
  'Delhi / NCR': 28.6,
  'Mumbai / Pune': 19.0,
  'Bengaluru / Mysuru': 13.0,
  'Chennai / Madurai': 13.1,
  'Ahmedabad / Surat': 23.0,
  'Jaipur / Jodhpur': 26.9,
  'Lucknow / Varanasi': 26.8,
  'Kolkata / Durgapur': 22.6,
  'Hyderabad / Warangal': 17.4,
  'Patna / Ranchi': 25.6,
  'Bhopal / Indore': 23.2,
  'Chandigarh / Shimla': 30.7,
  'Guwahati / Shillong': 26.1,
  'Srinagar / Leh': 34.1,
};

const SingleCalculatorView: React.FC<{
  calc: CalculatorMeta;
  navigate: (path: string) => void;
  lang: Language;
}> = ({ calc, navigate, lang }) => {
  const [savedMsg, setSavedMsg] = useState('');
  const [copiedMsg, setCopiedMsg] = useState('');

  // Electricity & Multi-state
  const [discomId, setDiscomId] = useState('mh-msedcl');
  const [compareDiscomId, setCompareDiscomId] = useState('dl-brpl');
  const [units, setUnits] = useState(320);
  const [sanctionedKw, setSanctionedKw] = useState(3);
  const [peakLoadObservedKw, setPeakLoadObservedKw] = useState(2);
  const [todOffPeakPct, setTodOffPeakPct] = useState(25);

  // Unit & Two-Bill Diff
  const [prevReading, setPrevReading] = useState(12400);
  const [currReading, setCurrReading] = useState(12740);
  const [mf, setMf] = useState(1);
  const [billPaidInr, setBillPaidInr] = useState(2850);
  const [lastMonthBillInr, setLastMonthBillInr] = useState(2350);
  const [lastMonthUnits, setLastMonthUnits] = useState(290);

  // Anomaly & City Benchmark
  const [avg3MonthUnits, setAvg3MonthUnits] = useState(260);
  const [billedUnits, setBilledUnits] = useState(490);
  const [daysInCycle, setDaysInCycle] = useState(30);
  const [cityBenchmarkKwh, setCityBenchmarkKwh] = useState(280);

  // Prepaid Runway & Seasonal
  const [prepaidBalance, setPrepaidBalance] = useState(1200);
  const [dailyKwhPrepaid, setDailyKwhPrepaid] = useState(11);
  const [seasonMode, setSeasonMode] = useState<'Summer' | 'Monsoon' | 'Winter'>('Summer');

  // Tenant & RWA DG Split
  const [totalBillSplit, setTotalBillSplit] = useState(4200);
  const [totalGridUnits, setTotalGridUnits] = useState(500);
  const [tenantAUnits, setTenantAUnits] = useState(180);
  const [tenantBUnits, setTenantBUnits] = useState(210);
  const [dgBackupCostInr, setDgBackupCostInr] = useState(900);

  // Solar System, Tilt, MPPT, Weather
  const [monthlyBillSolar, setMonthlyBillSolar] = useState(3600);
  const [solarKwInput, setSolarKwInput] = useState(3);
  const [systemCostPerKw, setSystemCostPerKw] = useState(55000);
  const [cityName, setCityName] = useState('Delhi / NCR');
  const [weatherMode, setWeatherMode] = useState<'Annual Avg' | 'Summer Clear' | 'Monsoon Cloud' | 'Winter Haze'>('Annual Avg');
  const [panelsInSeries, setPanelsInSeries] = useState(6);
  const [panelVoc, setPanelVoc] = useState(49.5);
  const [inverterMaxDcV, setInverterMaxDcV] = useState(550);
  const [grossExportRate, setGrossExportRate] = useState(3.2);

  // Solar ROI, Inflation, 80IA
  const [loanPct, setLoanPct] = useState(70);
  const [loanRatePct, setLoanRatePct] = useState(9.0);
  const [loanYears, setLoanYears] = useState(5);
  const [tariffEscalationPct, setTariffEscalationPct] = useState(5);
  const [isBusinessTaxUser, setIsBusinessTaxUser] = useState(false);

  // Battery & Inverter + Degradation + Surge + Blackout
  const [loadWatts, setLoadWatts] = useState(650);
  const [surgeMotorWatts, setSurgeMotorWatts] = useState(400);
  const [batteryAh, setBatteryAh] = useState(150);
  const [batteryVolts, setBatteryVolts] = useState(12);
  const [batteryAgeYears, setBatteryAgeYears] = useState(1);
  const [batteryType, setBatteryType] = useState<'lead-acid' | 'lithium'>('lithium');

  // VA & Phase
  const [vaValue, setVaValue] = useState(1100);
  const [powerFactor, setPowerFactor] = useState(0.8);
  const [phase, setPhase] = useState<'1ph' | '3ph'>('1ph');

  // Safety Wiring, MCB, RCCB, Voltage Drop
  const [circuitWatts, setCircuitWatts] = useState(3200);
  const [wireLengthM, setWireLengthM] = useState(25);
  const [wireAreaMm2, setWireAreaMm2] = useState(2.5);
  const [neutralEarthV, setNeutralEarthV] = useState(2.4);

  // EV Charging, Load Upgrade, Station Business
  const [evBatteryKwh, setEvBatteryKwh] = useState(40.5);
  const [evRangeKm, setEvRangeKm] = useState(340);
  const [evChargerKw, setEvChargerKw] = useState(7.2);
  const [evTariffInr, setEvTariffInr] = useState(8);
  const [publicChargerTariff, setPublicChargerTariff] = useState(20);
  const [monthlyKm, setMonthlyKm] = useState(1200);
  const [petrolPriceInr, setPetrolPriceInr] = useState(104);
  const [petrolMileageKmL, setPetrolMileageKmL] = useState(16);
  const [evAgeYears, setEvAgeYears] = useState(2);

  // Appliance, BEE Star, Phantom, Room Heat Load, Scrap, Festival
  const [appliancePreset, setAppliancePreset] = useState('ac-1.5t');
  const [appWatts, setAppWatts] = useState(1500);
  const [appHours, setAppHours] = useState(6);
  const [appDutyPct, setAppDutyPct] = useState(75);
  const [appTariff, setAppTariff] = useState(7.5);
  const [phantomDevicesCount, setPhantomDevicesCount] = useState(6);
  const [roomSqFt, setRoomSqFt] = useState(165);
  const [oldApplianceExtraKwhMo, setOldApplianceExtraKwhMo] = useState(55);
  const [newApplianceCostInr, setNewApplianceCostInr] = useState(38000);
  const [scrapValueInr, setScrapValueInr] = useState(4500);

  // Agriculture Pump & Head
  const [pumpHp, setPumpHp] = useState(5);
  const [pumpHoursDay, setPumpHoursDay] = useState(5);
  const [agriTariff, setAgriTariff] = useState(2.5);
  const [borewellDepthFt, setBorewellDepthFt] = useState(120);

  // Commercial PF, 3-Phase R-Y-B Balance, DG vs Solar
  const [commKwh, setCommKwh] = useState(2400);
  const [commContractKva, setCommContractKva] = useState(20);
  const [commCurrentPf, setCommCurrentPf] = useState(0.82);
  const [commDemandRate, setCommDemandRate] = useState(420);
  const [commEnergyRate, setCommEnergyRate] = useState(9.2);
  const [phaseRAmps, setPhaseRAmps] = useState(28);
  const [phaseYAmps, setPhaseYAmps] = useState(14);
  const [phaseBAmps, setPhaseBAmps] = useState(19);
  const [dgMonthlyHours, setDgMonthlyHours] = useState(45);
  const [dgFuelCostPerHr, setDgFuelCostPerHr] = useState(320);

  // Conversions
  const [convValue, setConvValue] = useState(10);
  const [convFrom, setConvFrom] = useState<'kW' | 'W' | 'HP' | 'BTU/hr'>('kW');

  const handleReset = () => {
    setUnits(320);
    setSanctionedKw(3);
    setPrevReading(12400);
    setCurrReading(12740);
    setSolarKwInput(3);
    setLoadWatts(650);
    setEvBatteryKwh(40.5);
    setAppHours(6);
    setPumpHp(5);
    setSavedMsg('');
  };

  const computed = useMemo(() => {
    switch (calc.slug) {
      case 'electricity-bill': {
        const main = computeDiscomBill(discomId, units, sanctionedKw, todOffPeakPct);
        const alt = computeDiscomBill(compareDiscomId, units, sanctionedKw, todOffPeakPct);
        const optimalKw = Math.max(1, Math.ceil(peakLoadObservedKw));
        const loadOptSavingYr = Math.max(0, (sanctionedKw - optimalKw) * main.discom.fixedChargePerKw * 12);
        const fppasPctOfBill = main.total > 0 ? ((main.facCharge + main.duty) / main.total) * 100 : 0;

        return {
          headlineLabel: lang === 'hi' ? 'अनुमानित मासिक बिजली बिल' : 'Estimated Monthly Bill',
          headlineValue: formatInr(main.total),
          metrics: [
            { label: 'Energy Charge', value: formatInr(main.energyCharge) },
            { label: 'Fixed Charge', value: formatInr(main.fixedCharge) },
            { label: 'FPPAS / FAC + Duty', value: `${formatInr(main.facCharge + main.duty)} (${fppasPctOfBill.toFixed(0)}%)` },
            { label: 'ToD Off-Peak Rebate', value: `-${formatInr(main.todRebate)}` },
            { label: `Compare (${alt.discom.shortCode})`, value: formatInr(alt.total) },
            { label: `Load Opt (${optimalKw}kW) Yr Save`, value: formatInr(loadOptSavingYr) },
          ],
          note: `${main.discom.shortCode} (${main.discom.state}) vs ${alt.discom.shortCode} (${alt.discom.state}) · Verified ${main.discom.lastVerifiedDate}`,
          breakdown: [
            ...main.slabRows.map((r) => `${r.label}: ${r.units} kWh × ₹${r.rate.toFixed(2)} = ${formatInr(r.amount)}`),
            `Multi-State Delta: ${main.discom.shortCode} (${formatInr(main.total)}) vs ${alt.discom.shortCode} (${formatInr(alt.total)})`,
            `Sanctioned Load Check: Observing ${peakLoadObservedKw} kW peak vs ${sanctionedKw} kW sanctioned could save ${formatInr(loadOptSavingYr)}/yr in fixed charges if downgraded.`,
          ],
        };
      }

      case 'unit-cost': {
        const totalUnits = Math.max(0, (currReading - prevReading) * mf);
        const perUnit = totalUnits > 0 ? billPaidInr / totalUnits : 0;
        const unitDiff = totalUnits - lastMonthUnits;
        const billDiff = billPaidInr - lastMonthBillInr;
        const prevRate = lastMonthUnits > 0 ? lastMonthBillInr / lastMonthUnits : 0;
        return {
          headlineLabel: lang === 'hi' ? 'कुल खपत व बिल अंतर' : 'Consumed Units & Bill Diff',
          headlineValue: `${totalUnits.toFixed(1)} kWh`,
          metrics: [
            { label: 'Effective Rate', value: `₹${perUnit.toFixed(2)} / kWh` },
            { label: 'Units Diff vs Last Mo', value: `${unitDiff >= 0 ? '+' : ''}${unitDiff.toFixed(1)} kWh` },
            { label: 'Bill Diff vs Last Mo', value: `${billDiff >= 0 ? '+' : ''}${formatInr(billDiff)}` },
            { label: 'Rate Change', value: `₹${(perUnit - prevRate).toFixed(2)}/kWh` },
          ],
          note: 'Side-by-side two-bill diff compares both unit consumption jump and tariff rate slab creep.',
          breakdown: [
            `Reading Delta: (${currReading} − ${prevReading}) × ${mf} = ${totalUnits.toFixed(1)} kWh`,
            `Previous Month: ${lastMonthUnits} kWh (${formatInr(lastMonthBillInr)} @ ₹${prevRate.toFixed(2)}/kWh)`,
            `Current Month: ${totalUnits.toFixed(1)} kWh (${formatInr(billPaidInr)} @ ₹${perUnit.toFixed(2)}/kWh)`,
          ],
        };
      }

      case 'bill-anomaly': {
        const meterUnits = Math.max(0, (currReading - prevReading) * mf);
        const readingMismatch = Math.abs(billedUnits - meterUnits) > 5;
        const spikePct = avg3MonthUnits > 0 ? ((billedUnits - avg3MonthUnits) / avg3MonthUnits) * 100 : 0;
        const maxTheoretical = sanctionedKw * 24 * daysInCycle * 0.8;
        const impossibleLoad = billedUnits > maxTheoretical;
        const vsCityPct = cityBenchmarkKwh > 0 ? ((billedUnits - cityBenchmarkKwh) / cityBenchmarkKwh) * 100 : 0;

        const flags: string[] = [];
        if (readingMismatch) flags.push(`Billed units (${billedUnits}) differ from meter delta (${meterUnits} kWh).`);
        if (spikePct > 35) flags.push(`Jump alert: ${spikePct.toFixed(0)}% above 3-month average (${avg3MonthUnits} kWh).`);
        if (impossibleLoad) flags.push(`Exceeds 80% continuous 24x7 capacity (${maxTheoretical.toFixed(0)} kWh) of ${sanctionedKw} kW.`);
        if (flags.length === 0) flags.push('No billing jump or load capacity anomaly detected.');

        return {
          headlineLabel: lang === 'hi' ? 'विसंगति व शहर बेंचमार्क' : 'Anomaly & City Benchmark',
          headlineValue: readingMismatch || spikePct > 35 || impossibleLoad ? 'Anomaly Flagged' : 'Normal Range',
          metrics: [
            { label: 'Meter Reading Delta', value: `${meterUnits.toFixed(0)} kWh` },
            { label: 'Spike vs 3-Mo Avg', value: `${spikePct >= 0 ? '+' : ''}${spikePct.toFixed(1)}%` },
            { label: 'vs City Avg Benchmark', value: `${vsCityPct >= 0 ? '+' : ''}${vsCityPct.toFixed(1)}%` },
          ],
          note: 'Use the Consumer Rights Studio to generate a Wrong Bill / Meter Testing application if flagged.',
          breakdown: flags,
        };
      }

      case 'prepaid-runway': {
        const discom = STATE_DISCOM_DIRECTORY.find((d) => d.id === discomId) || STATE_DISCOM_DIRECTORY[0];
        const seasonMult = seasonMode === 'Summer' ? 1.32 : seasonMode === 'Monsoon' ? 1.05 : 0.82;
        const seasonalMonthlyUnits = dailyKwhPrepaid * 30 * seasonMult;
        const seasonalBill = computeDiscomBill(discomId, seasonalMonthlyUnits, sanctionedKw);
        const dailyBurn = seasonalBill.total / 30;
        const runwayDays = dailyBurn > 0 ? prepaidBalance / dailyBurn : 0;
        const postPaidLateFeeRisk = seasonalBill.total * 0.015;

        return {
          headlineLabel: lang === 'hi' ? 'प्रीपेड बैलेंस अनुमानित दिन' : 'Estimated Prepaid Balance Runway',
          headlineValue: `${runwayDays.toFixed(1)} Days`,
          metrics: [
            { label: `Daily Burn (${seasonMode})`, value: formatInr(dailyBurn) },
            { label: `${seasonMode} Monthly Est.`, value: `${Math.round(seasonalMonthlyUnits)} kWh · ${formatInr(seasonalBill.total)}` },
            { label: 'Prepaid Rebate (~1–2%)', value: formatInr(seasonalBill.total * 0.015) },
            { label: 'Postpaid Late Fee Avoided', value: formatInr(postPaidLateFeeRisk) },
          ],
          note: `Includes ${discom.shortCode} fixed charges prorated daily. Prepaid smart meters often offer ~1%–2% SERC rebate with zero late surcharge risk.`,
          breakdown: [
            `Summer Est: ${Math.round(dailyKwhPrepaid * 30 * 1.32)} kWh/mo · Winter Est: ${Math.round(dailyKwhPrepaid * 30 * 0.82)} kWh/mo`,
            `Current Balance ₹${prepaidBalance} ÷ ₹${dailyBurn.toFixed(2)}/day = ${runwayDays.toFixed(1)} days before auto-cutoff threshold.`,
          ],
        };
      }

      case 'tenant-split': {
        const commonUnits = Math.max(0, totalGridUnits - (tenantAUnits + tenantBUnits));
        const rate = totalGridUnits > 0 ? totalBillSplit / totalGridUnits : 0;
        const commonAndDgShare = (commonUnits * rate + dgBackupCostInr) / 2;
        const aShare = tenantAUnits * rate + commonAndDgShare;
        const bShare = tenantBUnits * rate + commonAndDgShare;
        return {
          headlineLabel: lang === 'hi' ? 'प्रभावी दर (DG व कॉमन सहित)' : 'Blended Rate + Common/DG',
          headlineValue: `₹${rate.toFixed(2)}/kWh`,
          metrics: [
            { label: 'Tenant / Flat A Total', value: formatInr(aShare) },
            { label: 'Tenant / Flat B Total', value: formatInr(bShare) },
            { label: 'Common + DG Split (50/50)', value: formatInr(commonAndDgShare) },
          ],
          note: 'Transparently splits DISCOM sub-meter consumption plus shared lift/pump/DG backup charges.',
          breakdown: [
            `Flat A: ${tenantAUnits} kWh × ₹${rate.toFixed(2)} + ${formatInr(commonAndDgShare)} = ${formatInr(aShare)}`,
            `Flat B: ${tenantBUnits} kWh × ₹${rate.toFixed(2)} + ${formatInr(commonAndDgShare)} = ${formatInr(bShare)}`,
          ],
        };
      }

      case 'solar-system': {
        const lat = CITY_LATITUDES[cityName] || 23.0;
        const weatherMult =
          weatherMode === 'Summer Clear' ? 1.15 : weatherMode === 'Monsoon Cloud' ? 0.72 : weatherMode === 'Winter Haze' ? 0.88 : 1.0;
        const estUnitsNeeded = Math.round(monthlyBillSolar / 7.5);
        const recKw = Math.max(1, Math.min(100, Math.round((estUnitsNeeded / 120) * 2) / 2));
        const panels540 = Math.ceil((solarKwInput * 1000) / 540);
        const monthlyGen = Math.round(solarKwInput * 122 * weatherMult);
        const annualGen = Math.round(solarKwInput * 122 * 12);
        const cfaSubsidy =
          solarKwInput <= 2 ? solarKwInput * 30000 : solarKwInput < 3 ? 60000 + (solarKwInput - 2) * 18000 : 78000;
        const netCost = Math.max(0, solarKwInput * systemCostPerKw - cfaSubsidy);
        const stringVocCold = panelsInSeries * panelVoc * 1.12;
        const mpptSafe = stringVocCold <= inverterMaxDcV;
        const netMeterAnnual = annualGen * 7.5;
        const grossMeterAnnual = annualGen * grossExportRate;

        return {
          headlineLabel: lang === 'hi' ? 'नेट सोलर लागत (सब्सिडी बाद)' : 'Estimated Net Cost (After CFA)',
          headlineValue: formatInr(netCost),
          metrics: [
            { label: 'PM Surya Ghar CFA', value: formatInr(cfaSubsidy) },
            { label: `${weatherMode} Gen`, value: `${monthlyGen} kWh/mo` },
            { label: `Optimal Tilt (${cityName})`, value: `${Math.round(lat)}° South` },
            { label: 'MPPT String Voc (Cold)', value: `${stringVocCold.toFixed(0)}V (${mpptSafe ? 'Safe' : 'Exceeds!'})` },
            { label: 'Net Metering Yr Save', value: formatInr(netMeterAnnual) },
            { label: 'Gross Metering Yr Rev', value: formatInr(grossMeterAnnual) },
          ],
          note: `Recommended ${recKw} kW (${panels540} × 540Wp). Cold-weather Voc (+12% margin) must stay below Inverter Max DC V (${inverterMaxDcV}V).`,
          breakdown: [
            `Optimal Azimuth: 180° True South · Tilt Angle for ${cityName}: ${Math.round(lat)}°`,
            `Net vs Gross Metering: Net saves ${formatInr(netMeterAnnual)}/yr (@₹7.5/kWh) vs Gross ${formatInr(grossMeterAnnual)}/yr (@₹${grossExportRate}/kWh).`,
          ],
        };
      }

      case 'solar-roi': {
        const cfa = solarKwInput >= 3 ? 78000 : solarKwInput <= 2 ? solarKwInput * 30000 : 60000 + (solarKwInput - 2) * 18000;
        const grossCapex = solarKwInput * systemCostPerKw;
        const netCapex = Math.max(10000, grossCapex - cfa);
        const principal = (netCapex * loanPct) / 100;
        const r = loanRatePct / 12 / 100;
        const n = loanYears * 12;
        const emi = r > 0 && n > 0 ? (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : 0;
        const yr1Savings = solarKwInput * 122 * 12 * 7.5;
        const paybackYrs = yr1Savings > 0 ? netCapex / yr1Savings : 0;
        const taxShield = isBusinessTaxUser ? grossCapex * 0.4 * 0.25 : 0; // 40% Accelerated Depreciation @ 25% corporate tax
        const annualCarbonCreditInr = (solarKwInput * 122 * 12 * 0.727 / 1000) * 650;

        let cumSavings25 = 0;
        for (let y = 0; y < 25; y++) {
          cumSavings25 += yr1Savings * Math.pow(1 - 0.005, y) * Math.pow(1 + tariffEscalationPct / 100, y);
        }
        const net25 = cumSavings25 - netCapex - solarKwInput * 1000 * 25 + taxShield;

        return {
          headlineLabel: lang === 'hi' ? 'अनुमानित पेबैक अवधि' : 'Estimated Payback Period',
          headlineValue: `${paybackYrs.toFixed(1)} Years`,
          metrics: [
            { label: 'Net Capex (After CFA)', value: formatInr(netCapex) },
            { label: 'Loan EMI vs Yr1 Save/mo', value: `${formatInr(emi)} vs ${formatInr(yr1Savings / 12)}` },
            { label: '25-Yr Inflation Savings', value: formatInr(cumSavings25) },
            { label: '25-Yr Net Gain (Est.)', value: formatInr(net25) },
            { label: 'Business Tax Shield (40% AD)', value: formatInr(taxShield) },
            { label: 'Carbon Credit Est./yr', value: formatInr(annualCarbonCreditInr) },
          ],
          note: 'All 25-year inflation, EMI, carbon credit & tax depreciation outputs are estimates, not guaranteed financial returns.',
          breakdown: [
            `Year-1 Monthly Bill Offset (${formatInr(yr1Savings / 12)}) vs Loan EMI (${formatInr(emi)})`,
            `25-Year Tariff Inflation @ ${tariffEscalationPct}%/yr grows annual savings substantially after loan closure.`,
          ],
        };
      }

      case 'battery-inverter': {
        const totalSurgeLoad = loadWatts + surgeMotorWatts * 2.5;
        const recVa = Math.ceil((Math.max(loadWatts, totalSurgeLoad * 0.75) / 0.8) / 50) * 50;
        const baseDod = batteryType === 'lithium' ? 0.9 : 0.5;
        const eff = batteryType === 'lithium' ? 0.94 : 0.85;
        const soh = Math.max(0.5, 1 - batteryAgeYears * (batteryType === 'lithium' ? 0.02 : 0.07));
        const usableWh = batteryVolts * batteryAh * baseDod * eff * soh;
        const backupHours = loadWatts > 0 ? usableWh / loadWatts : 0;
        const blackoutSurvivalHrs = usableWh / Math.max(120, loadWatts * 0.35);
        const lead10YrTco = 14500 * 2.5;
        const li10YrTco = 32000;

        return {
          headlineLabel: lang === 'hi' ? 'उम्र सहित अनुमानित बैकअप' : 'Age-Adjusted Backup Runtime',
          headlineValue: `${backupHours.toFixed(1)} Hours`,
          metrics: [
            { label: 'Surge-Safe Inverter Size', value: `${recVa} VA` },
            { label: 'Battery Health (SoH)', value: `${Math.round(soh * 100)}% (Yr ${batteryAgeYears})` },
            { label: 'Blackout Essential Mode', value: `${blackoutSurvivalHrs.toFixed(1)} hrs` },
            { label: '10-Yr TCO (LiFePO4 vs Tub.)', value: `${formatInr(li10YrTco)} vs ${formatInr(lead10YrTco)}` },
          ],
          note: 'Accounts for motor/fridge 2.5× starting surge and annual battery State-of-Health (SoH) degradation.',
          breakdown: [
            `Usable Energy @ ${Math.round(soh * 100)}% Health: ${(usableWh / 1000).toFixed(2)} kWh`,
            `Essential Blackout Load (Router + 2 LEDs + 1 Fan ~35% load): ${blackoutSurvivalHrs.toFixed(1)} hrs`,
          ],
        };
      }

      case 'va-watt': {
        const watts = vaValue * powerFactor;
        const voltage = phase === '1ph' ? 230 : 400;
        const amps = phase === '1ph' ? watts / (voltage * powerFactor) : watts / (Math.sqrt(3) * voltage * powerFactor);
        return {
          headlineLabel: lang === 'hi' ? 'सक्रिय पावर (Watts)' : 'Real Power (Watts)',
          headlineValue: `${watts.toFixed(0)} W`,
          metrics: [
            { label: 'Kilowatts (kW)', value: `${(watts / 1000).toFixed(3)} kW` },
            { label: 'Apparent Power (kVA)', value: `${(vaValue / 1000).toFixed(3)} kVA` },
            { label: `Current (${phase === '1ph' ? '230V 1-Ph' : '400V 3-Ph'})`, value: `${amps.toFixed(2)} A` },
          ],
          note: 'Indian domestic supply is 230V 1-Phase (50 Hz); commercial 3-Phase is 400V/415V.',
          breakdown: [`${vaValue} VA × ${powerFactor} PF = ${watts.toFixed(0)} W`],
        };
      }

      case 'safety-wiring': {
        const amps = circuitWatts / (230 * 0.9);
        const recMcb = amps <= 5 ? 6 : amps <= 8.5 ? 10 : amps <= 14 ? 16 : amps <= 21 ? 25 : 32;
        const recWireMm2 = amps <= 10 ? 1.5 : amps <= 16 ? 2.5 : amps <= 24 ? 4.0 : 6.0;
        const vDrop = (2 * wireLengthM * amps * 0.0178) / Math.max(0.5, wireAreaMm2);
        const vDropPct = (vDrop / 230) * 100;
        const earthingOk = neutralEarthV <= 3.0;

        return {
          headlineLabel: lang === 'hi' ? 'अनुशंसित MCB एवं तार गेज' : 'Recommended MCB & Copper Wire',
          headlineValue: `${recMcb}A MCB · ${recWireMm2} mm²`,
          metrics: [
            { label: 'Circuit Current', value: `${amps.toFixed(1)} A` },
            { label: 'RCCB Protection', value: '30 mA DP / FP' },
            { label: `Voltage Drop (${wireAreaMm2} mm²)`, value: `${vDropPct.toFixed(2)}% (${vDropPct < 3 ? 'OK' : 'Upsize!'})` },
            { label: 'N-E Earthing Voltage', value: `${neutralEarthV}V (${earthingOk ? 'Healthy <3V' : 'Check Earth!'})` },
          ],
          note: 'IS 732 India Wire Colors: Red/Yellow/Blue = Phase (L), Black = Neutral (N), Green = Protective Earth (PE). Always use 30mA RCCB.',
          breakdown: [
            `Load ${circuitWatts}W @ 230V = ${amps.toFixed(1)}A → Standard Curve-C ${recMcb}A MCB + ${recWireMm2} sq.mm FRLS Copper`,
            `Voltage Drop over ${wireLengthM}m run on ${wireAreaMm2}mm²: ${vDrop.toFixed(2)}V (${vDropPct.toFixed(2)}%)`,
          ],
        };
      }

      case 'ev-charging': {
        const soh = Math.max(0.7, 1 - evAgeYears * 0.025);
        const agedRange = evRangeKm * soh;
        const fullChargeKwh = evBatteryKwh / 0.9;
        const homeCost = fullChargeKwh * evTariffInr;
        const publicCost = fullChargeKwh * publicChargerTariff;
        const costPerKm = agedRange > 0 ? homeCost / agedRange : 0;
        const chargeTimeHrs = evChargerKw > 0 ? evBatteryKwh / evChargerKw : 0;
        const monthlySavings = (monthlyKm / petrolMileageKmL) * petrolPriceInr - monthlyKm * costPerKm;
        const loadUpgradeNeeded = evChargerKw > sanctionedKw * 0.7;
        const solarKwForEv = ((monthlyKm / (agedRange / evBatteryKwh)) / 120).toFixed(1);
        const stationDailyRev = 120 * (publicChargerTariff - evTariffInr) * 30;

        return {
          headlineLabel: lang === 'hi' ? 'ईवी मासिक पेट्रोल बचत' : 'Est. Monthly EV Savings vs Petrol',
          headlineValue: formatInr(monthlySavings),
          metrics: [
            { label: 'Home vs Public Full Charge', value: `${formatInr(homeCost)} vs ${formatInr(publicCost)}` },
            { label: 'Aged Range (SoH)', value: `${Math.round(agedRange)} km (${Math.round(soh * 100)}%)` },
            { label: '5-Yr Fuel Savings', value: formatInr(monthlySavings * 60) },
            { label: 'Home Load Check', value: loadUpgradeNeeded ? 'Upgrade Sanctioned kW!' : 'Load Adequate' },
            { label: 'Solar Needed for EV', value: `${solarKwForEv} kWp` },
            { label: 'CPO Station Net/mo (120u/d)', value: formatInr(stationDailyRev) },
          ],
          note: 'Follow IS-17017 EVSE safety standards, dedicated 16A/32A industrial socket or Type-2 wallbox with Type-A/B RCCB.',
          breakdown: [
            `Charge Time @ ${evChargerKw} kW: ${chargeTimeHrs.toFixed(1)} hrs · Running Cost: ₹${costPerKm.toFixed(2)}/km`,
            `EV Solar Scheduler: Charge during 10 AM – 4 PM solar peak to run nearly zero-grid.`,
          ],
        };
      }

      case 'appliance-cost': {
        const dailyKwh = (appWatts * (appDutyPct / 100) * appHours) / 1000;
        const monthlyKwh = dailyKwh * 30;
        const monthlyCost = monthlyKwh * appTariff;
        const phantomMonthlyCost = ((phantomDevicesCount * 6 * 24 * 30) / 1000) * appTariff;
        const bee5StarSavingMo = monthlyCost * 0.22;
        const recAcTons = (roomSqFt / 110).toFixed(1);
        const upgradePaybackYrs =
          oldApplianceExtraKwhMo * appTariff * 12 > 0
            ? (newApplianceCostInr - scrapValueInr) / (oldApplianceExtraKwhMo * appTariff * 12)
            : 0;

        return {
          headlineLabel: lang === 'hi' ? 'मासिक उपकरण खर्च' : 'Monthly Appliance Cost',
          headlineValue: formatInr(monthlyCost),
          metrics: [
            { label: '5-Star / Inverter Savings', value: `${formatInr(bee5StarSavingMo)}/mo` },
            { label: `Phantom Standby (${phantomDevicesCount} dev)`, value: `${formatInr(phantomMonthlyCost)}/mo` },
            { label: `Room AC Size (${roomSqFt} sq.ft)`, value: `${recAcTons} Ton` },
            { label: 'Scrap Upgrade Payback', value: `${upgradePaybackYrs.toFixed(1)} yrs` },
          ],
          note: 'Tip: Unplug TV/Set-top/Chargers (phantom load ~6W each) and set Inverter AC to 24–26°C for ~22% savings.',
          breakdown: [
            `Appliance Consumption: ${dailyKwh.toFixed(2)} kWh/day (${monthlyKwh.toFixed(1)} kWh/mo)`,
            `Scrap Upgrade: Net cost ${formatInr(newApplianceCostInr - scrapValueInr)} ÷ ${formatInr(oldApplianceExtraKwhMo * appTariff * 12)}/yr = ${upgradePaybackYrs.toFixed(1)} yrs`,
          ],
        };
      }

      case 'agriculture-pump': {
        const inputKw = (pumpHp * 0.746) / 0.82;
        const monthlyKwh = inputKw * pumpHoursDay * 30;
        const monthlyBill = monthlyKwh * agriTariff;
        const headMeters = borewellDepthFt * 0.3048;
        const estFlowLpd = Math.round((pumpHp * 75 * 0.55 * 3600 * pumpHoursDay) / Math.max(5, headMeters));
        const solarPumpKw = (pumpHp * 1.1).toFixed(1);
        return {
          headlineLabel: lang === 'hi' ? 'सोलर पंप व सिंचाई क्षमता' : 'Motor Load & Solar Pump Size',
          headlineValue: `${solarPumpKw} kWp Solar`,
          metrics: [
            { label: 'Electrical Input', value: `${inputKw.toFixed(2)} kW` },
            { label: `Est. Water @ ${borewellDepthFt}ft`, value: `${estFlowLpd.toLocaleString('en-IN')} L/day` },
            { label: 'Monthly Grid Bill', value: formatInr(monthlyBill) },
          ],
          note: 'PM-KUSUM Component B & C support solarization of agricultural pumps up to 7.5 HP via State Nodal Agencies.',
          breakdown: [`Head ${borewellDepthFt} ft (${headMeters.toFixed(1)} m) · ${pumpHp} HP pump runs ~${monthlyKwh.toFixed(0)} kWh/mo`],
        };
      }

      case 'commercial-tariff': {
        const kvah = commKwh / commCurrentPf;
        const idealKvah = commKwh / 0.98;
        const demandCharge = commContractKva * commDemandRate;
        const currentBill = demandCharge + kvah * commEnergyRate;
        const pfSaving = (kvah - idealKvah) * commEnergyRate;
        const capKvar = commKwh > 0 ? (commKwh / 240) * (Math.tan(Math.acos(commCurrentPf)) - Math.tan(Math.acos(0.98))) : 0;
        const avgPhase = (phaseRAmps + phaseYAmps + phaseBAmps) / 3;
        const maxDev = Math.max(Math.abs(phaseRAmps - avgPhase), Math.abs(phaseYAmps - avgPhase), Math.abs(phaseBAmps - avgPhase));
        const unbalancePct = avgPhase > 0 ? (maxDev / avgPhase) * 100 : 0;
        const dgMonthlyCost = dgMonthlyHours * dgFuelCostPerHr;

        return {
          headlineLabel: lang === 'hi' ? 'कमर्शियल बिल व बचत क्षमता' : 'Est. Commercial Bill',
          headlineValue: formatInr(currentBill),
          metrics: [
            { label: 'Billed kVAh', value: `${kvah.toFixed(0)} kVAh` },
            { label: 'Save @ 0.98 PF + Capacitor', value: `${formatInr(pfSaving)}/mo (${Math.max(1, capKvar).toFixed(1)} kVAR)` },
            { label: 'R-Y-B Phase Unbalance', value: `${unbalancePct.toFixed(1)}% (${unbalancePct > 15 ? 'Rebalance!' : 'Balanced'})` },
            { label: 'DG Diesel Monthly Cost', value: formatInr(dgMonthlyCost) },
          ],
          note: 'Balancing R-Y-B phases within ±10% lowers neutral current; replacing DG hours with Solar+LiFePO4 cuts ₹25–35/kWh diesel cost.',
          breakdown: [
            `Phase Currents: R=${phaseRAmps}A, Y=${phaseYAmps}A, B=${phaseBAmps}A (Target Avg: ${avgPhase.toFixed(1)}A each)`,
            `DG Replacement Potential: ${formatInr(dgMonthlyCost * 12)}/yr diesel spend`,
          ],
        };
      }

      case 'carbon-impact': {
        const co2Kg = units * 0.727;
        const annualCo2Tons = (co2Kg * 12) / 1000;
        const treesNeeded = (co2Kg * 12) / 21.77;
        return {
          headlineLabel: lang === 'hi' ? 'मासिक CO₂ उत्सर्जन / बचत' : 'Monthly CO₂ Footprint / Offset',
          headlineValue: `${co2Kg.toFixed(1)} kg CO₂`,
          metrics: [
            { label: 'Annual CO₂', value: `${annualCo2Tons.toFixed(2)} Tonnes/yr` },
            { label: 'Mature Tree Equivalent', value: `${Math.round(treesNeeded)} trees/yr` },
            { label: 'CEA Grid Factor', value: '0.727 kg/kWh' },
          ],
          note: 'Based on Central Electricity Authority (CEA) India weighted average grid emission factor.',
          breakdown: [`${units} kWh/mo × 0.727 = ${co2Kg.toFixed(1)} kg CO₂/month`],
        };
      }

      case 'power-conversions':
      default: {
        let watts = convValue;
        if (convFrom === 'kW') watts = convValue * 1000;
        else if (convFrom === 'HP') watts = convValue * 745.7;
        else if (convFrom === 'BTU/hr') watts = convValue * 0.293071;
        return {
          headlineLabel: lang === 'hi' ? 'किलोवाट (kW) मान' : 'Kilowatts (kW)',
          headlineValue: `${(watts / 1000).toFixed(3)} kW`,
          metrics: [
            { label: 'Watts (W)', value: `${watts.toFixed(1)} W` },
            { label: 'Horsepower (HP)', value: `${(watts / 745.7).toFixed(3)} HP` },
            { label: 'BTU/hr', value: `${(watts / 0.293071).toFixed(1)} BTU/hr` },
            { label: 'kWh per 1-Hr Run', value: `${(watts / 1000).toFixed(3)} kWh` },
          ],
          note: 'Standard SI & mechanical power conversion factors (1 Mechanical HP = 745.7 W).',
          breakdown: [`Normalized to ${watts.toFixed(2)} Watts`],
        };
      }
    }
  }, [
    calc.slug, lang, discomId, compareDiscomId, units, sanctionedKw, peakLoadObservedKw, todOffPeakPct,
    prevReading, currReading, mf, billPaidInr, lastMonthBillInr, lastMonthUnits,
    avg3MonthUnits, billedUnits, daysInCycle, cityBenchmarkKwh,
    prepaidBalance, dailyKwhPrepaid, seasonMode,
    totalBillSplit, totalGridUnits, tenantAUnits, tenantBUnits, dgBackupCostInr,
    monthlyBillSolar, solarKwInput, systemCostPerKw, cityName, weatherMode, panelsInSeries, panelVoc, inverterMaxDcV, grossExportRate,
    loanPct, loanRatePct, loanYears, tariffEscalationPct, isBusinessTaxUser,
    loadWatts, surgeMotorWatts, batteryAh, batteryVolts, batteryAgeYears, batteryType,
    vaValue, powerFactor, phase, circuitWatts, wireLengthM, wireAreaMm2, neutralEarthV,
    evBatteryKwh, evRangeKm, evChargerKw, evTariffInr, publicChargerTariff, monthlyKm, petrolPriceInr, petrolMileageKmL, evAgeYears,
    appWatts, appHours, appDutyPct, appTariff, phantomDevicesCount, roomSqFt, oldApplianceExtraKwhMo, newApplianceCostInr, scrapValueInr,
    pumpHp, pumpHoursDay, agriTariff, borewellDepthFt,
    commKwh, commContractKva, commCurrentPf, commDemandRate, commEnergyRate, phaseRAmps, phaseYAmps, phaseBAmps, dgMonthlyHours, dgFuelCostPerHr,
    convValue, convFrom,
  ]);

  const handleSaveVault = async () => {
    try {
      await putRecord('calculations', {
        id: `CALC-${Date.now()}`,
        createdAt: new Date().toISOString(),
        calculatorSlug: calc.slug,
        title: lang === 'hi' ? calc.nameHi : calc.name,
        summary: `${computed.headlineLabel}: ${computed.headlineValue}`,
        inputs: { discomId, units, sanctionedKw },
        outputs: Object.fromEntries(computed.metrics.map((m) => [m.label, m.value])),
      });
      setSavedMsg(lang === 'hi' ? 'Personal Energy Vault में सेव किया गया।' : 'Saved to Personal Energy Vault.');
      setTimeout(() => setSavedMsg(''), 3000);
    } catch {
      setSavedMsg('Could not access IndexedDB.');
    }
  };

  const handleExportPdf = () => {
    generateEwattPdf({
      filename: `ewatt-${calc.slug}-report.pdf`,
      title: calc.name,
      subtitle: `${calc.category} · ${computed.headlineLabel}: ${computed.headlineValue}`,
      sections: [
        { heading: 'Calculated Metrics', lines: computed.metrics.map((m) => `${m.label}: ${m.value}`) },
        { heading: 'Formula & Breakdown', lines: [calc.formulaNote, ...computed.breakdown] },
      ],
      disclaimer: `${computed.note} — All E-WATT calculations are estimates; verify final tariffs with your official DISCOM/SERC.`,
    });
  };

  const handleExportCsv = () => {
    const rows = [['Metric', 'Value'], [computed.headlineLabel, computed.headlineValue], ...computed.metrics.map((m) => [m.label, m.value])];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadTextFile(`ewatt-${calc.slug}.csv`, csv, 'text/csv');
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedMsg(lang === 'hi' ? 'लिंक कॉपी हो गया' : 'Link copied');
      setTimeout(() => setCopiedMsg(''), 2500);
    } catch {
      setCopiedMsg(window.location.href);
    }
  };

  const applyAppliancePreset = (preset: string) => {
    setAppliancePreset(preset);
    const presets: Record<string, { w: number; h: number; d: number }> = {
      'ac-1.5t': { w: 1500, h: 6, d: 75 },
      fridge: { w: 180, h: 24, d: 45 },
      geyser: { w: 2000, h: 1, d: 100 },
      fan: { w: 75, h: 14, d: 100 },
      bldc: { w: 32, h: 14, d: 100 },
      pump: { w: 750, h: 1, d: 100 },
      washing: { w: 500, h: 1, d: 80 },
      tv: { w: 110, h: 5, d: 100 },
      diwali: { w: 350, h: 6, d: 100 },
    };
    if (presets[preset]) {
      setAppWatts(presets[preset].w);
      setAppHours(presets[preset].h);
      setAppDutyPct(presets[preset].d);
    }
  };

  const related = CALCULATOR_CATALOG.filter((c) => c.slug !== calc.slug).slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <button type="button" onClick={() => navigate('/calculators')} className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer">
            ← {lang === 'hi' ? 'सभी कैलकुलेटर' : 'All Calculators'}
          </button>
          <p className="text-xs text-slate-500 dark:text-slate-400">{lang === 'hi' ? calc.categoryHi : calc.category}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {lang === 'hi' ? calc.nameHi : calc.name}
          </h1>
        </div>
        <button type="button" onClick={handleReset} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{lang === 'hi' ? 'रीसेट' : 'Reset'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {lang === 'hi' ? 'इनपुट पैरामीटर' : 'Input Parameters'}
          </h2>

          {calc.slug === 'electricity-bill' && (
            <>
              <FieldLabel label="Primary State & DISCOM (All 28 States + 8 UTs)">
                <select value={discomId} onChange={(e) => setDiscomId(e.target.value)} className="ewatt-input">
                  {STATE_DISCOM_DIRECTORY.map((d) => (
                    <option key={d.id} value={d.id}>{d.state} — {d.shortCode}</option>
                  ))}
                </select>
              </FieldLabel>
              <FieldLabel label="Compare Against DISCOM">
                <select value={compareDiscomId} onChange={(e) => setCompareDiscomId(e.target.value)} className="ewatt-input">
                  {STATE_DISCOM_DIRECTORY.map((d) => (
                    <option key={d.id} value={d.id}>{d.state} — {d.shortCode}</option>
                  ))}
                </select>
              </FieldLabel>
              <NumField label="Monthly Units (kWh)" value={units} onChange={setUnits} min={0} max={20000} />
              <NumField label="Sanctioned Load (kW)" value={sanctionedKw} onChange={setSanctionedKw} min={1} max={100} step={0.5} />
              <NumField label="Observed Peak Load (kW) — for Load Optimizer" value={peakLoadObservedKw} onChange={setPeakLoadObservedKw} min={0.5} max={100} step={0.5} />
              <NumField label="Off-Peak / Solar-Hour ToD Usage (%)" value={todOffPeakPct} onChange={setTodOffPeakPct} min={0} max={100} />
            </>
          )}

          {calc.slug === 'unit-cost' && (
            <>
              <NumField label="Current Month Prev Reading (kWh)" value={prevReading} onChange={setPrevReading} min={0} />
              <NumField label="Current Month Curr Reading (kWh)" value={currReading} onChange={setCurrReading} min={0} />
              <NumField label="Multiplying Factor (MF)" value={mf} onChange={setMf} min={1} max={100} />
              <NumField label="Current Bill Amount (₹)" value={billPaidInr} onChange={setBillPaidInr} min={0} />
              <NumField label="Last Month Units (kWh) — Diff Check" value={lastMonthUnits} onChange={setLastMonthUnits} min={1} />
              <NumField label="Last Month Bill Amount (₹) — Diff Check" value={lastMonthBillInr} onChange={setLastMonthBillInr} min={0} />
            </>
          )}

          {calc.slug === 'bill-anomaly' && (
            <>
              <NumField label="Previous Reading (kWh)" value={prevReading} onChange={setPrevReading} min={0} />
              <NumField label="Current Reading (kWh)" value={currReading} onChange={setCurrReading} min={0} />
              <NumField label="Billed Units on Statement (kWh)" value={billedUnits} onChange={setBilledUnits} min={0} />
              <NumField label="3-Month Average (kWh)" value={avg3MonthUnits} onChange={setAvg3MonthUnits} min={1} />
              <NumField label="City Household Benchmark (kWh)" value={cityBenchmarkKwh} onChange={setCityBenchmarkKwh} min={1} />
              <NumField label="Sanctioned Load (kW)" value={sanctionedKw} onChange={setSanctionedKw} min={1} />
              <NumField label="Billing Days" value={daysInCycle} onChange={setDaysInCycle} min={1} max={90} />
            </>
          )}

          {calc.slug === 'prepaid-runway' && (
            <>
              <FieldLabel label="State & DISCOM">
                <select value={discomId} onChange={(e) => setDiscomId(e.target.value)} className="ewatt-input">
                  {STATE_DISCOM_DIRECTORY.map((d) => (
                    <option key={d.id} value={d.id}>{d.state} — {d.shortCode}</option>
                  ))}
                </select>
              </FieldLabel>
              <NumField label="Available Prepaid Balance (₹)" value={prepaidBalance} onChange={setPrepaidBalance} min={0} />
              <NumField label="Average Daily Usage (kWh/day)" value={dailyKwhPrepaid} onChange={setDailyKwhPrepaid} min={0.5} step={0.5} />
              <NumField label="Sanctioned Load (kW)" value={sanctionedKw} onChange={setSanctionedKw} min={1} />
              <FieldLabel label="Season Mode">
                <select value={seasonMode} onChange={(e) => setSeasonMode(e.target.value as 'Summer' | 'Monsoon' | 'Winter')} className="ewatt-input">
                  <option value="Summer">Summer Peak (+32% AC load)</option>
                  <option value="Monsoon">Monsoon (+5%)</option>
                  <option value="Winter">Winter (−18%)</option>
                </select>
              </FieldLabel>
            </>
          )}

          {calc.slug === 'tenant-split' && (
            <>
              <NumField label="Total Main DISCOM Bill (₹)" value={totalBillSplit} onChange={setTotalBillSplit} min={0} />
              <NumField label="Total Main Meter Units (kWh)" value={totalGridUnits} onChange={setTotalGridUnits} min={1} />
              <NumField label="Flat / Tenant A Sub-meter (kWh)" value={tenantAUnits} onChange={setTenantAUnits} min={0} />
              <NumField label="Flat / Tenant B Sub-meter (kWh)" value={tenantBUnits} onChange={setTenantBUnits} min={0} />
              <NumField label="RWA DG Backup / Lift Charge (₹)" value={dgBackupCostInr} onChange={setDgBackupCostInr} min={0} />
            </>
          )}

          {calc.slug === 'solar-system' && (
            <>
              <NumField label="Current Monthly Bill (₹)" value={monthlyBillSolar} onChange={setMonthlyBillSolar} min={0} />
              <NumField label="Planned Solar Capacity (kW)" value={solarKwInput} onChange={setSolarKwInput} min={1} max={100} step={0.5} />
              <NumField label="System Cost per kW (₹)" value={systemCostPerKw} onChange={setSystemCostPerKw} min={30000} step={1000} />
              <FieldLabel label="Indian City (Tilt & Azimuth)">
                <select value={cityName} onChange={(e) => setCityName(e.target.value)} className="ewatt-input">
                  {Object.keys(CITY_LATITUDES).map((city) => <option key={city} value={city}>{city}</option>)}
                </select>
              </FieldLabel>
              <FieldLabel label="Weather Generation Profile">
                <select value={weatherMode} onChange={(e) => setWeatherMode(e.target.value as 'Annual Avg' | 'Summer Clear' | 'Monsoon Cloud' | 'Winter Haze')} className="ewatt-input">
                  <option value="Annual Avg">Annual Average</option>
                  <option value="Summer Clear">Summer Peak (+15%)</option>
                  <option value="Monsoon Cloud">Monsoon Cloud (−28%)</option>
                  <option value="Winter Haze">Winter Haze (−12%)</option>
                </select>
              </FieldLabel>
              <NumField label="Panels in Series String (MPPT Check)" value={panelsInSeries} onChange={setPanelsInSeries} min={1} max={30} />
              <NumField label="Panel Voc (V)" value={panelVoc} onChange={setPanelVoc} step={0.5} />
              <NumField label="Inverter Max DC Input (V)" value={inverterMaxDcV} onChange={setInverterMaxDcV} />
              <NumField label="Gross Metering Feed-in Tariff (₹/kWh)" value={grossExportRate} onChange={setGrossExportRate} step={0.2} />
            </>
          )}

          {calc.slug === 'solar-roi' && (
            <>
              <NumField label="Solar Capacity (kW)" value={solarKwInput} onChange={setSolarKwInput} min={1} max={100} step={0.5} />
              <NumField label="Cost per kW (₹)" value={systemCostPerKw} onChange={setSystemCostPerKw} step={1000} />
              <NumField label="Loan Financed (%)" value={loanPct} onChange={setLoanPct} min={0} max={100} />
              <NumField label="Loan Interest (% p.a.)" value={loanRatePct} onChange={setLoanRatePct} step={0.25} />
              <NumField label="Tenure (Years)" value={loanYears} onChange={setLoanYears} min={1} max={15} />
              <NumField label="Annual Electricity Inflation (%)" value={tariffEscalationPct} onChange={setTariffEscalationPct} min={0} max={15} step={0.5} />
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 pt-1">
                <input type="checkbox" checked={isBusinessTaxUser} onChange={(e) => setIsBusinessTaxUser(e.target.checked)} />
                <span>Include Commercial Accelerated Depreciation (40% Tax Shield)</span>
              </label>
            </>
          )}

          {calc.slug === 'battery-inverter' && (
            <>
              <NumField label="Running Backup Load (Watts)" value={loadWatts} onChange={setLoadWatts} min={50} />
              <NumField label="Heavy Motor/Fridge Surge Load (Watts)" value={surgeMotorWatts} onChange={setSurgeMotorWatts} min={0} />
              <NumField label="Battery Capacity (Ah)" value={batteryAh} onChange={setBatteryAh} min={20} />
              <FieldLabel label="System DC Voltage">
                <select value={batteryVolts} onChange={(e) => setBatteryVolts(Number(e.target.value))} className="ewatt-input">
                  <option value={12}>12V (1 Battery)</option>
                  <option value={24}>24V (2 Batteries)</option>
                  <option value={48}>48V (4 Batteries)</option>
                </select>
              </FieldLabel>
              <NumField label="Battery Age (Years)" value={batteryAgeYears} onChange={setBatteryAgeYears} min={0} max={10} />
              <FieldLabel label="Chemistry">
                <select value={batteryType} onChange={(e) => setBatteryType(e.target.value as 'lead-acid' | 'lithium')} className="ewatt-input">
                  <option value="lithium">Lithium LiFePO4 (90% DoD)</option>
                  <option value="lead-acid">Lead-Acid Tubular (50% DoD)</option>
                </select>
              </FieldLabel>
            </>
          )}

          {calc.slug === 'va-watt' && (
            <>
              <NumField label="Apparent Power (VA)" value={vaValue} onChange={setVaValue} min={1} />
              <NumField label="Power Factor (PF)" value={powerFactor} onChange={setPowerFactor} min={0.1} max={1} step={0.05} />
              <FieldLabel label="Phase">
                <select value={phase} onChange={(e) => setPhase(e.target.value as '1ph' | '3ph')} className="ewatt-input">
                  <option value="1ph">Single Phase (230V)</option>
                  <option value="3ph">Three Phase (400V)</option>
                </select>
              </FieldLabel>
            </>
          )}

          {calc.slug === 'safety-wiring' && (
            <>
              <NumField label="Circuit Load (Watts)" value={circuitWatts} onChange={setCircuitWatts} min={50} />
              <NumField label="One-Way Wire Run Length (Meters)" value={wireLengthM} onChange={setWireLengthM} min={1} />
              <FieldLabel label="Copper Wire Cross-Section (mm²)">
                <select value={wireAreaMm2} onChange={(e) => setWireAreaMm2(Number(e.target.value))} className="ewatt-input">
                  <option value={1.0}>1.0 sq.mm (Light)</option>
                  <option value={1.5}>1.5 sq.mm (Fans/Lights)</option>
                  <option value={2.5}>2.5 sq.mm (Power Sockets)</option>
                  <option value={4.0}>4.0 sq.mm (AC / Geyser)</option>
                  <option value={6.0}>6.0 sq.mm (Sub-Main / EV)</option>
                </select>
              </FieldLabel>
              <NumField label="Measured Neutral-to-Earth Voltage (V)" value={neutralEarthV} onChange={setNeutralEarthV} min={0} step={0.2} />
            </>
          )}

          {calc.slug === 'ev-charging' && (
            <>
              <NumField label="EV Battery (kWh)" value={evBatteryKwh} onChange={setEvBatteryKwh} step={0.5} />
              <NumField label="Real-World Range (km)" value={evRangeKm} onChange={setEvRangeKm} />
              <NumField label="Home Charger (kW)" value={evChargerKw} onChange={setEvChargerKw} step={0.5} />
              <NumField label="Home Sanctioned Load (kW)" value={sanctionedKw} onChange={setSanctionedKw} step={0.5} />
              <NumField label="Home Tariff (₹/kWh)" value={evTariffInr} onChange={setEvTariffInr} step={0.5} />
              <NumField label="Public DC Tariff (₹/kWh)" value={publicChargerTariff} onChange={setPublicChargerTariff} step={1} />
              <NumField label="Monthly Driving (km)" value={monthlyKm} onChange={setMonthlyKm} />
              <NumField label="EV Age (Years)" value={evAgeYears} onChange={setEvAgeYears} min={0} max={12} />
              <NumField label="Petrol Price (₹/L)" value={petrolPriceInr} onChange={setPetrolPriceInr} />
              <NumField label="Petrol Mileage (km/L)" value={petrolMileageKmL} onChange={setPetrolMileageKmL} />
            </>
          )}

          {calc.slug === 'appliance-cost' && (
            <>
              <FieldLabel label="Appliance / Lighting Preset">
                <select value={appliancePreset} onChange={(e) => applyAppliancePreset(e.target.value)} className="ewatt-input">
                  <option value="ac-1.5t">1.5 Ton Inverter AC (1500W)</option>
                  <option value="fridge">Refrigerator 300L (180W)</option>
                  <option value="geyser">Storage Geyser (2000W)</option>
                  <option value="fan">Standard Fan (75W)</option>
                  <option value="bldc">BLDC Fan (32W)</option>
                  <option value="pump">1 HP Water Pump (750W)</option>
                  <option value="washing">Washing Machine (500W)</option>
                  <option value="tv">LED TV (110W)</option>
                  <option value="diwali">Festival / Event Decorative LEDs (350W)</option>
                </select>
              </FieldLabel>
              <NumField label="Rated Power (W)" value={appWatts} onChange={setAppWatts} />
              <NumField label="Hours / Day" value={appHours} onChange={setAppHours} step={0.5} />
              <NumField label="Duty Cycle (%)" value={appDutyPct} onChange={setAppDutyPct} />
              <NumField label="Tariff (₹/kWh)" value={appTariff} onChange={setAppTariff} step={0.5} />
              <NumField label="Standby Devices Count (Phantom Load)" value={phantomDevicesCount} onChange={setPhantomDevicesCount} />
              <NumField label="Room Size (sq.ft) — AC Tonnage" value={roomSqFt} onChange={setRoomSqFt} />
              <NumField label="New 5-Star Cost (₹) — Scrap Upgrade" value={newApplianceCostInr} onChange={setNewApplianceCostInr} />
              <NumField label="Old Scrap Value (₹)" value={scrapValueInr} onChange={setScrapValueInr} />
              <NumField label="Monthly kWh Saved by Upgrade" value={oldApplianceExtraKwhMo} onChange={setOldApplianceExtraKwhMo} />
            </>
          )}

          {calc.slug === 'agriculture-pump' && (
            <>
              <NumField label="Pump Rating (HP)" value={pumpHp} onChange={setPumpHp} step={0.5} />
              <NumField label="Borewell / Total Head Depth (ft)" value={borewellDepthFt} onChange={setBorewellDepthFt} min={10} />
              <NumField label="Daily Pumping Hours" value={pumpHoursDay} onChange={setPumpHoursDay} />
              <NumField label="Agri Tariff (₹/kWh)" value={agriTariff} onChange={setAgriTariff} step={0.25} />
            </>
          )}

          {calc.slug === 'commercial-tariff' && (
            <>
              <NumField label="Monthly Active Consumption (kWh)" value={commKwh} onChange={setCommKwh} />
              <NumField label="Contract Demand (kVA)" value={commContractKva} onChange={setCommContractKva} />
              <NumField label="Current Power Factor" value={commCurrentPf} onChange={setCommCurrentPf} step={0.01} />
              <NumField label="Demand Rate (₹/kVA)" value={commDemandRate} onChange={setCommDemandRate} />
              <NumField label="Energy Rate (₹/kVAh)" value={commEnergyRate} onChange={setCommEnergyRate} step={0.2} />
              <NumField label="Phase R Current (A)" value={phaseRAmps} onChange={setPhaseRAmps} />
              <NumField label="Phase Y Current (A)" value={phaseYAmps} onChange={setPhaseYAmps} />
              <NumField label="Phase B Current (A)" value={phaseBAmps} onChange={setPhaseBAmps} />
              <NumField label="Monthly Diesel Generator (DG) Hours" value={dgMonthlyHours} onChange={setDgMonthlyHours} />
              <NumField label="DG Diesel Cost (₹/hr)" value={dgFuelCostPerHr} onChange={setDgFuelCostPerHr} />
            </>
          )}

          {calc.slug === 'carbon-impact' && (
            <NumField label="Monthly Electricity / Solar Offset (kWh)" value={units} onChange={setUnits} min={0} />
          )}

          {calc.slug === 'power-conversions' && (
            <>
              <NumField label="Value to Convert" value={convValue} onChange={setConvValue} min={0} step={0.1} />
              <FieldLabel label="Input Unit">
                <select value={convFrom} onChange={(e) => setConvFrom(e.target.value as 'kW' | 'W' | 'HP' | 'BTU/hr')} className="ewatt-input">
                  <option value="kW">Kilowatts (kW)</option>
                  <option value="W">Watts (W)</option>
                  <option value="HP">Horsepower (HP)</option>
                  <option value="BTU/hr">BTU/hr</option>
                </select>
              </FieldLabel>
            </>
          )}
        </div>

        {/* Results */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{computed.headlineLabel}</p>
                <p className="font-mono text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                  {computed.headlineValue}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={handleSaveVault} className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer">
                  <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'वॉल्ट में सेव' : 'Save to Vault'}</span>
                </button>
                <button type="button" onClick={handleExportPdf} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium cursor-pointer">
                  <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PDF</span>
                </button>
                <button type="button" onClick={handleExportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium cursor-pointer">
                  <span>CSV</span>
                </button>
                <button type="button" onClick={handleShare} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium cursor-pointer">
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copiedMsg || (lang === 'hi' ? 'शेयर' : 'Share')}</span>
                </button>
              </div>
            </div>

            {savedMsg && (
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{savedMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {computed.metrics.map((m) => (
                <div key={m.label} className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{m.label}</p>
                  <p className="font-mono text-base font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">{m.value}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{lang === 'hi' ? 'सूत्र और गणना विवरण' : 'Formula & Breakdown'}</p>
              <p className="font-mono text-xs text-slate-600 dark:text-slate-400">{calc.formulaNote}</p>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {computed.breakdown.map((line) => <li key={line}>• {line}</li>)}
              </ul>
            </div>

            <div className="flex items-start gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
              <p>{computed.note}</p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{lang === 'hi' ? 'संबंधित कैलकुलेटर' : 'Related Calculators'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {related.map((r) => (
                <button key={r.slug} type="button" onClick={() => navigate(`/calculators/${r.slug}`)} className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 hover:border-sky-500/60 transition-colors cursor-pointer">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{r.category}</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1">{lang === 'hi' ? r.nameHi : r.name}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .ewatt-input {
          width: 100%;
          border-radius: 0.625rem;
          border: 1px solid rgb(203 213 225);
          background-color: transparent;
          padding: 0.55rem 0.75rem;
          font-size: 0.875rem;
          color: inherit;
        }
        .dark .ewatt-input {
          border-color: rgb(51 65 85);
          background-color: rgb(15 23 42);
        }
      `}</style>
    </div>
  );
};

const FieldLabel: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block space-y-1.5">
    <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">{label}</span>
    {children}
  </label>
);

const NumField: React.FC<{
  label: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
}> = ({ label, value, onChange, min, max, step = 1 }) => (
  <FieldLabel label={label}>
    <input
      type="number"
      value={Number.isNaN(value) ? 0 : value}
      min={min}
      max={max}
      step={step}
      onChange={(e) => {
        const num = parseFloat(e.target.value);
        onChange(Number.isNaN(num) ? 0 : num);
      }}
      className="ewatt-input font-mono tabular-nums"
    />
  </FieldLabel>
);
