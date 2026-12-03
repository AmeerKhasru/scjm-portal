import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'bn' | 'en';

interface LanguageContextType {
  lang: Language;
  toggleLanguage: () => void;
  setLang: (lang: Language) => void;
  t: (bn: string, en: string) => string;
  pick: <T extends Record<string, any>>(item: T | null | undefined, fieldPrefix: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('scjm_lang');
    return saved === 'en' || saved === 'bn' ? saved : 'bn';
  });

  useEffect(() => {
    localStorage.setItem('scjm_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (newLang: Language) => setLangState(newLang);
  const toggleLanguage = () => setLangState((prev) => (prev === 'bn' ? 'en' : 'bn'));

  // স্ট্যাটিক UI টেক্সটের জন্য
  const t = (bn: string, en: string) => (lang === 'bn' ? bn : en);

  // ব্যাকএন্ড অবজেক্ট থেকে স্বয়ংক্রিয়ভাবে _bn বা _en ফিল্ড নেওয়ার জন্য
  const pick = <T extends Record<string, any>>(
    item: T | null | undefined,
    fieldPrefix: string
  ): string => {
    if (!item) return '';
    const primary = item[`${fieldPrefix}_${lang}`];
    const fallback = item[`${fieldPrefix}_${lang === 'bn' ? 'en' : 'bn'}`];
    return primary || fallback || '';
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, setLang, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};