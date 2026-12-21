import React, { useState, useRef, useEffect } from 'react';
import { User, Sparkles, Briefcase, Phone, Upload, X } from 'lucide-react';
import { RASI_OPTIONS, NAKSHATRA_OPTIONS, DOSHAM_OPTIONS } from '../data/astroConfig';
import { getLabelsForLanguage } from '../data/indianLanguages';
import { CITY_COORDS, findCityMatch, geocodePlaceOnline } from '../data/cityCoords';
import { compressImageFile } from '../utils/storage';
import { calculateVedicAstro } from '../utils/vedicAstro';
import { AstroChartEditor } from './AstroCharts';

function Field({ label, children, className = '' }) {
  return (
    <div className={className}>
      <label className="block text-[11px] font-semibold uppercase tracking-wide text-stone-500 mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15 transition';

export default function ProfileEditor({ profile, onChange }) {
  const labels = getLabelsForLanguage(profile.design?.language || 'en');
  const [tab, setTab] = useState('personal');
  const [astroStatus, setAstroStatus] = useState(
    'Enter date of birth, birth time, and birth place to auto-fill astrology details.',
  );
  const photoInputRef = useRef(null);
  const profileRef = useRef(profile);
  const onChangeRef = useRef(onChange);
  const tabs = [
    { id: 'personal', label: labels.personalDetails, icon: User },
    { id: 'astro', label: labels.astroDetails, icon: Sparkles },
    { id: 'family', label: labels.familyDetails, icon: Briefcase },
    { id: 'contact', label: labels.contactDetails, icon: Phone },
  ];

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const updateField = (key, value) => {
    onChange({
      ...profile,
      updatedAt: new Date().toISOString(),
      [key]: value,
    });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 700, 0.85);
      updateField('photo', dataUrl);
    } catch {
      // ignore invalid file
    } finally {
      e.target.value = '';
    }
  };

  useEffect(() => {
    let cancelled = false;

    const calculateBirthDetails = async () => {
      const currentProfile = profileRef.current;
      if (!currentProfile.dob || !currentProfile.tob || !currentProfile.pob?.trim()) {
        setAstroStatus('Enter date of birth, birth time, and birth place to auto-fill astrology details.');
        return;
      }

      setAstroStatus('Calculating...');

      let location;
      try {
        location = findCityMatch(currentProfile.pob);
        if (!location) {
          setAstroStatus('Finding birthplace coordinates...');
          location = await geocodePlaceOnline(currentProfile.pob);
        }
      } catch {
        if (!cancelled) {
          setAstroStatus('Could not look up this birthplace. Check your internet connection or choose a suggested city.');
        }
        return;
      }

      if (cancelled) return;
      if (!location) {
        setAstroStatus('Birthplace not found. Choose a suggested city or enter a more specific place.');
        return;
      }

      const result = calculateVedicAstro({
        dob: currentProfile.dob,
        tob: currentProfile.tob,
        pob: currentProfile.pob,
        lat: location?.lat,
        lon: location?.lon,
        tz: location?.tz,
      });

      if (!result.ok) {
        setAstroStatus(`Could not calculate astrology details: ${result.error}`);
        return;
      }

      onChangeRef.current({
        ...profileRef.current,
        updatedAt: new Date().toISOString(),
        rasi: result.rasi,
        lagnam: result.lagnam,
        nakshatra: result.nakshatra,
        padam: result.padam,
        dasaBalance: result.dasaBalance,
        ganam: result.ganam,
        dosham: result.dosham,
        rasiChart: result.rasiChart,
        navamsaChart: result.navamsaChart,
      });
      setAstroStatus(`Astrology details filled automatically for ${location.name}.`);
    };

    const timer = window.setTimeout(() => {
      calculateBirthDetails();
    }, 500);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [profile.dob, profile.tob, profile.pob]);

  return (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <div className="grid grid-cols-4 gap-1 p-2 border-b border-stone-200 bg-stone-50/80 shrink-0">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg text-[10.5px] font-semibold transition cursor-pointer ${
                active
                  ? 'bg-white text-amber-800 shadow-sm border border-amber-200/80'
                  : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Form Body */}
      <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-4">
        {tab === 'personal' && (
          <>
            {/* Profile Photo Upload */}
            <div className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-amber-300 bg-amber-50/40">
              <div className="w-16 h-20 rounded-lg overflow-hidden bg-white border border-amber-200 flex items-center justify-center shrink-0">
                {profile.photo ? (
                  <img
                    src={profile.photo}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-7 h-7 text-amber-300" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-stone-800">Profile Photo</p>
                <p className="text-[11px] text-stone-500 mt-0.5">Optional portrait for the printed sheet</p>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-700 hover:bg-amber-800 text-white text-[11px] font-medium transition cursor-pointer"
                  >
                    <Upload className="w-3 h-3" />
                    <span>{profile.photo ? 'Replace' : 'Upload Photo'}</span>
                  </button>
                  {profile.photo && (
                    <button
                      type="button"
                      onClick={() => updateField('photo', null)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-stone-200 bg-white hover:bg-rose-50 hover:text-rose-600 text-stone-600 text-[11px] font-medium transition cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </div>
            </div>

            <Field label={labels.name}>
              <input
                type="text"
                className={inputCls}
                placeholder="Enter full name"
                value={profile.name}
                onChange={(e) => updateField('name', e.target.value)}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Gender">
                <select
                  className={inputCls}
                  value={profile.gender}
                  onChange={(e) => updateField('gender', e.target.value)}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </Field>
              <Field label={labels.maritalStatus}>
                <select
                  className={inputCls}
                  value={profile.maritalStatus}
                  onChange={(e) => updateField('maritalStatus', e.target.value)}
                >
                  <option value="Unmarried">Unmarried</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widowed">Widowed</option>
                  <option value="Awaiting Divorce">Awaiting Divorce</option>
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label={labels.dob}>
                <input
                  type="date"
                  className={inputCls}
                  value={profile.dob}
                  onChange={(e) => updateField('dob', e.target.value)}
                />
              </Field>
              <Field label={labels.tob}>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="06:42 AM"
                  value={profile.tob}
                  onChange={(e) => updateField('tob', e.target.value)}
                />
              </Field>
            </div>

            <Field label={labels.pob}>
              <input
                type="text"
                className={inputCls}
                placeholder="City, State"
                value={profile.pob}
                onChange={(e) => updateField('pob', e.target.value)}
                list="birthplace-options"
              />
              <datalist id="birthplace-options">
                {CITY_COORDS.map((city) => (
                  <option key={city.name} value={city.name} />
                ))}
              </datalist>
            </Field>
            <p className="flex items-start gap-2 text-[11px] text-stone-500">
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-amber-600" />
              <span>{astroStatus}</span>
            </p>

            <div className="grid grid-cols-2 gap-3">
              <Field label={labels.height}>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="5' 10&quot; (178 cm)"
                  value={profile.height}
                  onChange={(e) => updateField('height', e.target.value)}
                />
              </Field>
              <Field label={labels.complexion}>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="Wheatish / Fair"
                  value={profile.complexion}
                  onChange={(e) => updateField('complexion', e.target.value)}
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label={labels.bloodGroup}>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="O+"
                  value={profile.bloodGroup}
                  onChange={(e) => updateField('bloodGroup', e.target.value)}
                />
              </Field>
              <Field label={labels.motherTongue}>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="Tamil / Hindi / Telugu"
                  value={profile.motherTongue}
                  onChange={(e) => updateField('motherTongue', e.target.value)}
                />
              </Field>
            </div>

            <Field label={labels.aboutMe}>
              <textarea
                rows={2}
                className={inputCls}
                placeholder="Brief personality & interests..."
                value={profile.about}
                onChange={(e) => updateField('about', e.target.value)}
              />
            </Field>
          </>
        )}

        {tab === 'astro' && (
          <>
            {astroStatus && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{astroStatus}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Field label={labels.rasi}>
                <select
                  className={inputCls}
                  value={profile.rasi}
                  onChange={(e) => updateField('rasi', e.target.value)}
                >
                  <option value="">Select Rasi</option>
                  {RASI_OPTIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </Field>
              <Field label={labels.lagnam}>
                <select
                  className={inputCls}
                  value={profile.lagnam}
                  onChange={(e) => updateField('lagnam', e.target.value)}
                >
                  <option value="">Select Lagnam</option>
                  {RASI_OPTIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Field label={labels.nakshatra} className="col-span-2">
                <select
                  className={inputCls}
                  value={profile.nakshatra}
                  onChange={(e) => updateField('nakshatra', e.target.value)}
                >
                  <option value="">Select Star</option>
                  {NAKSHATRA_OPTIONS.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </Field>
              <Field label={labels.padam}>
                <select
                  className={inputCls}
                  value={profile.padam}
                  onChange={(e) => updateField('padam', e.target.value)}
                >
                  {['1', '2', '3', '4'].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label={labels.gothram}>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="e.g. Bharadwaja"
                  value={profile.gothram}
                  onChange={(e) => updateField('gothram', e.target.value)}
                />
              </Field>
              <Field label={labels.community}>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="Optional"
                  value={profile.community}
                  onChange={(e) => updateField('community', e.target.value)}
                />
              </Field>
            </div>

            <Field label={labels.kuladeivam}>
              <input
                type="text"
                className={inputCls}
                placeholder="e.g. Sri Marudhamalai Murugan"
                value={profile.kuladeivam}
                onChange={(e) => updateField('kuladeivam', e.target.value)}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label={labels.dosham}>
                <select
                  className={inputCls}
                  value={profile.dosham}
                  onChange={(e) => updateField('dosham', e.target.value)}
                >
                  {DOSHAM_OPTIONS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </Field>
              <Field label={labels.ganam}>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="Deva / Adi Nadi"
                  value={profile.ganam}
                  onChange={(e) => updateField('ganam', e.target.value)}
                />
              </Field>
            </div>

            <Field label={labels.dasaBalance}>
              <input
                type="text"
                className={inputCls}
                placeholder="e.g. Ketu Dasa: 3 Yrs, 4 Mos, 12 Days"
                value={profile.dasaBalance}
                onChange={(e) => updateField('dasaBalance', e.target.value)}
              />
            </Field>

            <Field label={labels.astroNote}>
              <textarea
                rows={2}
                className={inputCls}
                placeholder="Key yoga, harmony or auspicious note..."
                value={profile.astroNote}
                onChange={(e) => updateField('astroNote', e.target.value)}
              />
            </Field>

            <AstroChartEditor
              title={labels.rasiChart}
              data={profile.rasiChart}
              onChange={(next) => updateField('rasiChart', next)}
              language={profile.design?.language || 'en'}
            />

            <AstroChartEditor
              title={labels.navamsaChart}
              data={profile.navamsaChart}
              onChange={(next) => updateField('navamsaChart', next)}
              language={profile.design?.language || 'en'}
            />
          </>
        )}

        {tab === 'family' && (
          <>
            <Field label={labels.education}>
              <input
                type="text"
                className={inputCls}
                placeholder="Degree, University"
                value={profile.education}
                onChange={(e) => updateField('education', e.target.value)}
              />
            </Field>
            <Field label={labels.occupation}>
              <input
                type="text"
                className={inputCls}
                placeholder="Role & Company"
                value={profile.occupation}
                onChange={(e) => updateField('occupation', e.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={labels.income}>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="₹24 LPA"
                  value={profile.income}
                  onChange={(e) => updateField('income', e.target.value)}
                />
              </Field>
              <Field label={labels.workLocation}>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="City"
                  value={profile.workLocation}
                  onChange={(e) => updateField('workLocation', e.target.value)}
                />
              </Field>
            </div>

            <div className="h-px bg-stone-200 my-2" />

            <div className="grid grid-cols-2 gap-3">
              <Field label={labels.fatherName}>
                <input
                  type="text"
                  className={inputCls}
                  value={profile.fatherName}
                  onChange={(e) => updateField('fatherName', e.target.value)}
                />
              </Field>
              <Field label={labels.fatherOcc}>
                <input
                  type="text"
                  className={inputCls}
                  value={profile.fatherOcc}
                  onChange={(e) => updateField('fatherOcc', e.target.value)}
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label={labels.motherName}>
                <input
                  type="text"
                  className={inputCls}
                  value={profile.motherName}
                  onChange={(e) => updateField('motherName', e.target.value)}
                />
              </Field>
              <Field label={labels.motherOcc}>
                <input
                  type="text"
                  className={inputCls}
                  value={profile.motherOcc}
                  onChange={(e) => updateField('motherOcc', e.target.value)}
                />
              </Field>
            </div>

            <Field label={labels.siblings}>
              <input
                type="text"
                className={inputCls}
                placeholder="e.g. 1 Younger Sister (Married)"
                value={profile.siblings}
                onChange={(e) => updateField('siblings', e.target.value)}
              />
            </Field>
            <Field label={labels.nativePlace}>
              <input
                type="text"
                className={inputCls}
                placeholder="Town / District"
                value={profile.nativePlace}
                onChange={(e) => updateField('nativePlace', e.target.value)}
              />
            </Field>
            <Field label={labels.assets}>
              <input
                type="text"
                className={inputCls}
                placeholder="Optional family property details"
                value={profile.assets}
                onChange={(e) => updateField('assets', e.target.value)}
              />
            </Field>
          </>
        )}

        {tab === 'contact' && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Primary Phone">
                <input
                  type="tel"
                  className={inputCls}
                  value={profile.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />
              </Field>
              <Field label="Alternate Phone">
                <input
                  type="tel"
                  className={inputCls}
                  value={profile.altPhone}
                  onChange={(e) => updateField('altPhone', e.target.value)}
                />
              </Field>
            </div>

            <Field label="Email Address">
              <input
                type="email"
                className={inputCls}
                placeholder="family@example.com"
                value={profile.email}
                onChange={(e) => updateField('email', e.target.value)}
              />
            </Field>

            <Field label="Residential Address">
              <textarea
                rows={3}
                className={inputCls}
                placeholder="Full address for correspondence"
                value={profile.address}
                onChange={(e) => updateField('address', e.target.value)}
              />
            </Field>

            <Field label="Partner Expectations">
              <textarea
                rows={3}
                className={inputCls}
                placeholder="Preferred education, values, horoscope compatibility..."
                value={profile.expectations}
                onChange={(e) => updateField('expectations', e.target.value)}
              />
            </Field>
          </>
        )}
      </div>
    </div>
  );
}
