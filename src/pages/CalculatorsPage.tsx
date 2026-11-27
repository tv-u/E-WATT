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
          {lang === 'hi' ? 'ऊर्जा कैलकुलेटर लाइब्रेरी' : 'Energy Calculator Library'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {lang === 'hi'
            ? 'सभी 14 सत्यापित ऊर्जा कैलकुलेटर ऑफलाइन भी काम करते हैं। हर टूल का अपना समर्पित URL, सूत्र व्याख्या और PDF निर्यात है।'
            : '14 verified, functional energy tools covering Indian electricity slabs, solar subsidies, battery backup, EV charging, and agriculture pumps.'}
        </p>
      </div>

      {/* Interactive Category Filter Tabs */}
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

      {/* Calculator Grid */}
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

const SingleCalculatorView: React.FC<{
  calc: CalculatorMeta;
  navigate: (path: string) => void;
  lang: Language;
}> = ({ calc, navigate, lang }) => {
  const [savedMsg, setSavedMsg] = useState<string>('');
  const [copiedMsg, setCopiedMsg] = useState<string>('');

  // Shared numeric states across the 14 calculator engines
  const [discomId, setDiscomId] = useState('mh-msedcl');
  const [units, setUnits] = useState(320);
  const [sanctionedKw, setSanctionedKw] = useState(3);
  const [todOffPeakPct, setTodOffPeakPct] = useState(25);

  const [prevReading, setPrevReading] = useState(12400);
  const [currReading, setCurrReading] = useState(12740);
  const [mf, setMf] = useState(1);
  const [billPaidInr, setBillPaidInr] = useState(2850);

  const [avg3MonthUnits, setAvg3MonthUnits] = useState(260);
  const [billedUnits, setBilledUnits] = useState(490);
  const [daysInCycle, setDaysInCycle] = useState(30);

  const [totalBillSplit, setTotalBillSplit] = useState(4200);
  const [totalGridUnits, setTotalGridUnits] = useState(500);
  const [tenantAUnits, setTenantAUnits] = useState(180);
  const [tenantBUnits, setTenantBUnits] = useState(210);

  const [monthlyBillSolar, setMonthlyBillSolar] = useState(3600);
  const [solarKwInput, setSolarKwInput] = useState(3);
  const [systemCostPerKw, setSystemCostPerKw] = useState(55000);
  const [loanPct, setLoanPct] = useState(70);
  const [loanRatePct, setLoanRatePct] = useState(9.0);
  const [loanYears, setLoanYears] = useState(5);
  const [tariffEscalationPct, setTariffEscalationPct] = useState(4);

  const [loadWatts, setLoadWatts] = useState(650);
  const [batteryAh, setBatteryAh] = useState(150);
  const [batteryVolts, setBatteryVolts] = useState(12);
  const [batteryType, setBatteryType] = useState<'lead-acid' | 'lithium'>('lithium');

  const [vaValue, setVaValue] = useState(1100);
  const [powerFactor, setPowerFactor] = useState(0.8);
  const [phase, setPhase] = useState<'1ph' | '3ph'>('1ph');

  const [evBatteryKwh, setEvBatteryKwh] = useState(40.5);
  const [evRangeKm, setEvRangeKm] = useState(340);
  const [evChargerKw, setEvChargerKw] = useState(7.2);
  const [evTariffInr, setEvTariffInr] = useState(8);
  const [monthlyKm, setMonthlyKm] = useState(1200);
  const [petrolPriceInr, setPetrolPriceInr] = useState(104);
  const [petrolMileageKmL, setPetrolMileageKmL] = useState(16);

  const [appliancePreset, setAppliancePreset] = useState('ac-1.5t');
  const [appWatts, setAppWatts] = useState(1500);
  const [appHours, setAppHours] = useState(6);
  const [appDutyPct, setAppDutyPct] = useState(75);
  const [appTariff, setAppTariff] = useState(7.5);

  const [pumpHp, setPumpHp] = useState(5);
  const [pumpHoursDay, setPumpHoursDay] = useState(5);
  const [agriTariff, setAgriTariff] = useState(2.5);

  const [commKwh, setCommKwh] = useState(2400);
  const [commContractKva, setCommContractKva] = useState(20);
  const [commCurrentPf, setCommCurrentPf] = useState(0.82);
  const [commDemandRate, setCommDemandRate] = useState(420);
  const [commEnergyRate, setCommEnergyRate] = useState(9.2);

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

  // Compute structured results per slug
  const computed = useMemo(() => {
    const discom = STATE_DISCOM_DIRECTORY.find((d) => d.id === discomId) || STATE_DISCOM_DIRECTORY[0];

    switch (calc.slug) {
      case 'electricity-bill': {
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
        const todRebate = energyCharge * (todOffPeakPct / 100) * 0.15; // illustrative 15% ToD off-peak rebate
        const total = Math.max(0, energyCharge + fixedCharge + facCharge + duty - todRebate);

        return {
          headlineLabel: lang === 'hi' ? 'अनुमानित मासिक बिजली बिल' : 'Estimated Monthly Bill',
          headlineValue: formatInr(total),
          metrics: [
            { label: 'Energy Charge', value: formatInr(energyCharge) },
            { label: 'Fixed Charge', value: formatInr(fixedCharge) },
            { label: 'FAC / FPPCA', value: formatInr(facCharge) },
            { label: `Electricity Duty (${discom.electricityDutyPct}%)`, value: formatInr(duty) },
            { label: 'ToD Off-Peak Rebate (Est.)', value: `-${formatInr(todRebate)}` },
            { label: 'Effective Cost / Unit', value: `₹${units > 0 ? (total / units).toFixed(2) : '0.00'}/kWh` },
          ],
          note: `Reference: ${discom.shortCode} (${discom.state}) · Effective ${discom.effectiveFrom} · Verified ${discom.lastVerifiedDate}`,
          breakdown: slabRows.map(
            (r) => `${r.label}: ${r.units} kWh × ₹${r.rate.toFixed(2)} = ${formatInr(r.amount)}`
          ),
        };
      }

      case 'unit-cost': {
        const totalUnits = Math.max(0, (currReading - prevReading) * mf);
        const perUnit = totalUnits > 0 ? billPaidInr / totalUnits : 0;
        return {
          headlineLabel: lang === 'hi' ? 'कुल खपत यूनिट' : 'Total Consumed Units',
          headlineValue: `${totalUnits.toFixed(1)} kWh`,
          metrics: [
            { label: 'Cost Per Unit', value: `₹${perUnit.toFixed(2)} / kWh` },
            { label: 'Daily Average (30d)', value: `${(totalUnits / 30).toFixed(2)} kWh/day` },
            { label: 'Daily Cost', value: formatInr(billPaidInr / 30) },
          ],
          note: 'Verify Multiplying Factor (MF) printed on your bill (1 for most single-phase domestic meters).',
          breakdown: [
            `(${currReading} - ${prevReading}) × ${mf} = ${totalUnits.toFixed(1)} kWh`,
            `₹${billPaidInr} ÷ ${totalUnits.toFixed(1)} kWh = ₹${perUnit.toFixed(2)}/kWh`,
          ],
        };
      }

      case 'bill-anomaly': {
        const meterUnits = Math.max(0, (currReading - prevReading) * mf);
        const readingMismatch = Math.abs(billedUnits - meterUnits) > 5;
        const spikePct = avg3MonthUnits > 0 ? ((billedUnits - avg3MonthUnits) / avg3MonthUnits) * 100 : 0;
        const maxTheoretical = sanctionedKw * 24 * daysInCycle * 0.8;
        const impossibleLoad = billedUnits > maxTheoretical;

        const flags: string[] = [];
        if (readingMismatch) flags.push(`Billed units (${billedUnits}) differ from meter delta (${meterUnits} kWh).`);
        if (spikePct > 35) flags.push(`Consumption is ${spikePct.toFixed(0)}% above your 3-month average (${avg3MonthUnits} kWh).`);
        if (impossibleLoad) flags.push(`Billed units exceed 80% continuous 24x7 capacity (${maxTheoretical.toFixed(0)} kWh) of ${sanctionedKw} kW load.`);
        if (flags.length === 0) flags.push('No major mathematical anomaly detected against entered parameters.');

        return {
          headlineLabel: lang === 'hi' ? 'विसंगति जांच परिणाम' : 'Anomaly Assessment',
          headlineValue: flags.length > 0 && (readingMismatch || spikePct > 35 || impossibleLoad)
            ? (lang === 'hi' ? 'जांच आवश्यक' : 'Review Recommended')
            : (lang === 'hi' ? 'सामान्य सीमा' : 'Within Normal Range'),
          metrics: [
            { label: 'Meter Reading Delta', value: `${meterUnits.toFixed(0)} kWh` },
            { label: 'Spike vs 3-Mo Avg', value: `${spikePct >= 0 ? '+' : ''}${spikePct.toFixed(1)}%` },
            { label: '80% Load Ceiling', value: `${maxTheoretical.toFixed(0)} kWh` },
          ],
          note: 'If reading mismatch or unexplained spike exists, document a dated meter photo and submit a Wrong Bill Complaint.',
          breakdown: flags,
        };
      }

      case 'tenant-split': {
        const commonUnits = Math.max(0, totalGridUnits - (tenantAUnits + tenantBUnits));
        const rate = totalGridUnits > 0 ? totalBillSplit / totalGridUnits : 0;
        const commonShare = (commonUnits * rate) / 2;
        const aShare = tenantAUnits * rate + commonShare;
        const bShare = tenantBUnits * rate + commonShare;
        return {
          headlineLabel: lang === 'hi' ? 'प्रभावी प्रति यूनिट दर' : 'Effective Blended Rate',
          headlineValue: `₹${rate.toFixed(2)}/kWh`,
          metrics: [
            { label: 'Tenant A Total Share', value: formatInr(aShare) },
            { label: 'Tenant B Total Share', value: formatInr(bShare) },
            { label: 'Common Area Units', value: `${commonUnits} kWh (${formatInr(commonUnits * rate)})` },
          ],
          note: 'Common area units (water pump, staircase lights) and fixed charges are blended evenly.',
          breakdown: [
            `Tenant A: ${tenantAUnits} kWh + ${(commonUnits / 2).toFixed(1)} common = ${formatInr(aShare)}`,
            `Tenant B: ${tenantBUnits} kWh + ${(commonUnits / 2).toFixed(1)} common = ${formatInr(bShare)}`,
          ],
        };
      }

      case 'solar-system': {
        const estUnitsNeeded = Math.round(monthlyBillSolar / 7.5);
        const recKw = Math.max(1, Math.min(100, Math.round((estUnitsNeeded / 120) * 2) / 2));
        const panels540 = Math.ceil((solarKwInput * 1000) / 540);
        const roofSqFt = Math.round(solarKwInput * 90);
        const monthlyGen = Math.round(solarKwInput * 122);
        const annualGen = monthlyGen * 12;
        const cfaSubsidy =
          solarKwInput <= 2
            ? solarKwInput * 30000
            : solarKwInput < 3
            ? 60000 + (solarKwInput - 2) * 18000
            : 78000;
        const grossCost = solarKwInput * systemCostPerKw;
        const netCost = Math.max(0, grossCost - cfaSubsidy);
        return {
          headlineLabel: lang === 'hi' ? 'सोलर सिस्टम अनुमान (अनुमानित)' : 'Estimated Net System Cost',
          headlineValue: formatInr(netCost),
          metrics: [
            { label: 'PM Surya Ghar CFA Subsidy', value: formatInr(cfaSubsidy) },
            { label: 'Gross Cost (Before Subsidy)', value: formatInr(grossCost) },
            { label: '540 Wp Panel Count', value: `${panels540} panels` },
            { label: 'Shadow-Free Roof Needed', value: `${roofSqFt} sq.ft` },
            { label: 'Est. Monthly Generation', value: `${monthlyGen} kWh` },
            { label: 'Recommended Capacity', value: `${recKw} kW` },
          ],
          note: 'Estimates based on MNRE PM Surya Ghar residential CFA slabs (max ₹78,000 for ≥3 kW) & ~4 kWh/kW/day average Indian irradiance.',
          breakdown: [
            `Annual Generation Estimate: ~${annualGen.toLocaleString('en-IN')} kWh/year`,
            `CO₂ Offset Estimate: ~${Math.round(annualGen * 0.727).toLocaleString('en-IN')} kg/year`,
          ],
        };
      }

      case 'solar-roi': {
        const cfa = solarKwInput >= 3 ? 78000 : solarKwInput <= 2 ? solarKwInput * 30000 : 60000 + (solarKwInput - 2) * 18000;
        const netCapex = Math.max(10000, solarKwInput * systemCostPerKw - cfa);
        const principal = (netCapex * loanPct) / 100;
        const r = loanRatePct / 12 / 100;
        const n = loanYears * 12;
        const emi = r > 0 && n > 0 ? (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : 0;
        const yr1Savings = solarKwInput * 122 * 12 * 7.5;
        const paybackYrs = yr1Savings > 0 ? netCapex / yr1Savings : 0;

        let cumSavings25 = 0;
        for (let y = 0; y < 25; y++) {
          const deg = Math.pow(1 - 0.005, y);
          const esc = Math.pow(1 + tariffEscalationPct / 100, y);
          cumSavings25 += yr1Savings * deg * esc;
        }
        const maintenance25 = solarKwInput * 1000 * 25;
        const net25 = cumSavings25 - netCapex - maintenance25;

        return {
          headlineLabel: lang === 'hi' ? 'अनुमानित पेबैक अवधि (अनुमान)' : 'Estimated Payback Period',
          headlineValue: `${paybackYrs.toFixed(1)} Years`,
          metrics: [
            { label: 'Net Capex (After CFA)', value: formatInr(netCapex) },
            { label: `Monthly Loan EMI (${loanPct}%)`, value: formatInr(emi) },
            { label: 'Year-1 Bill Savings (Est.)', value: formatInr(yr1Savings) },
            { label: '25-Yr Net Gain (Est.)', value: formatInr(net25) },
          ],
          note: 'Financial projections are estimates only (assumes 0.5%/yr panel degradation & user tariff escalation), NOT guaranteed financial returns.',
          breakdown: [
            `25-Year Gross Bill Savings Estimate: ${formatInr(cumSavings25)}`,
            `Estimated 25-Year Maintenance: ${formatInr(maintenance25)}`,
          ],
        };
      }

      case 'battery-inverter': {
        const recVa = Math.ceil((loadWatts / 0.8) / 50) * 50;
        const dod = batteryType === 'lithium' ? 0.9 : 0.5;
        const eff = batteryType === 'lithium' ? 0.94 : 0.85;
        const usableWh = batteryVolts * batteryAh * dod * eff;
        const backupHours = loadWatts > 0 ? usableWh / loadWatts : 0;
        const chargeHours = (batteryAh * 0.8) / (batteryAh * 0.12);
        const leadCost10Yr = 14500 * 2.5;
        const liCost10Yr = 32000;
        return {
          headlineLabel: lang === 'hi' ? 'अनुमानित बैटरी बैकअप समय' : 'Estimated Backup Runtime',
          headlineValue: `${backupHours.toFixed(1)} Hours`,
          metrics: [
            { label: 'Recommended Inverter Size', value: `${recVa} VA` },
            { label: 'Usable Energy', value: `${(usableWh / 1000).toFixed(2)} kWh` },
            { label: 'Est. Full Charge Time', value: `${chargeHours.toFixed(1)} hrs` },
            { label: '10-Yr Est. (LiFePO4 vs Lead)', value: `${formatInr(liCost10Yr)} vs ${formatInr(leadCost10Yr)}` },
          ],
          note: 'Lithium LiFePO4 offers ~90% DoD & 2,000+ cycles vs Lead-Acid ~50% DoD & 500 cycles. Account for 2.5× starting surge on pumps/fridges.',
          breakdown: [
            `Battery Bank: ${batteryVolts}V × ${batteryAh}Ah = ${(batteryVolts * batteryAh) / 1000} kWh gross`,
            `Usable at ${(dod * 100).toFixed(0)}% DoD & ${(eff * 100).toFixed(0)}% inverter efficiency: ${(usableWh / 1000).toFixed(2)} kWh`,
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
          note: 'Indian domestic supply is 230V single-phase (50 Hz); commercial 3-phase is 400V/415V line-to-line.',
          breakdown: [`${vaValue} VA × ${powerFactor} PF = ${watts.toFixed(0)} W`],
        };
      }

      case 'ev-charging': {
        const fullChargeKwh = evBatteryKwh / 0.9; // 90% charging efficiency
        const fullChargeCost = fullChargeKwh * evTariffInr;
        const costPerKm = evRangeKm > 0 ? fullChargeCost / evRangeKm : 0;
        const chargeTimeHrs = evChargerKw > 0 ? evBatteryKwh / evChargerKw : 0;
        const monthlyEvCost = monthlyKm * costPerKm;
        const monthlyPetrolCost = (monthlyKm / petrolMileageKmL) * petrolPriceInr;
        const monthlySavings = monthlyPetrolCost - monthlyEvCost;
        return {
          headlineLabel: lang === 'hi' ? 'मासिक ईंधन बचत (अनुमानित)' : 'Estimated Monthly Savings vs Petrol',
          headlineValue: formatInr(monthlySavings),
          metrics: [
            { label: 'EV Running Cost / km', value: `₹${costPerKm.toFixed(2)}/km` },
            { label: 'Petrol Cost / km', value: `₹${(petrolPriceInr / petrolMileageKmL).toFixed(2)}/km` },
            { label: '0–100% Charge Cost', value: formatInr(fullChargeCost) },
            { label: `Charge Time (${evChargerKw} kW)`, value: `${chargeTimeHrs.toFixed(1)} hrs` },
          ],
          note: 'Follow manufacturer guidelines & IS-17017 / Type-2 AC or CCS2 DC safety standards with proper earthing and RCCB protection.',
          breakdown: [
            `Monthly EV Charging (${monthlyKm} km): ${formatInr(monthlyEvCost)}`,
            `Monthly Petrol Equivalent: ${formatInr(monthlyPetrolCost)}`,
            `Annual Estimated Savings: ${formatInr(monthlySavings * 12)}`,
          ],
        };
      }

      case 'appliance-cost': {
        const dailyKwh = (appWatts * (appDutyPct / 100) * appHours) / 1000;
        const monthlyKwh = dailyKwh * 30;
        const monthlyCost = monthlyKwh * appTariff;
        return {
          headlineLabel: lang === 'hi' ? 'मासिक उपकरण खर्च' : 'Monthly Appliance Cost',
          headlineValue: formatInr(monthlyCost),
          metrics: [
            { label: 'Daily Consumption', value: `${dailyKwh.toFixed(2)} kWh/day` },
            { label: 'Monthly Units', value: `${monthlyKwh.toFixed(1)} kWh` },
            { label: 'Annual Cost (Est.)', value: formatInr(monthlyCost * 12) },
          ],
          note: 'Setting inverter AC to 24–26°C instead of 18°C typically lowers compressor duty cycle and saves ~18–24% energy.',
          breakdown: [
            `${appWatts}W × ${appDutyPct}% duty × ${appHours} hrs/day = ${dailyKwh.toFixed(2)} kWh/day`,
          ],
        };
      }

      case 'agriculture-pump': {
        const inputKw = (pumpHp * 0.746) / 0.82;
        const monthlyKwh = inputKw * pumpHoursDay * 30;
        const monthlyBill = monthlyKwh * agriTariff;
        const solarPumpKw = (pumpHp * 1.1).toFixed(1);
        return {
          headlineLabel: lang === 'hi' ? 'मोटर इनपुट लोड' : 'Motor Electrical Load',
          headlineValue: `${inputKw.toFixed(2)} kW`,
          metrics: [
            { label: 'Monthly Grid Consumption', value: `${monthlyKwh.toFixed(0)} kWh` },
            { label: 'Est. Monthly Grid Cost', value: formatInr(monthlyBill) },
            { label: 'PM-KUSUM Solar Array', value: `${solarPumpKw} kWp` },
          ],
          note: 'PM-KUSUM Component B & C support solarization of agricultural pumps up to 7.5 HP via State Nodal Agencies.',
          breakdown: [`${pumpHp} HP × 0.746 ÷ 0.82 motor eff = ${inputKw.toFixed(2)} kW`],
        };
      }

      case 'commercial-tariff': {
        const kvah = commKwh / commCurrentPf;
        const idealKvah = commKwh / 0.98;
        const savedKvah = kvah - idealKvah;
        const demandCharge = commContractKva * commDemandRate;
        const currentEnergyBill = kvah * commEnergyRate;
        const potentialSaving = savedKvah * commEnergyRate;
        return {
          headlineLabel: lang === 'hi' ? 'अनुमानित कमर्शियल बिल' : 'Estimated Commercial Bill',
          headlineValue: formatInr(demandCharge + currentEnergyBill),
          metrics: [
            { label: 'Billed Apparent Units', value: `${kvah.toFixed(0)} kVAh` },
            { label: 'Fixed Demand Charge', value: formatInr(demandCharge) },
            { label: 'Est. Monthly Savings at 0.98 PF', value: formatInr(potentialSaving) },
          ],
          note: 'Under kVAh billing adopted by most Indian SERCs, maintaining PF ≥ 0.98 using APFC capacitors eliminates lagging-PF inflation.',
          breakdown: [
            `Current kVAh (${commCurrentPf} PF): ${kvah.toFixed(0)} kVAh`,
            `Improved kVAh (0.98 PF): ${idealKvah.toFixed(0)} kVAh`,
          ],
        };
      }

      case 'carbon-impact': {
        const co2Kg = units * 0.727; // CEA India Grid Emission Factor
        const annualCo2Tons = (co2Kg * 12) / 1000;
        const treesNeeded = (co2Kg * 12) / 21.77;
        return {
          headlineLabel: lang === 'hi' ? 'मासिक CO₂ उत्सर्जन / बचत' : 'Monthly CO₂ Footprint / Offset',
          headlineValue: `${co2Kg.toFixed(1)} kg CO₂`,
          metrics: [
            { label: 'Annual CO₂', value: `${annualCo2Tons.toFixed(2)} Tonnes/yr` },
            { label: 'Mature Tree Equivalent', value: `${Math.round(treesNeeded)} trees/yr` },
            { label: 'CEA Grid Factor Used', value: '0.727 kg/kWh' },
          ],
          note: 'Based on Central Electricity Authority (CEA) India weighted average grid emission factor (0.727 kg CO₂/kWh).',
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
          breakdown: [`Base value normalized to ${watts.toFixed(2)} Watts`],
        };
      }
    }
  }, [
    calc.slug,
    lang,
    discomId,
    units,
    sanctionedKw,
    todOffPeakPct,
    prevReading,
    currReading,
    mf,
    billPaidInr,
    avg3MonthUnits,
    billedUnits,
    daysInCycle,
    totalBillSplit,
    totalGridUnits,
    tenantAUnits,
    tenantBUnits,
    monthlyBillSolar,
    solarKwInput,
    systemCostPerKw,
    loanPct,
    loanRatePct,
    loanYears,
    tariffEscalationPct,
    loadWatts,
    batteryAh,
    batteryVolts,
    batteryType,
    vaValue,
    powerFactor,
    phase,
    evBatteryKwh,
    evRangeKm,
    evChargerKw,
    evTariffInr,
    monthlyKm,
    petrolPriceInr,
    petrolMileageKmL,
    appWatts,
    appHours,
    appDutyPct,
    appTariff,
    pumpHp,
    pumpHoursDay,
    agriTariff,
    commKwh,
    commContractKva,
    commCurrentPf,
    commDemandRate,
    commEnergyRate,
    convValue,
    convFrom,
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
        {
          heading: 'Calculated Metrics',
          lines: computed.metrics.map((m) => `${m.label}: ${m.value}`),
        },
        {
          heading: 'Calculation Breakdown & Formula',
          lines: [calc.formulaNote, ...computed.breakdown],
        },
      ],
      disclaimer: `${computed.note} — All E-WATT calculations are estimates; verify final tariffs with your official DISCOM/SERC.`,
    });
  };

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      [computed.headlineLabel, computed.headlineValue],
      ...computed.metrics.map((m) => [m.label, m.value]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadTextFile(`ewatt-${calc.slug}.csv`, csv, 'text/csv');
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedMsg(lang === 'hi' ? 'लिंक कॉपी हो गया' : 'Link copied');
      setTimeout(() => setCopiedMsg(''), 2500);
    } catch {
      setCopiedMsg(url);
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
          <button
            type="button"
            onClick={() => navigate('/calculators')}
            className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
          >
            ← {lang === 'hi' ? 'सभी कैलकुलेटर' : 'All Calculators'}
          </button>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'hi' ? calc.categoryHi : calc.category}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {lang === 'hi' ? calc.nameHi : calc.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{lang === 'hi' ? 'रीसेट' : 'Reset'}</span>
        </button>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Input Form */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {lang === 'hi' ? 'इनपुट पैरामीटर' : 'Input Parameters'}
          </h2>

          {calc.slug === 'electricity-bill' && (
            <div className="space-y-4">
              <FieldLabel label={lang === 'hi' ? 'राज्य व DISCOM चुनें' : 'State & DISCOM'}>
                <select
                  value={discomId}
                  onChange={(e) => setDiscomId(e.target.value)}
                  className="ewatt-input"
                >
                  {STATE_DISCOM_DIRECTORY.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.state} — {d.shortCode}
                    </option>
                  ))}
                </select>
              </FieldLabel>
              <NumField label={lang === 'hi' ? 'मासिक यूनिट (kWh)' : 'Monthly Units (kWh)'} value={units} onChange={setUnits} min={0} max={20000} />
              <NumField label={lang === 'hi' ? 'स्वीकृत लोड (kW)' : 'Sanctioned Load (kW)'} value={sanctionedKw} onChange={setSanctionedKw} min={1} max={100} step={0.5} />
              <NumField label={lang === 'hi' ? 'ऑफ-पीक ToD उपयोग (%)' : 'Off-Peak ToD Usage (%)'} value={todOffPeakPct} onChange={setTodOffPeakPct} min={0} max={100} />
            </div>
          )}

          {calc.slug === 'unit-cost' && (
            <div className="space-y-4">
              <NumField label="Previous Meter Reading (kWh)" value={prevReading} onChange={setPrevReading} min={0} />
              <NumField label="Current Meter Reading (kWh)" value={currReading} onChange={setCurrReading} min={0} />
              <NumField label="Multiplying Factor (MF)" value={mf} onChange={setMf} min={1} max={100} />
              <NumField label="Total Bill Paid (₹)" value={billPaidInr} onChange={setBillPaidInr} min={0} />
            </div>
          )}

          {calc.slug === 'bill-anomaly' && (
            <div className="space-y-4">
              <NumField label="Previous Reading (kWh)" value={prevReading} onChange={setPrevReading} min={0} />
              <NumField label="Current Reading (kWh)" value={currReading} onChange={setCurrReading} min={0} />
              <NumField label="Billed Units on Statement (kWh)" value={billedUnits} onChange={setBilledUnits} min={0} />
              <NumField label="3-Month Historical Avg (kWh)" value={avg3MonthUnits} onChange={setAvg3MonthUnits} min={1} />
              <NumField label="Sanctioned Load (kW)" value={sanctionedKw} onChange={setSanctionedKw} min={1} />
              <NumField label="Billing Cycle (Days)" value={daysInCycle} onChange={setDaysInCycle} min={1} max={90} />
            </div>
          )}

          {calc.slug === 'tenant-split' && (
            <div className="space-y-4">
              <NumField label="Total Main DISCOM Bill (₹)" value={totalBillSplit} onChange={setTotalBillSplit} min={0} />
              <NumField label="Total Main Meter Units (kWh)" value={totalGridUnits} onChange={setTotalGridUnits} min={1} />
              <NumField label="Tenant A Sub-meter Units (kWh)" value={tenantAUnits} onChange={setTenantAUnits} min={0} />
              <NumField label="Tenant B Sub-meter Units (kWh)" value={tenantBUnits} onChange={setTenantBUnits} min={0} />
            </div>
          )}

          {(calc.slug === 'solar-system' || calc.slug === 'solar-roi') && (
            <div className="space-y-4">
              {calc.slug === 'solar-system' && (
                <NumField label="Current Monthly Bill (₹)" value={monthlyBillSolar} onChange={setMonthlyBillSolar} min={0} />
              )}
              <NumField label="Planned Solar Capacity (kW)" value={solarKwInput} onChange={setSolarKwInput} min={1} max={100} step={0.5} />
              <NumField label="System Cost per kW (₹)" value={systemCostPerKw} onChange={setSystemCostPerKw} min={30000} max={120000} step={1000} />
              {calc.slug === 'solar-roi' && (
                <>
                  <NumField label="Loan Financed (%)" value={loanPct} onChange={setLoanPct} min={0} max={100} />
                  <NumField label="Loan Interest Rate (% p.a.)" value={loanRatePct} onChange={setLoanRatePct} min={0} max={25} step={0.25} />
                  <NumField label="Loan Tenure (Years)" value={loanYears} onChange={setLoanYears} min={1} max={15} />
                  <NumField label="Annual Tariff Inflation (%)" value={tariffEscalationPct} onChange={setTariffEscalationPct} min={0} max={12} step={0.5} />
                </>
              )}
            </div>
          )}

          {calc.slug === 'battery-inverter' && (
            <div className="space-y-4">
              <NumField label="Connected Backup Load (Watts)" value={loadWatts} onChange={setLoadWatts} min={50} max={15000} />
              <NumField label="Battery Capacity (Ah)" value={batteryAh} onChange={setBatteryAh} min={20} max={500} />
              <FieldLabel label="System DC Voltage (V)">
                <select value={batteryVolts} onChange={(e) => setBatteryVolts(Number(e.target.value))} className="ewatt-input">
                  <option value={12}>12V (Single Battery)</option>
                  <option value={24}>24V (Double Battery)</option>
                  <option value={48}>48V (4-Battery / Hybrid)</option>
                </select>
              </FieldLabel>
              <FieldLabel label="Battery Chemistry">
                <select value={batteryType} onChange={(e) => setBatteryType(e.target.value as 'lead-acid' | 'lithium')} className="ewatt-input">
                  <option value="lithium">Lithium LiFePO4 (90% DoD)</option>
                  <option value="lead-acid">Lead-Acid Tubular (50% DoD)</option>
                </select>
              </FieldLabel>
            </div>
          )}

          {calc.slug === 'va-watt' && (
            <div className="space-y-4">
              <NumField label="Apparent Power (VA)" value={vaValue} onChange={setVaValue} min={1} />
              <NumField label="Power Factor (PF)" value={powerFactor} onChange={setPowerFactor} min={0.1} max={1} step={0.05} />
              <FieldLabel label="Supply Phase">
                <select value={phase} onChange={(e) => setPhase(e.target.value as '1ph' | '3ph')} className="ewatt-input">
                  <option value="1ph">Single Phase (230V)</option>
                  <option value="3ph">Three Phase (400V)</option>
                </select>
              </FieldLabel>
            </div>
          )}

          {calc.slug === 'ev-charging' && (
            <div className="space-y-4">
              <NumField label="EV Battery Capacity (kWh)" value={evBatteryKwh} onChange={setEvBatteryKwh} min={1} max={150} step={0.5} />
              <NumField label="Real-World Range (km)" value={evRangeKm} onChange={setEvRangeKm} min={20} max={900} />
              <NumField label="Charger Power (kW)" value={evChargerKw} onChange={setEvChargerKw} min={1} max={350} step={0.5} />
              <NumField label="Electricity Tariff (₹/kWh)" value={evTariffInr} onChange={setEvTariffInr} min={1} max={30} step={0.5} />
              <NumField label="Monthly Driving (km)" value={monthlyKm} onChange={setMonthlyKm} min={50} max={10000} />
              <NumField label="Petrol Price (₹/L)" value={petrolPriceInr} onChange={setPetrolPriceInr} min={50} max={200} />
              <NumField label="Petrol Mileage (km/L)" value={petrolMileageKmL} onChange={setPetrolMileageKmL} min={5} max={80} />
            </div>
          )}

          {calc.slug === 'appliance-cost' && (
            <div className="space-y-4">
              <FieldLabel label="Appliance Preset">
                <select value={appliancePreset} onChange={(e) => applyAppliancePreset(e.target.value)} className="ewatt-input">
                  <option value="ac-1.5t">1.5 Ton Inverter AC (1500W)</option>
                  <option value="fridge">Refrigerator 300L (180W)</option>
                  <option value="geyser">Storage Geyser (2000W)</option>
                  <option value="fan">Standard Ceiling Fan (75W)</option>
                  <option value="bldc">BLDC Ceiling Fan (32W)</option>
                  <option value="pump">1 HP Water Pump (750W)</option>
                  <option value="washing">Washing Machine (500W)</option>
                  <option value="tv">LED TV 43-inch (110W)</option>
                </select>
              </FieldLabel>
              <NumField label="Rated Power (Watts)" value={appWatts} onChange={setAppWatts} min={1} max={10000} />
              <NumField label="Daily Run Time (Hours)" value={appHours} onChange={setAppHours} min={0.1} max={24} step={0.5} />
              <NumField label="Compressor / Active Duty (%)" value={appDutyPct} onChange={setAppDutyPct} min={10} max={100} />
              <NumField label="Tariff Rate (₹/kWh)" value={appTariff} onChange={setAppTariff} min={1} max={25} step={0.5} />
            </div>
          )}

          {calc.slug === 'agriculture-pump' && (
            <div className="space-y-4">
              <NumField label="Pump Rating (HP)" value={pumpHp} onChange={setPumpHp} min={1} max={50} step={0.5} />
              <NumField label="Daily Pumping Hours" value={pumpHoursDay} onChange={setPumpHoursDay} min={1} max={24} />
              <NumField label="Agri Tariff (₹/kWh)" value={agriTariff} onChange={setAgriTariff} min={0} max={15} step={0.25} />
            </div>
          )}

          {calc.slug === 'commercial-tariff' && (
            <div className="space-y-4">
              <NumField label="Monthly Active Consumption (kWh)" value={commKwh} onChange={setCommKwh} min={10} />
              <NumField label="Contract Demand (kVA)" value={commContractKva} onChange={setCommContractKva} min={1} />
              <NumField label="Current Power Factor" value={commCurrentPf} onChange={setCommCurrentPf} min={0.4} max={1} step={0.01} />
              <NumField label="Demand Charge (₹/kVA)" value={commDemandRate} onChange={setCommDemandRate} min={50} />
              <NumField label="Energy Rate (₹/kVAh)" value={commEnergyRate} onChange={setCommEnergyRate} min={2} step={0.2} />
            </div>
          )}

          {calc.slug === 'carbon-impact' && (
            <div className="space-y-4">
              <NumField label="Monthly Electricity / Solar Offset (kWh)" value={units} onChange={setUnits} min={0} />
            </div>
          )}

          {calc.slug === 'power-conversions' && (
            <div className="space-y-4">
              <NumField label="Value to Convert" value={convValue} onChange={setConvValue} min={0} step={0.1} />
              <FieldLabel label="Input Unit">
                <select value={convFrom} onChange={(e) => setConvFrom(e.target.value as 'kW' | 'W' | 'HP' | 'BTU/hr')} className="ewatt-input">
                  <option value="kW">Kilowatts (kW)</option>
                  <option value="W">Watts (W)</option>
                  <option value="HP">Horsepower (HP)</option>
                  <option value="BTU/hr">BTU/hr</option>
                </select>
              </FieldLabel>
            </div>
          )}
        </div>

        {/* Results & Breakdown */}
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
                <button
                  type="button"
                  onClick={handleSaveVault}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'वॉल्ट में सेव' : 'Save to Vault'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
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
                <div
                  key={m.label}
                  className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">{m.label}</p>
                  <p className="font-mono text-base font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {lang === 'hi' ? 'सूत्र और गणना विवरण' : 'Formula & Breakdown'}
              </p>
              <p className="font-mono text-xs text-slate-600 dark:text-slate-400">{calc.formulaNote}</p>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {computed.breakdown.map((line) => (
                  <li key={line}>• {line}</li>
                ))}
              </ul>
            </div>

            <div className="flex items-start gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
              <p>{computed.note}</p>
            </div>
          </div>

          {/* Related Calculators */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'संबंधित कैलकुलेटर' : 'Related Calculators'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {related.map((r) => (
                <button
                  key={r.slug}
                  type="button"
                  onClick={() => navigate(`/calculators/${r.slug}`)}
                  className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 hover:border-sky-500/60 transition-colors cursor-pointer"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">{r.category}</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                    {lang === 'hi' ? r.nameHi : r.name}
                  </p>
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
