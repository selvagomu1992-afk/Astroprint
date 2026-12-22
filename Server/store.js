import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function getDefaultStore() {
  return {
    settings: {
      downloadAmount: Number(process.env.DEFAULT_DOWNLOAD_AMOUNT ?? 49),
      pdfDownloadAmount: Number(
        process.env.DEFAULT_PDF_DOWNLOAD_AMOUNT ?? process.env.DEFAULT_DOWNLOAD_AMOUNT ?? 49,
      ),
      requirePayment: String(process.env.DEFAULT_REQUIRE_PAYMENT ?? 'true').toLowerCase() !== 'false',
      businessName: process.env.BUSINESS_NAME || 'AstroPrint Studio',
    },
    orders: [], // { orderId, cfOrderId, customerPhone, customerName, downloadType, templateId, language, amount, currency, status, paidAt, createdAt, paymentMethod, billNumber }
    downloads: [], // { id, orderId, billNumber, customerPhone, profileName, downloadType, templateId, language, amount, paid, createdAt }
  };
}

export function readStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const initial = getDefaultStore();
      writeStore(initial);
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    const defaults = getDefaultStore();
    const settings = { ...defaults.settings, ...(parsed.settings || {}) };
    if (parsed.settings?.pdfDownloadAmount === undefined) {
      settings.pdfDownloadAmount = Number(
        parsed.settings?.downloadAmount ?? defaults.settings.pdfDownloadAmount,
      );
    }
    return {
      settings,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      downloads: Array.isArray(parsed.downloads) ? parsed.downloads : [],
    };
  } catch {
    return getDefaultStore();
  }
}

export function writeStore(store) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function nextBillNumber(store) {
  const count = store.downloads.length + store.orders.filter((o) => o.billNumber).length + 1;
  const year = new Date().getFullYear();
  return `AP-${year}-${String(count).padStart(4, '0')}`;
}
