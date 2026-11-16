import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';
import { en, roman, urdu, type MessageKey, type Messages } from './messages';

export type Locale = 'en' | 'ur-Latn-PK' | 'ur-PK';
const catalogs: Record<Locale, Messages> = { en, 'ur-Latn-PK': roman, 'ur-PK': urdu };
export const isLocale = (value: unknown): value is Locale => value === 'en' || value === 'ur-Latn-PK' || value === 'ur-PK';
type I18n = {
  locale: Locale; setLocale: (locale: Locale) => void;
  t: (key: MessageKey, values?: Record<string, string | number>) => string;
};
const Context = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, update] = useState<Locale>(() => {
    try { const stored = localStorage.getItem('exportready.locale'); return isLocale(stored) ? stored : 'en'; }
    catch { return 'en'; }
  });
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ur-PK' ? 'rtl' : 'ltr';
  }, [locale]);
  const setLocale = (next: Locale) => {
    if (!isLocale(next)) return;
    update(next);
    try { localStorage.setItem('exportready.locale', next); } catch { /* Preference is optional storage. */ }
  };
  const t: I18n['t'] = (key, values = {}) => catalogs[locale][key].replace(
    /\{(\w+)\}/g, (original, name: string) => values[name] === undefined ? original : String(values[name]));
  return <Context value={{ locale, setLocale, t }}>{children}</Context>;
}

export function useI18n() {
  const value = useContext(Context);
  if (!value) throw new Error('I18n provider is required.');
  return value;
}
