import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Moon,
  Languages,
  Menu,
  X,
  ShieldCheck,
  LogOut,
  Building2,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { lang, toggleLanguage, t } = useLanguage();
  const { user, isStaff, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: t('হোম', 'Home') },
    { to: '/khutbahs', label: t('জুমার খুতবা', 'Jummah Khutbah') },
    { to: '/campaigns', label: t('নামাজ ক্যাম্পেইন', 'Namaz Campaigns') },
    { to: '/qna', label: t('প্রশ্নোত্তর', 'Ask Imam (Q&A)') },
    { to: '/finance', label: t('তহবিল ও হিসাব', 'Finance & Ledger') },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-slate-100 sm:text-lg">
              {t('ছাদেক নগর কেন্দ্রীয় জামে মসজিদ', 'Sadek Nagar Central Jame Mosque')}
            </h1>
            <p className="flex items-center gap-1 text-xs text-emerald-400">
              <Moon className="h-3 w-3" />
              <span>{t('কমিউনিটি ও সেবা পোর্টাল', 'Community & Service Portal')}</span>
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/40 hover:text-emerald-400"
          >
            <Languages className="h-3.5 w-3.5 text-emerald-400" />
            <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
          </button>

          {isStaff ? (
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>
                  {user?.role === 'ADMIN'
                    ? t('অ্যাডমিন প্যানেল', 'Admin Panel')
                    : t('মডারেটর প্যানেল', 'Moderator Panel')}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                title={t('লগআউট', 'Logout')}
                className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/staff-login"
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
            >
              {t('দায়িত্বশীল লগইন', 'Staff Login')}
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={toggleLanguage}
            className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-emerald-400"
          >
            {lang === 'bn' ? 'EN' : 'বাং'}
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-slate-800 bg-slate-950 px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'text-slate-300 hover:bg-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 border-t border-slate-800 pt-2">
              {isStaff ? (
                <div className="flex items-center justify-between">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white"
                  >
                    {t('ম্যানেজমেন্ট প্যানেল', 'Management Panel')}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="rounded-lg bg-slate-900 px-3 py-2 text-xs text-rose-400"
                  >
                    {t('লগআউট', 'Logout')}
                  </button>
                </div>
              ) : (
                <Link
                  to="/staff-login"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg bg-slate-900 px-3 py-2 text-center text-xs font-medium text-slate-300"
                >
                  {t('দায়িত্বশীল লগইন', 'Staff Login')}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};