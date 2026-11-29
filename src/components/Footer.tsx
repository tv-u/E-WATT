import React from 'react';
import { Sun, Moon, Globe } from 'lucide-react';
import { Language, COPY } from '../services/i18n';
import { PWAInstallButton } from './Navbar';

interface FooterProps {
  navigate: (path: string) => void;
  lang: Language;
  setLang: (l: Language) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  navigate,
  lang,
  setLang,
  theme,
  toggleTheme,
}) => {
  const t = COPY[lang];

  const linkCols = [
    {
      heading: lang === 'hi' ? 'ऊर्जा टूल्स' : 'Intelligence & Tools',
      links: [
        { path: '/electricity', label: lang === 'hi' ? 'बिजली इंटेलिजेंस' : 'Electricity Hub' },
        { path: '/calculators', label: t.navCalculators },
        { path: '/bill-scanner', label: t.ctaScanBill },
        { path: '/meter-lab', label: lang === 'hi' ? 'स्मार्ट मीटर लैब' : 'Smart Meter Lab' },
        { path: '/pro-lab', label: lang === 'hi' ? 'प्रो-लैब (MCB/सेंसर)' : 'Pro Lab (MCB & Sensors)' },
        { path: '/simulator', label: lang === 'hi' ? 'एनर्जी सिम्युलेटर' : 'Energy Simulator' },
      ],
    },
    {
      heading: lang === 'hi' ? 'सोलर, बैटरी व ईवी' : 'Clean Tech & Storage',
      links: [
        { path: '/solar', label: lang === 'hi' ? 'सोलर इंटेलिजेंस' : 'Solar Intelligence' },
        { path: '/solar-roof', label: lang === 'hi' ? '2D रूफ प्लानर' : '2D Solar Roof Planner' },
        { path: '/battery-inverter', label: lang === 'hi' ? 'बैटरी व इन्वर्टर' : 'Battery & Inverter' },
        { path: '/ev', label: lang === 'hi' ? 'ईवी इंटेलिजेंस' : 'EV Intelligence' },
      ],
    },
    {
      heading: lang === 'hi' ? 'अधिकार व डेटा' : 'Rights & Directory',
      links: [
        { path: '/consumer-rights', label: lang === 'hi' ? 'उपभोक्ता अधिकार व RTI' : 'Consumer Rights & RTI' },
        { path: '/schemes', label: lang === 'hi' ? 'सरकारी योजनाएं' : 'Government Schemes' },
        { path: '/directory', label: lang === 'hi' ? 'DISCOM डायरेक्टरी (62)' : 'All-India DISCOMs (62)' },
        { path: '/knowledge', label: lang === 'hi' ? 'ज्ञान केंद्र' : 'Knowledge Center' },
      ],
    },
    {
      heading: lang === 'hi' ? 'प्लेटफॉर्म' : 'Platform & Vault',
      links: [
        { path: '/vault', label: lang === 'hi' ? 'पर्सनल एनर्जी वॉल्ट' : 'Personal Energy Vault' },
        { path: '/reports', label: lang === 'hi' ? 'रिपोर्ट और PDF स्टूडियो' : 'Reports & PDF Studio' },
        { path: '/engage', label: lang === 'hi' ? 'चैलेंज, शब्दावली व API' : 'Challenge, Glossary & API' },
        { path: '/about', label: lang === 'hi' ? 'E-WATT के बारे में' : 'About E-WATT' },
        { path: '/contact', label: lang === 'hi' ? 'संपर्क व डेटा सुधार' : 'Contact & Corrections' },
        { path: '/admin', label: lang === 'hi' ? 'वेरिफाइड डेटा एडमिन' : 'Enterprise Admin OS' },
      ],
    },
  ];

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 pb-20 md:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <div>
              <p className="font-display text-xl font-bold text-slate-900 dark:text-white">E-WATT</p>
              <p className="text-xs font-medium tracking-wider text-sky-600 dark:text-sky-400 mt-0.5">
                POWER WITH ENERGY
              </p>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
              {lang === 'hi'
                ? 'भारत का एकीकृत ऊर्जा इंटेलिजेंस एवं उपभोक्ता अधिकार प्लेटफॉर्म। सभी टैरिफ, सब्सिडी और कानूनी ड्राफ्ट आधिकारिक स्रोतों और प्रभावी तिथियों के साथ प्रदर्शित किए जाते हैं।'
                : 'India Energy Intelligence & Consumer Rights Platform. Tariffs, subsidies, and consumer rights drafts cite official sources and effective dates.'}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.switchLang}</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{theme === 'dark' ? t.lightMode : t.darkMode}</span>
              </button>
              <PWAInstallButton lang={lang} />
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {linkCols.map((col) => (
              <div key={col.heading}>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
                  {col.heading}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.path}>
                      <a
                        href={link.path}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(link.path);
                        }}
                        className="text-xs text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} E-WATT · India First, Global Ready ·{' '}
            {lang === 'hi'
              ? 'वित्तीय व बिल गणनाएं संदर्भ अनुमान हैं, कानूनी/आधिकारिक गारंटी नहीं।'
              : 'Calculations & financial projections are estimates; verify final tariffs with your SERC/DISCOM.'}
          </p>
          <p className="font-mono tabular-nums">Verified Data Engine · Nov 2026</p>
        </div>
      </div>
    </footer>
  );
};
