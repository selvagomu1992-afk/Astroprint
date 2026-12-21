import React, { useState, useRef } from 'react';
import {
  LayoutTemplate,
  Image as ImageIcon,
  SlidersHorizontal,
  Upload,
  X,
  Check,
  Sparkles,
  Languages,
  Search,
} from 'lucide-react';
import {
  PRINT_TEMPLATES,
  GOD_BACKGROUNDS,
  BG_MODES,
  ACCENT_COLORS,
  BORDER_STYLES,
  FONT_OPTIONS,
  INVOCATION_PRESETS,
} from '../data/astroConfig';
import { getLabelsForLanguage, INDIA_LANGUAGES, getLanguageMeta } from '../data/indianLanguages';
import { compressImageFile } from '../utils/storage';

const SUB_TABS = [
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'godbg', label: 'God Photos', icon: ImageIcon },
  { id: 'options', label: 'More Options', icon: SlidersHorizontal },
];

const SECTION_TOGGLES = [
  { key: 'photo', label: 'Profile Photo' },
  { key: 'personal', label: 'Personal Details', labelKey: 'personalDetails' },
  { key: 'astro', label: 'Astro Summary', labelKey: 'astroDetails' },
  { key: 'rasiChart', label: 'Rasi Chart (D1)', labelKey: 'rasiChart' },
  { key: 'navamsaChart', label: 'Navamsa Chart (D9)', labelKey: 'navamsaChart' },
  { key: 'career', label: 'Education & Career', labelKey: 'careerDetails' },
  { key: 'family', label: 'Family Background', labelKey: 'familyDetails' },
  { key: 'contact', label: 'Contact Details', labelKey: 'contactDetails' },
  { key: 'expectations', label: 'Partner Expectations', labelKey: 'expectations' },
  { key: 'about', label: 'About & Interests', labelKey: 'aboutMe' },
  { key: 'astroNote', label: 'Astrologer Remark', labelKey: 'astroNote' },
];

export default function TemplateControls({ design, onChange }) {
  const labels = getLabelsForLanguage(design.language, Boolean(design.bilingual));
  const [subTab, setSubTab] = useState('templates');
  const [langSearch, setLangSearch] = useState('');
  const [autoApplyHeader, setAutoApplyHeader] = useState(true);
  const godUploadRef = useRef(null);

  const update = (patch) => onChange({ ...design, ...patch });

  const handleLanguageChange = (code) => {
    const meta = getLanguageMeta(code);
    if (autoApplyHeader) {
      update({
        language: code,
        invocation: meta.invocation,
        subtitle: meta.subtitle,
      });
    } else {
      update({ language: code });
    }
  };

  const filteredLanguages = INDIA_LANGUAGES.filter((l) => {
    const q = langSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      l.name.toLowerCase().includes(q) ||
      l.nativeName.toLowerCase().includes(q) ||
      l.group.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q)
    );
  });

  const applyTemplate = (tpl) => {
    update({
      templateId: tpl.id,
      accentColor: tpl.defaultAccent,
      borderStyle: tpl.defaultBorder,
      fontId: tpl.defaultFont,
    });
  };

  const selectGodBg = (bg) => {
    if (bg.id === 'none') {
      update({ godBgId: 'none', customGodBg: null });
      return;
    }
    update({
      godBgId: bg.id,
      customGodBg: null,
      godBgOpacity: bg.defaultOpacity ?? 0.42,
      godBgWash: bg.defaultWash ?? 0.2,
    });
  };

  const handleCustomGodUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 1400, 0.86);
      update({
        godBgId: 'custom',
        customGodBg: dataUrl,
        godBgOpacity: 0.35,
        godBgWash: 0.3,
      });
    } catch {
      // ignore invalid image
    } finally {
      e.target.value = '';
    }
  };

  const toggleSection = (key) => {
    update({
      sections: {
        ...design.sections,
        [key]: !design.sections[key],
      },
    });
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Sub-tabs */}
      <div className="grid grid-cols-3 gap-1 p-2 border-b border-stone-200 bg-stone-50/80 shrink-0">
        {SUB_TABS.map(({ id, label, icon: Icon }) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`flex items-center justify-center gap-1.5 py-2 px-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                active
                  ? 'bg-white text-amber-800 shadow-sm border border-amber-200/80'
                  : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain studio-scroll p-4 pb-8 space-y-5">
        {/* === TEMPLATES TAB === */}
        {subTab === 'templates' && (
          <>
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                  8 Print Templates
                </h3>
                <span className="text-[11px] text-amber-700 font-medium">A4 &amp; Letter ready</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {PRINT_TEMPLATES.map((tpl) => {
                  const selected = design.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className={`group text-left rounded-xl p-2 border transition cursor-pointer relative ${
                        selected
                          ? 'border-amber-600 bg-amber-50/70 ring-2 ring-amber-500/20'
                          : 'border-stone-200 bg-white hover:border-amber-300'
                      }`}
                    >
                      {/* Mini Sheet Illustration */}
                      <div
                        className="h-20 rounded-lg border border-stone-200/80 overflow-hidden mb-2 p-1.5 flex flex-col justify-between relative"
                        style={{ backgroundColor: tpl.preview.bg }}
                      >
                        {tpl.headerStyle === 'split-sidebar' ? (
                          <div className="flex h-full gap-1">
                            <div
                              className="w-1/3 h-full rounded-sm"
                              style={{ backgroundColor: tpl.preview.bar }}
                            />
                            <div className="flex-1 flex flex-col gap-1 pt-1">
                              <div className="h-1.5 w-3/4 rounded-full bg-stone-300" />
                              <div className="h-1 w-full rounded-full bg-stone-200" />
                              <div className="h-1 w-5/6 rounded-full bg-stone-200" />
                              <div className="grid grid-cols-2 gap-1 mt-auto">
                                <div className="h-5 rounded-sm border" style={{ borderColor: tpl.preview.bar }} />
                                <div className="h-5 rounded-sm border" style={{ borderColor: tpl.preview.bar }} />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div
                              className="h-4 w-full rounded-sm flex items-center justify-center"
                              style={{
                                backgroundColor:
                                  tpl.headerStyle === 'solid-banner' ? tpl.preview.bar : `${tpl.preview.bar}22`,
                              }}
                            >
                              <div
                                className="h-1 w-10 rounded-full"
                                style={{
                                  backgroundColor:
                                    tpl.headerStyle === 'solid-banner' ? '#fff' : tpl.preview.bar,
                                }}
                              />
                            </div>
                            <div className="space-y-1">
                              <div className="h-1 w-full rounded-full bg-stone-200" />
                              <div className="h-1 w-4/5 rounded-full bg-stone-200" />
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                              <div
                                className="h-5 rounded-sm border"
                                style={{ borderColor: `${tpl.preview.bar}88` }}
                              />
                              <div
                                className="h-5 rounded-sm border"
                                style={{ borderColor: `${tpl.preview.accent}99` }}
                              />
                            </div>
                          </>
                        )}
                        {selected && (
                          <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-700 text-white flex items-center justify-center shadow">
                            <Check className="w-2.5 h-2.5" />
                          </div>
                        )}
                      </div>
                      <p className="text-[11.5px] font-semibold text-stone-800 leading-tight">
                        {tpl.name}
                      </p>
                      <span className="inline-block mt-0.5 text-[10px] font-medium text-stone-500">
                        {tpl.tag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Accent Color Picker */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                Accent Color
              </h3>
              <div className="flex flex-wrap gap-2">
                {ACCENT_COLORS.map((c) => {
                  const selected = design.accentColor === c.hex;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      onClick={() => update({ accentColor: c.hex })}
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition cursor-pointer ${
                        selected ? 'scale-110 border-stone-900 shadow-sm' : 'border-white shadow hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    >
                      {selected && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                  );
                })}
                <label
                  title="Pick custom color"
                  className="w-8 h-8 rounded-full border border-dashed border-stone-400 bg-white flex items-center justify-center cursor-pointer text-[10px] font-bold text-stone-600 hover:border-amber-600"
                >
                  +
                  <input
                    type="color"
                    value={design.accentColor}
                    onChange={(e) => update({ accentColor: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {/* Border Style */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                Frame &amp; Border Style
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {BORDER_STYLES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => update({ borderStyle: b.id })}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition cursor-pointer ${
                      design.borderStyle === b.id
                        ? 'bg-amber-700 text-white border-amber-700'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-amber-300'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* === GOD PHOTOS BACKGROUND TAB === */}
        {subTab === 'godbg' && (
          <>
            {/* Custom Upload CTA */}
            <div className="p-3 rounded-xl border border-dashed border-amber-400 bg-amber-50/50">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    Upload Any God Photo
                  </p>
                  <p className="text-[11px] text-amber-800/80 mt-0.5">
                    Use your Kuladeivam, Balaji, Lakshmi, Krishna, Jesus, or family temple photo
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2.5">
                <button
                  type="button"
                  onClick={() => godUploadRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold transition cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{design.customGodBg ? 'Change Custom Photo' : 'Upload God Photo'}</span>
                </button>
                {design.customGodBg && (
                  <button
                    type="button"
                    onClick={() => update({ customGodBg: null, godBgId: 'ganesha' })}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 hover:bg-rose-50 hover:text-rose-600 text-stone-600 text-xs font-medium cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
              <input
                ref={godUploadRef}
                type="file"
                accept="image/*"
                onChange={handleCustomGodUpload}
                className="hidden"
              />
            </div>

            {/* Built-in Gallery */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 mb-2.5">
                Devotional Backgrounds
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {GOD_BACKGROUNDS.map((bg) => {
                  const selected = design.godBgId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => selectGodBg(bg)}
                      className={`group rounded-xl overflow-hidden border text-left transition cursor-pointer ${
                        selected
                          ? 'border-amber-600 ring-2 ring-amber-500/25 bg-amber-50'
                          : 'border-stone-200 bg-white hover:border-amber-300'
                      }`}
                    >
                      <div
                        className="aspect-[3/4] relative overflow-hidden flex items-center justify-center"
                        style={{ backgroundColor: bg.swatch }}
                      >
                        {bg.src ? (
                          <img
                            src={bg.src}
                            alt={bg.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <span className="text-[10px] font-semibold text-stone-400">No Image</span>
                        )}
                        {selected && (
                          <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-700 text-white flex items-center justify-center shadow">
                            <Check className="w-2.5 h-2.5" />
                          </div>
                        )}
                        {bg.type === 'photo' && (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/55 text-[8.5px] font-semibold text-amber-100 uppercase tracking-wider">
                            Photo
                          </span>
                        )}
                      </div>
                      <div className="p-1.5">
                        <p className="text-[10.5px] font-semibold text-stone-800 leading-tight truncate">
                          {bg.name}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Background Placement & Readability Sliders */}
            {(design.godBgId !== 'none' || design.customGodBg) && (
              <div className="space-y-4 pt-2 border-t border-stone-200">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                    Placement Mode
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {BG_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => update({ godBgMode: m.id })}
                        className={`text-left px-2.5 py-2 rounded-lg border transition cursor-pointer ${
                          design.godBgMode === m.id
                            ? 'border-amber-600 bg-amber-50 text-amber-900'
                            : 'border-stone-200 bg-white text-stone-700 hover:border-amber-300'
                        }`}
                      >
                        <p className="text-[11px] font-semibold leading-tight">{m.label}</p>
                        <p className="text-[9.5px] text-stone-500 mt-0.5 leading-tight">{m.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sliders */}
                <div className="space-y-3 bg-stone-50 border border-stone-200 rounded-xl p-3">
                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-stone-600 mb-1">
                      <span>Photo Opacity</span>
                      <span>{Math.round(design.godBgOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.06"
                      max="1"
                      step="0.02"
                      value={design.godBgOpacity}
                      onChange={(e) => update({ godBgOpacity: Number(e.target.value) })}
                      className="w-full accent-amber-700 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-stone-600 mb-1">
                      <span>Text Readability Wash</span>
                      <span>{Math.round((design.godBgWash ?? 0.2) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="0.8"
                      step="0.02"
                      value={design.godBgWash ?? 0.2}
                      onChange={(e) => update({ godBgWash: Number(e.target.value) })}
                      className="w-full accent-amber-700 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-stone-600 mb-1">
                      <span>Zoom / Scale</span>
                      <span>{design.godBgScale ?? 100}%</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      step="5"
                      value={design.godBgScale ?? 100}
                      onChange={(e) => update({ godBgScale: Number(e.target.value) })}
                      className="w-full accent-amber-700 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-stone-600 mb-1">
                      <span>Soft Blur</span>
                      <span>{design.godBgBlur ?? 0}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="6"
                      step="0.5"
                      value={design.godBgBlur ?? 0}
                      onChange={(e) => update({ godBgBlur: Number(e.target.value) })}
                      className="w-full accent-amber-700 cursor-pointer"
                    />
                  </div>

                  <label className="flex items-center justify-between pt-1 cursor-pointer">
                    <span className="text-[11px] font-semibold text-stone-700">
                      Classic Black &amp; White Print Tint
                    </span>
                    <input
                      type="checkbox"
                      checked={Boolean(design.godBgGrayscale)}
                      onChange={(e) => update({ godBgGrayscale: e.target.checked })}
                      className="w-4 h-4 accent-amber-700 rounded cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            )}
          </>
        )}

        {/* === MORE OPTIONS TAB === */}
        {subTab === 'options' && (
          <>
            {/* Paper Size & Orientation */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Paper Size
                </h3>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-stone-100 border border-stone-200">
                  {['A4', 'Letter'].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => update({ paperSize: size })}
                      className={`py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                        design.paperSize === size
                          ? 'bg-white text-amber-800 shadow-sm'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Orientation
                </h3>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-stone-100 border border-stone-200">
                  {[
                    { id: 'portrait', label: 'Port.' },
                    { id: 'landscape', label: 'Land.' },
                  ].map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => update({ orientation: o.id })}
                      className={`py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                        design.orientation === o.id
                          ? 'bg-white text-amber-800 shadow-sm'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Fit PDF strictly to 1 Sheet */}
            <label className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-emerald-900">Auto-Fit Single A4 PDF Sheet</p>
                <p className="text-[10px] text-emerald-700/85">Scales content cleanly so nothing cuts off or spills to page 2</p>
              </div>
              <input
                type="checkbox"
                checked={design.fitToPage !== false}
                onChange={(e) => update({ fitToPage: e.target.checked })}
                className="w-4 h-4 accent-emerald-700 rounded cursor-pointer shrink-0 ml-2"
              />
            </label>

            {/* All-India Languages Selector (22 Scheduled + English) */}
            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                  <Languages className="w-3.5 h-3.5 text-amber-700" />
                  India All Languages ({INDIA_LANGUAGES.length})
                </h3>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                  {getLanguageMeta(design.language).nativeName}
                </span>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={langSearch}
                  onChange={(e) => setLangSearch(e.target.value)}
                  placeholder="Search Tamil, Hindi, Telugu, Bengali..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-amber-600"
                />
              </div>

              <div className="max-h-48 overflow-y-auto studio-scroll grid grid-cols-2 gap-1.5 pr-0.5">
                {filteredLanguages.map((lang) => {
                  const selected = design.language === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`text-left px-2.5 py-1.5 rounded-lg border transition cursor-pointer ${
                        selected
                          ? 'bg-amber-700 text-white border-amber-700 shadow-xs'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-amber-400 hover:bg-amber-50/60'
                      }`}
                    >
                      <p className="text-xs font-semibold leading-tight truncate">{lang.nativeName}</p>
                      <p className={`text-[9.5px] leading-tight truncate ${selected ? 'text-amber-100' : 'text-stone-400'}`}>
                        {lang.name}
                      </p>
                    </button>
                  );
                })}
                {filteredLanguages.length === 0 && (
                  <p className="col-span-2 text-center text-xs text-stone-400 py-3">
                    No matching language found
                  </p>
                )}
              </div>

              <div className="space-y-1.5 pt-1 border-t border-stone-200/80">
                <label className="flex items-center justify-between text-[11px] font-medium text-stone-700 cursor-pointer">
                  <span>Bilingual labels (Selected + English)</span>
                  <input
                    type="checkbox"
                    checked={Boolean(design.bilingual)}
                    onChange={(e) => update({ bilingual: e.target.checked })}
                    className="w-3.5 h-3.5 accent-amber-700 rounded cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between text-[11px] font-medium text-stone-700 cursor-pointer">
                  <span>Auto-change invocation &amp; subtitle</span>
                  <input
                    type="checkbox"
                    checked={autoApplyHeader}
                    onChange={(e) => setAutoApplyHeader(e.target.checked)}
                    className="w-3.5 h-3.5 accent-amber-700 rounded cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Chart Style */}
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Horoscope Chart Style
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'south', label: 'South Indian (Box)' },
                  { id: 'north', label: 'North Indian (Diamond)' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => update({ chartStyle: c.id })}
                    className={`py-2 px-2.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      design.chartStyle === c.id
                        ? 'bg-amber-700 text-white border-amber-700'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-amber-300'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Font Family */}
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Heading Font
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {FONT_OPTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => update({ fontId: f.id })}
                    className={`p-2 rounded-lg border text-left transition cursor-pointer ${
                      design.fontId === f.id
                        ? 'border-amber-600 bg-amber-50 text-amber-900'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-amber-300'
                    }`}
                  >
                    <p className={`text-sm font-semibold ${f.className}`}>{f.sample}</p>
                    <p className="text-[10px] text-stone-500">{f.label}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Invocation Header */}
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Sacred Header Invocation
              </h3>
              <input
                type="text"
                value={design.invocation}
                onChange={(e) => update({ invocation: e.target.value })}
                placeholder="ॐ श्री गणेशाय नमः"
                className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-amber-600 mb-2"
              />
              <div className="flex flex-wrap gap-1.5">
                {INVOCATION_PRESETS.slice(0, 6).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => update({ invocation: preset })}
                    className="px-2 py-1 rounded-md text-[10px] font-medium bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 border border-stone-200 transition cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Subtitle & Footer Blessing */}
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Sheet Subtitle
              </h3>
              <input
                type="text"
                value={design.subtitle}
                onChange={(e) => update({ subtitle: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Footer Blessing Text
              </h3>
              <textarea
                rows={2}
                value={design.footerBlessing}
                onChange={(e) => update({ footerBlessing: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>

            {/* Show / Hide Sections */}
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-2">
                Show / Hide Sections
              </h3>
              <div className="grid grid-cols-1 gap-1.5">
                {SECTION_TOGGLES.map((s) => (
                  <label
                    key={s.key}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-stone-200 hover:border-amber-300 cursor-pointer transition"
                  >
                    <span className="text-xs font-medium text-stone-700">
                      {s.labelKey ? labels[s.labelKey] : s.label}
                    </span>
                    <input
                      type="checkbox"
                      checked={Boolean(design.sections?.[s.key])}
                      onChange={() => toggleSection(s.key)}
                      className="w-4 h-4 accent-amber-700 rounded cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
