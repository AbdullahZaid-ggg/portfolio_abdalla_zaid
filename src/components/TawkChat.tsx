declare global {
  interface Window {
    Tawk_API?: {
      maximize?: () => void;
      toggle?: () => void;
    };
    Tawk_LoadStart?: Date;
  }
}

export function openTawkChat(): void {
  if (typeof window === 'undefined') return;
  window.Tawk_API?.maximize?.();
}

export function TawkChat() {
  // Script is embedded directly in index.html for instant Tawk.to verification
  return null;
}
