import React, { createContext, useContext, useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import { Locale, Dictionary, getLocale } from '@/locales';

interface LocaleContextType {
  locale: Locale;
  setLocale: (lang: Locale) => void;
  t: Dictionary;
}

const LocaleContext = createContext<LocaleContextType>({
  locale: 'en',
  setLocale: () => {},
  t: getLocale('en'),
});

export const LocaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const stored = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem('locale'),
    () => null,
  );
  const [selected, setSelected] = useState<Locale | null>(null);
  const locale: Locale = selected ?? (stored === 'id' ? 'id' : 'en');
  const t = getLocale(locale);

  useEffect(() => {
    if (stored === 'en' || stored === 'id' || selected) return;
    let cancelled = false;
    fetch('/api/locale')
      .then((res) => res.json())
      .then((data: { locale: Locale }) => {
        if (cancelled) return;
        const detected: Locale = data.locale === 'id' ? 'id' : 'en';
        setSelected(detected);
        localStorage.setItem('locale', detected);
      })
      .catch(() => { if (!cancelled) setSelected('en'); });
    return () => { cancelled = true; };
  }, [stored, selected]);

  const setLocale = useCallback((lang: Locale) => {
    setSelected(lang);
    localStorage.setItem('locale', lang);
  }, []);

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
};

export const useLocale = () => useContext(LocaleContext);

export default LocaleContext;
