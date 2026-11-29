import { useState } from 'react';
import { Calendar, CheckCircle2, Search, Ticket } from 'lucide-react';
import { api } from '../api/client';
import type { JoylandBooking, JoylandRide, Language, PaymentMethod, UserSession } from '../types';
import { formatPKR } from '../utils/commerce';
import { ResilientImage } from './ResilientImage';
import { Tilt3DCard } from './Tilt3DCard';

interface JoylandParkViewProps {
  rides: JoylandRide[];
  ticketPrice: number;
  user: UserSession | null;
  lang: Language;
}

export function JoylandParkView({ rides, ticketPrice, user, lang }: JoylandParkViewProps) {
  const [visitorName, setVisitorName] = useState(user?.name ?? '');
  const [visitorPhone, setVisitorPhone] = useState(user?.phone ?? '');
  const [visitorEmail, setVisitorEmail] = useState(user?.email ?? '');
  const [visitDate, setVisitDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [ticketCount, setTicketCount] = useState(2);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [confirmedBooking, setConfirmedBooking] = useState<JoylandBooking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [lookupRef, setLookupRef] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [foundBooking, setFoundBooking] = useState<JoylandBooking | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.bookJoyland({
        visitorName,
        visitorPhone,
        visitorEmail,
        visitDate,
        ticketCount,
        paymentMethod,
      });
      setConfirmedBooking(res.booking);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete ticket booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setFoundBooking(null);
    try {
      const res = await api.lookupJoylandBooking(lookupRef, lookupPhone);
      setFoundBooking(res.booking);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Booking not found.');
    }
  };

  return (
    <div>
      {/* 3D Dark Maroon Park Banner */}
      <section className="bg-[#0B0B0E] text-[#FAF8F5]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFC070]">
              3rd Floor · Mall of Qadirabad Family Wing
            </p>
            <h1 className="font-display mt-2 text-4xl font-bold sm:text-5xl">
              {lang === 'ur' ? 'جوائے لینڈ انڈور فیملی پارک' : 'Joyland Indoor Family Park'}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-stone-300">
              Climate-controlled indoor carnival featuring our illuminated golden carousel, VR roller coaster pods, bumper car arena, and supervised toddler soft-play kingdom.
            </p>
            <div className="mt-6 flex flex-wrap gap-6 border-t border-white/10 pt-5">
              <div>
                <p className="text-xs text-stone-400">All-Access Pass</p>
                <p className="font-mono-tabular text-2xl font-bold text-[#DFC070]">{formatPKR(ticketPrice)}</p>
              </div>
              <div>
                <p className="text-xs text-stone-400">Daily Hours</p>
                <p className="text-sm font-semibold">12:00 PM – 11:30 PM</p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <Tilt3DCard maxTilt={5}>
              <div className="luxury-dark-3d-shadow aspect-[16/9] overflow-hidden border border-[#C8A24E]/40">
                <ResilientImage
                  src="/src/assets/images/joyland_prime_showcase_1795959115460.jpg"
                  alt="Joyland Park Indoor Carousel at Mall of Qadirabad"
                />
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Rides & Attractions */}
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-bold text-[#111114]">Rides & Attractions</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {rides.map((ride) => (
                <div key={ride.id} className="border border-stone-200 bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#4A0E17]">
                    {ride.ageGroup} · {ride.durationMinutes} min
                  </p>
                  <h3 className="font-display mt-1 text-xl font-bold text-[#111114]">
                    {lang === 'ur' && ride.nameUr ? ride.nameUr : ride.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-stone-600">{ride.description}</p>
                </div>
              ))}
            </div>

            {/* Booking Reference Lookup */}
            <div className="mt-10 border border-stone-200 bg-white p-6">
              <h3 className="font-display text-2xl font-bold text-[#111114]">Verify Existing Booking</h3>
              <form onSubmit={handleLookup} className="mt-4 grid gap-3 sm:grid-cols-3">
                <input
                  required
                  placeholder="Ref (e.g. JL-8841A2)"
                  value={lookupRef}
                  onChange={(e) => setLookupRef(e.target.value)}
                  className="h-10 border border-stone-300 px-3 text-xs uppercase"
                />
                <input
                  required
                  placeholder="Phone (e.g. 0300-4455667)"
                  value={lookupPhone}
                  onChange={(e) => setLookupPhone(e.target.value)}
                  className="h-10 border border-stone-300 px-3 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center gap-1.5 bg-[#0B0B0E] text-xs font-semibold text-[#DFC070]"
                >
                  <Search className="h-3.5 w-3.5" /> Check Pass
                </button>
              </form>
              {lookupError && <p className="mt-3 text-xs text-red-700">{lookupError}</p>}
              {foundBooking && (
                <div className="mt-4 border border-emerald-300 bg-emerald-50 p-4 text-xs">
                  <p className="font-mono-tabular font-bold text-emerald-900">
                    {foundBooking.bookingRef} · {foundBooking.bookingStatus}
                  </p>
                  <p className="mt-1 text-emerald-800">
                    {foundBooking.visitorName} · {foundBooking.ticketCount} Tickets on {foundBooking.visitDate} · {formatPKR(foundBooking.totalAmount)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Ticket Booking Form */}
          <div className="lg:col-span-5">
            <div className="luxury-3d-shadow border border-[#C8A24E]/50 bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-[#4A0E17]">
                <Ticket className="h-5 w-5" />
                <h2 className="font-display text-2xl font-bold">Book Online Passes</h2>
              </div>

              {confirmedBooking ? (
                <div className="mt-5 space-y-4">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <CheckCircle2 className="h-6 w-6" />
                    <span className="font-bold">Passes Reserved</span>
                  </div>
                  <div className="border border-stone-200 bg-[#FAF8F5] p-4 text-sm">
                    <p className="text-xs text-stone-500">Booking Reference</p>
                    <p className="font-mono-tabular text-2xl font-bold text-[#4A0E17]">{confirmedBooking.bookingRef}</p>
                    <p className="mt-2 text-xs text-stone-700">
                      {confirmedBooking.visitorName} · {confirmedBooking.ticketCount} Passes · {confirmedBooking.visitDate}
                    </p>
                    <p className="font-mono-tabular mt-1 font-bold">{formatPKR(confirmedBooking.totalAmount)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(null)}
                    className="h-10 w-full bg-[#4A0E17] text-xs font-bold uppercase text-white"
                  >
                    Book Another Pass
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBook} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="jl-name" className="block text-xs font-semibold text-stone-600">Visitor Name *</label>
                    <input
                      id="jl-name"
                      required
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="jl-phone" className="block text-xs font-semibold text-stone-600">Phone *</label>
                      <input
                        id="jl-phone"
                        required
                        placeholder="03XX-XXXXXXX"
                        value={visitorPhone}
                        onChange={(e) => setVisitorPhone(e.target.value)}
                        className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="jl-date" className="block text-xs font-semibold text-stone-600">Visit Date *</label>
                      <div className="relative">
                        <input
                          id="jl-date"
                          type="date"
                          required
                          value={visitDate}
                          onChange={(e) => setVisitDate(e.target.value)}
                          className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="jl-count" className="block text-xs font-semibold text-stone-600">Number of Tickets</label>
                      <input
                        id="jl-count"
                        type="number"
                        min={1}
                        max={50}
                        value={ticketCount}
                        onChange={(e) => setTicketCount(Math.max(1, Number(e.target.value)))}
                        className="font-mono-tabular mt-1 h-10 w-full border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="jl-pay" className="block text-xs font-semibold text-stone-600">Payment</label>
                      <select
                        id="jl-pay"
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                        className="mt-1 h-10 w-full border border-stone-300 px-2 text-sm"
                      >
                        <option value="Cash on Delivery">Pay at Gate</option>
                        <option value="JazzCash">JazzCash</option>
                        <option value="Easypaisa">Easypaisa</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                      </select>
                    </div>
                  </div>
                  <div className="border-t border-stone-200 pt-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-600">
                      <Calendar className="mr-1 inline h-3.5 w-3.5" />
                      {ticketCount} × {formatPKR(ticketPrice)}
                    </span>
                    <span className="font-mono-tabular text-xl font-bold text-[#4A0E17]">
                      {formatPKR(ticketCount * ticketPrice)}
                    </span>
                  </div>
                  {error && <p className="text-xs text-red-700">{error}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-12 w-full bg-[#4A0E17] text-xs font-bold uppercase tracking-wider text-white hover:bg-[#631420]"
                  >
                    {submitting ? 'Confirming...' : 'Confirm Joyland Booking'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
