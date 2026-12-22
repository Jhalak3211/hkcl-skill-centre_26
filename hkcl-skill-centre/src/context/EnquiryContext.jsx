import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { captureAttribution } from '../services/enquiryService.js';

const EnquiryContext = createContext(null);
const PROMO_SEEN_KEY = 'hkcl_promo_seen';

export function EnquiryProvider({ children }) {
  const location = useLocation();
  const [modalState, setModalState] = useState({
    isOpen: false,
    course: '',
    source: 'website',
    mode: 'form', // 'form' | 'promo'
  });

  const promoTriggeredRef = useRef(false);
  const isOpenRef = useRef(false);
  const pathnameRef = useRef(location.pathname);

  useEffect(() => {
    isOpenRef.current = modalState.isOpen;
  }, [modalState.isOpen]);

  useEffect(() => {
    pathnameRef.current = location.pathname;
  }, [location.pathname]);

  // Capture UTM & landing-page attribution on initial load & route changes
  useEffect(() => {
    captureAttribution();
  }, [location.pathname, location.search]);

  const openEnquiry = useCallback(({ course = '', source = 'website', mode = 'form' } = {}) => {
    setModalState({
      isOpen: true,
      course,
      source,
      mode,
    });
  }, []);

  const switchToForm = useCallback(() => {
    setModalState((prev) => ({
      ...prev,
      mode: 'form',
      source: prev.source === 'promo-popup' ? 'promo-popup' : prev.source,
    }));
  }, []);

  const closeEnquiry = useCallback(() => {
    setModalState((prev) => {
      if (prev.mode === 'promo' || prev.source === 'promo-popup') {
        try {
          sessionStorage.setItem(PROMO_SEEN_KEY, '1');
        } catch {
          // ignore
        }
      }
      return { ...prev, isOpen: false };
    });
  }, []);

  // Automatic promotional popup: 25s session timer OR 50% page scroll, max once per session
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    try {
      if (sessionStorage.getItem(PROMO_SEEN_KEY) === '1' || promoTriggeredRef.current) {
        return undefined;
      }
    } catch {
      return undefined;
    }

    const triggerPromo = () => {
      if (promoTriggeredRef.current || isOpenRef.current) return;

      const currentPath = pathnameRef.current;
      if (
        currentPath === '/typing-test' ||
        currentPath === '/contact' ||
        currentPath.startsWith('/admin')
      ) {
        return;
      }

      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
        return;
      }
      if (document.querySelector('[role="dialog"]')) {
        return;
      }

      promoTriggeredRef.current = true;
      try {
        sessionStorage.setItem(PROMO_SEEN_KEY, '1');
      } catch {
        // ignore
      }
      setModalState({
        isOpen: true,
        course: '',
        source: 'promo-popup',
        mode: 'promo',
      });
    };

    const timerId = window.setTimeout(triggerPromo, 25000);

    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 200 && window.scrollY / docHeight >= 0.5) {
        triggerPromo();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <EnquiryContext.Provider
      value={{
        ...modalState,
        openEnquiry,
        switchToForm,
        closeEnquiry,
      }}
    >
      {children}
    </EnquiryContext.Provider>
  );
}

export function useEnquiryModal() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) {
    throw new Error('useEnquiryModal must be used inside EnquiryProvider');
  }
  return ctx;
}
