import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { api } from '../api/client';
import type { CmsContent, Language, PageRoute } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { routeToPath } from '../utils/commerce';
import { PWAInstallButton } from './PWAInstallButton';
import { ResilientImage } from './ResilientImage';

export function AboutUsView({ cms, lang }: { cms: CmsContent; lang: Language }) {
  const t = TRANSLATIONS[lang];
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A1C33]">
            {t.brandBy} · {t.tagline}
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold text-[#1F1A17] sm:text-5xl">
            {t.aboutTitle}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-stone-700">{cms.aboutStory}</p>
          <div className="mt-6 grid gap-4 border-t border-stone-200 pt-6 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wider text-stone-500">Leadership</p>
              <p className="mt-1 font-display text-xl font-bold text-[#7A1C33]">Ch. Moazzam Shahzad</p>
              <p className="text-xs text-stone-600">Owner & Managing Director</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-stone-500">Flagship Location</p>
              <p className="mt-1 font-semibold text-[#1F1A17]">{cms.contactAddress}</p>
              <p className="text-xs text-stone-600">{cms.contactPhone}</p>
            </div>
          </div>
        </div>
        <div className="aspect-[16/10] overflow-hidden border border-[#D8CEBE] bg-white p-1.5 lg:col-span-6">
          <ResilientImage src={cms.heroBannerImage} alt="Mall of Qadirabad Atrium" />
        </div>
      </div>
    </div>
  );
}

export function ContactUsView({ cms, lang }: { cms: CmsContent; lang: Language }) {
  const t = TRANSLATIONS[lang];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.submitInquiry({ name, phone, email, subject, message });
      setSent(true);
      setName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A1C33]">Concierge Desk</p>
          <h1 className="font-display mt-2 text-4xl font-semibold text-[#1F1A17]">{t.contactTitle}</h1>
          <p className="mt-3 text-sm text-stone-600">
            Reach our Qadirabad Mall management team for couture appointments, Prime Mart bulk orders, Joyland group events, or shop leasing.
          </p>
          <div className="mt-8 space-y-4 border-t border-stone-200 pt-6 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-[#7A1C33]" />
              <div>
                <p className="font-semibold">Address</p>
                <p className="text-stone-600">{cms.contactAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-[#7A1C33]" />
              <div>
                <p className="font-semibold">Telephone & WhatsApp</p>
                <a
                  href={`tel:${cms.contactPhone.replace(/[^\d+]/g, '').replace(/^0/, '+92')}`}
                  className="font-mono-tabular text-stone-600 underline decoration-[#B88B38]/60 hover:text-[#7A1C33]"
                >
                  {cms.contactPhone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-[#7A1C33]" />
              <div>
                <p className="font-semibold">Official Email</p>
                <a
                  href={`mailto:${cms.contactEmail}`}
                  className="text-stone-600 underline decoration-[#B88B38]/60 hover:text-[#7A1C33]"
                >
                  {cms.contactEmail}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border border-stone-200 bg-white p-6 sm:p-8 lg:col-span-7">
          {sent ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
              <h2 className="font-display mt-3 text-2xl font-bold">Inquiry Submitted</h2>
              <p className="mt-1 text-sm text-stone-600">Our concierge team at Mall of Qadirabad has been notified and will contact you shortly.</p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-5 bg-[#7A1C33] px-5 py-2.5 text-xs font-bold uppercase text-white"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-2xl font-bold">Direct Message</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-name" className="block text-xs font-semibold text-stone-600">Name *</label>
                  <input id="inq-name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="inq-phone" className="block text-xs font-semibold text-stone-600">Phone *</label>
                  <input id="inq-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-email" className="block text-xs font-semibold text-stone-600">Email</label>
                  <input id="inq-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="inq-subj" className="block text-xs font-semibold text-stone-600">Subject *</label>
                  <input id="inq-subj" required value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm" />
                </div>
              </div>
              <div>
                <label htmlFor="inq-msg" className="block text-xs font-semibold text-stone-600">Message *</label>
                <textarea id="inq-msg" required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="mt-1 w-full border border-stone-300 p-3 text-sm" />
              </div>
              {error && <p className="text-xs text-red-700">{error}</p>}
              <button type="submit" className="h-11 bg-[#7A1C33] px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#92243F]">
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function TermsView({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-bold text-[#1F1A17]">{t.termsTitle}</h1>
      <div className="mt-6 space-y-4 border border-stone-200 bg-white p-8 text-sm leading-relaxed text-stone-700">
        <p><strong>1. Orders & Pricing:</strong> All prices on Mall of Qadirabad by Riwaj are quoted in Pakistani Rupees (PKR). Promotional coupons apply only within their stated validity and minimum spend.</p>
        <p><strong>2. Payments:</strong> We accept Cash on Delivery, Bank Transfer, Easypaisa, and JazzCash. Wallet and bank transfers are verified before dispatch.</p>
        <p><strong>3. Exchanges & Returns:</strong> Unworn Riwaj fashion garments with original tags may be exchanged within 7 days at Main Lari Adda, Qadirabad or via courier.</p>
        <p><strong>4. Joyland Park Passes:</strong> Online Joyland booking references must be presented at the 3rd-floor ticket desk on the selected visit date.</p>
      </div>
    </div>
  );
}

export function PrivacyView({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-bold text-[#1F1A17]">{t.privacyTitle}</h1>
      <div className="mt-6 space-y-4 border border-stone-200 bg-white p-8 text-sm leading-relaxed text-stone-700">
        <p><strong>1. Information Collected:</strong> We collect your name, phone number, email address, and delivery address strictly to fulfill orders, verify Joyland reservations, and provide customer support.</p>
        <p><strong>2. Data Security:</strong> Account passwords are stored using salted cryptographic hashing. We never sell or share customer contact records with third-party marketers.</p>
        <p><strong>3. Contact:</strong> For data updates or deletion requests, email qadirabadmall@gmail.com or call 0310-6123531.</p>
      </div>
    </div>
  );
}

export function Footer({ cms, lang, onNavigate }: { cms: CmsContent; lang: Language; onNavigate: (r: PageRoute) => void }) {
  const t = TRANSLATIONS[lang];
  const telHref = `tel:${cms.contactPhone.replace(/[^\d+]/g, '').replace(/^0/, '+92')}`;
  const navAnchor = (route: PageRoute, label: string) => (
    <a
      href={routeToPath(route)}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(route);
      }}
      className="hover:text-[#7A1C33] hover:underline"
    >
      {label}
    </a>
  );

  return (
    <footer className="no-print border-t border-[#E6DFD3] bg-[#F3EFE7] text-[#1F1A17]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/Mall1_b5aaafad.png"
              alt="Mall of Qadirabad Logo"
              className="h-12 w-12 shrink-0 rounded-full border border-[#D8CEBE] bg-white object-contain p-0.5"
            />
            <div>
              <p className="font-royal text-lg font-bold tracking-[0.06em] text-[#7A1C33]">{t.brandName}</p>
              <p className="font-editorial-italic mt-0.5 text-xs text-[#645A52]">{t.brandBy} · {t.tagline}</p>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[#645A52]">
            {cms.contactAddress}
            <br />
            <a href={telHref} className="hover:text-[#7A1C33]">{cms.contactPhone}</a>
            {' · '}
            <a href={`mailto:${cms.contactEmail}`} className="hover:text-[#7A1C33]">{cms.contactEmail}</a>
          </p>
          <PWAInstallButton variant="footer" lang={lang} />
        </div>

        <div>
          <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A1C33]">Collections</p>
          <ul className="mt-3 space-y-2 text-xs text-[#4A423C]">
            <li>{navAnchor('mens', t.mensWear)}</li>
            <li>{navAnchor('womens', t.womensWear)}</li>
            <li>{navAnchor('kids', t.kidsCollection)}</li>
            <li>{navAnchor('accessories', t.accessories)}</li>
            <li>{navAnchor('sale', t.saleDiscounts)}</li>
          </ul>
        </div>

        <div>
          <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A1C33]">Mall Destinations</p>
          <ul className="mt-3 space-y-2 text-xs text-[#4A423C]">
            <li>{navAnchor('prime-mart', t.navPrimeMart)}</li>
            <li>{navAnchor('joyland', t.navJoyland)}</li>
            <li>{navAnchor('directory', t.navDirectory)}</li>
            <li>{navAnchor('track-order', t.navTrack)}</li>
            <li>{navAnchor('admin', t.adminPortal)}</li>
          </ul>
        </div>

        <div>
          <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A1C33]">Client Care & Policies</p>
          <ul className="mt-3 space-y-2 text-xs text-[#4A423C]">
            <li>{navAnchor('about', t.aboutTitle)}</li>
            <li>{navAnchor('contact', t.contactTitle)}</li>
            <li>{navAnchor('terms', t.termsTitle)}</li>
            <li>{navAnchor('privacy', t.privacyTitle)}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E6DFD3] bg-[#FAF8F4] py-4 text-center text-xs text-[#645A52]">
        © {new Date().getFullYear()} Mall of Qadirabad by Riwaj · Owned by Ch. Moazzam Shahzad · All Rights Reserved
      </div>
    </footer>
  );
}
