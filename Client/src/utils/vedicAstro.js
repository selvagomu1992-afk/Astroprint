/**
 * Sidereal Vedic Astrology Engine (Lahiri / Chitrapaksha Ayanamsa)
 * Pure JavaScript astronomical calculation using Jean Meeus algorithms.
 * Computes Rasi, Nakshatra, Padam, Lagnam, Dasa Balance, Ganam/Nadi,
 * Dosham hints, Rasi Chart (D1), and Navamsa Chart (D9).
 */
import { RASI_OPTIONS, NAKSHATRA_OPTIONS } from '../data/astroConfig';
import { findCityMatch } from '../data/cityCoords';

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

function norm360(x) {
  let r = x % 360;
  if (r < 0) r += 360;
  return r;
}

/**
 * Parse flexible time string like "06:42 AM", "18:30", "6:05pm", "12:00"
 */
export function parseTimeString(timeStr) {
  if (!timeStr) return null;
  const s = String(timeStr).trim().toUpperCase();
  const match = s.match(/^(\d{1,2})\s*[:.]\s*(\d{2})(?:\s*[:.]\s*(\d{2}))?\s*(AM|PM)?$/);
  if (!match) return null;

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3] || 0);
  const mer = match[4];

  if (minute < 0 || minute > 59 || second < 0 || second > 59) return null;
  if (mer === 'PM' && hour < 12) hour += 12;
  if (mer === 'AM' && hour === 12) hour = 0;
  if (!mer && (hour < 0 || hour > 23)) return null;

  return { hour, minute, second };
}

/**
 * Convert Gregorian calendar date/time (UT) to Julian Day
 */
function toJulianDay(year, month, day, hourUT) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    hourUT / 24 +
    B -
    1524.5
  );
}

/**
 * Lahiri (Chitrapaksha) Ayanamsa in degrees for a given Julian Day
 * Epoch J2000.0 (JD 2451545.0): 23°51'25.5" ≈ 23.857092°
 * Precession ≈ 50.290966"/year
 */
function getLahiriAyanamsa(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  return 23.857092 + 1.3969713 * T + 0.000308 * T * T;
}

/**
 * Tropical Sun longitude (degrees) — Jean Meeus low-precision high-reliability (~0.01°)
 */
function sunTropicalLon(T) {
  const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const Mr = M * DEG;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mr) +
    0.000289 * Math.sin(3 * Mr);
  const sunTrue = L0 + C;
  const omega = (125.04 - 1934.136 * T) * DEG;
  return norm360(sunTrue - 0.00569 - 0.00478 * Math.sin(omega));
}

/**
 * Tropical Moon longitude (degrees) — Jean Meeus Ch. 47 major periodic terms (~0.05° accuracy)
 */
function moonTropicalLon(T) {
  const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T);
  const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T);
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T);
  const F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T * T);

  const E = 1 - 0.002516 * T - 0.0000074 * T * T;

  const terms = [
    [0, 0, 1, 0, 6288774],
    [2, 0, -1, 0, 1274027],
    [2, 0, 0, 0, 658314],
    [0, 0, 2, 0, 213618],
    [0, 1, 0, 0, -185116],
    [0, 0, 0, 2, -114332],
    [2, 0, -2, 0, 58793],
    [2, -1, -1, 0, 57066],
    [2, 0, 1, 0, 53322],
    [2, -1, 0, 0, 45758],
    [0, 1, -1, 0, -40923],
    [1, 0, 0, 0, -34720],
    [0, 1, 1, 0, -30383],
    [2, 0, 0, -2, 15327],
    [0, 0, 1, 2, -12528],
    [0, 0, 1, -2, 10980],
    [4, 0, -1, 0, 10675],
    [0, 0, 3, 0, 10034],
    [4, 0, -2, 0, 8548],
    [2, 1, -1, 0, -7888],
    [2, 1, 0, 0, -6766],
    [1, 0, -1, 0, -5163],
    [1, 1, 0, 0, 4987],
    [2, -1, 1, 0, 4036],
    [2, 0, 2, 0, 3994],
    [4, 0, 0, 0, 3861],
    [2, 0, -3, 0, 3665],
    [0, 1, -2, 0, -2689],
    [2, 0, -1, 2, -2602],
    [2, -1, -2, 0, 2390],
    [1, 0, 1, 0, -2348],
    [2, -2, 0, 0, 2236],
    [0, 1, 2, 0, -2120],
    [0, 2, 0, 0, -2069],
    [2, -2, -1, 0, 2048],
    [2, 0, 1, -2, -1773],
    [2, 0, 0, 2, -1595],
    [4, -1, -1, 0, 1215],
    [0, 0, 2, 2, -1110],
    [3, 0, -1, 0, -892],
  ];

  let sumL = 0;
  for (const [d, m, mp, f, coeff] of terms) {
    let c = coeff;
    if (Math.abs(m) === 1) c *= E;
    else if (Math.abs(m) === 2) c *= E * E;
    const arg = (d * D + m * M + mp * Mp + f * F) * DEG;
    sumL += c * Math.sin(arg);
  }

  return norm360(Lp + sumL / 1000000);
}

/**
 * Mean Lunar Node (Rahu) tropical longitude
 */
function meanRahuTropicalLon(T) {
  return norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
}

/**
 * Heliocentric orbital elements (J2000) -> Geocentric Ecliptic Longitude (Tropical)
 */
const PLANET_ELEMENTS = {
  Mer: { L: [252.2509, 149472.6746], a: 0.387098, e: 0.205631, i: 7.0049, w: 77.4561, O: 48.3309 },
  Ven: { L: [181.9798, 58517.8157], a: 0.723332, e: 0.006772, i: 3.3947, w: 131.5637, O: 76.6799 },
  Ear: { L: [100.4665, 35999.3729], a: 1.000001, e: 0.016709, i: 0.0, w: 102.9373, O: 0.0 },
  Mar: { L: [355.4330, 19140.2993], a: 1.523679, e: 0.093401, i: 1.8497, w: 336.0602, O: 49.5581 },
  Jup: { L: [34.3515, 3034.9057], a: 5.202603, e: 0.048498, i: 1.3033, w: 14.3312, O: 100.4644 },
  Sat: { L: [50.0774, 1222.1138], a: 9.554909, e: 0.055546, i: 2.4889, w: 93.0572, O: 113.6655 },
};

function solveKepler(M, e) {
  let E = M;
  for (let k = 0; k < 6; k++) {
    E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  return E;
}

function helioXYZ(key, T) {
  const el = PLANET_ELEMENTS[key];
  const L = norm360(el.L[0] + el.L[1] * T);
  const M = norm360(L - el.w) * DEG;
  const E = solveKepler(M, el.e);

  const xp = el.a * (Math.cos(E) - el.e);
  const yp = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);

  const argPeri = (el.w - el.O) * DEG;
  const Om = el.O * DEG;
  const inc = el.i * DEG;

  const cosO = Math.cos(Om);
  const sinO = Math.sin(Om);
  const cosW = Math.cos(argPeri);
  const sinW = Math.sin(argPeri);
  const cosI = Math.cos(inc);

  const x = (cosO * cosW - sinO * sinW * cosI) * xp + (-cosO * sinW - sinO * cosW * cosI) * yp;
  const y = (sinO * cosW + cosO * sinW * cosI) * xp + (-sinO * sinW + cosO * cosW * cosI) * yp;
  return { x, y };
}

function planetTropicalLon(key, T) {
  const p = helioXYZ(key, T);
  const e = helioXYZ('Ear', T);
  return norm360(Math.atan2(p.y - e.y, p.x - e.x) * RAD);
}

/**
 * Tropical Ascendant (Lagnam) in degrees for JD, Latitude (deg), Longitude (deg East+)
 */
function ascendantTropicalLon(jd, latDeg, lonDeg) {
  const T = (jd - 2451545.0) / 36525.0;
  // Greenwich Mean Sidereal Time (degrees)
  const gmst = norm360(
    280.46061837 +
      360.98564736629 * (jd - 2451545.0) +
      0.000387933 * T * T -
      (T * T * T) / 38710000.0,
  );
  const lst = norm360(gmst + lonDeg) * DEG;
  const eps = (23.4392911 - 0.0130042 * T) * DEG;
  const lat = latDeg * DEG;

  // Standard Meeus formula for Eastern horizon ecliptic intersection
  const y = Math.cos(lst);
  const x = -Math.sin(lst) * Math.cos(eps) - Math.tan(lat) * Math.sin(eps);
  let asc = norm360(Math.atan2(y, x) * RAD);
  return asc;
}

/**
 * Navamsa (D9) sign index (0..11) from sidereal longitude (0..360)
 */
function getNavamsaSignIndex(sidLon) {
  const padaIndex = Math.floor(norm360(sidLon) / (360 / 108)); // 0..107
  return padaIndex % 12;
}

// Vimshottari Mahadasha cycle order & durations (sum = 120 years)
const VIMSHOTTARI = [
  { lord: 'Ketu', years: 7 },
  { lord: 'Sukra (Venus)', years: 20 },
  { lord: 'Surya (Sun)', years: 6 },
  { lord: 'Chandra (Moon)', years: 10 },
  { lord: 'Kuja (Mars)', years: 7 },
  { lord: 'Rahu', years: 18 },
  { lord: 'Guru (Jupiter)', years: 16 },
  { lord: 'Sani (Saturn)', years: 19 },
  { lord: 'Budha (Mercury)', years: 17 },
];

// Classical Ganam & Nadi for each of 27 Nakshatras (index 0..26)
const NAKSHATRA_META = [
  { ganam: 'Deva', nadi: 'Adi Nadi' },      // Ashwini
  { ganam: 'Manushya', nadi: 'Madhya Nadi' }, // Bharani
  { ganam: 'Rakshasa', nadi: 'Antya Nadi' },  // Krittika
  { ganam: 'Manushya', nadi: 'Antya Nadi' },  // Rohini
  { ganam: 'Deva', nadi: 'Madhya Nadi' },     // Mrigashira
  { ganam: 'Manushya', nadi: 'Adi Nadi' },    // Ardra
  { ganam: 'Deva', nadi: 'Adi Nadi' },        // Punarvasu
  { ganam: 'Deva', nadi: 'Madhya Nadi' },     // Pushya
  { ganam: 'Rakshasa', nadi: 'Antya Nadi' },  // Ashlesha
  { ganam: 'Rakshasa', nadi: 'Antya Nadi' },  // Magha
  { ganam: 'Manushya', nadi: 'Madhya Nadi' }, // Purva Phalguni
  { ganam: 'Manushya', nadi: 'Adi Nadi' },    // Uttara Phalguni
  { ganam: 'Deva', nadi: 'Adi Nadi' },        // Hasta
  { ganam: 'Rakshasa', nadi: 'Madhya Nadi' }, // Chitra
  { ganam: 'Deva', nadi: 'Antya Nadi' },      // Swati
  { ganam: 'Rakshasa', nadi: 'Antya Nadi' },  // Vishakha
  { ganam: 'Deva', nadi: 'Madhya Nadi' },     // Anuradha
  { ganam: 'Rakshasa', nadi: 'Adi Nadi' },    // Jyeshtha
  { ganam: 'Rakshasa', nadi: 'Adi Nadi' },    // Mula
  { ganam: 'Manushya', nadi: 'Madhya Nadi' }, // Purva Ashadha
  { ganam: 'Manushya', nadi: 'Antya Nadi' },  // Uttara Ashadha
  { ganam: 'Deva', nadi: 'Antya Nadi' },      // Shravana
  { ganam: 'Rakshasa', nadi: 'Madhya Nadi' }, // Dhanishta
  { ganam: 'Rakshasa', nadi: 'Adi Nadi' },    // Shatabhisha
  { ganam: 'Manushya', nadi: 'Adi Nadi' },    // Purva Bhadrapada
  { ganam: 'Manushya', nadi: 'Madhya Nadi' }, // Uttara Bhadrapada
  { ganam: 'Deva', nadi: 'Antya Nadi' },      // Revati
];

function formatDasaBalance(yearsFloat) {
  const totalDays = Math.max(0, Math.round(yearsFloat * 365.2425));
  const yrs = Math.floor(totalDays / 365.2425);
  const remAfterYrs = totalDays - Math.round(yrs * 365.2425);
  const mos = Math.max(0, Math.floor(remAfterYrs / 30.4369));
  const days = Math.max(0, Math.round(remAfterYrs - mos * 30.4369));
  return `${yrs} Yrs, ${mos} Mos, ${days} Days`;
}

/**
 * Main Vedic Astrology Calculator
 * @param {object} params
 * @param {string} params.dob "YYYY-MM-DD"
 * @param {string} params.tob "06:42 AM" or "18:30"
 * @param {string} params.pob "Coimbatore, Tamil Nadu"
 * @param {number} [params.lat]
 * @param {number} [params.lon]
 * @param {number} [params.tz] hours offset from UTC (e.g. 5.5 for IST)
 */
export function calculateVedicAstro({ dob, tob, pob, lat, lon, tz }) {
  if (!dob || !tob) {
    return { ok: false, error: 'Enter Date of Birth and Time of Birth to calculate.' };
  }

  const dateParts = String(dob).split('-').map(Number);
  if (dateParts.length !== 3 || dateParts.some((n) => !Number.isFinite(n))) {
    return { ok: false, error: 'Invalid Date of Birth format.' };
  }
  const [year, month, day] = dateParts;

  const parsedTime = parseTimeString(tob);
  if (!parsedTime) {
    return { ok: false, error: 'Enter Time like "06:42 AM" or "18:30".' };
  }

  // Resolve location coordinates
  const matchedCity = findCityMatch(pob);
  const useLat = Number.isFinite(Number(lat)) ? Number(lat) : matchedCity?.lat ?? 13.0827;
  const useLon = Number.isFinite(Number(lon)) ? Number(lon) : matchedCity?.lon ?? 80.2707;
  const useTz = Number.isFinite(Number(tz)) ? Number(tz) : matchedCity?.tz ?? 5.5;
  const usedCityLabel = Number.isFinite(Number(lat))
    ? pob || `${useLat.toFixed(2)}°, ${useLon.toFixed(2)}°`
    : matchedCity?.name || 'India Standard (Chennai fallback)';

  const localHour = parsedTime.hour + parsedTime.minute / 60 + parsedTime.second / 3600;
  const hourUT = localHour - useTz;

  const jd = toJulianDay(year, month, day, hourUT);
  const T = (jd - 2451545.0) / 36525.0;
  const ayanamsa = getLahiriAyanamsa(jd);

  // Sidereal longitudes (0..360)
  const sidereal = {
    Lag: norm360(ascendantTropicalLon(jd, useLat, useLon) - ayanamsa),
    Sun: norm360(sunTropicalLon(T) - ayanamsa),
    Moo: norm360(moonTropicalLon(T) - ayanamsa),
    Mar: norm360(planetTropicalLon('Mar', T) - ayanamsa),
    Mer: norm360(planetTropicalLon('Mer', T) - ayanamsa),
    Jup: norm360(planetTropicalLon('Jup', T) - ayanamsa),
    Ven: norm360(planetTropicalLon('Ven', T) - ayanamsa),
    Sat: norm360(planetTropicalLon('Sat', T) - ayanamsa),
    Rah: norm360(meanRahuTropicalLon(T) - ayanamsa),
  };
  sidereal.Ket = norm360(sidereal.Rah + 180);

  // Rasi (Moon sign)
  const rasiIdx = Math.floor(sidereal.Moo / 30);
  const lagIdx = Math.floor(sidereal.Lag / 30);

  // Nakshatra & Padam
  const nakSpan = 360 / 27; // 13.333333°
  const nakIdx = Math.floor(sidereal.Moo / nakSpan) % 27;
  const degInNak = sidereal.Moo - nakIdx * nakSpan;
  const padam = Math.min(4, Math.floor(degInNak / (nakSpan / 4)) + 1);
  const nakFractionLeft = 1 - degInNak / nakSpan;

  // Vimshottari Dasa Balance at birth
  const dasaEntry = VIMSHOTTARI[nakIdx % 9];
  const dasaBalanceYears = dasaEntry.years * nakFractionLeft;
  const dasaBalance = `${dasaEntry.lord} Dasa: ${formatDasaBalance(dasaBalanceYears)}`;

  // Ganam & Nadi
  const meta = NAKSHATRA_META[nakIdx] || { ganam: 'Deva', nadi: 'Adi Nadi' };
  const ganam = `${meta.ganam} / ${meta.nadi}`;

  // Simple classical Dosham detection (Sevvai / Manglik & Rahu-Ketu)
  const marsIdx = Math.floor(sidereal.Mar / 30);
  const rahuIdx = Math.floor(sidereal.Rah / 30);
  const marsFromLag = ((marsIdx - lagIdx + 12) % 12) + 1;
  const marsFromMoon = ((marsIdx - rasiIdx + 12) % 12) + 1;
  const rahuFromLag = ((rahuIdx - lagIdx + 12) % 12) + 1;
  const manglikHouses = new Set([1, 2, 4, 7, 8, 12]);
  const isManglikLag = manglikHouses.has(marsFromLag);
  const isManglikMoon = manglikHouses.has(marsFromMoon);

  let dosham = 'No Dosham (Suddha Jathagam)';
  if (isManglikLag && isManglikMoon) {
    dosham = 'Sevvai / Manglik Dosham';
  } else if (isManglikLag || isManglikMoon) {
    dosham = 'Sevvai Dosham (Mild)';
  } else if (rahuFromLag === 1 || rahuFromLag === 2 || rahuFromLag === 7 || rahuFromLag === 8) {
    dosham = 'Rahu-Ketu Dosham';
  }

  // Build Rasi Chart (D1) & Navamsa Chart (D9)
  const rasiChart = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, []]));
  const navamsaChart = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, []]));

  const order = ['Lag', 'Sun', 'Moo', 'Mar', 'Mer', 'Jup', 'Ven', 'Sat', 'Rah', 'Ket'];
  for (const key of order) {
    const d1Sign = Math.floor(sidereal[key] / 30) % 12;
    const d9Sign = getNavamsaSignIndex(sidereal[key]);
    rasiChart[d1Sign].push(key);
    navamsaChart[d9Sign].push(key);
  }

  return {
    ok: true,
    rasi: RASI_OPTIONS[rasiIdx],
    rasiIdx,
    lagnam: RASI_OPTIONS[lagIdx],
    lagIdx,
    nakshatra: NAKSHATRA_OPTIONS[nakIdx],
    nakIdx,
    padam: String(padam),
    dasaBalance,
    ganam,
    dosham,
    rasiChart,
    navamsaChart,
    meta: {
      ayanamsa: Number(ayanamsa.toFixed(2)),
      moonDeg: Number(sidereal.Moo.toFixed(2)),
      sunDeg: Number(sidereal.Sun.toFixed(2)),
      lagDeg: Number(sidereal.Lag.toFixed(2)),
      locationUsed: usedCityLabel,
      matchedExact: Boolean(matchedCity || Number.isFinite(Number(lat))),
      lat: useLat,
      lon: useLon,
      tz: useTz,
    },
  };
}
