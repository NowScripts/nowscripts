import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

declare global {
  interface Window {
    dataLayer: any[];
    gtag?: (...args: any[]) => void;
  }
}

export const GoogleAnalyticsTracker = () => {
  const location = useLocation();
  const isInitialLoad = useRef(true);

  useEffect(() => {
    // Prevent duplicate page_view on initial page hard load
    // (index.html gtag('config', 'G-865L2NE5D5') tracks initial load)
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }

    // Small delay to allow react-helmet-async to update document.title
    const timeoutId = setTimeout(() => {
      if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        const pagePath = location.pathname + location.search;
        window.gtag('event', 'page_view', {
          page_title: document.title,
          page_location: window.location.href,
          page_path: pagePath,
          send_to: 'G-865L2NE5D5'
        });
      }
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [location.pathname, location.search]);

  return null;
};
