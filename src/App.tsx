import { useEffect, useState } from 'react';
import { Navbar, OfflineIndicator } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { BillScannerPage } from './pages/BillScannerPage';
import { MeterLabPage } from './pages/MeterLabPage';
import { SolarRoofPage } from './pages/SolarRoofPage';
import { ConsumerRightsPage } from './pages/ConsumerRightsPage';
import { DirectoryPage, SchemesPage } from './pages/DirectorySchemesPages';
import { VaultPage, ReportsPage } from './pages/VaultAndReportsPages';
import { AIAssistantPage, SimulatorPage } from './pages/SimulatorAndAIPages';
import { DomainHubPage, KnowledgePage, AboutContactPage, AdminPage } from './pages/HubAndKnowledgePages';
import { VisualAndSensorLabPage } from './pages/VisualAndSensorLabPage';
import { EngageAndToolsPage } from './pages/EngageAndToolsPage';
import { Language } from './services/i18n';
import { CALCULATOR_CATALOG } from './data/calculators';

function getRouteMeta(pathname: string): { title: string; description: string } {
  if (pathname.startsWith('/calculators/')) {
    const slug = pathname.replace('/calculators/', '').split('/')[0];
    const calc = CALCULATOR_CATALOG.find((c) => c.slug === slug);
    if (calc) {
      return {
        title: `${calc.name} | E-WATT`,
        description: calc.shortDesc,
      };
    }
  }
  const map: Record<string, { title: string; description: string }> = {
    '/': {
      title: 'E-WATT — POWER WITH ENERGY | India Energy Intelligence',
      description:
        'Calculate Indian electricity bills, scan meters, plan rooftop solar & EV charging, explore verified DISCOM tariffs, and draft consumer rights complaints.',
    },
    '/calculators': {
      title: 'Energy Calculator Library (16 Suites) | E-WATT',
      description: 'Unified Indian energy calculator engine for all 28 States + 8 UTs bills, solar subsidy, battery backup, EVs, and wiring safety.',
    },
    '/bill-scanner': {
      title: 'Universal Electricity Bill Scanner (OCR) | E-WATT',
      description: 'Scan electricity bills with Gemini OCR and verify readings manually before saving to your vault.',
    },
    '/meter-lab': {
      title: 'Smart Meter Lab & Pulse Stopwatch | E-WATT',
      description: 'Estimate live household wattage via Imp/kWh LED pulse stopwatch and track daily kWh readings.',
    },
    '/solar': {
      title: 'Solar Intelligence & PM Surya Ghar Subsidy | E-WATT',
      description: 'Plan 1kW to 100kW rooftop solar systems, net metering, and 25-year ROI estimates.',
    },
    '/solar-roof': {
      title: '2D Solar Roof Layout Planner | E-WATT',
      description: 'Map roof dimensions and obstacles to estimate solar panel layout capacity and export PDF.',
    },
    '/battery-inverter': {
      title: 'Battery & Inverter Sizing Hub | E-WATT',
      description: 'Calculate VA to Watt, battery Ah runtime, and Lithium LiFePO4 vs Lead-Acid comparison.',
    },
    '/ev': {
      title: 'EV Charging Cost & Savings Intelligence | E-WATT',
      description: 'Calculate EV running cost per km, AC/DC charge times, and monthly petrol savings.',
    },
    '/consumer-rights': {
      title: 'Consumer Rights, RTI, CGRF & Ombudsman Drafts | E-WATT',
      description: 'Generate bilingual Hindi & English electricity complaint drafts mapped to your State SERC.',
    },
    '/schemes': {
      title: 'Government Energy Schemes & Subsidies | E-WATT',
      description: 'Verified PM Surya Ghar, PM-KUSUM, PM E-DRIVE, and net metering guides with official sources.',
    },
    '/directory': {
      title: 'India DISCOM, SERC & CGRF Directory | E-WATT',
      description: 'Official State DISCOM websites, online payment portals, helplines, and CGRF/Ombudsman links.',
    },
    '/simulator': {
      title: 'Unified Energy Simulator & Digital Twin | E-WATT',
      description: 'Compare Grid, Solar, Battery, and EV scenarios over 1 to 25 years with seasonal forecasts.',
    },
    '/ai-assistant': {
      title: 'AI Energy Command Center (Hindi & English) | E-WATT',
      description: 'Ask energy, tariff, solar, and consumer rights questions with voice input and cited assumptions.',
    },
    '/vault': {
      title: 'Personal Energy Vault (Offline IndexedDB) | E-WATT',
      description: 'Manage stored bills, meter readings, saved calculations, and JSON/CSV backups locally.',
    },
    '/reports': {
      title: 'Reports & PDF Document Studio | E-WATT',
      description: 'Generate printable Energy Audit and Annual Consumption PDF reports.',
    },
    '/knowledge': {
      title: 'Energy Knowledge & Consumer Education Center | E-WATT',
      description: 'Learn how to read Indian electricity bills, understand net metering, and exercise consumer rights.',
    },
    '/pro-lab': {
      title: 'Pro Lab: Circuit MCB Simulator & Sensor Diagnostics | E-WATT',
      description: 'Interactive 2D home circuit MCB trip tester, grid voltage stress tester, camera/mic/gyro sensors, and BEE Star evaluator.',
    },
    '/engage': {
      title: 'Energy Challenge, Safety Audit, Glossary & Open API | E-WATT',
      description: '30-day saving challenge, Energy IQ quiz with PDF certificate, IS 732 wiring guide, offline glossary, and JSON tariff API.',
    },
  };
  return map[pathname] || map['/'];
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname || '/');
  const [lang, setLang] = useState<Language>(() => {
    try {
      return (localStorage.getItem('ewatt_lang') as Language) || 'en';
    } catch {
      return 'en';
    }
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('ewatt_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('ewatt_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('ewatt_lang', lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const meta = getRouteMeta(pathname);
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
  }, [pathname]);

  const navigate = (nextPath: string) => {
    const normalized = nextPath.startsWith('/') ? nextPath : `/${nextPath}`;
    if (normalized !== pathname) {
      window.history.pushState({}, '', normalized);
      setPathname(normalized);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const renderPage = () => {
    if (pathname === '/' || pathname === '') {
      return (
        <HomePage
          navigate={navigate}
          lang={lang}
          setLang={setLang}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      );
    }
    if (pathname === '/calculators') {
      return <CalculatorsPage navigate={navigate} lang={lang} />;
    }
    if (pathname.startsWith('/calculators/')) {
      const slug = pathname.replace('/calculators/', '').split('/')[0];
      return <CalculatorsPage slug={slug} navigate={navigate} lang={lang} />;
    }
    if (pathname === '/electricity') {
      return <DomainHubPage domain="electricity" navigate={navigate} lang={lang} />;
    }
    if (pathname === '/solar') {
      return <DomainHubPage domain="solar" navigate={navigate} lang={lang} />;
    }
    if (pathname === '/battery-inverter') {
      return <DomainHubPage domain="battery" navigate={navigate} lang={lang} />;
    }
    if (pathname === '/ev') {
      return <DomainHubPage domain="ev" navigate={navigate} lang={lang} />;
    }
    if (pathname === '/bill-scanner') {
      return <BillScannerPage lang={lang} navigate={navigate} />;
    }
    if (pathname === '/meter-lab') {
      return <MeterLabPage lang={lang} />;
    }
    if (pathname === '/solar-roof') {
      return <SolarRoofPage lang={lang} />;
    }
    if (pathname === '/consumer-rights') {
      return <ConsumerRightsPage lang={lang} />;
    }
    if (pathname === '/directory') {
      return <DirectoryPage lang={lang} />;
    }
    if (pathname === '/schemes') {
      return <SchemesPage lang={lang} />;
    }
    if (pathname === '/vault') {
      return <VaultPage lang={lang} navigate={navigate} />;
    }
    if (pathname === '/reports') {
      return <ReportsPage lang={lang} />;
    }
    if (pathname === '/ai-assistant') {
      return <AIAssistantPage lang={lang} />;
    }
    if (pathname === '/simulator') {
      return <SimulatorPage lang={lang} />;
    }
    if (pathname === '/knowledge') {
      return <KnowledgePage lang={lang} />;
    }
    if (pathname === '/pro-lab') {
      return <VisualAndSensorLabPage lang={lang} />;
    }
    if (pathname === '/engage') {
      return <EngageAndToolsPage lang={lang} />;
    }
    if (pathname === '/about') {
      return <AboutContactPage mode="about" lang={lang} />;
    }
    if (pathname === '/contact') {
      return <AboutContactPage mode="contact" lang={lang} />;
    }
    if (pathname === '/admin') {
      return <AdminPage lang={lang} />;
    }

    // 404 Page
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
        <p className="font-mono text-sm text-sky-600 dark:text-sky-400">404</p>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'पेज नहीं मिला' : 'Page Not Found'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {lang === 'hi'
            ? 'यह लिंक उपलब्ध नहीं है। कृपया होमपेज या कैलकुलेटर लाइब्रेरी पर जाएं।'
            : 'The requested E-WATT route could not be found.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          {lang === 'hi' ? 'होमपेज पर जाएं' : 'Return Home'}
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar
        currentPath={pathname}
        navigate={navigate}
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={toggleTheme}
      />
      <main className="flex-1">{renderPage()}</main>
      <Footer
        navigate={navigate}
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={toggleTheme}
      />
      <OfflineIndicator lang={lang} />
    </div>
  );
}
