import React, { useState } from 'react';
import {
  Calculator,
  Sun,
  ShieldCheck,
  Building2,
  Sparkles,
  Home,
  Download,
  WifiOff,
  Menu,
  X,
} from 'lucide-react';
import { Language, COPY } from '../services/i18n';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface NavbarProps {
  currentPath: string;
  navigate: (path: string) => void;
  lang: Language;
  setLang: (l: Language) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const PWAInstallButton: React.FC<{ lang: Language }> = ({ lang }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const t = COPY[lang];

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.installApp}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'hi' ? 'iPhone / iPad पर इंस्टॉल करें' : 'Install E-WATT on iOS'}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {lang === 'hi'
                  ? '1. Safari टूलबार में Share बटन दबाएं। 2. नीचे स्क्रॉल करें और "Add to Home Screen" चुनें।'
                  : '1. Tap the Share button in your Safari toolbar. 2. Scroll down and tap "Add to Home Screen".'}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-slate-900 dark:bg-slate-100 py-2.5 text-sm font-medium text-white dark:text-slate-900 cursor-pointer"
              >
                {lang === 'hi' ? 'बंद करें' : 'Close'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ lang: Language }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-16 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-2 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{COPY[lang].offlineBanner}</span>
    </div>
  );
};

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  navigate,
  lang,
  setLang,
  theme,
  toggleTheme,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = COPY[lang];

  const navItems = [
    { path: '/calculators', label: t.navCalculators },
    { path: '/solar', label: t.navSolarEv },
    { path: '/consumer-rights', label: t.navRights },
    { path: '/directory', label: t.navDirectory },
    { path: '/ai-assistant', label: t.navVaultAi },
  ];

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      {/* Top Bar strictly following 3-zone contract */}
      <header className="sticky top-0 z-40 h-12 md:h-16 glass-surface border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="font-display text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            E-WATT
          </a>

          {/* Zone 2: 5 concise single-line text links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {navItems.map((item) => {
              const active =
                currentPath === item.path ||
                (item.path === '/solar' && ['/ev', '/battery-inverter', '/solar-roof'].includes(currentPath)) ||
                (item.path === '/consumer-rights' && currentPath === '/schemes') ||
                (item.path === '/ai-assistant' && ['/vault', '/reports', '/simulator'].includes(currentPath));
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 ${
                    active ? 'text-sky-600 dark:text-sky-400 font-semibold' : ''
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('/bill-scanner')}
              className="hidden md:inline-flex items-center justify-center rounded-lg bg-slate-900 dark:bg-sky-500 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.ctaScanBill}
            </button>
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-12 bottom-12 z-40 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 overflow-y-auto p-5 space-y-5">
          <div className="grid grid-cols-1 gap-1">
            {[
              { path: '/', label: lang === 'hi' ? 'होम' : 'Home' },
              { path: '/electricity', label: lang === 'hi' ? 'बिजली इंटेलिजेंस' : 'Electricity Hub' },
              { path: '/calculators', label: t.navCalculators },
              { path: '/bill-scanner', label: t.ctaScanBill },
              { path: '/meter-lab', label: lang === 'hi' ? 'स्मार्ट मीटर लैब' : 'Smart Meter Lab' },
              { path: '/solar', label: lang === 'hi' ? 'सोलर और रूफ प्लानर' : 'Solar & Roof Planner' },
              { path: '/battery-inverter', label: lang === 'hi' ? 'बैटरी व इन्वर्टर' : 'Battery & Inverter' },
              { path: '/ev', label: lang === 'hi' ? 'ईवी इंटेलिजेंस' : 'EV Intelligence' },
              { path: '/consumer-rights', label: lang === 'hi' ? 'उपभोक्ता अधिकार व शिकायत' : 'Consumer Rights & Legal' },
              { path: '/schemes', label: lang === 'hi' ? 'सरकारी योजनाएं' : 'Government Schemes' },
              { path: '/directory', label: lang === 'hi' ? 'DISCOM डायरेक्टरी' : 'India Energy Directory' },
              { path: '/simulator', label: lang === 'hi' ? 'यूनिफाइड एनर्जी सिम्युलेटर' : 'Unified Energy Simulator' },
              { path: '/ai-assistant', label: lang === 'hi' ? 'AI ऊर्जा सहायक' : 'AI Energy Assistant' },
              { path: '/vault', label: lang === 'hi' ? 'पर्सनल एनर्जी वॉल्ट' : 'Personal Energy Vault' },
              { path: '/reports', label: lang === 'hi' ? 'रिपोर्ट स्टूडियो' : 'Reports & PDF Studio' },
              { path: '/pro-lab', label: lang === 'hi' ? 'प्रो-लैब व सेंसर टूल्स' : 'Pro Lab: MCB & Sensors' },
              { path: '/engage', label: lang === 'hi' ? 'चैलेंज, शब्दावली व API' : 'Challenge, Glossary & API' },
              { path: '/knowledge', label: lang === 'hi' ? 'ज्ञान केंद्र' : 'Knowledge Center' },
            ].map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className="w-full text-left px-3 min-h-[44px] rounded-lg text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="min-h-[44px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              {t.switchLang}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="min-h-[44px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              {theme === 'dark' ? t.lightMode : t.darkMode}
            </button>
            <PWAInstallButton lang={lang} />
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (48px height, keeping total sticky <= 15% mobile viewport) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-12 glass-surface border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center"
      >
        {[
          { path: '/', label: lang === 'hi' ? 'होम' : 'Home', icon: Home },
          { path: '/calculators', label: lang === 'hi' ? 'गणना' : 'Calcs', icon: Calculator },
          { path: '/solar', label: lang === 'hi' ? 'सोलर' : 'Solar', icon: Sun },
          { path: '/consumer-rights', label: lang === 'hi' ? 'अधिकार' : 'Rights', icon: ShieldCheck },
          { path: '/vault', label: lang === 'hi' ? 'वॉल्ट' : 'Vault', icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = currentPath === tab.path;
          return (
            <button
              key={tab.path}
              type="button"
              onClick={() => handleNav(tab.path)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                isActive ? 'text-sky-600 dark:text-sky-400' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span className="truncate max-w-full px-1">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
