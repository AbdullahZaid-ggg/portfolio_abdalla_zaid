import { useEffect } from 'react';

declare global {
  interface Window {
    $crisp?: unknown[];
    CRISP_WEBSITE_ID?: string;
  }
}

/**
 * Crisp Website ID is a public client identifier (safe to expose in frontend).
 * You can set it via VITE_CRISP_WEBSITE_ID in Vercel / .env, or paste it below.
 */
export const CRISP_WEBSITE_ID: string =
  (import.meta.env.VITE_CRISP_WEBSITE_ID as string | undefined)?.trim() || '';

export function openCrispChat(): boolean {
  if (typeof window === 'undefined' || !window.$crisp) return false;
  window.$crisp.push(['do', 'chat:open']);
  return true;
}

export function CrispChat() {
  useEffect(() => {
    if (!CRISP_WEBSITE_ID) return;
    if (document.getElementById('crisp-chat-script')) return;

    window.$crisp = window.$crisp || [];
    window.CRISP_WEBSITE_ID = CRISP_WEBSITE_ID;

    // Match the warm amber & dark portfolio accent
    window.$crisp.push(['config', 'color:theme', ['amber']]);

    const script = document.createElement('script');
    script.id = 'crisp-chat-script';
    script.src = 'https://client.crisp.chat/l.js';
    script.async = true;
    document.head.appendChild(script);
  }, []);

  return null;
}
