import React, { useState, useEffect, useCallback } from 'react';
import {
  Shield,
  Lock,
  ArrowLeft,
  RefreshCw,
  LogOut,
  Download,
  IndianRupee,
  Users,
  CheckCircle2,
  Clock,
  FileDown,
  Receipt,
  Settings,
  Save,
  AlertCircle,
  Search,
} from 'lucide-react';
import {
  getAdminToken,
  adminLogin,
  adminLogout,
  fetchAdminOverview,
  updateAdminSettings,
  refreshAdminOrder,
} from '../utils/api';
import BillReceiptModal from './BillReceiptModal';

export default function AdminPage({ onBack }) {
  const [authenticated, setAuthenticated] = useState(() => Boolean(getAdminToken()));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('downloads'); // 'downloads' | 'orders' | 'settings'
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState('');
  const [selectedBill, setSelectedBill] = useState(null);
  const [refreshingOrderId, setRefreshingOrderId] = useState('');

  // Editable billing settings
  const [formAmount, setFormAmount] = useState('49');
  const [formPdfAmount, setFormPdfAmount] = useState('49');
  const [formRequirePayment, setFormRequirePayment] = useState(true);
  const [formBusinessName, setFormBusinessName] = useState('AstroPrint Studio');
  const [savingSettings, setSavingSettings] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 3000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminOverview();
      setOverview(data);
      setFormAmount(String(data.settings?.downloadAmount ?? 49));
      setFormPdfAmount(String(data.settings?.pdfDownloadAmount ?? data.settings?.downloadAmount ?? 49));
      setFormRequirePayment(Boolean(data.settings?.requirePayment));
      setFormBusinessName(data.settings?.businessName || 'AstroPrint Studio');
    } catch (err) {
      if (err.status === 401) {
        setAuthenticated(false);
        setAuthError('Session expired. Please sign in again.');
      } else {
        setError(err.message || 'Could not reach server. Make sure the Server is running on port 5000.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    fetchAdminOverview()
      .then((data) => {
        if (!active) return;
        setOverview(data);
        setFormAmount(String(data.settings?.downloadAmount ?? 49));
        setFormPdfAmount(String(data.settings?.pdfDownloadAmount ?? data.settings?.downloadAmount ?? 49));
        setFormRequirePayment(Boolean(data.settings?.requirePayment));
        setFormBusinessName(data.settings?.businessName || 'AstroPrint Studio');
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) {
          setAuthenticated(false);
          setAuthError('Session expired. Please sign in again.');
        } else {
          setError(err.message || 'Could not reach server. Make sure the Server is running on port 5000.');
        }
      });
    return () => {
      active = false;
    };
  }, [authenticated]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError('');
    try {
      await adminLogin(username, password);
      setAuthenticated(true);
      setPassword('');
    } catch (err) {
      setAuthError(err.message || 'Login failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await adminLogout();
    setAuthenticated(false);
    setOverview(null);
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await updateAdminSettings({
        downloadAmount: Number(formAmount),
        pdfDownloadAmount: Number(formPdfAmount),
        requirePayment: formRequirePayment,
        businessName: formBusinessName,
      });
      setOverview((prev) => (prev ? { ...prev, settings: res.settings } : prev));
      showToast('Billing settings saved successfully');
    } catch (err) {
      showToast(err.message || 'Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleRefreshOrder = async (orderId) => {
    setRefreshingOrderId(orderId);
    try {
      const res = await refreshAdminOrder(orderId);
      showToast(res.paid ? `Order ${orderId} confirmed PAID!` : `Status: ${res.status}`);
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not verify with Cashfree');
    } finally {
      setRefreshingOrderId('');
    }
  };

  const exportCsv = () => {
    const rows = overview?.downloads || [];
    const header = ['Bill No', 'Order ID', 'Date', 'Phone', 'Profile Name', 'Format', 'Template', 'Language', 'Amount (INR)', 'Payment'];
    const lines = [
      header.join(','),
      ...rows.map((d) =>
        [
          d.billNumber || '',
          d.orderId || '',
          new Date(d.createdAt).toLocaleString('en-IN').replace(/,/g, ' '),
          d.customerPhone || '',
          `"${String(d.profileName || '').replace(/"/g, '""')}"`,
          String(d.downloadType || '').toUpperCase(),
          d.templateId || '',
          d.language || '',
          Number(d.amount || 0).toFixed(2),
          d.paid ? 'PAID' : 'FREE',
        ].join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `astroprint-downloads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported CSV report');
  };

  // === ADMIN LOGIN SCREEN ===
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-stone-900 via-stone-800 to-amber-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-amber-200/30 p-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-amber-800 mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to AstroPrint</span>
          </button>

          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 border border-amber-200 flex items-center justify-center mb-4">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="font-display-royal text-2xl font-bold text-stone-900">
            Admin Portal
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Sign in to view download counts, Cashfree payment bills, revenue, and billing amount settings.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Username
              </label>
              <input
                type="text"
                autoFocus
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            {authError && (
              <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-800 hover:to-orange-800 text-white text-sm font-bold shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Lock className="w-4 h-4" />
              <span>{loggingIn ? 'Signing in...' : 'Login to Admin Dashboard'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // === ADMIN DASHBOARD ===
  const stats = overview?.stats || {};
  const cashfree = overview?.cashfree || {};
  const q = searchQuery.trim().toLowerCase();

  const filteredDownloads = (overview?.downloads || []).filter(
    (d) =>
      !q ||
      String(d.customerPhone || '').toLowerCase().includes(q) ||
      String(d.profileName || '').toLowerCase().includes(q) ||
      String(d.billNumber || '').toLowerCase().includes(q) ||
      String(d.orderId || '').toLowerCase().includes(q),
  );

  const filteredOrders = (overview?.orders || []).filter(
    (o) =>
      !q ||
      String(o.customerPhone || '').toLowerCase().includes(q) ||
      String(o.profileName || '').toLowerCase().includes(q) ||
      String(o.orderId || '').toLowerCase().includes(q) ||
      String(o.status || '').toLowerCase().includes(q),
  );

  return (
    <div className="min-h-screen bg-stone-100">
      {/* Header */}
      <header className="bg-stone-900 text-white px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sticky top-0 z-30 shadow">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-100 cursor-pointer"
            title="Back to Studio"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-sm sm:text-base font-bold leading-tight flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-400" />
              AstroPrint Admin Dashboard
            </h1>
            <p className="text-[10.5px] text-stone-400">
              Downloads Analytics &amp; Cashfree Billing ({String(cashfree.mode || 'production').toUpperCase()})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {toast && (
            <span className="hidden md:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {toast}
            </span>
          )}
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Cashfree Live Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white border border-stone-200 shadow-2xs">
          <div className="flex items-center gap-2.5 text-xs">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                cashfree.configured ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            <span className="font-bold text-stone-800">
              Cashfree Gateway: {cashfree.configured ? 'Connected' : 'Not Configured'}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-900">
              {cashfree.mode || 'production'}
            </span>
            <span className="text-stone-400 hidden sm:inline">
              App ID: {cashfree.appIdMasked || '—'}
            </span>
          </div>
          <div className="text-xs font-semibold text-stone-700">
            Download Fees:{' '}
            <span className="text-amber-800 font-extrabold">
              {overview?.settings?.requirePayment
                ? `PDF ${Number(overview?.settings?.pdfDownloadAmount ?? overview?.settings?.downloadAmount ?? 0) > 0 ? `₹${Number(overview.settings.pdfDownloadAmount ?? overview.settings.downloadAmount).toFixed(2)}` : 'Free'} • PNG ${Number(overview?.settings?.downloadAmount) > 0 ? `₹${Number(overview.settings.downloadAmount).toFixed(2)}` : 'Free'}`
                : 'FREE (Payment Off)'}
            </span>
          </div>
        </div>

        {/* KPI Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-2xs">
            <div className="flex items-center justify-between text-stone-500 mb-2">
              <span className="text-xs font-semibold">Total Downloads</span>
              <Download className="w-4 h-4 text-amber-700" />
            </div>
            <p className="text-3xl font-extrabold text-stone-900">{stats.totalDownloads ?? 0}</p>
            <p className="text-[11px] text-stone-500 mt-1">
              PDF: <strong>{stats.pdfDownloads ?? 0}</strong> • PNG: <strong>{stats.pngDownloads ?? 0}</strong> • Today: <strong>{stats.todayDownloads ?? 0}</strong>
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-2xs">
            <div className="flex items-center justify-between text-stone-500 mb-2">
              <span className="text-xs font-semibold">Total Revenue</span>
              <IndianRupee className="w-4 h-4 text-emerald-700" />
            </div>
            <p className="text-3xl font-extrabold text-emerald-700">
              ₹{Number(stats.totalRevenue ?? 0).toFixed(2)}
            </p>
            <p className="text-[11px] text-stone-500 mt-1">
              Today: <strong>₹{Number(stats.todayRevenue ?? 0).toFixed(2)}</strong> • Paid: <strong>{stats.paidOrdersCount ?? 0}</strong>
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-2xs">
            <div className="flex items-center justify-between text-stone-500 mb-2">
              <span className="text-xs font-semibold">Pending / Failed Orders</span>
              <Clock className="w-4 h-4 text-orange-600" />
            </div>
            <p className="text-3xl font-extrabold text-stone-900">
              {(stats.pendingOrdersCount ?? 0) + (stats.failedOrdersCount ?? 0)}
            </p>
            <p className="text-[11px] text-stone-500 mt-1">
              Pending: <strong>{stats.pendingOrdersCount ?? 0}</strong> • Free DLs: <strong>{stats.freeDownloads ?? 0}</strong>
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-2xs">
            <div className="flex items-center justify-between text-stone-500 mb-2">
              <span className="text-xs font-semibold">Unique Customers</span>
              <Users className="w-4 h-4 text-indigo-700" />
            </div>
            <p className="text-3xl font-extrabold text-stone-900">{stats.uniqueCustomers ?? 0}</p>
            <p className="text-[11px] text-stone-500 mt-1">By mobile number</p>
          </div>
        </div>

        {/* Navigation Tabs + Search + Export */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex bg-white p-1 rounded-xl border border-stone-200 gap-1">
            {[
              { id: 'downloads', label: `Downloads (${overview?.downloads?.length ?? 0})`, icon: Download },
              { id: 'orders', label: `Cashfree Bills (${overview?.orders?.length ?? 0})`, icon: Receipt },
              { id: 'settings', label: 'Bill Settings', icon: Settings },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  tab === id ? 'bg-amber-700 text-white' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {tab !== 'settings' && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search phone, bill, order..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-stone-200 text-xs focus:outline-none focus:border-amber-600"
                />
              </div>
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-amber-50 border border-stone-200 text-xs font-semibold text-stone-700 cursor-pointer shrink-0"
              >
                <FileDown className="w-3.5 h-3.5 text-amber-700" />
                <span>CSV</span>
              </button>
            </div>
          )}
        </div>

        {/* === DOWNLOADS TABLE === */}
        {tab === 'downloads' && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 uppercase text-[10.5px] tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Bill No</th>
                    <th className="px-4 py-3">Date &amp; Time</th>
                    <th className="px-4 py-3">Customer Phone</th>
                    <th className="px-4 py-3">Profile Name</th>
                    <th className="px-4 py-3">Format</th>
                    <th className="px-4 py-3">Template / Lang</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredDownloads.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-10 text-center text-stone-400">
                        No downloads recorded yet.
                      </td>
                    </tr>
                  ) : (
                    filteredDownloads.map((dl) => (
                      <tr key={dl.id} className="hover:bg-amber-50/40 transition">
                        <td className="px-4 py-3 font-bold text-stone-900">{dl.billNumber}</td>
                        <td className="px-4 py-3 text-stone-500 whitespace-nowrap">
                          {new Date(dl.createdAt).toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 font-medium text-stone-800 whitespace-nowrap">
                          {dl.customerPhone}
                        </td>
                        <td className="px-4 py-3 text-stone-800">{dl.profileName}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded bg-stone-100 font-bold uppercase text-[10px]">
                            {dl.downloadType}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-stone-600">
                          {dl.templateId} ({String(dl.language || 'en').toUpperCase()})
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-stone-900">
                          ₹{Number(dl.amount || 0).toFixed(2)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              dl.paid
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-100 text-stone-600'
                            }`}
                          >
                            {dl.paid ? 'PAID' : 'FREE'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedBill(dl)}
                            className="text-amber-800 hover:text-amber-950 font-semibold underline cursor-pointer"
                          >
                            View Bill
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* === CASHFREE ORDERS TABLE === */}
        {tab === 'orders' && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 uppercase text-[10.5px] tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Profile</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-stone-400">
                        No Cashfree payment orders created yet.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <tr key={order.orderId} className="hover:bg-amber-50/40 transition">
                        <td className="px-4 py-3 font-mono text-[11px] font-semibold text-stone-900">
                          {order.orderId}
                        </td>
                        <td className="px-4 py-3 text-stone-500 whitespace-nowrap">
                          {new Date(order.createdAt).toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 font-medium text-stone-800 whitespace-nowrap">
                          {order.customerPhone}
                        </td>
                        <td className="px-4 py-3 text-stone-800">{order.profileName}</td>
                        <td className="px-4 py-3 uppercase font-bold text-[10px]">
                          {order.downloadType}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-stone-900">
                          ₹{Number(order.amount || 0).toFixed(2)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              order.status === 'PAID'
                                ? 'bg-emerald-100 text-emerald-800'
                                : order.status === 'ACTIVE'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                          {order.status === 'PAID' ? (
                            <button
                              type="button"
                              onClick={() => setSelectedBill(order)}
                              className="text-amber-800 hover:text-amber-950 font-semibold underline cursor-pointer"
                            >
                              View Bill
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={refreshingOrderId === order.orderId}
                              onClick={() => handleRefreshOrder(order.orderId)}
                              className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-amber-100 border border-stone-200 text-stone-700 text-[11px] font-semibold cursor-pointer disabled:opacity-60"
                            >
                              {refreshingOrderId === order.orderId ? 'Checking...' : 'Re-verify'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* === BILLING SETTINGS TAB === */}
        {tab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-xl bg-white rounded-2xl border border-stone-200 shadow-2xs p-6 space-y-5"
          >
            <div>
              <h2 className="text-base font-bold text-stone-900">Cashfree Billing Settings</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Configure separate Cashfree fees for Astro Profile PDF and PNG downloads.
              </p>
            </div>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 cursor-pointer">
              <div>
                <p className="text-sm font-bold text-amber-950">Require Cashfree Payment for Download</p>
                <p className="text-xs text-amber-800/80">Turn off to allow free downloads while still counting every download</p>
              </div>
              <input
                type="checkbox"
                checked={formRequirePayment}
                onChange={(e) => setFormRequirePayment(e.target.checked)}
                className="w-5 h-5 accent-amber-700 rounded cursor-pointer shrink-0 ml-3"
              />
            </label>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                PNG Download Amount (INR ₹)
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="0"
                  max="100000"
                  step="0.01"
                  required
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-base font-bold text-stone-900 focus:outline-none focus:border-amber-600"
                />
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {[0, 19, 29, 49, 99, 149].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setFormAmount(String(preset))}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 border border-stone-200 cursor-pointer"
                  >
                    {preset === 0 ? 'Free (₹0)' : `₹${preset}`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                PDF Download Amount (INR ₹)
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="0"
                  max="100000"
                  step="0.01"
                  required
                  value={formPdfAmount}
                  onChange={(e) => setFormPdfAmount(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-base font-bold text-stone-900 focus:outline-none focus:border-amber-600"
                />
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {[0, 19, 29, 49, 99, 149].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setFormPdfAmount(String(preset))}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 border border-stone-200 cursor-pointer"
                  >
                    {preset === 0 ? 'Free (₹0)' : `₹${preset}`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Business / Bill Header Name
              </label>
              <input
                type="text"
                required
                value={formBusinessName}
                onChange={(e) => setFormBusinessName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm font-medium focus:outline-none focus:border-amber-600"
              />
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-bold shadow cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{savingSettings ? 'Saving...' : 'Save Billing Settings'}</span>
            </button>
          </form>
        )}
      </main>

      <BillReceiptModal
        bill={selectedBill}
        businessName={overview?.settings?.businessName || 'AstroPrint Studio'}
        onClose={() => setSelectedBill(null)}
      />
    </div>
  );
}
