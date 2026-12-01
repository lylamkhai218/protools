import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';
import { resolvePromoCampaign } from '../utils/promoScheduleCore';

const ASSET_PREFIX = '/murrplastik/assets/images/popup_cta_img';
const ASSET_VERSION = '20261117';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const nameEQ = `${name}=`;
  const parts = document.cookie.split(';');
  for (let i = 0; i < parts.length; i++) {
    const c = parts[i].trimStart();
    if (c.indexOf(nameEQ) === 0) {
      return c.substring(nameEQ.length);
    }
  }
  return null;
}

function setCookie(name: string, value: string, days: number): void {
  if (typeof document === 'undefined') return;
  let expires = '';
  if (days > 0) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    expires = `; expires=${date.toUTCString()}`;
  }
  document.cookie = `${name}=${value}${expires}; path=/; SameSite=Lax`;
}

export default function PromoPopup() {
  const { locale } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const triggeredRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  const campaign = useMemo(() => {
    const search = typeof window !== 'undefined' ? window.location.search : '';
    return resolvePromoCampaign({
      search,
      assetPrefix: ASSET_PREFIX,
      assetVersion: ASSET_VERSION,
    });
  }, []);

  const dismissPopup = useCallback(() => {
    setIsOpen(false);
    setCookie(campaign.cookieKey, 'true', campaign.dismissDays || 1);
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setIsMounted(false);
    }, 240);
  }, [campaign.cookieKey, campaign.dismissDays]);

  useEffect(() => {
    if (locale !== 'vi') return;
    if (triggeredRef.current) return;
    if (!campaign.isForcedPreview && getCookie(campaign.cookieKey) === 'true') {
      return;
    }

    let timeDelayTimer: number | null = null;
    const loadTime = Date.now();
    let exitListenerActive = false;

    const cleanupTriggers = () => {
      window.removeEventListener('scroll', handleScrollTrigger);
      document.removeEventListener('mouseenter', activateExitIntent);
      if (exitListenerActive) {
        document.removeEventListener('mouseleave', handleExitIntent);
      }
      if (timeDelayTimer !== null) {
        window.clearTimeout(timeDelayTimer);
      }
    };

    const openPopup = () => {
      if (triggeredRef.current) return;
      if (!campaign.isForcedPreview && getCookie(campaign.cookieKey) === 'true') return;
      triggeredRef.current = true;
      cleanupTriggers();
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      setIsMounted(true);
      window.requestAnimationFrame(() => {
        setIsOpen(true);
      });
    };

    const handleScrollTrigger = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const scrollPercent = (window.scrollY / docHeight) * 100;
      if (scrollPercent >= 25) {
        openPopup();
      }
    };

    const handleExitIntent = (e: MouseEvent) => {
      if (Date.now() - loadTime < 1500) return;
      if (e.clientY < 50) {
        openPopup();
      }
    };

    const activateExitIntent = () => {
      if (!exitListenerActive) {
        exitListenerActive = true;
        document.addEventListener('mouseleave', handleExitIntent);
      }
      document.removeEventListener('mouseenter', activateExitIntent);
    };

    if (campaign.isForcedPreview) {
      timeDelayTimer = window.setTimeout(openPopup, 300);
    } else {
      timeDelayTimer = window.setTimeout(openPopup, 10000);
      window.addEventListener('scroll', handleScrollTrigger, { passive: true });
      document.addEventListener('mouseenter', activateExitIntent);
    }

    return () => {
      cleanupTriggers();
    };
  }, [locale, campaign]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissPopup();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, dismissPopup]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (locale !== 'vi' || !isMounted) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={campaign.alt}
      onClick={dismissPopup}
      className={`fixed inset-0 z-[100050] flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 transition-opacity duration-200 ${
        isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`relative w-full max-w-[460px] max-[640px]:max-w-[320px] transition-transform duration-200 ease-out ${
          isOpen ? 'scale-100' : 'scale-95'
        }`}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            dismissPopup();
          }}
          aria-label="Đóng thông báo"
          title="Đóng thông báo"
          className="absolute -top-3 -right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 bg-white text-slate-900 shadow-lg transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00478D] cursor-pointer"
        >
          <X className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
        </button>

        <img
          src={campaign.imageSrc}
          alt={campaign.alt}
          width={600}
          height={600}
          decoding="async"
          onClick={dismissPopup}
          className="block w-full h-auto max-h-[82vh] object-contain rounded-lg shadow-2xl cursor-pointer select-none"
        />
      </div>
    </div>
  );
}
