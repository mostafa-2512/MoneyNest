import { useContext, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { CurrencyContext } from '../context/CurrencyContext';
import { LayoutDashboard, Receipt, LogOut, Activity, Settings, Menu, X, Lightbulb, FileText, Globe, Moon, Sun, DollarSign } from 'lucide-react';

export default function Layout() {
  const { logout, user } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { currency, setCurrency } = useContext(CurrencyContext);
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { name: t('dashboard'), path: '/', icon: LayoutDashboard },
    { name: t('expenses'), path: '/expenses', icon: Receipt },
    { name: t('insights'), path: '/insights', icon: Lightbulb },
    { name: t('reports'), path: '/reports', icon: FileText },
    { name: t('budget'), path: '/budget', icon: Settings },
  ];

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'ar' : 'en');
  };

  const toggleMobile = () => setMobileOpen(!mobileOpen);

  return (
    <div className="min-h-screen flex bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">

      {/* Mobile nav header */}
      <div className="lg:hidden fixed top-0 w-full h-16 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-4 z-20">
        <div className="flex items-center gap-2 font-bold text-lg text-blue-600 dark:text-blue-500">
          <Activity size={24} /> Finance
        </div>
        <div className="flex items-center gap-2">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="p-1 px-2 text-sm bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100"
          >
            <option value="EGP">EGP</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="SAR">SAR</option>
            <option value="AED">AED</option>
            <option value="KWD">KWD</option>
            <option value="QAR">QAR</option>
          </select>
          <button onClick={toggleLanguage} className="p-2 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg">
            <Globe size={20} />
          </button>
          <button onClick={toggleTheme} className="p-2 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={toggleMobile} className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Sidebar sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-10 w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col">
          <div className="h-16 hidden lg:flex items-center gap-3 px-6 border-b border-zinc-200 dark:border-zinc-800 font-bold text-xl text-blue-600 dark:text-blue-500">
            <Activity className="text-blue-600 dark:text-blue-500" /> Persona Finance
          </div>

          <div className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
            <p className="px-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">{t('menu', 'Menu')}</p>
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400'
                    : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50'
                    }`}
                >
                  <Icon size={18} className={isActive ? 'text-blue-600 dark:text-blue-500' : 'text-zinc-400 dark:text-zinc-500'} />
                  {link.name}
                </Link>
              );
            })}
          </div>

          <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-2 mb-4 justify-around">
              <button
                onClick={toggleLanguage}
                className="flex-1 flex justify-center items-center gap-2 p-2 text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
                title={t('language')}
              >
                <Globe size={18} /> {i18n.language === 'en' ? 'عربي' : 'EN'}
              </button>
              <button
                onClick={toggleTheme}
                className="flex-1 flex justify-center items-center gap-2 p-2 text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
                title={t('theme')}
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>

            <div className="px-3 mb-4">
              <div className="relative">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full appearance-none pl-9 pr-8 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="EGP">{t('currencies.EGP', 'Egyptian Pound')} (EGP)</option>
                  <option value="USD">{t('currencies.USD', 'US Dollar')} (USD)</option>
                  <option value="EUR">{t('currencies.EUR', 'Euro')} (EUR)</option>
                  <option value="GBP">{t('currencies.GBP', 'British Pound')} (GBP)</option>
                  <option value="SAR">{t('currencies.SAR', 'Saudi Riyal')} (SAR)</option>
                  <option value="AED">{t('currencies.AED', 'UAE Dirham')} (AED)</option>
                  <option value="KWD">{t('currencies.KWD', 'Kuwaiti Dinar')} (KWD)</option>
                  <option value="QAR">{t('currencies.QAR', 'Qatari Riyal')} (QAR)</option>
                </select>
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-400">
                  <DollarSign size={16} />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 px-3 py-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-700 dark:text-blue-300 font-bold text-sm">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
            >
              <LogOut size={18} />
              {t('logout', 'Sign out')}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 lg:pl-64 pt-16 lg:pt-0">
        <div className="px-4 py-8 max-w-7xl mx-auto sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>

    </div>
  );
}
