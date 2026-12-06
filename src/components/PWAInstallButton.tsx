import { useState } from 'react';
import { Download, Monitor, Share, Smartphone, X } from 'lucide-react';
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
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  if (isInstalled) {
    return null;
  }

  const label = lang === 'ur' ? 'ایپ انسٹال کریں' : 'Install App';

  const handleClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') {
        onActionComplete?.();
      }
      return;
    }
    setGuideOpen(true);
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
    <>
      <button type="button" onClick={handleClick} className={buttonClasses} aria-label="Install Mall of Qadirabad App">
        <Download className="h-4 w-4 text-[#B88B38]" />
        <span>{label}</span>
      </button>

      {guideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/40 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md border border-[#D8CEBE] bg-white p-6 text-[#1F1A17] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E6DFD3] pb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Riwaj Mall App Icon"
                  className="h-11 w-11 shrink-0 rounded-lg border border-[#D8CEBE]"
                />
                <div>
                  <h2 id="pwa-install-title" className="font-display text-2xl font-bold text-[#7A1C33]">
                    {lang === 'ur' ? 'مال آف قادر آباد ایپ انسٹال کریں' : 'Install Riwaj Mall App'}
                  </h2>
                  <p className="text-xs text-[#645A52]">
                    {lang === 'ur' ? 'موبائل اور کمپیوٹر پر ایپ کی طرح چلائیں' : 'Add to Desktop PC & Mobile Home Screen'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="Close install instructions"
                className="border border-[#D8CEBE] bg-[#FAF8F4] p-1.5 text-[#645A52] hover:text-[#1F1A17]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-5 space-y-3 text-xs leading-relaxed text-[#4A423C]">
                <div className="flex items-start gap-3 border border-[#E6DFD3] bg-[#FAF8F4] p-3.5">
                  <Share className="mt-0.5 h-4 w-4 shrink-0 text-[#7A1C33]" />
                  <div>
                    <p className="font-semibold text-[#1F1A17]">1. Tap Share in Safari</p>
                    <p className="mt-0.5 text-[#645A52]">
                      Open this site in Safari and tap the Share icon at the bottom of your screen.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 border border-[#E6DFD3] bg-[#FAF8F4] p-3.5">
                  <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#7A1C33]" />
                  <div>
                    <p className="font-semibold text-[#1F1A17]">2. Select “Add to Home Screen”</p>
                    <p className="mt-0.5 text-[#645A52]">
                      Tap “Add” in the top-right corner to launch Mall of Qadirabad like a native iOS app.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-3 text-xs leading-relaxed text-[#4A423C]">
                <div className="flex items-start gap-3 border border-[#E6DFD3] bg-[#FAF8F4] p-3.5">
                  <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-[#7A1C33]" />
                  <div>
                    <p className="font-semibold text-[#1F1A17]">Desktop PC (Chrome / Edge)</p>
                    <p className="mt-0.5 text-[#645A52]">
                      Click the Install icon on the right side of the address bar, or open Browser Menu (⋮) → Save and share → Install page as app.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 border border-[#E6DFD3] bg-[#FAF8F4] p-3.5">
                  <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#7A1C33]" />
                  <div>
                    <p className="font-semibold text-[#1F1A17]">Android Mobile (Chrome)</p>
                    <p className="mt-0.5 text-[#645A52]">
                      Tap the 3-dot browser menu (⋮) → “Install app” or “Add to Home screen” to install directly on your phone.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setGuideOpen(false);
                onActionComplete?.();
              }}
              className="mt-5 h-10 w-full bg-[#7A1C33] text-xs font-bold uppercase tracking-wider text-white hover:bg-[#92243F]"
            >
              {lang === 'ur' ? 'سمجھ گیا' : 'Got It'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
