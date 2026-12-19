import { useEffect } from 'react';

declare global {
  interface Window {
    Tawk_API?: {
      maximize?: () => void;
      toggle?: () => void;
    };
    Tawk_LoadStart?: Date;
  }
}

const TAWK_EMBED_URL = 'https://embed.tawk.to/6b25e441ef48b443c2cb5c9f/1ka6078i5';

export function openTawkChat(): void {
  if (typeof window === 'undefined') return;
  window.Tawk_API?.maximize?.();
}

export function TawkChat() {
  useEffect(() => {
    if (document.getElementById('tawk-chat-script')) return;

    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();

    const script = document.createElement('script');
    script.id = 'tawk-chat-script';
    script.async = true;
    script.src = TAWK_EMBED_URL;
    script.charset = 'UTF-8';
    script.setAttribute('crossorigin', '*');

    const firstScript = document.getElementsByTagName('script')[0];
    if (firstScript?.parentNode) {
      firstScript.parentNode.insertBefore(script, firstScript);
    } else {
      document.body.appendChild(script);
    }
  }, []);

  return null;
}
