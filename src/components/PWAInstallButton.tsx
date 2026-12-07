import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import type { Language } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'dark' | 'light' | 'drawer' | 'footer';
  lang?: Language;
  onActionComplete?: () => void;
}

export function PWAInstallButton({
  variant = 'light',
  lang = 'en',
  onActionComplete,
}: PWAInstallButtonProps) {
  const { isInstalled, isIOS, install } = usePWAInstall();
  const [hint, setHint] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (!hint) return;
    const timer = window.setTimeout(() => setHint(null), 4500);
    return () => window.clearTimeout(timer);
  }, [hint]);

  if (isInstalled) {
    return null;
  }

  const label = lang === 'ur' ? 'ایپ انسٹال کریں' : 'Install App';

  const handleClick = async () => {
    if (installing) return;
    setHint(null);
    setInstalling(true);
    try {
      const outcome = await install();
      if (outcome === 'accepted') {
        onActionComplete?.();
        return;
      }
      if (outcome === 'unavailable') {
        setHint(
          lang === 'ur'
            ? isIOS
              ? 'سفاری شیئر بٹن سے "Add to Home Screen" منتخب کریں'
              : 'براؤزر ایڈریس بار کے انسٹال آئیکن پر کلک کریں'
            : isIOS
              ? 'Tap Share → "Add to Home Screen" in Safari'
              : 'Click the Install icon at the right side of your address bar',
        );
      }
    } finally {
      setInstalling(false);
    }
  };

  const buttonClasses = (() => {
    switch (variant) {
      case 'drawer':
        return 'flex w-full items-center justify-center gap-2 border border-[#D8CEBE] bg-white py-2.5 text-xs font-bold uppercase tracking-wider text-[#7A1C33] transition hover:border-[#7A1C33] hover:bg-[#F3EFE7]';
      case 'footer':
        return 'mt-4 inline-flex items-center gap-2 border border-[#D8CEBE] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#7A1C33] transition hover:border-[#7A1C33] hover:bg-[#FAF8F4]';
      case 'dark':
      case 'light':
      default:
        return 'inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap border border-[#D8CEBE] bg-white px-5 text-xs font-bold uppercase tracking-wider text-[#1F1A17] transition hover:border-[#7A1C33] hover:text-[#7A1C33]';
    }
  })();

  return (
    <div className={variant === 'drawer' ? 'w-full' : 'relative inline-flex flex-col items-start'}>
      <button
        type="button"
        onClick={handleClick}
        disabled={installing}
        className={buttonClasses}
        aria-label="Install Mall of Qadirabad App"
      >
        <Download className="h-4 w-4 text-[#B88B38]" />
        <span>{installing ? (lang === 'ur' ? 'انسٹال ہو رہا ہے...' : 'Installing...') : label}</span>
      </button>
      {hint && (
        <p
          role="status"
          className={
            variant === 'drawer' || variant === 'footer'
              ? 'mt-1.5 text-[11px] font-medium text-[#7A1C33]'
              : 'mt-1.5 text-[11px] font-medium text-[#7A1C33] sm:absolute sm:top-full sm:right-0 sm:whitespace-nowrap'
          }
        >
          {hint}
        </p>
      )}
    </div>
  );
}
