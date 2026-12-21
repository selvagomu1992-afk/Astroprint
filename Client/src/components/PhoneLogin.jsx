import React, { useState } from 'react';
import { Phone, ArrowRight, Sparkles, Printer, Image as ImageIcon, LayoutTemplate, ShieldCheck, Shield } from 'lucide-react';
import { formatPhoneDisplay, getRecentPhones } from '../utils/storage';

const COUNTRY_CODES = [
  { code: '+91', label: 'IN +91' },
  { code: '+1', label: 'US +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+65', label: 'SG +65' },
  { code: '+60', label: 'MY +60' },
  { code: '+971', label: 'AE +971' },
  { code: '+94', label: 'LK +94' },
];

export default function PhoneLogin({ onLogin, onOpenAdmin }) {
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [error, setError] = useState('');
  const recentPhones = getRecentPhones();

  const handleSubmit = (e) => {
    e.preventDefault();
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      setError('Please enter a valid mobile number (7 to 15 digits).');
      return;
    }
    setError('');
    onLogin(`${countryCode}${digits}`);
  };

  const handleDemo = () => {
    onLogin('+919840123456');
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-amber-50 via-stone-50 to-orange-50/70 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-white shadow-[0_28px_80px_-24px_rgba(120,53,15,0.22)] border border-amber-200/70">
        {/* Left Visual Devotional Showcase */}
        <div className="lg:col-span-6 relative bg-gradient-to-br from-[#7c2d12] via-[#92400e] to-[#451a03] text-amber-50 p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
          <img
            src="/gods/ganesha.jpg"
            alt="Lord Ganesha temple backdrop"
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#451a03]/95 via-[#7c2d12]/70 to-[#92400e]/60 pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-100 text-xs font-medium tracking-wide mb-6">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>AstroPrint Studio</span>
            </div>

            <h1 className="font-display-royal text-3xl sm:text-4xl font-semibold leading-tight text-white">
              Sacred Astro Profile &amp; Horoscope Prints
            </h1>
            <p className="mt-3 text-amber-100/85 text-sm sm:text-base leading-relaxed max-w-md">
              Create print-ready A4 Jathagam, Kundli &amp; Marriage Bio-Data sheets with traditional templates and devotional God photo backgrounds.
            </p>
          </div>

          {/* Mini Preview Card Stack */}
          <div className="relative z-10 mt-8 grid grid-cols-3 gap-3">
            {[
              { img: '/gods/ganesha.jpg', title: 'Ganesha' },
              { img: '/gods/murugan.jpg', title: 'Murugan' },
              { img: '/gods/shiva.jpg', title: 'Shiva' },
            ].map((item) => (
              <div
                key={item.title}
                className="group rounded-xl overflow-hidden bg-white/10 backdrop-blur-sm border border-amber-200/25 shadow-lg transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="aspect-[3/4] relative overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover opacity-95 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-2">
                    <span className="text-[11px] font-medium text-amber-50 tracking-wide">
                      {item.title}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="relative z-10 mt-8 pt-5 border-t border-amber-200/20 grid grid-cols-3 gap-3 text-xs text-amber-100/90">
            <div className="flex items-center gap-1.5">
              <LayoutTemplate className="w-4 h-4 text-amber-300 shrink-0" />
              <span>8 Templates</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-amber-300 shrink-0" />
              <span>God Photos</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Printer className="w-4 h-4 text-amber-300 shrink-0" />
              <span>A4 Print &amp; PDF</span>
            </div>
          </div>
        </div>

        {/* Right Simple Phone Number Only Login */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-white">
          <div className="max-w-sm w-full mx-auto">
            <div className="mb-8">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-200 text-amber-800 flex items-center justify-center mb-4">
                <Phone className="w-6 h-6" />
              </div>
              <h2 className="font-display-classic text-2xl sm:text-3xl font-semibold text-stone-900">
                Simple Phone Login
              </h2>
              <p className="mt-2 text-sm text-stone-500">
                Enter your phone number to access your saved Astro Profiles and print studio. No password or OTP required.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="phone-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2"
                >
                  Mobile Number
                </label>
                <div className="flex rounded-xl border border-stone-300 focus-within:border-amber-600 focus-within:ring-2 focus-within:ring-amber-500/20 bg-stone-50/70 transition overflow-hidden">
                  <select
                    aria-label="Country code"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="bg-stone-100/90 border-r border-stone-200 px-3 py-3 text-sm font-semibold text-stone-700 focus:outline-none cursor-pointer"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    id="phone-input"
                    type="tel"
                    inputMode="tel"
                    autoFocus
                    placeholder="98401 23456"
                    value={phoneInput}
                    onChange={(e) => {
                      setPhoneInput(e.target.value);
                      if (error) setError('');
                    }}
                    className="flex-1 bg-transparent px-4 py-3 text-base font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none tracking-wide"
                  />
                </div>
                {error && <p className="mt-2 text-xs text-rose-600 font-medium">{error}</p>}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-800 hover:to-orange-800 text-white font-semibold text-sm shadow-lg shadow-amber-900/15 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Continue to Print Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-stone-400">
              <div className="flex-1 h-px bg-stone-200" />
              <span>or</span>
              <div className="flex-1 h-px bg-stone-200" />
            </div>

            <button
              type="button"
              onClick={handleDemo}
              className="w-full py-2.5 px-4 rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-100/80 text-amber-900 font-medium text-sm transition cursor-pointer"
            >
              Quick Open with Demo Number (+91 98401 23456)
            </button>

            {recentPhones.length > 0 && (
              <div className="mt-6">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-2">
                  Recent Numbers
                </p>
                <div className="flex flex-wrap gap-2">
                  {recentPhones.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => onLogin(num)}
                      className="px-3 py-1.5 rounded-full text-xs font-medium bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 border border-stone-200 hover:border-amber-300 transition cursor-pointer"
                    >
                      {formatPhoneDisplay(num)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex items-start gap-2.5 text-xs text-stone-500 bg-stone-50 border border-stone-200/80 rounded-xl p-3">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                Your profiles, chart data, and custom God photos are saved privately on this device under your phone number.
              </span>
            </div>

            {onOpenAdmin && (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-400 hover:text-amber-800 transition cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin Portal Login</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
