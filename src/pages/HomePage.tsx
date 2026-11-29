import React, { useState } from 'react';
import {
  Zap,
  Sun,
  BatteryCharging,
  Car,
  ShieldCheck,
  Landmark,
  Bot,
  FileScan,
  Gauge,
  BookOpen,
  ArrowRight,
  ChevronDown,
  Globe,
  Moon,
} from 'lucide-react';
import { Language, COPY } from '../services/i18n';
import { GlobalSearch } from '../components/GlobalSearch';
import { CALCULATOR_CATALOG } from '../data/calculators';
import {
  GOVERNMENT_SCHEMES,
  OFFICIAL_VERIFIED_RECORDS,
  KNOWLEDGE_ARTICLES,
  FAQ_ITEMS,
} from '../data/verifiedData';
import { PWAInstallButton } from '../components/Navbar';

interface HomePageProps {
  navigate: (path: string) => void;
  lang: Language;
  setLang: (l: Language) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  navigate,
  lang,
  setLang,
  theme,
  toggleTheme,
}) => {
  const t = COPY[lang];
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const popularCalcs = CALCULATOR_CATALOG.slice(0, 6);

  const hubCards = [
    {
      title: lang === 'hi' ? 'बिजली बिल इंटेलिजेंस' : 'Electricity Intelligence',
      desc:
        lang === 'hi'
          ? 'राज्य DISCOM स्लैब, फिक्स्ड चार्ज, FAC, गलत बिल जांच और किरायेदार बंटवारा।'
          : 'State DISCOM slabs, fixed charges, wrong-bill anomaly checks, and tenant splits.',
      path: '/electricity',
      icon: Zap,
      meta: lang === 'hi' ? 'मॉड्यूल 01–03 · टैरिफ एवं मीटर' : 'Modules 01–03 · Tariffs & Meters',
    },
    {
      title: lang === 'hi' ? 'सोलर व 2D रूफ प्लानर' : 'Solar & 2D Roof Intelligence',
      desc:
        lang === 'hi'
          ? '1kW–100kW साइजिंग, पीएम सूर्य घर सब्सिडी, 2D छत लेआउट और 25-वर्षीय ROI।'
          : '1kW–100kW sizing, PM Surya Ghar subsidy, 2D roof layout, and 25-yr ROI estimates.',
      path: '/solar',
      icon: Sun,
      meta: lang === 'hi' ? 'मॉड्यूल 04–05 · MNRE मानक' : 'Modules 04–05 · MNRE Benchmarks',
    },
    {
      title: lang === 'hi' ? 'बैटरी व इन्वर्टर टूल्स' : 'Battery & Inverter Tools',
      desc:
        lang === 'hi'
          ? 'VA से Watt, बैटरी Ah बैकअप समय और लिथियम (LiFePO4) बनाम लेड-एसिड लागत।'
          : 'VA to Watt sizing, Ah backup runtime, and Lithium vs Lead-Acid lifecycle cost.',
      path: '/battery-inverter',
      icon: BatteryCharging,
      meta: lang === 'hi' ? 'मॉड्यूल 06 · होम बैकअप' : 'Module 06 · Home Backup',
    },
    {
      title: lang === 'hi' ? 'ईवी चार्जिंग इंटेलिजेंस' : 'EV Charging Intelligence',
      desc:
        lang === 'hi'
          ? 'प्रति किमी चार्जिंग खर्च, होम AC बनाम DC फास्ट चार्ज समय और पेट्रोल बचत।'
          : 'Per-km charging cost, Home AC vs DC fast charge time, and petrol savings.',
      path: '/ev',
      icon: Car,
      meta: lang === 'hi' ? 'मॉड्यूल 07 · IS-17017 मानक' : 'Module 07 · IS-17017 Safety',
    },
    {
      title: lang === 'hi' ? 'उपभोक्ता अधिकार व कानूनी ड्राफ्ट' : 'Consumer Rights & Legal',
      desc:
        lang === 'hi'
          ? 'गलत बिल, खराब मीटर, RTI, CGRF व लोकपाल शिकायत आवेदन PDF (हिंदी/English)।'
          : 'Wrong bill, faulty meter, RTI, CGRF & Ombudsman application drafts in PDF.',
      path: '/consumer-rights',
      icon: ShieldCheck,
      meta: lang === 'hi' ? 'मॉड्यूल 08 · MoP नियम' : 'Module 08 · MoP Rules',
    },
    {
      title: lang === 'hi' ? 'सरकारी योजनाएं व DISCOM पोर्टल' : 'Schemes & DISCOM Directory',
      desc:
        lang === 'hi'
          ? 'PM सूर्य घर, PM-KUSUM, PM E-DRIVE और सभी राज्यों के सत्यापित बिजली बोर्ड लिंक।'
          : 'PM Surya Ghar, PM-KUSUM, PM E-DRIVE & verified State DISCOM/CGRF links.',
      path: '/directory',
      icon: Landmark,
      meta: lang === 'hi' ? 'मॉड्यूल 09–10 · सत्यापित स्रोत' : 'Modules 09–10 · Verified Links',
    },
  ];

  return (
    <div className="space-y-16 md:space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 md:pt-14 md:pb-16">
          {/* Clean Workspace Utility Strip (Language, Theme, PWA Install) */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-slate-100 dark:border-slate-900">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              POWER WITH ENERGY · {lang === 'hi' ? 'भारत का ऊर्जा इंटेलिजेंस प्लेटफॉर्म' : 'India First, Global Ready'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.switchLang}</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{theme === 'dark' ? t.lightMode : t.darkMode}</span>
              </button>
              <PWAInstallButton lang={lang} />
            </div>
          </div>

          {/* 2-Column Hero Split with Equal Height Stretch */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pt-8">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] [text-wrap:balance]">
                  {t.heroTitle}
                </h1>
                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  {t.heroSubtitle}
                </p>
              </div>

              {/* Search-First Command Bar */}
              <div className="space-y-3">
                <GlobalSearch lang={lang} navigate={navigate} />
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{lang === 'hi' ? 'लोकप्रिय खोज:' : 'Quick jump:'}</span>
                  {[
                    { path: '/calculators/electricity-bill', label: lang === 'hi' ? 'बिजली बिल' : 'Electricity Bill' },
                    { path: '/calculators/solar-system', label: lang === 'hi' ? 'PM सूर्य घर सब्सिडी' : 'PM Surya Ghar' },
                    { path: '/bill-scanner', label: lang === 'hi' ? 'बिल स्कैनर' : 'Scan Bill' },
                    { path: '/pro-lab', label: lang === 'hi' ? 'MCB व सेंसर लैब' : 'Pro Lab (MCB/Sensors)' },
                    { path: '/engage', label: lang === 'hi' ? 'शब्दावली व क्विज' : 'Glossary & Quiz' },
                  ].map((q) => (
                    <button
                      key={q.path}
                      type="button"
                      onClick={() => navigate(q.path)}
                      className="text-sky-600 dark:text-sky-400 hover:underline font-medium cursor-pointer"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Action Row */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/calculators/electricity-bill')}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
                >
                  <span>{lang === 'hi' ? 'बिजली बिल कैलकुलेटर खोलें' : 'Calculate Electricity Bill'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/ai-assistant')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Bot className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'AI ऊर्जा सहायक से पूछें' : 'Ask AI Energy Assistant'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/ewatt_hero_solar_grid_1795806378759.jpg"
                    alt="Modern Indian smart residence with rooftop solar panels and EV home charger"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-900 to-sky-950 text-white">
                    <Sun className="w-12 h-12 text-sky-400 mb-3" />
                    <p className="font-display text-lg font-semibold">E-WATT · POWER WITH ENERGY</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white">
                  <p className="text-xs font-medium text-sky-300">
                    {lang === 'hi' ? 'सत्यापित डेटा इंजन · नवंबर 2026' : 'Verified Data Engine · November 2026'}
                  </p>
                  <p className="text-sm font-semibold mt-1">
                    {lang === 'hi'
                      ? 'सोलर, स्मार्ट मीटर, ईवी और उपभोक्ता अधिकार — एक एकीकृत प्लेटफॉर्म पर'
                      : 'Solar, Smart Metering, EV Charging & Consumer Rights in One Unified Workspace'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Full-Width KPI Strip Below Hero Split */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-8 border-t border-slate-200 dark:border-slate-800">
            {[
              {
                value: '16',
                label: lang === 'hi' ? 'सत्यापित ऊर्जा कैलकुलेटर सूट' : 'Energy Calculator Suites',
                sub: lang === 'hi' ? 'बिजली, सोलर, बैटरी, ईवी, कृषि, सेफ्टी' : 'Electricity, Solar, Battery, EV, Safety',
              },
              {
                value: '62 / 36',
                label: lang === 'hi' ? 'DISCOMs (सभी 28 राज्य + 8 UT)' : 'DISCOMs (28 States + 8 UTs)',
                sub: lang === 'hi' ? '100% भारत कवरेज व SERC लिंक' : '100% India Coverage & SERC Links',
              },
              {
                value: '₹78,000',
                label: lang === 'hi' ? 'पीएम सूर्य घर अधिकतम सब्सिडी' : 'PM Surya Ghar Max CFA',
                sub: lang === 'hi' ? '3 kW+ आवासीय रूफटॉप सोलर पर' : 'Residential rooftop ≥3 kW',
              },
              {
                value: 'HI + EN',
                label: lang === 'hi' ? 'द्विभाषी एवं ऑफलाइन PWA' : 'Bilingual & Offline PWA',
                sub: lang === 'hi' ? 'स्थानीय IndexedDB वॉल्ट सहित' : 'With local IndexedDB Energy Vault',
              },
            ].map((kpi) => (
              <div key={kpi.label} className="space-y-1">
                <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {kpi.value}
                </p>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{kpi.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{kpi.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Calculators */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {t.popularCalcs}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {lang === 'hi'
                ? 'प्रत्येक कैलकुलेटर का अपना स्वतंत्र URL, सूत्र व्याख्या और PDF/Vault सेव विकल्प है।'
                : 'Each tool runs offline with input validation, transparent formulas, and PDF/Vault export.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/calculators')}
            className="text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.viewAll} →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {popularCalcs.map((calc) => (
            <button
              key={calc.slug}
              type="button"
              onClick={() => navigate(`/calculators/${calc.slug}`)}
              className="group text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 hover:border-sky-500/60 transition-colors flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {lang === 'hi' ? calc.categoryHi : calc.category}
                </p>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                  {lang === 'hi' ? calc.nameHi : calc.name}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {lang === 'hi' ? calc.shortDescHi : calc.shortDesc}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-sky-600 dark:text-sky-400">
                <span>{t.openTool}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Core Platform Hubs (Electricity, Solar, Battery, EV, Consumer Rights, Directory) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {lang === 'hi' ? 'संपूर्ण ऊर्जा इकोसिस्टम — 20 मॉड्यूल' : 'Complete Energy Ecosystem'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {lang === 'hi'
              ? 'बिलिंग, मीटर लैब, सोलर, बैटरी, ईवी, उपभोक्ता अधिकार और AI कमांड सेंटर।'
              : 'Dedicated operational hubs built for Indian households, solar adopters, EV owners, and MSMEs.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {hubCards.map((hub) => {
            const Icon = hub.icon;
            return (
              <button
                key={hub.path}
                type="button"
                onClick={() => navigate(hub.path)}
                className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 hover:border-sky-500/60 transition-colors space-y-3 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-5 h-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <span className="text-xs text-slate-500 dark:text-slate-400">{hub.meta}</span>
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {hub.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{hub.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Visual Tools: Bill Scanner, Meter Lab, EV, Consumer Rights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'प्रमुख इंटेलिजेंस प्रयोगशालाएं' : 'Featured Intelligence Labs'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: lang === 'hi' ? 'स्मार्ट मीटर लैब' : 'Smart Meter Lab',
              desc:
                lang === 'hi'
                  ? 'Imp/kWh पल्स स्टॉपवॉच और रीडिंग इतिहास ट्रैकर।'
                  : 'Imp/kWh pulse stopwatch & meter reading history.',
              img: '/src/assets/images/ewatt_smart_meter_lab_1795806380674.jpg',
              path: '/meter-lab',
              icon: Gauge,
            },
            {
              title: lang === 'hi' ? 'बैटरी व इन्वर्टर लैब' : 'Battery & Inverter',
              desc:
                lang === 'hi'
                  ? 'बैकअप घंटे, VA साइजिंग और LiFePO4 बनाम लेड-एसिड तुलना।'
                  : 'Backup runtime, VA sizing & LiFePO4 comparison.',
              img: '/src/assets/images/ewatt_battery_inverter_1795806379830.jpg',
              path: '/battery-inverter',
              icon: BatteryCharging,
            },
            {
              title: lang === 'hi' ? 'ईवी होम चार्जिंग' : 'EV Charging Hub',
              desc:
                lang === 'hi'
                  ? 'चार्जिंग खर्च, रेंज और पेट्रोल बचत कैलकुलेटर।'
                  : 'Charging cost, time & petrol vs EV payback.',
              img: '/src/assets/images/ewatt_ev_home_charging_1795806379212.jpg',
              path: '/ev',
              icon: Car,
            },
            {
              title: lang === 'hi' ? 'उपभोक्ता अधिकार ड्राफ्ट' : 'Legal & RTI Studio',
              desc:
                lang === 'hi'
                  ? 'CGRF, लोकपाल और RTI आवेदन तुरंत PDF में बनाएं।'
                  : 'Generate CGRF, Ombudsman & RTI PDF drafts.',
              img: '/src/assets/images/ewatt_consumer_rights_1795806380488.jpg',
              path: '/consumer-rights',
              icon: ShieldCheck,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.path}
                type="button"
                onClick={() => navigate(card.path)}
                className="group text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 overflow-hidden hover:border-sky-500/60 transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img
                    src={card.img}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-slate-900 dark:text-white font-display font-semibold text-base">
                    <Icon className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                    <span>{card.title}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{card.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Latest Verified Updates & Schemes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'सत्यापित नियामक अपडेट' : 'Latest Verified Regulatory Updates'}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/directory')}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              {t.viewAll} →
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            {OFFICIAL_VERIFIED_RECORDS.slice(0, 4).map((rec) => (
              <div key={rec.id} className="p-5 space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  {rec.jurisdiction} · {rec.verificationStatus} · Effective {rec.effectiveFrom} · Verified{' '}
                  {rec.lastVerifiedDate}
                </p>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {lang === 'hi' ? rec.dataNameHi : rec.dataName}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {lang === 'hi' ? rec.summaryHi : rec.summary}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'प्रमुख सरकारी योजनाएं' : 'Government Schemes'}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/schemes')}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              {t.viewAll} →
            </button>
          </div>
          <div className="space-y-3">
            {GOVERNMENT_SCHEMES.slice(0, 3).map((sch) => (
              <div
                key={sch.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-1.5"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {sch.category} · {sch.scope} · Verified {sch.lastVerifiedDate}
                </p>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {lang === 'hi' ? sch.nameHi : sch.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {lang === 'hi' ? sch.benefitSummaryHi : sch.benefitSummary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Energy Assistant & Knowledge Center */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-900 text-white p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-sky-400">
              {lang === 'hi' ? 'मॉड्यूल 12 · AI ऊर्जा कमांड सेंटर' : 'Module 12 · AI Energy Command Center'}
            </p>
            <h2 className="font-display text-2xl font-bold">
              {lang === 'hi'
                ? 'हिंदी या अंग्रेजी में अपने बिल, सोलर और अधिकारों के सवाल पूछें'
                : 'Ask About Your Bill, Solar Sizing, or Rights in Hindi & English'}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {lang === 'hi'
                ? 'हर उत्तर स्पष्ट मान्यताओं, आधिकारिक स्रोतों और वॉइस इनपुट/रीडिंग सपोर्ट के साथ आता है।'
                : 'Every response explicitly states numeric assumptions, cites official Indian regulations, and supports Hindi/English voice input.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/ai-assistant')}
              className="rounded-xl bg-sky-500 hover:bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors cursor-pointer"
            >
              {lang === 'hi' ? 'AI सहायक खोलें' : 'Open AI Assistant'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/bill-scanner')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <FileScan className="w-4 h-4" aria-hidden="true" />
              <span>{t.ctaScanBill}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'ऊर्जा ज्ञान केंद्र' : 'Energy Knowledge Center'}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/knowledge')}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              {t.viewAll} →
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {KNOWLEDGE_ARTICLES.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => navigate('/knowledge')}
                className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 hover:border-sky-500/60 transition-colors space-y-1.5 cursor-pointer"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {art.category} · {art.readMinutes} min read · Updated {art.lastUpdated}
                </p>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                  <span>{lang === 'hi' ? art.titleHi : art.title}</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {lang === 'hi' ? art.summaryHi : art.summary}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Why E-WATT & FAQ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 pt-4">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {lang === 'hi' ? 'E-WATT ही क्यों?' : 'Why E-WATT?'}
          </h2>
          <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <li>
              <strong className="text-slate-900 dark:text-white">
                {lang === 'hi' ? 'सत्यापित डेटा और प्रभावी तिथियां:' : 'Source & Effective-Date Discipline:'}
              </strong>{' '}
              {lang === 'hi'
                ? 'हर टैरिफ, सब्सिडी और नियम के साथ आधिकारिक स्रोत और प्रभावी तिथि दर्ज होती है।'
                : 'Every scheme and rule clearly states its official source, reviewer, and effective date.'}
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white">
                {lang === 'hi' ? 'कोई ऑटोमैटिक अंधा OCR नहीं:' : 'Human-Verified OCR:'}
              </strong>{' '}
              {lang === 'hi'
                ? 'स्कैन किए गए बिल नंबर को सेव करने से पहले यूजर की मैन्युअल पुष्टि आवश्यक है।'
                : 'Scanned bill readings display confidence scores and always require manual user verification.'}
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white">
                {lang === 'hi' ? 'प्राइवेसी-प्रथम ऑफलाइन वॉल्ट:' : 'Offline-First Personal Vault:'}
              </strong>{' '}
              {lang === 'hi'
                ? 'आपका व्यक्तिगत डेटा आपके डिवाइस के IndexedDB में रहता है जिसे आप JSON/CSV में निर्यात या मिटा सकते हैं।'
                : 'Your bills and complaints stay in local IndexedDB with full JSON/CSV export and deletion.'}
            </li>
          </ul>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)' : 'Frequently Asked Questions'}
          </h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="p-4 sm:p-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left text-sm font-semibold text-slate-900 dark:text-white cursor-pointer"
                  >
                    <span>{lang === 'hi' ? faq.qHi : faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {lang === 'hi' ? faq.aHi : faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
