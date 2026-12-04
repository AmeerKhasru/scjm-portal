import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export type Language = 'bn' | 'en';

interface LanguageContextType {
  lang: Language;
  toggleLanguage: () => void;
  setLang: (lang: Language) => void;
  t: (bn: string, en: string) => string;
  pick: <T extends object>(
    item: T | null | undefined,
    fieldPrefix: string
  ) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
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

  const t = (bn: string, en: string) => (lang === 'bn' ? bn : en);

  const pick = <T extends object>(
    item: T | null | undefined,
    fieldPrefix: string
  ): string => {
    if (!item) return '';
    const record = item as Record<string, unknown>;
    const primary = record[`${fieldPrefix}_${lang}`];
    const fallback = record[`${fieldPrefix}_${lang === 'bn' ? 'en' : 'bn'}`];
    return String(primary || fallback || '');
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, setLang, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}