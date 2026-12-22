import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import { readStore, writeStore, nextBillNumber } from './store.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID || '';
const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY || '';
const CASHFREE_API_VERSION = process.env.CASHFREE_API_VERSION || '2023-08-01';

// Auto-detect environment from secret key prefix
const CASHFREE_IS_PROD = CASHFREE_SECRET_KEY.includes('_prod_');
const CASHFREE_MODE = CASHFREE_IS_PROD ? 'production' : 'sandbox';
const CASHFREE_BASE_URL = CASHFREE_IS_PROD
  ? 'https://api.cashfree.com/pg'
  : 'https://sandbox.cashfree.com/pg';

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '1234';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

// In-memory admin sessions (token -> expiry timestamp)
const adminSessions = new Map();

app.use(
  cors({
    origin: [
      CLIENT_ORIGIN,
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'https://astroprint.onrender.com',
      'https://astroprint-server.onrender.com',
    ],
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function cleanCustomerPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return digits || '9999999999';
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) {
    return res.status(401).json({ error: 'Admin login required.' });
  }
  const expiresAt = adminSessions.get(token);
  if (!expiresAt || expiresAt < Date.now()) {
    adminSessions.delete(token);
    return res.status(401).json({ error: 'Admin session expired. Please login again.' });
  }
  req.adminToken = token;
  return next();
}

function cashfreeHeaders() {
  return {
    'Content-Type': 'application/json',
    'x-api-version': CASHFREE_API_VERSION,
    'x-client-id': CASHFREE_APP_ID,
    'x-client-secret': CASHFREE_SECRET_KEY,
  };
}

function recordPaidDownload(store, order, paymentMethod = 'Cashfree') {
  const alreadyRecorded = store.downloads.find((d) => d.orderId === order.orderId);
  if (alreadyRecorded) return alreadyRecorded;

  const billNumber = order.billNumber || nextBillNumber(store);
  order.billNumber = billNumber;

  const dl = {
    id: `dl_${crypto.randomUUID().slice(0, 8)}`,
    orderId: order.orderId,
    billNumber,
    customerPhone: order.customerPhone,
    profileName: order.profileName || 'Astro Profile',
    downloadType: order.downloadType || 'pdf',
    templateId: order.templateId || 'temple-gold',
    language: order.language || 'en',
    amount: Number(order.amount || 0),
    paid: true,
    paymentMethod,
    createdAt: new Date().toISOString(),
  };
  store.downloads.unshift(dl);
  return dl;
}

// === PUBLIC ROUTES ===

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'AstroPrint Server',
    cashfreeConfigured: Boolean(CASHFREE_APP_ID && CASHFREE_SECRET_KEY),
    cashfreeMode: CASHFREE_MODE,
  });
});

app.get('/api/public/config', (_req, res) => {
  const store = readStore();
  res.json({
    downloadAmount: Number(store.settings.downloadAmount || 0),
    pdfDownloadAmount: Number(store.settings.pdfDownloadAmount ?? store.settings.downloadAmount ?? 0),
    currency: 'INR',
    requirePayment: Boolean(store.settings.requirePayment),
    businessName: store.settings.businessName || 'AstroPrint Studio',
    cashfreeConfigured: Boolean(CASHFREE_APP_ID && CASHFREE_SECRET_KEY),
    cashfreeMode: CASHFREE_MODE,
  });
});

// Create Cashfree Order (or record free download when payment is disabled / ₹0)
app.post('/api/payments/create-order', async (req, res) => {
  const store = readStore();
  const {
    customerPhone = '',
    profileName = 'Astro Profile',
    customerEmail = '',
    downloadType = 'pdf',
    templateId = 'temple-gold',
    language = 'en',
    returnUrl = '',
  } = req.body || {};

  const configuredAmount =
    downloadType === 'pdf'
      ? store.settings.pdfDownloadAmount ?? store.settings.downloadAmount
      : store.settings.downloadAmount;
  const amount = Number(configuredAmount || 0);
  const needsPayment = Boolean(store.settings.requirePayment && amount > 0);
  const cleanPhone = cleanCustomerPhone(customerPhone);

  if (!needsPayment) {
    const billNumber = nextBillNumber(store);
    const dl = {
      id: `dl_${crypto.randomUUID().slice(0, 8)}`,
      orderId: `FREE-${Date.now()}`,
      billNumber,
      customerPhone: customerPhone || cleanPhone,
      profileName,
      downloadType,
      templateId,
      language,
      amount: 0,
      paid: false,
      paymentMethod: 'Free',
      createdAt: new Date().toISOString(),
    };
    store.downloads.unshift(dl);
    writeStore(store);
    return res.json({ free: true, download: dl });
  }

  if (!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY) {
    return res.status(500).json({ error: 'Cashfree credentials are not configured on the server.' });
  }

  const orderId = `ASTRO_${Date.now()}_${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const originUrl = returnUrl || `${CLIENT_ORIGIN}/?order_id={order_id}`;
  const payload = {
    order_id: orderId,
    order_amount: Number(amount.toFixed(2)),
    order_currency: 'INR',
    customer_details: {
      customer_id: `cust_${cleanPhone}`,
      customer_phone: cleanPhone,
      customer_name: String(profileName || 'Astro Customer').slice(0, 50),
      customer_email:
        customerEmail && String(customerEmail).includes('@')
          ? String(customerEmail).trim()
          : `user_${cleanPhone}@astroprint.in`,
    },
    order_meta: {
      return_url: originUrl.includes('{order_id}')
        ? originUrl
        : `${originUrl}${originUrl.includes('?') ? '&' : '?'}order_id={order_id}`,
    },
    order_note: `AstroPrint ${downloadType.toUpperCase()} Download - ${String(profileName).slice(0, 40)}`,
  };

  try {
    const cfRes = await fetch(`${CASHFREE_BASE_URL}/orders`, {
      method: 'POST',
      headers: cashfreeHeaders(),
      body: JSON.stringify(payload),
    });
    const cfData = await cfRes.json().catch(() => ({}));

    if (!cfRes.ok) {
      return res.status(cfRes.status || 502).json({
        error: cfData.message || 'Cashfree order creation failed.',
        code: cfData.code || 'CASHFREE_ERROR',
      });
    }

    const orderRecord = {
      orderId: cfData.order_id || orderId,
      cfOrderId: cfData.cf_order_id || null,
      paymentSessionId: cfData.payment_session_id || null,
      customerPhone: customerPhone || cleanPhone,
      profileName,
      downloadType,
      templateId,
      language,
      amount: Number(amount.toFixed(2)),
      currency: 'INR',
      status: cfData.order_status || 'ACTIVE',
      billNumber: null,
      paidAt: null,
      createdAt: new Date().toISOString(),
    };
    store.orders.unshift(orderRecord);
    writeStore(store);

    return res.json({
      free: false,
      orderId: orderRecord.orderId,
      cfOrderId: orderRecord.cfOrderId,
      paymentSessionId: orderRecord.paymentSessionId,
      amount: orderRecord.amount,
      currency: orderRecord.currency,
      cashfreeMode: CASHFREE_MODE,
    });
  } catch (err) {
    return res.status(502).json({
      error: `Could not reach Cashfree gateway: ${err.message}`,
    });
  }
});

// Verify payment status directly with Cashfree & record paid download
async function verifyOrderWithCashfree(orderId) {
  const store = readStore();
  const order = store.orders.find((o) => o.orderId === orderId);
  if (!order) {
    return { statusCode: 404, body: { error: 'Order not found.' } };
  }

  const cfRes = await fetch(`${CASHFREE_BASE_URL}/orders/${encodeURIComponent(orderId)}`, {
    method: 'GET',
    headers: cashfreeHeaders(),
  });
  const cfData = await cfRes.json().catch(() => ({}));

  if (!cfRes.ok) {
    return {
      statusCode: cfRes.status || 502,
      body: { error: cfData.message || 'Could not verify order with Cashfree.' },
    };
  }

  const orderStatus = String(cfData.order_status || '').toUpperCase();
  order.status = orderStatus || order.status;
  order.cfOrderId = cfData.cf_order_id || order.cfOrderId;

  let downloadRecord = null;
  if (orderStatus === 'PAID') {
    if (!order.paidAt) order.paidAt = new Date().toISOString();
    downloadRecord = recordPaidDownload(store, order, 'Cashfree');
  }

  writeStore(store);
  return {
    statusCode: 200,
    body: {
      paid: orderStatus === 'PAID',
      status: order.status,
      order,
      download: downloadRecord,
    },
  };
}

app.get('/api/payments/verify/:orderId', async (req, res) => {
  try {
    const result = await verifyOrderWithCashfree(req.params.orderId);
    return res.status(result.statusCode).json(result.body);
  } catch (err) {
    return res.status(502).json({ error: `Verification error: ${err.message}` });
  }
});

// === ADMIN ROUTES ===

app.post('/api/admin/login', (req, res) => {
  const { username = '', password = '' } = req.body || {};
  const validUser = safeEqual(String(username).trim(), ADMIN_USERNAME);
  const validPass = safeEqual(String(password), ADMIN_PASSWORD);

  if (!validUser || !validPass) {
    return res.status(401).json({ error: 'Invalid admin username or password.' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  adminSessions.set(token, Date.now() + SESSION_TTL_MS);

  return res.json({
    ok: true,
    token,
    username: ADMIN_USERNAME,
    expiresInMs: SESSION_TTL_MS,
  });
});

app.post('/api/admin/logout', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (token) adminSessions.delete(token);
  res.json({ ok: true });
});

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const store = readStore();
  const todayStr = new Date().toISOString().slice(0, 10);

  const paidOrders = store.orders.filter((o) => o.status === 'PAID');
  const pendingOrders = store.orders.filter((o) => o.status === 'ACTIVE' || o.status === 'PENDING');
  const failedOrders = store.orders.filter((o) => o.status === 'EXPIRED' || o.status === 'TERMINATED' || o.status === 'FAILED');

  const pdfDownloads = store.downloads.filter((d) => d.downloadType === 'pdf').length;
  const pngDownloads = store.downloads.filter((d) => d.downloadType === 'png').length;
  const freeDownloads = store.downloads.filter((d) => !d.paid || Number(d.amount) === 0).length;

  const totalRevenue = paidOrders.reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const todayDownloads = store.downloads.filter((d) => String(d.createdAt || '').startsWith(todayStr)).length;
  const todayRevenue = paidOrders
    .filter((o) => String(o.paidAt || o.createdAt || '').startsWith(todayStr))
    .reduce((sum, o) => sum + Number(o.amount || 0), 0);

  const uniquePhones = new Set([
    ...store.downloads.map((d) => cleanCustomerPhone(d.customerPhone)),
    ...store.orders.map((o) => cleanCustomerPhone(o.customerPhone)),
  ]);

  res.json({
    stats: {
      totalDownloads: store.downloads.length,
      pdfDownloads,
      pngDownloads,
      freeDownloads,
      paidOrdersCount: paidOrders.length,
      pendingOrdersCount: pendingOrders.length,
      failedOrdersCount: failedOrders.length,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      todayDownloads,
      todayRevenue: Number(todayRevenue.toFixed(2)),
      uniqueCustomers: uniquePhones.size,
    },
    settings: store.settings,
    cashfree: {
      configured: Boolean(CASHFREE_APP_ID && CASHFREE_SECRET_KEY),
      mode: CASHFREE_MODE,
      appIdMasked: CASHFREE_APP_ID
        ? `${CASHFREE_APP_ID.slice(0, 6)}••••${CASHFREE_APP_ID.slice(-4)}`
        : 'Not set',
    },
    orders: store.orders,
    downloads: store.downloads,
  });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const store = readStore();
  const { downloadAmount, pdfDownloadAmount, requirePayment, businessName } = req.body || {};

  if (downloadAmount !== undefined) {
    const parsedAmt = Number(downloadAmount);
    if (!Number.isFinite(parsedAmt) || parsedAmt < 0 || parsedAmt > 100000) {
      return res.status(400).json({ error: 'Download amount must be between ₹0 and ₹100,000.' });
    }
    store.settings.downloadAmount = Number(parsedAmt.toFixed(2));
  }

  if (pdfDownloadAmount !== undefined) {
    const parsedAmt = Number(pdfDownloadAmount);
    if (!Number.isFinite(parsedAmt) || parsedAmt < 0 || parsedAmt > 100000) {
      return res.status(400).json({ error: 'PDF download amount must be between ₹0 and ₹100,000.' });
    }
    store.settings.pdfDownloadAmount = Number(parsedAmt.toFixed(2));
  }

  if (requirePayment !== undefined) {
    store.settings.requirePayment = Boolean(requirePayment);
  }

  if (typeof businessName === 'string' && businessName.trim()) {
    store.settings.businessName = businessName.trim().slice(0, 80);
  }

  writeStore(store);
  res.json({ ok: true, settings: store.settings });
});

app.post('/api/admin/orders/:orderId/refresh', requireAdmin, async (req, res) => {
  try {
    const result = await verifyOrderWithCashfree(req.params.orderId);
    return res.status(result.statusCode).json(result.body);
  } catch (err) {
    return res.status(502).json({ error: `Could not refresh order: ${err.message}` });
  }
});

app.listen(PORT, () => {
  console.log(`AstroPrint Server running on http://localhost:${PORT} (Cashfree: ${CASHFREE_MODE})`);
});
