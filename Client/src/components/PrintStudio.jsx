import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Printer,
  Download,
  LogOut,
  Plus,
  Copy,
  Trash2,
  UserPen,
  Palette,
  Eye,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Phone,
  Sparkles,
  Check,
  ChevronDown,
  Languages,
  Shield,
  Loader2,
} from 'lucide-react';
import { toPng } from 'html-to-image';
import {
  createBlankProfile,
  createSampleProfile,
  DEFAULT_DESIGN,
  PRINT_TEMPLATES,
} from '../data/astroConfig';
import { INDIA_LANGUAGES, getLanguageMeta } from '../data/indianLanguages';
import {
  formatPhoneDisplay,
  loadProfilesForPhone,
  saveProfilesForPhone,
} from '../utils/storage';
import {
  fetchPublicConfig,
  createPaymentOrder,
  verifyPaymentOrder,
  openCashfreeCheckout,
} from '../utils/api';
import ProfileEditor from './ProfileEditor';
import TemplateControls from './TemplateControls';
import PrintableProfile from './PrintableProfile';
import BillReceiptModal from './BillReceiptModal';

export default function PrintStudio({ phone, onLogout, onOpenAdmin }) {
  const [profiles, setProfiles] = useState(() => loadProfilesForPhone(phone));
  const [activeId, setActiveId] = useState(() => profiles[0]?.id || '');
  const [sidebarMode, setSidebarMode] = useState('design'); // 'edit' | 'design'
  const [mobileView, setMobileView] = useState('preview'); // 'edit' | 'design' | 'preview'
  const [zoom, setZoom] = useState(0.68);
  const [autoFit, setAutoFit] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [billingConfig, setBillingConfig] = useState({
    downloadAmount: 49,
    pdfDownloadAmount: 49,
    requirePayment: false,
    businessName: 'AstroPrint Studio',
    cashfreeMode: 'production',
    loaded: false,
  });
  const [payingType, setPayingType] = useState(''); // '' | 'pdf' | 'png'
  const [receiptBill, setReceiptBill] = useState(null);
  const [pendingAction, setPendingAction] = useState(''); // '' | 'pdf' | 'png'

  const sheetRef = useRef(null);
  const canvasRef = useRef(null);
  const menuRef = useRef(null);

  const activeProfile = profiles.find((p) => p.id === activeId) || profiles[0];
  const design = activeProfile?.design
    ? { ...DEFAULT_DESIGN, ...activeProfile.design, sections: { ...DEFAULT_DESIGN.sections, ...activeProfile.design.sections } }
    : DEFAULT_DESIGN;
  const languageMeta = getLanguageMeta(design.language);

  const isLandscape = design.orientation === 'landscape';
  const isLetter = design.paperSize === 'Letter';
  const sheetW = isLandscape ? (isLetter ? 1056 : 1123) : (isLetter ? 816 : 794);
  const sheetH = isLandscape ? (isLetter ? 816 : 794) : (isLetter ? 1056 : 1123);

  const showToast = useCallback((msg) => {
    setSaveNotice(msg);
    setTimeout(() => setSaveNotice((prev) => (prev === msg ? '' : prev)), 3500);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const previousLang = root.lang;
    const previousDir = root.dir;
    root.lang = design.language || 'en';
    root.dir = languageMeta.rtl ? 'rtl' : 'ltr';
    return () => {
      root.lang = previousLang;
      root.dir = previousDir;
    };
  }, [design.language, languageMeta.rtl]);

  // Load live billing config from backend (gracefully fallback if server isn't running)
  useEffect(() => {
    let active = true;
    fetchPublicConfig()
      .then((cfg) => {
        if (!active) return;
        setBillingConfig({
          downloadAmount: Number(cfg.downloadAmount || 0),
          pdfDownloadAmount: Number(cfg.pdfDownloadAmount ?? cfg.downloadAmount ?? 0),
          requirePayment: Boolean(cfg.requirePayment),
          businessName: cfg.businessName || 'AstroPrint Studio',
          cashfreeMode: cfg.cashfreeMode || 'production',
          loaded: true,
        });
      })
      .catch(() => {
        if (!active) return;
        setBillingConfig((prev) => ({ ...prev, loaded: false }));
      });
    return () => {
      active = false;
    };
  }, []);

  // Verify order if Cashfree redirected back with ?order_id=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const returnedOrderId = params.get('order_id');
    if (!returnedOrderId) return;
    verifyPaymentOrder(returnedOrderId)
      .then((res) => {
        if (res.paid) {
          setReceiptBill(res.download || res.order);
          setPendingAction(res.order?.downloadType || 'pdf');
          showToast('Payment verified! Ready to download.');
        } else {
          showToast(`Payment status: ${res.status}`);
        }
      })
      .catch((err) => showToast(err.message || 'Could not verify payment'))
      .finally(() => {
        window.history.replaceState({}, '', window.location.pathname);
      });
  }, [showToast]);

  // Persist profiles cleanly when changed
  const applyProfiles = useCallback(
    (updater) => {
      setProfiles((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        const res = saveProfilesForPhone(phone, next);
        if (!res.ok) {
          setTimeout(() => showToast(res.error), 0);
        }
        return next;
      });
    },
    [phone, showToast],
  );

  // Inject dynamic @page size rule so browser print dialog matches A4/Letter & orientation
  useEffect(() => {
    const styleId = 'astroprint-dynamic-page';
    let el = document.getElementById(styleId);
    if (!el) {
      el = document.createElement('style');
      el.id = styleId;
      document.head.appendChild(el);
    }
    el.textContent = `@media print { @page { size: ${design.paperSize} ${design.orientation}; margin: 0; } }`;
  }, [design.paperSize, design.orientation]);

  // Update page title so Save-as-PDF suggests a crisp filename
  useEffect(() => {
    const safeName = (activeProfile?.name || 'Astro-Profile').trim().replace(/\s+/g, '-');
    document.title = `${safeName} — AstroPrint Studio`;
  }, [activeProfile?.name]);

  // Close profile dropdown on outside click
  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Auto-fit preview zoom to viewport
  const computeFitZoom = useCallback(() => {
    const el = canvasRef.current;
    if (!el) return;
    const availW = el.clientWidth - 48;
    const availH = el.clientHeight - 80;
    if (availW <= 0 || availH <= 0) return;
    const scale = Math.min(availW / sheetW, availH / sheetH, 1.0);
    setZoom(Math.max(0.32, Number(scale.toFixed(2))));
  }, [sheetW, sheetH]);

  useEffect(() => {
    if (!autoFit) return;
    computeFitZoom();
    window.addEventListener('resize', computeFitZoom);
    return () => window.removeEventListener('resize', computeFitZoom);
  }, [autoFit, computeFitZoom, mobileView]);

  const updateActiveProfile = (updated) => {
    applyProfiles((prev) => prev.map((p) => (p.id === activeProfile.id ? updated : p)));
  };

  const updateDesign = (nextDesign) => {
    updateActiveProfile({
      ...activeProfile,
      updatedAt: new Date().toISOString(),
      design: nextDesign,
    });
  };

  const handleNewBlank = () => {
    const blank = createBlankProfile(formatPhoneDisplay(phone));
    applyProfiles((prev) => [blank, ...prev]);
    setActiveId(blank.id);
    setSidebarMode('edit');
    setMobileView('edit');
    setMenuOpen(false);
    showToast('New blank profile created');
  };

  const handleNewSample = () => {
    const sample = createSampleProfile(formatPhoneDisplay(phone));
    applyProfiles((prev) => [sample, ...prev]);
    setActiveId(sample.id);
    setMenuOpen(false);
    showToast('Sample profile added');
  };

  const handleDuplicate = () => {
    if (!activeProfile) return;
    const copy = {
      ...activeProfile,
      id: 'profile-' + Date.now(),
      name: `${activeProfile.name || 'Profile'} (Copy)`,
      updatedAt: new Date().toISOString(),
    };
    applyProfiles((prev) => [copy, ...prev]);
    setActiveId(copy.id);
    setMenuOpen(false);
    showToast('Profile duplicated');
  };

  const handleDelete = (id) => {
    if (profiles.length <= 1) {
      showToast('Keep at least one profile');
      return;
    }
    const next = profiles.filter((p) => p.id !== id);
    applyProfiles(next);
    if (activeId === id) setActiveId(next[0].id);
    showToast('Profile deleted');
  };

  const executePngDownload = async () => {
    if (!sheetRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(sheetRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        width: sheetW,
        height: sheetH,
      });
      const link = document.createElement('a');
      const safeName = (activeProfile?.name || 'astro-profile')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      link.download = `${safeName}.png`;
      link.href = dataUrl;
      link.click();
      showToast('Downloaded high-res PNG');
    } catch {
      showToast('Export failed — use Fit A4 PDF instead');
    } finally {
      setExporting(false);
    }
  };

  const initiatePaidDownload = async (type) => {
    // If backend isn't reachable, still allow local preview printing while alerting clearly
    if (!billingConfig.loaded) {
      if (type === 'pdf') {
        window.print();
      } else {
        await executePngDownload();
      }
      return;
    }

    setPayingType(type);
    try {
      const orderRes = await createPaymentOrder({
        customerPhone: phone,
        profileName: activeProfile?.name || 'Astro Profile',
        customerEmail: activeProfile?.email || '',
        downloadType: type,
        templateId: design.templateId,
        language: design.language,
        returnUrl: `${window.location.origin}/?order_id={order_id}`,
      });

      // Free download mode configured by Admin
      if (orderRes.free) {
        if (type === 'pdf') {
          window.print();
        } else {
          await executePngDownload();
        }
        return;
      }

      // Launch official Cashfree Checkout modal
      await openCashfreeCheckout(orderRes.paymentSessionId, orderRes.cashfreeMode);

      // Strictly verify payment status server-side after modal closes
      const verification = await verifyPaymentOrder(orderRes.orderId);
      if (verification.paid) {
        setReceiptBill(verification.download || verification.order);
        setPendingAction(type);
        showToast('Cashfree payment verified!');
      } else {
        showToast(`Payment not completed (${verification.status}).`);
      }
    } catch (err) {
      showToast(err.message || 'Payment could not be started.');
    } finally {
      setPayingType('');
    }
  };

  const handlePrint = () => initiatePaidDownload('pdf');
  const handleExportPng = () => initiatePaidDownload('png');

  const handleProceedAfterPayment = async () => {
    const action = pendingAction || 'pdf';
    setReceiptBill(null);
    setPendingAction('');
    if (action === 'png') {
      await executePngDownload();
    } else {
      setTimeout(() => window.print(), 180);
    }
  };

  const showPriceBadge = (type) => {
    const amount = type === 'pdf' ? billingConfig.pdfDownloadAmount : billingConfig.downloadAmount;
    return billingConfig.loaded && billingConfig.requirePayment && amount > 0;
  };

  const handleQuickLanguage = (code) => {
    const meta = getLanguageMeta(code);
    updateDesign({
      ...design,
      language: code,
      invocation: meta.invocation,
      subtitle: meta.subtitle,
    });
    showToast(`Language changed to ${meta.name}`);
  };

  return (
    <div className="studio-root h-dvh lg:h-screen flex flex-col bg-stone-100 overflow-hidden">
      {/* === TOP HEADER BAR (hidden on print) === */}
      <header className="no-print h-16 bg-white border-b border-stone-200 px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0 z-30 shadow-xs">
        {/* Brand + Profile Switcher */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-600 to-orange-800 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="font-display-royal text-sm font-bold text-stone-900 tracking-wide">
              AstroPrint
            </p>
            <p className="text-[10px] font-medium text-stone-500 flex items-center gap-1">
              <Phone className="w-2.5 h-2.5 text-amber-700" />
              {formatPhoneDisplay(phone)}
            </p>
          </div>

          <div className="h-6 w-px bg-stone-200 hidden sm:block mx-1" />

          {/* Profile Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-50 hover:bg-amber-50 border border-stone-200 hover:border-amber-300 text-left transition cursor-pointer max-w-[180px] sm:max-w-[230px]"
            >
              <span className="text-xs font-semibold text-stone-800 truncate">
                {activeProfile?.name || 'Untitled Profile'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            </button>

            {menuOpen && (
              <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-stone-200 p-2 z-50">
                <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  Saved Profiles ({profiles.length})
                </div>
                <div className="max-h-56 overflow-y-auto studio-scroll space-y-1">
                  {profiles.map((p) => {
                    const isAct = p.id === activeProfile.id;
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl transition ${
                          isAct ? 'bg-amber-50 border border-amber-200' : 'hover:bg-stone-50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setActiveId(p.id);
                            setMenuOpen(false);
                          }}
                          className="flex-1 text-left min-w-0 cursor-pointer"
                        >
                          <p className="text-xs font-semibold text-stone-800 truncate">
                            {p.name || 'Untitled Profile'}
                          </p>
                          <p className="text-[10px] text-stone-500 truncate">
                            {p.rasi || 'No Rasi yet'}
                          </p>
                        </button>
                        {isAct && <Check className="w-3.5 h-3.5 text-amber-700 shrink-0" />}
                        {profiles.length > 1 && (
                          <button
                            type="button"
                            title="Delete profile"
                            onClick={() => handleDelete(p.id)}
                            className="p-1 text-stone-400 hover:text-rose-600 rounded-md cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="border-t border-stone-200 mt-2 pt-2 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={handleNewBlank}
                    className="flex items-center justify-center gap-1 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Blank</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDuplicate}
                    className="flex items-center justify-center gap-1 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-semibold cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNewSample}
                    className="col-span-2 py-1.5 rounded-lg border border-stone-200 hover:bg-amber-50 text-stone-600 hover:text-amber-900 text-[11px] font-medium cursor-pointer"
                  >
                    + Add Sample Profile
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center Save Toast */}
        {saveNotice && (
          <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
            <Check className="w-3.5 h-3.5" />
            <span>{saveNotice}</span>
          </div>
        )}

        {/* Right Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Quick India All-Language Switcher */}
          <div className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-xl bg-amber-50/80 border border-amber-200/90 text-amber-900">
            <Languages className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <select
              aria-label="Select Indian Language"
              value={design.language}
              onChange={(e) => handleQuickLanguage(e.target.value)}
              className="bg-transparent text-xs font-semibold text-amber-950 focus:outline-none cursor-pointer max-w-[130px]"
            >
              {INDIA_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleExportPng}
            disabled={exporting || Boolean(payingType)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold border border-stone-200 transition cursor-pointer disabled:opacity-60"
          >
            {payingType === 'png' || exporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {payingType === 'png'
                ? 'Paying...'
                : exporting
                  ? 'Saving...'
                  : showPriceBadge('png')
                    ? `PNG (₹${billingConfig.downloadAmount})`
                    : 'PNG'}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={Boolean(payingType)}
            title="Save as exact 1-page A4 PDF (Set Margins: None, Background graphics: On)"
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-800 hover:to-orange-800 text-white text-xs font-semibold shadow-sm transition cursor-pointer disabled:opacity-60"
          >
            {payingType === 'pdf' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Printer className="w-3.5 h-3.5" />
            )}
            <span>
              {payingType === 'pdf'
                ? 'Paying...'
                : showPriceBadge('pdf')
                  ? `Fit A4 PDF (₹${billingConfig.pdfDownloadAmount})`
                  : 'Fit A4 PDF'}
            </span>
          </button>

          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              title="Admin Dashboard"
              className="p-2 rounded-xl text-stone-500 hover:text-amber-800 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition cursor-pointer"
            >
              <Shield className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onLogout}
            title="Switch Phone Number / Logout"
            className="p-2 rounded-xl text-stone-500 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* === MOBILE VIEW SWITCHER === */}
      <div className="no-print lg:hidden grid grid-cols-3 bg-white border-b border-stone-200 p-1.5 gap-1">
        {[
          { id: 'edit', label: 'Edit Profile', icon: UserPen },
          { id: 'design', label: 'Templates & God', icon: Palette },
          { id: 'preview', label: 'Print Preview', icon: Eye },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setMobileView(id);
              if (id === 'edit' || id === 'design') setSidebarMode(id);
            }}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
              mobileView === id
                ? 'bg-amber-700 text-white'
                : 'text-stone-600 bg-stone-50 hover:bg-stone-100'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      {/* === MAIN WORKSPACE === */}
      <div className="studio-workspace flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left Sidebar: Profile Editor & Template/God Bg Customizer */}
        <aside
          className={`no-print lg:w-[390px] xl:w-[420px] shrink-0 bg-white border-r border-stone-200 flex flex-col min-h-0 ${
            mobileView === 'preview' ? 'hidden lg:flex' : 'flex flex-1 lg:flex-none'
          }`}
        >
          {/* Desktop Primary Mode Switch */}
          <div className="hidden lg:grid grid-cols-2 p-2.5 gap-2 border-b border-stone-200 bg-stone-50/70 shrink-0">
            <button
              type="button"
              onClick={() => setSidebarMode('design')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                sidebarMode === 'design'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'bg-white text-stone-600 border border-stone-200 hover:border-amber-300'
              }`}
            >
              <Palette className="w-4 h-4" />
              <span>Templates &amp; God Bg</span>
            </button>
            <button
              type="button"
              onClick={() => setSidebarMode('edit')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                sidebarMode === 'edit'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'bg-white text-stone-600 border border-stone-200 hover:border-amber-300'
              }`}
            >
              <UserPen className="w-4 h-4" />
              <span>Edit Profile &amp; Charts</span>
            </button>
          </div>

          <div className="flex-1 min-h-0">
            {sidebarMode === 'edit' ? (
              <ProfileEditor profile={activeProfile} onChange={updateActiveProfile} />
            ) : (
              <TemplateControls design={design} onChange={updateDesign} />
            )}
          </div>
        </aside>

        {/* Right Live Print Preview Canvas */}
        <section
          ref={canvasRef}
          className={`print-canvas-wrapper flex-1 min-w-0 flex flex-col bg-stone-200/75 overflow-auto studio-scroll relative ${
            mobileView === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Floating Preview Toolbar */}
          <div className="no-print sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-stone-200/90 backdrop-blur-sm border-b border-stone-300/60">
            {/* Quick template switcher pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-0.5">
              {PRINT_TEMPLATES.map((t) => {
                const act = design.templateId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      updateDesign({
                        ...design,
                        templateId: t.id,
                        accentColor: t.defaultAccent,
                        borderStyle: t.defaultBorder,
                        fontId: t.defaultFont,
                      })
                    }
                    className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                      act
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white/90 text-stone-700 border-stone-300 hover:border-amber-500'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/50"
                      style={{ backgroundColor: t.defaultAccent }}
                    />
                    <span>{t.name.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-white rounded-full px-2 py-1 border border-stone-300 shadow-2xs shrink-0">
              <button
                type="button"
                title="Zoom out"
                onClick={() => {
                  setAutoFit(false);
                  setZoom((z) => Math.max(0.3, Number((z - 0.1).toFixed(2))));
                }}
                className="p-1 text-stone-600 hover:text-stone-900 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-semibold text-stone-700 w-10 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                title="Zoom in"
                onClick={() => {
                  setAutoFit(false);
                  setZoom((z) => Math.min(1.3, Number((z + 0.1).toFixed(2))));
                }}
                className="p-1 text-stone-600 hover:text-stone-900 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Fit to screen"
                onClick={() => {
                  setAutoFit(true);
                  computeFitZoom();
                }}
                className={`p-1 rounded-full cursor-pointer ${
                  autoFit ? 'text-amber-700 bg-amber-50' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Subtle single-page PDF tip banner */}
          <div className="no-print text-center text-[11px] text-stone-600 bg-white/75 border-b border-stone-300/60 px-3 py-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
              <Check className="w-3 h-3" />
              Exact 1-Page {design.paperSize} ({design.orientation}) Auto-Fit Active
            </span>
            <span className="text-stone-400 hidden sm:inline">•</span>
            <span>
              In Print dialog: <strong>Save as PDF</strong>, Margins: <strong>None</strong>, Background graphics: <strong>On</strong>
            </span>
          </div>

          {/* Centered Paper Sheet */}
          <div className="print-canvas-wrapper flex-1 flex items-start justify-center p-6 sm:p-8 min-w-max">
            <div
              className="print-scale-outer"
              style={{
                width: `${sheetW * zoom}px`,
                height: `${sheetH * zoom}px`,
              }}
            >
              <div
                className="print-paper-shadow origin-top-left"
                style={{
                  width: `${sheetW}px`,
                  height: `${sheetH}px`,
                  transform: `scale(${zoom})`,
                }}
              >
                <PrintableProfile
                  ref={sheetRef}
                  profile={activeProfile}
                  design={design}
                />
              </div>
            </div>
          </div>
        </section>
      </div>
      <BillReceiptModal
        bill={receiptBill}
        businessName={billingConfig.businessName}
        onClose={() => {
          setReceiptBill(null);
          setPendingAction('');
        }}
        onProceed={handleProceedAfterPayment}
      />
    </div>
  );
}
