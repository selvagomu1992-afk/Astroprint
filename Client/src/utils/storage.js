import { createSampleProfile, createSecondSampleProfile } from '../data/astroConfig';

const SESSION_KEY = 'astroprint_active_phone';
const RECENT_KEY = 'astroprint_recent_phones';
const PROFILES_PREFIX = 'astroprint_profiles_';

export function normalizePhone(raw) {
  return String(raw || '').replace(/[^\d+]/g, '').trim();
}

export function formatPhoneDisplay(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return raw;
}

export function getActivePhone() {
  try {
    return localStorage.getItem(SESSION_KEY) || '';
  } catch {
    return '';
  }
}

export function setActivePhone(phone) {
  const cleaned = normalizePhone(phone);
  try {
    localStorage.setItem(SESSION_KEY, cleaned);
    const recent = getRecentPhones().filter((p) => p !== cleaned);
    localStorage.setItem(RECENT_KEY, JSON.stringify([cleaned, ...recent].slice(0, 5)));
  } catch {
    // ignore quota errors
  }
  return cleaned;
}

export function clearActivePhone() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function getRecentPhones() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function loadProfilesForPhone(phone) {
  const key = PROFILES_PREFIX + normalizePhone(phone);
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback to samples
  }
  const initial = [createSampleProfile(formatPhoneDisplay(phone)), createSecondSampleProfile(formatPhoneDisplay(phone))];
  saveProfilesForPhone(phone, initial);
  return initial;
}

export function saveProfilesForPhone(phone, profiles) {
  const key = PROFILES_PREFIX + normalizePhone(phone);
  try {
    localStorage.setItem(key, JSON.stringify(profiles));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Storage limit reached. Try smaller uploaded photos.' };
  }
}

export function formatReadableDate(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export function compressImageFile(file, maxDim = 900, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}
