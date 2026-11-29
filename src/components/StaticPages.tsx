import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { api } from '../api/client';
import type { CmsContent, Language, PageRoute } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { ResilientImage } from './ResilientImage';

export function AboutUsView({ cms, lang }: { cms: CmsContent; lang: Language }) {
  const t = TRANSLATIONS[lang];
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4A0E17]">
            {t.brandBy} · {t.tagline}
          </p>
          <h1 className="font-display mt-2 text-4xl font-bold text-[#111114] sm:text-5xl">
            {t.aboutTitle}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-stone-700">{cms.aboutStory}</p>
          <div className="mt-6 grid gap-4 border-t border-stone-200 pt-6 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wider text-stone-500">Leadership</p>
              <p className="mt-1 font-display text-xl font-bold text-[#4A0E17]">Ch. Moazzam Shahzad</p>
              <p className="text-xs text-stone-600">Owner & Managing Director</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-stone-500">Flagship Location</p>
              <p className="mt-1 font-semibold text-[#111114]">{cms.contactAddress}</p>
              <p className="text-xs text-stone-600">{cms.contactPhone}</p>
            </div>
          </div>
        </div>
        <div className="aspect-[16/10] overflow-hidden border border-[#C8A24E]/40 bg-[#0B0B0E] lg:col-span-6">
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
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4A0E17]">Concierge Desk</p>
          <h1 className="font-display mt-2 text-4xl font-bold text-[#111114]">{t.contactTitle}</h1>
          <p className="mt-3 text-sm text-stone-600">
            Reach our Qadirabad Mall management team for couture appointments, Prime Mart bulk orders, Joyland group events, or shop leasing.
          </p>
          <div className="mt-8 space-y-4 border-t border-stone-200 pt-6 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-[#4A0E17]" />
              <div>
                <p className="font-semibold">Address</p>
                <p className="text-stone-600">{cms.contactAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-[#4A0E17]" />
              <div>
                <p className="font-semibold">Telephone & WhatsApp</p>
                <p className="font-mono-tabular text-stone-600">{cms.contactPhone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-[#4A0E17]" />
              <div>
                <p className="font-semibold">Official Email</p>
                <p className="text-stone-600">{cms.contactEmail}</p>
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
                className="mt-5 bg-[#4A0E17] px-5 py-2.5 text-xs font-bold uppercase text-white"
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
              <button type="submit" className="h-11 bg-[#4A0E17] px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#631420]">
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
      <h1 className="font-display text-4xl font-bold text-[#111114]">{t.termsTitle}</h1>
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
      <h1 className="font-display text-4xl font-bold text-[#111114]">{t.privacyTitle}</h1>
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
  return (
    <footer className="no-print border-t border-[#C8A24E]/30 bg-[#0B0B0E] text-[#FAF8F5]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/Mall1_b5aaafad.png"
              alt="Mall of Qadirabad Logo"
              className="h-12 w-12 shrink-0 rounded-full border border-[#C8A24E]/50 bg-[#0B0B0E] object-contain"
            />
            <div>
              <p className="font-display text-2xl font-bold text-[#DFC070]">{t.brandName}</p>
              <p className="mt-0.5 text-xs text-stone-400">{t.brandBy} · {t.tagline}</p>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-stone-400">
            {cms.contactAddress}
            <br />
            {cms.contactPhone} · {cms.contactEmail}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#DFC070]">Collections</p>
          <ul className="mt-3 space-y-2 text-xs text-stone-300">
            <li><button type="button" onClick={() => onNavigate('mens')} className="hover:text-[#DFC070]">{t.mensWear}</button></li>
            <li><button type="button" onClick={() => onNavigate('womens')} className="hover:text-[#DFC070]">{t.womensWear}</button></li>
            <li><button type="button" onClick={() => onNavigate('kids')} className="hover:text-[#DFC070]">{t.kidsCollection}</button></li>
            <li><button type="button" onClick={() => onNavigate('accessories')} className="hover:text-[#DFC070]">{t.accessories}</button></li>
            <li><button type="button" onClick={() => onNavigate('sale')} className="hover:text-[#DFC070]">{t.saleDiscounts}</button></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#DFC070]">Mall Destinations</p>
          <ul className="mt-3 space-y-2 text-xs text-stone-300">
            <li><button type="button" onClick={() => onNavigate('prime-mart')} className="hover:text-[#DFC070]">{t.navPrimeMart}</button></li>
            <li><button type="button" onClick={() => onNavigate('joyland')} className="hover:text-[#DFC070]">{t.navJoyland}</button></li>
            <li><button type="button" onClick={() => onNavigate('directory')} className="hover:text-[#DFC070]">{t.navDirectory}</button></li>
            <li><button type="button" onClick={() => onNavigate('track-order')} className="hover:text-[#DFC070]">{t.navTrack}</button></li>
            <li><button type="button" onClick={() => onNavigate('admin')} className="hover:text-[#DFC070]">{t.adminPortal}</button></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#DFC070]">Client Care & Policies</p>
          <ul className="mt-3 space-y-2 text-xs text-stone-300">
            <li><button type="button" onClick={() => onNavigate('about')} className="hover:text-[#DFC070]">{t.aboutTitle}</button></li>
            <li><button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#DFC070]">{t.contactTitle}</button></li>
            <li><button type="button" onClick={() => onNavigate('terms')} className="hover:text-[#DFC070]">{t.termsTitle}</button></li>
            <li><button type="button" onClick={() => onNavigate('privacy')} className="hover:text-[#DFC070]">{t.privacyTitle}</button></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} Mall of Qadirabad by Riwaj · Owned by Ch. Moazzam Shahzad · All Rights Reserved
      </div>
    </footer>
  );
}
