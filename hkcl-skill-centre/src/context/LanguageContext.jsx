import { createContext, useCallback, useContext, useState } from 'react';

export const SHOW_LANGUAGE_TOGGLE = false;

const STORAGE_KEY = 'hkcl_site_lang';
const LanguageContext = createContext(null);

function getInitialLanguage() {
  if (!SHOW_LANGUAGE_TOGGLE) return 'en';
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === 'hi-en' ? 'hi-en' : 'en';
  } catch {
    return 'en';
  }
}

/**
 * Lightweight English / Hinglish UI language toggle.
 * Defaults to English ('en'). Set SHOW_LANGUAGE_TOGGLE = true to re-enable.
 * Components keep using `t(englishText, hinglishText)`.
 */
export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getInitialLanguage);

  const setLang = useCallback((nextLang) => {
    if (!SHOW_LANGUAGE_TOGGLE) {
      setLangState('en');
      return;
    }
    const normalized = nextLang === 'hi-en' ? 'hi-en' : 'en';
    setLangState(normalized);
    try {
      window.localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors gracefully
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'hi-en' : 'en');
  }, [lang, setLang]);

  const t = useCallback(
    (enText, hinglishText) => (lang === 'hi-en' ? hinglishText || enText : enText),
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isHinglish: lang === 'hi-en',
        setLang,
        toggleLang,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}
