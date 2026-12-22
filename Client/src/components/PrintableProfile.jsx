import React, { useRef, useState, useLayoutEffect } from 'react';
import { Phone, Mail, MapPin, User } from 'lucide-react';
import {
  PRINT_TEMPLATES,
  GOD_BACKGROUNDS,
  FONT_OPTIONS,
} from '../data/astroConfig';
import { getLabelsForLanguage, getLanguageMeta } from '../data/indianLanguages';
import { formatReadableDate } from '../utils/storage';
import { SouthIndianChart, NorthIndianChart } from './AstroCharts';

/**
 * Automatically shrinks inner printable content ONLY if it exceeds
 * the available sheet height, guaranteeing a strict single-page A4/Letter PDF.
 */
function useAutoFitContent(enabled, maxHeightPx, depsKey) {
  const innerRef = useRef(null);
  const [fitScale, setFitScale] = useState(1);

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!enabled || !el || !maxHeightPx) {
      setFitScale(1);
      return;
    }

    const measure = () => {
      // Measure unscaled natural height
      const prevTransform = el.style.transform;
      const prevWidth = el.style.width;
      el.style.transform = 'none';
      el.style.width = '100%';
      const naturalHeight = el.scrollHeight;
      el.style.transform = prevTransform;
      el.style.width = prevWidth;

      if (naturalHeight > maxHeightPx + 1) {
        const nextScale = Math.max(0.58, Math.min(1, maxHeightPx / naturalHeight));
        setFitScale(Number(nextScale.toFixed(3)));
      } else {
        setFitScale(1);
      }
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(el);
    return () => {
      if (ro) ro.disconnect();
    };
  }, [enabled, maxHeightPx, depsKey]);

  return { innerRef, fitScale };
}

function InfoRow({ label, value, accent, rtl = false }) {
  if (!value) return null;
  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="grid grid-cols-[minmax(0,40%)_auto_minmax(0,1fr)] items-baseline gap-x-1.5 gap-y-1 py-1 border-b border-stone-200/60 last:border-b-0"
    >
      <span className="min-w-0 text-start text-[9.5px] font-semibold text-stone-500 leading-snug">
        {label}
      </span>
      <span className="text-[9.5px] font-semibold" style={{ color: accent }}>:</span>
      <span className="min-w-0 text-start text-[10px] font-medium text-stone-900 leading-snug break-words">
        {value}
      </span>
    </div>
  );
}

function SectionCard({ title, accent, children, className = '', isMinimal = false, rtl = false }) {
  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className={`rounded-lg ${
        isMinimal ? 'bg-white/75 border-t-2 pt-1.5 pb-1 px-0' : 'bg-white/84 backdrop-blur-[1px] border px-2.5 py-2'
      } ${className}`}
      style={{
        borderColor: isMinimal ? accent : `${accent}33`,
      }}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <span
          className="text-[9.5px] font-bold uppercase tracking-[0.08em] whitespace-nowrap"
          style={{ color: accent }}
        >
          {title}
        </span>
        <div className="flex-1 h-px" style={{ backgroundColor: `${accent}35` }} />
      </div>
      {children}
    </div>
  );
}

function BorderOverlay({ styleId, accent }) {
  if (styleId === 'none') return null;

  if (styleId === 'classic-thin') {
    return (
      <div
        className="absolute inset-4 pointer-events-none rounded-sm border"
        style={{ borderColor: `${accent}88` }}
      />
    );
  }

  if (styleId === 'temple-arch') {
    return (
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 794 1123"
        preserveAspectRatio="none"
      >
        <path
          d="M28,1095 L28,108 C28,58 72,30 140,30 C240,30 330,22 397,14 C464,22 554,30 654,30 C722,30 766,58 766,108 L766,1095 Z"
          fill="none"
          stroke={accent}
          strokeWidth="2.5"
          strokeOpacity="0.65"
        />
        <path
          d="M38,1085 L38,112 C38,68 78,42 142,42 C240,42 330,34 397,26 C464,34 554,42 652,42 C716,42 756,68 756,112 L756,1085 Z"
          fill="none"
          stroke={accent}
          strokeWidth="1"
          strokeOpacity="0.45"
        />
      </svg>
    );
  }

  if (styleId === 'floral-corners') {
    const cornerSvg = (
      <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
        <path d="M2,44 L2,10 C2,5 5,2 10,2 L44,2" stroke={accent} strokeWidth="2.4" />
        <path d="M9,34 L9,15 C9,11 11,9 15,9 L34,9" stroke={accent} strokeWidth="1" opacity="0.65" />
        <circle cx="13" cy="13" r="3" fill={accent} opacity="0.7" />
        <path d="M2,24 Q14,24 24,2" stroke={accent} strokeWidth="0.9" opacity="0.5" />
      </svg>
    );
    return (
      <div className="absolute inset-4 pointer-events-none">
        <div
          className="absolute inset-[2px] border"
          style={{ borderColor: `${accent}55` }}
        />
        <div className="absolute -top-0.5 -left-0.5">{cornerSvg}</div>
        <div className="absolute -top-0.5 -right-0.5 scale-x-[-1]">{cornerSvg}</div>
        <div className="absolute -bottom-0.5 -left-0.5 scale-y-[-1]">{cornerSvg}</div>
        <div className="absolute -bottom-0.5 -right-0.5 scale-[-1]">{cornerSvg}</div>
      </div>
    );
  }

  return (
    <div className="absolute inset-3.5 pointer-events-none">
      <div
        className="w-full h-full border-[2.5px] p-[4px]"
        style={{ borderColor: `${accent}B0` }}
      >
        <div
          className="w-full h-full border"
          style={{ borderColor: `${accent}60` }}
        />
      </div>
      {[
        'top-[2px] left-[2px]',
        'top-[2px] right-[2px]',
        'bottom-[2px] left-[2px]',
        'bottom-[2px] right-[2px]',
      ].map((pos) => (
        <div
          key={pos}
          className={`absolute ${pos} w-3 h-3 rounded-full border-2 bg-white`}
          style={{ borderColor: accent }}
        />
      ))}
    </div>
  );
}

function GodBackgroundLayer({ design }) {
  const bgObj = GOD_BACKGROUNDS.find((g) => g.id === design.godBgId);
  const src = design.godBgId === 'custom' ? design.customGodBg : bgObj?.src;
  if (!src) return null;

  const opacity = design.godBgOpacity ?? 0.4;
  const wash = design.godBgWash ?? 0.2;
  const scale = (design.godBgScale ?? 100) / 100;
  const blur = design.godBgBlur ?? 0;
  const mode = design.godBgMode || 'full-bg';

  const imgStyle = {
    opacity,
    filter: `${blur > 0 ? `blur(${blur}px) ` : ''}${design.godBgGrayscale ? 'grayscale(100%)' : ''}`.trim() || undefined,
    transform: `scale(${scale})`,
  };

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
      {mode === 'full-bg' && (
        <img
          src={src}
          alt=""
          className="w-full h-full object-cover object-center"
          style={imgStyle}
        />
      )}
      {mode === 'watermark' && (
        <div className="w-full h-full flex items-center justify-center p-16">
          <img
            src={src}
            alt=""
            className="w-[72%] max-h-[70%] object-contain rounded-3xl"
            style={imgStyle}
          />
        </div>
      )}
      {mode === 'top-medallion' && (
        <div className="w-full h-full flex items-start justify-center pt-5">
          <img
            src={src}
            alt=""
            className="w-[62%] h-[42%] object-contain"
            style={{
              ...imgStyle,
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
            }}
          />
        </div>
      )}
      {mode === 'corner-aura' && (
        <div className="w-full h-full flex items-end justify-center pb-2">
          <img
            src={src}
            alt=""
            className="w-[82%] h-[52%] object-cover object-bottom"
            style={{
              ...imgStyle,
              maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%)',
            }}
          />
        </div>
      )}
      {wash > 0 && (
        <div
          className="absolute inset-0"
          style={{ backgroundColor: `rgba(255, 253, 248, ${wash})` }}
        />
      )}
    </div>
  );
}

const PrintableProfile = React.forwardRef(function PrintableProfile({ profile, design }, ref) {
  const tpl = PRINT_TEMPLATES.find((t) => t.id === design.templateId) || PRINT_TEMPLATES[0];
  const fontObj = FONT_OPTIONS.find((f) => f.id === design.fontId) || FONT_OPTIONS[0];
  const langMeta = getLanguageMeta(design.language);
  const labels = getLabelsForLanguage(design.language, Boolean(design.bilingual));
  const rtl = Boolean(langMeta.rtl);
  const accent = design.accentColor || tpl.defaultAccent;
  const s = design.sections || {};

  const isLandscape = design.orientation === 'landscape';
  const isLetter = design.paperSize === 'Letter';
  const fitEnabled = design.fitToPage !== false;

  // Exact pixel dimensions at 96 DPI
  const baseW = isLetter ? 816 : 794; // 8.5in or 210mm
  const baseH = isLetter ? 1056 : 1123; // 11in or 297mm
  const sheetW = isLandscape ? baseH : baseW;
  const sheetH = isLandscape ? baseW : baseH;

  const isSidebar = tpl.headerStyle === 'split-sidebar';
  const padY = isLandscape ? 26 : 36;
  const padX = isLandscape ? 38 : 40;
  const availInnerH = isSidebar ? sheetH - 48 : sheetH - padY * 2;

  const depsKey = JSON.stringify([
    design.templateId,
    design.paperSize,
    design.orientation,
    design.language,
    design.bilingual,
    design.sections,
    design.chartStyle,
    design.footerBlessing,
    profile.name,
    profile.about,
    profile.expectations,
    profile.astroNote,
    profile.address,
    profile.education,
    profile.occupation,
    profile.siblings,
    profile.assets,
  ]);

  const { innerRef, fitScale } = useAutoFitContent(fitEnabled, availInnerH, depsKey);

  const ChartComponent = design.chartStyle === 'north' ? NorthIndianChart : SouthIndianChart;
  const isMinimal = tpl.id === 'modern-slate';
  const dobDisplay = formatReadableDate(profile.dob);

  const renderPhoto = (sizeClass = 'w-[92px] h-[112px]', borderColorOverride) => {
    if (!s.photo) return null;
    return (
      <div
        className={`${sizeClass} rounded-lg overflow-hidden bg-stone-100 border-2 shadow-sm shrink-0 flex items-center justify-center`}
        style={{ borderColor: borderColorOverride || accent }}
      >
        {profile.photo ? (
          <img src={profile.photo} alt={profile.name} className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center justify-center text-stone-400">
            <User className="w-7 h-7 opacity-60" />
            <span className="text-[8px] uppercase tracking-wider mt-1">Photo</span>
          </div>
        )}
      </div>
    );
  };

  const renderChartsBlock = (compact = false) => {
    if (!s.rasiChart && !s.navamsaChart) return null;
    return (
      <div className={`grid ${s.rasiChart && s.navamsaChart ? 'grid-cols-2' : 'grid-cols-1 max-w-[300px] mx-auto'} gap-3`}>
        {s.rasiChart && (
          <ChartComponent
            title={labels.rasiChart}
            data={profile.rasiChart}
            accentColor={accent}
            compact={compact}
            language={design.language}
          />
        )}
        {s.navamsaChart && (
          <ChartComponent
            title={labels.navamsaChart}
            data={profile.navamsaChart}
            accentColor={accent}
            compact={compact}
            language={design.language}
          />
        )}
      </div>
    );
  };

  // === SPLIT SIDEBAR LAYOUT (Grand Two-Column Template) ===
  if (isSidebar) {
    return (
      <div
        ref={ref}
        data-paper={design.paperSize}
        data-orientation={design.orientation}
        className="print-sheet relative overflow-hidden flex text-stone-900"
        style={{
          width: `${sheetW}px`,
          height: `${sheetH}px`,
          backgroundColor: tpl.paperBg,
        }}
      >
        <GodBackgroundLayer design={design} />

        {/* Left Sidebar */}
        <aside
          className="relative z-10 w-[228px] shrink-0 h-full text-amber-50 p-5 flex flex-col justify-between"
          style={{ backgroundColor: `${accent}F0` }}
        >
          <div className="flex flex-col items-center text-center">
            {design.invocation && (
              <p className="text-[10.5px] font-semibold tracking-wider text-amber-100/95 mb-3">
                {design.invocation}
              </p>
            )}
            {s.photo && (
              <div className="w-[132px] h-[158px] rounded-xl overflow-hidden border-[3px] border-amber-200/80 bg-white/15 shadow-lg mb-3 flex items-center justify-center">
                {profile.photo ? (
                  <img src={profile.photo} alt={profile.name} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-11 h-11 text-amber-100/60" />
                )}
              </div>
            )}
            <h1 className={`${fontObj.className} text-lg font-bold leading-snug text-white`}>
              {profile.name || 'Full Name'}
            </h1>
            {design.subtitle && (
              <p className="text-[9.5px] uppercase tracking-[0.12em] text-amber-100/85 mt-1">
                {design.subtitle}
              </p>
            )}

            <div className="w-12 h-px bg-amber-200/50 my-3" />

            <div className="w-full space-y-1.5 text-left text-[9.5px]" dir={rtl ? 'rtl' : 'ltr'}>
              {[
                { k: labels.rasi, v: profile.rasi },
                { k: labels.nakshatra, v: profile.nakshatra ? `${profile.nakshatra} (P-${profile.padam})` : '' },
                { k: labels.lagnam, v: profile.lagnam },
                { k: labels.gothram, v: profile.gothram },
                { k: labels.dosham, v: profile.dosham },
              ]
                .filter((r) => r.v)
                .map((row) => (
                  <div key={row.k} className="bg-white/10 rounded-md px-2 py-1 border border-white/15">
                    <div className="text-[8px] uppercase tracking-wider text-amber-100/80">{row.k}</div>
                    <div className="font-semibold text-white leading-tight mt-0.5">{row.v}</div>
                  </div>
                ))}
            </div>
          </div>

          {s.contact && (
            <div dir={rtl ? 'rtl' : 'ltr'} className="space-y-1 text-[9.5px] text-amber-50/95 border-t border-white/20 pt-2.5">
              <p className="text-[8.5px] font-bold uppercase tracking-widest text-amber-200 mb-1">
                {labels.contactDetails}
              </p>
              {profile.phone && (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3 h-3 shrink-0 text-amber-200" />
                  <span dir="ltr">{profile.phone}</span>
                </div>
              )}
              {profile.altPhone && (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3 h-3 shrink-0 text-amber-200" />
                  <span dir="ltr">{profile.altPhone}</span>
                </div>
              )}
              {profile.email && (
                <div className="flex items-center gap-1.5 break-all">
                  <Mail className="w-3 h-3 shrink-0 text-amber-200" />
                  <span dir="ltr">{profile.email}</span>
                </div>
              )}
              {profile.address && (
                <div className="flex items-start gap-1.5 leading-snug">
                  <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-amber-200" />
                  <span>{profile.address}</span>
                </div>
              )}
            </div>
          )}
        </aside>

        {/* Main Right Content with Auto-Fit Single-Page Scaler */}
        <main className="relative z-10 flex-1 h-full p-6 overflow-hidden flex flex-col justify-between">
          <div className="flex-1 overflow-hidden">
            <div
              ref={innerRef}
              className="space-y-3 origin-top-left"
              style={
                fitScale < 1
                  ? {
                      transform: `scale(${fitScale})`,
                      width: `${(100 / fitScale).toFixed(2)}%`,
                    }
                  : undefined
              }
            >
              {s.personal && (
                <SectionCard title={labels.personalDetails} accent={accent} rtl={rtl}>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <InfoRow label={labels.dob} value={dobDisplay} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.tob} value={profile.tob} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.pob} value={profile.pob} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.height} value={profile.height} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.complexion} value={profile.complexion} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.bloodGroup} value={profile.bloodGroup} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.maritalStatus} value={profile.maritalStatus} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.motherTongue} value={profile.motherTongue} accent={accent} rtl={rtl} />
                  </div>
                </SectionCard>
              )}

              {s.astro && (
                <SectionCard title={labels.astroDetails} accent={accent} rtl={rtl}>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <InfoRow label={labels.community} value={profile.community} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.kuladeivam} value={profile.kuladeivam} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.ganam} value={profile.ganam} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.dasaBalance} value={profile.dasaBalance} accent={accent} rtl={rtl} />
                  </div>
                  {s.astroNote && profile.astroNote && (
                    <p
                      className="mt-1.5 text-[9.5px] italic text-stone-700 bg-amber-50/70 px-2 py-1 rounded border-l-2"
                      style={{ borderColor: accent }}
                    >
                      {profile.astroNote}
                    </p>
                  )}
                </SectionCard>
              )}

              {(s.rasiChart || s.navamsaChart) && (
                <SectionCard title={`${labels.rasiChart} & ${labels.navamsaChart}`} accent={accent} rtl={rtl}>
                  {renderChartsBlock(true)}
                </SectionCard>
              )}

              {s.career && (
                <SectionCard title={labels.careerDetails} accent={accent} rtl={rtl}>
                  <InfoRow label={labels.education} value={profile.education} accent={accent} rtl={rtl} />
                  <InfoRow label={labels.occupation} value={profile.occupation} accent={accent} rtl={rtl} />
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <InfoRow label={labels.income} value={profile.income} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.workLocation} value={profile.workLocation} accent={accent} rtl={rtl} />
                  </div>
                </SectionCard>
              )}

              {s.family && (
                <SectionCard title={labels.familyDetails} accent={accent} rtl={rtl}>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <InfoRow label={labels.fatherName} value={profile.fatherName} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.fatherOcc} value={profile.fatherOcc} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.motherName} value={profile.motherName} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.motherOcc} value={profile.motherOcc} accent={accent} rtl={rtl} />
                  </div>
                  <InfoRow label={labels.siblings} value={profile.siblings} accent={accent} rtl={rtl} />
                  <InfoRow label={labels.nativePlace} value={profile.nativePlace} accent={accent} rtl={rtl} />
                  <InfoRow label={labels.assets} value={profile.assets} accent={accent} rtl={rtl} />
                </SectionCard>
              )}

              {s.about && profile.about && (
                <SectionCard title={labels.aboutMe} accent={accent} rtl={rtl}>
                  <p className="text-[10px] text-stone-800 leading-relaxed">{profile.about}</p>
                </SectionCard>
              )}

              {s.expectations && profile.expectations && (
                <SectionCard title={labels.expectations} accent={accent} rtl={rtl}>
                  <p className="text-[10px] text-stone-800 leading-relaxed">{profile.expectations}</p>
                </SectionCard>
              )}

              {design.footerBlessing && (
                <p className="text-center text-[9px] italic text-stone-500 pt-1.5 border-t border-stone-200/70">
                  {design.footerBlessing}
                </p>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // === STANDARD & BANNER TEMPLATES (7 Distinct Designs) ===
  const isSolidBanner = tpl.headerStyle === 'solid-banner';
  const isMinimalLeft = tpl.headerStyle === 'minimal-left';
  const isSideAccent = tpl.headerStyle === 'side-accent';

  return (
    <div
      ref={ref}
      data-paper={design.paperSize}
      data-orientation={design.orientation}
      className="print-sheet relative overflow-hidden text-stone-900"
      style={{
        width: `${sheetW}px`,
        height: `${sheetH}px`,
        backgroundColor: tpl.paperBg,
        padding: `${padY}px ${padX}px`,
      }}
    >
      {/* God Photo Background */}
      <GodBackgroundLayer design={design} />

      {/* Ornamental Border */}
      <BorderOverlay styleId={design.borderStyle} accent={accent} />

      {/* Single-Page Auto-Fit Content Container */}
      <div className="relative z-10 w-full h-full overflow-hidden flex justify-center">
        <div
          ref={innerRef}
          className="flex flex-col justify-between gap-2 origin-top w-full"
          style={
            fitScale < 1
              ? {
                  transform: `scale(${fitScale})`,
                  width: `${(100 / fitScale).toFixed(2)}%`,
                }
              : { minHeight: '100%' }
          }
        >
          <div className="flex flex-col gap-2">
            {/* === HEADER === */}
            {isSolidBanner ? (
              <header
                dir={rtl ? 'rtl' : 'ltr'}
                className="rounded-xl px-5 py-3.5 text-white shadow-sm flex items-center justify-between gap-4"
                style={{
                  background: `linear-gradient(135deg, ${accent} 0%, ${accent}DD 100%)`,
                }}
              >
                <div className="flex-1 min-w-0">
                  {design.invocation && (
                    <p className="text-[10.5px] font-semibold tracking-wider text-amber-200 mb-0.5">
                      {design.invocation}
                    </p>
                  )}
                  <h1 className={`${fontObj.className} text-2xl font-bold tracking-wide text-white leading-tight`}>
                    {profile.name || 'Full Name'}
                  </h1>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-amber-100/90 mt-0.5">
                    {design.subtitle || labels.profileTitle}
                  </p>
                  {profile.rasi && (
                    <div className="mt-1.5 inline-flex items-center gap-2 text-[9.5px] font-medium bg-white/15 px-2.5 py-0.5 rounded-full text-amber-50">
                      <span>{profile.rasi}</span>
                      {profile.nakshatra && <span>• {profile.nakshatra} (P-{profile.padam})</span>}
                    </div>
                  )}
                </div>
                {renderPhoto('w-[82px] h-[100px]', '#fde68a')}
              </header>
            ) : isMinimalLeft ? (
              <header dir={rtl ? 'rtl' : 'ltr'} className="flex items-center justify-between gap-5 pb-2.5 border-b-2" style={{ borderColor: accent }}>
                <div className="flex-1 min-w-0">
                  {design.invocation && (
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] mb-0.5" style={{ color: accent }}>
                      {design.invocation}
                    </p>
                  )}
                  <h1 className={`${fontObj.className} text-[28px] font-bold text-stone-900 tracking-tight leading-none`}>
                    {profile.name || 'Full Name'}
                  </h1>
                  <p className="text-[10.5px] text-stone-500 font-medium mt-1">
                    {design.subtitle || labels.profileTitle}
                    {profile.occupation ? `  •  ${profile.occupation}` : ''}
                  </p>
                </div>
                {renderPhoto('w-[82px] h-[98px]')}
              </header>
            ) : isSideAccent ? (
              <header
                dir={rtl ? 'rtl' : 'ltr'}
                className="flex items-center justify-between gap-4 px-4 py-2 border-l-4 bg-white/78 rounded-r-lg"
                style={{ borderColor: accent }}
              >
                <div className="flex-1 min-w-0">
                  {design.invocation && (
                    <p className="text-[10.5px] font-semibold tracking-wider mb-0.5" style={{ color: accent }}>
                      {design.invocation}
                    </p>
                  )}
                  <h1 className={`${fontObj.className} text-2xl font-bold text-stone-900 leading-tight`}>
                    {profile.name || 'Full Name'}
                  </h1>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-stone-500 mt-0.5">
                    {design.subtitle || labels.profileTitle}
                  </p>
                </div>
                {renderPhoto('w-[82px] h-[100px]')}
              </header>
            ) : (
              <header className="text-center pb-1 relative">
                {design.invocation && (
                  <p className="text-[11.5px] font-bold tracking-[0.12em] mb-0.5" style={{ color: accent }}>
                    {design.invocation}
                  </p>
                )}
                <div className="flex items-center justify-center gap-3 my-0.5">
                  <div className="h-px w-16" style={{ backgroundColor: `${accent}80` }} />
                  <span className="text-[9px]" style={{ color: accent }}>✦</span>
                  <div className="h-px w-16" style={{ backgroundColor: `${accent}80` }} />
                </div>
                <h1 className={`${fontObj.className} text-[26px] font-bold tracking-wide leading-tight`} style={{ color: '#292524' }}>
                  {profile.name || 'Full Name'}
                </h1>
                <p className="text-[10px] uppercase tracking-[0.18em] font-semibold mt-0.5" style={{ color: accent }}>
                  {design.subtitle || labels.profileTitle}
                </p>
              </header>
            )}

            {/* === BODY === */}
            <div className="grid grid-cols-12 gap-3">
              {s.personal && (
                <SectionCard
                  title={labels.personalDetails}
                  accent={accent}
                  isMinimal={isMinimal}
                  rtl={rtl}
                  className={
                    !isSolidBanner && !isMinimalLeft && !isSideAccent && s.photo
                      ? 'col-span-9'
                      : isLandscape
                        ? 'col-span-6'
                        : 'col-span-12'
                  }
                >
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <InfoRow label={labels.dob} value={dobDisplay} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.tob} value={profile.tob} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.pob} value={profile.pob} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.height} value={profile.height} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.complexion} value={profile.complexion} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.bloodGroup} value={profile.bloodGroup} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.maritalStatus} value={profile.maritalStatus} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.motherTongue} value={profile.motherTongue} accent={accent} rtl={rtl} />
                  </div>
                </SectionCard>
              )}

              {!isSolidBanner && !isMinimalLeft && !isSideAccent && s.photo && (
                <div className="col-span-3 flex items-center justify-center">
                  {renderPhoto('w-full h-[132px] max-w-[116px]')}
                </div>
              )}

              {s.astro && (
                <SectionCard
                  title={labels.astroDetails}
                  accent={accent}
                  isMinimal={isMinimal}
                  rtl={rtl}
                  className={isLandscape ? 'col-span-6' : 'col-span-12'}
                >
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <InfoRow label={labels.rasi} value={profile.rasi} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.nakshatra} value={profile.nakshatra ? `${profile.nakshatra} (${profile.padam})` : ''} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.lagnam} value={profile.lagnam} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.gothram} value={profile.gothram} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.community} value={profile.community} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.kuladeivam} value={profile.kuladeivam} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.dosham} value={profile.dosham} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.ganam} value={profile.ganam} accent={accent} rtl={rtl} />
                  </div>
                  {profile.dasaBalance && (
                    <div className="mt-0.5">
                      <InfoRow label={labels.dasaBalance} value={profile.dasaBalance} accent={accent} rtl={rtl} />
                    </div>
                  )}
                </SectionCard>
              )}
            </div>

            {/* Horoscope Charts Row */}
            {(s.rasiChart || s.navamsaChart) && (
              <SectionCard
                title={`${labels.rasiChart}  •  ${labels.navamsaChart}`}
                accent={accent}
                isMinimal={isMinimal}
                rtl={rtl}
              >
                <div className={isLandscape ? 'max-w-[460px] mx-auto' : 'max-w-[490px] mx-auto'}>
                  {renderChartsBlock(true)}
                </div>
                {s.astroNote && profile.astroNote && (
                  <p
                    className="mt-1.5 text-[9.5px] italic text-stone-700 text-center px-2.5 py-1 rounded bg-white/75 border"
                    style={{ borderColor: `${accent}30` }}
                  >
                    <span className="font-semibold not-italic" style={{ color: accent }}>
                      {labels.astroNote}:{' '}
                    </span>
                    {profile.astroNote}
                  </p>
                )}
              </SectionCard>
            )}

            {/* Career & Family Grid */}
            {(s.career || s.family) && (
              <div className={`grid gap-3 ${s.career && s.family ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {s.career && (
                  <SectionCard title={labels.careerDetails} accent={accent} isMinimal={isMinimal} rtl={rtl}>
                    <InfoRow label={labels.education} value={profile.education} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.occupation} value={profile.occupation} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.income} value={profile.income} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.workLocation} value={profile.workLocation} accent={accent} rtl={rtl} />
                  </SectionCard>
                )}
                {s.family && (
                  <SectionCard title={labels.familyDetails} accent={accent} isMinimal={isMinimal} rtl={rtl}>
                    <InfoRow label={labels.fatherName} value={profile.fatherName} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.fatherOcc} value={profile.fatherOcc} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.motherName} value={profile.motherName} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.motherOcc} value={profile.motherOcc} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.siblings} value={profile.siblings} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.nativePlace} value={profile.nativePlace} accent={accent} rtl={rtl} />
                    <InfoRow label={labels.assets} value={profile.assets} accent={accent} rtl={rtl} />
                  </SectionCard>
                )}
              </div>
            )}

            {/* About & Expectations */}
            {((s.about && profile.about) || (s.expectations && profile.expectations)) && (
              <div className={`grid gap-2.5 ${s.about && profile.about && s.expectations && profile.expectations ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {s.about && profile.about && (
                  <SectionCard title={labels.aboutMe} accent={accent} isMinimal={isMinimal} rtl={rtl}>
                    <p className="text-[10px] text-stone-800 leading-relaxed">{profile.about}</p>
                  </SectionCard>
                )}
                {s.expectations && profile.expectations && (
                  <SectionCard title={labels.expectations} accent={accent} isMinimal={isMinimal} rtl={rtl}>
                    <p className="text-[10px] text-stone-800 leading-relaxed">{profile.expectations}</p>
                  </SectionCard>
                )}
              </div>
            )}

            {/* Contact Details */}
            {s.contact && (
              <SectionCard title={labels.contactDetails} accent={accent} isMinimal={isMinimal} rtl={rtl}>
                <div className="grid grid-cols-2 gap-x-5 gap-y-1 text-[10px] text-stone-800">
                  <div className="space-y-0.5">
                    {profile.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
                        <span className="font-semibold" dir="ltr">{profile.phone}</span>
                        {profile.altPhone && <span className="text-stone-500" dir="ltr">/ {profile.altPhone}</span>}
                      </div>
                    )}
                    {profile.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
                        <span dir="ltr">{profile.email}</span>
                      </div>
                    )}
                  </div>
                  {profile.address && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: accent }} />
                      <span className="leading-snug">{profile.address}</span>
                    </div>
                  )}
                </div>
              </SectionCard>
            )}
          </div>

          {/* Footer Blessing */}
          {design.footerBlessing && (
            <footer className="text-center pt-1 border-t" style={{ borderColor: `${accent}30` }}>
              <p className="text-[9px] italic text-stone-600">{design.footerBlessing}</p>
            </footer>
          )}
        </div>
      </div>
    </div>
  );
});

export default PrintableProfile;
