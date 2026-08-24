/**
 * Nager.Date Holiday API Service
 * Official API Endpoint: GET https://date.nager.at/api/v4/Holidays/{CountryCode}/{Year}
 */

// In-memory cache for API requests during session
const holidayCache = new Map();

// Country presentation metadata (flags and localized names)
export const COUNTRY_METADATA = {
  US: { name: 'United States', flag: '🇺🇸', nativeName: 'United States' },
  GB: { name: 'United Kingdom', flag: '🇬🇧', nativeName: 'Great Britain' },
  CA: { name: 'Canada', flag: '🇨🇦', nativeName: 'Canada' },
  DE: { name: 'Germany', flag: '🇩🇪', nativeName: 'Deutschland' },
  FR: { name: 'France', flag: '🇫🇷', nativeName: 'France' },
  JP: { name: 'Japan', flag: '🇯🇵', nativeName: '日本' },
  AU: { name: 'Australia', flag: '🇦🇺', nativeName: 'Australia' },
  SG: { name: 'Singapore', flag: '🇸🇬', nativeName: 'Singapore' },
  IN: { name: 'India', flag: '🇮🇳', nativeName: 'भारत' },
  BR: { name: 'Brazil', flag: '🇧🇷', nativeName: 'Brasil' },
  MX: { name: 'Mexico', flag: '🇲🇽', nativeName: 'México' },
  ES: { name: 'Spain', flag: '🇪🇸', nativeName: 'España' },
  IT: { name: 'Italy', flag: '🇮🇹', nativeName: 'Italia' },
  NL: { name: 'Netherlands', flag: '🇳🇱', nativeName: 'Nederland' },
  CH: { name: 'Switzerland', flag: '🇨🇭', nativeName: 'Schweiz' },
  NZ: { name: 'New Zealand', flag: '🇳🇿', nativeName: 'Aotearoa' },
  IE: { name: 'Ireland', flag: '🇮🇪', nativeName: 'Éire' },
};

export function getCountryFlag(countryCode) {
  if (!countryCode) return '🌐';
  const code = countryCode.toUpperCase();
  if (COUNTRY_METADATA[code]?.flag) {
    return COUNTRY_METADATA[code].flag;
  }
  try {
    const codePoints = code
      .split('')
      .map(char => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  } catch {
    return '🌐';
  }
}

export function getCountryDisplayName(countryCode) {
  if (!countryCode) return 'United States';
  const code = countryCode.toUpperCase();
  return COUNTRY_METADATA[code]?.name || code;
}

// Fallback seed holidays for offline/rate-limit reliability
const FALLBACK_HOLIDAYS_MAP = {
  GB_2026: [
    { date: "2026-01-01", localName: "New Year's Day", name: "New Year's Day", countryCode: "GB", fixed: false, global: true, types: ["Public"] },
    { date: "2026-04-03", localName: "Good Friday", name: "Good Friday", countryCode: "GB", fixed: false, global: true, types: ["Public"] },
    { date: "2026-04-06", localName: "Easter Monday", name: "Easter Monday", countryCode: "GB", fixed: false, global: true, types: ["Public"] },
    { date: "2026-05-04", localName: "Early May Bank Holiday", name: "Early May Bank Holiday", countryCode: "GB", fixed: false, global: true, types: ["Public"] },
    { date: "2026-05-25", localName: "Spring Bank Holiday", name: "Spring Bank Holiday", countryCode: "GB", fixed: false, global: true, types: ["Public"] },
    { date: "2026-08-31", localName: "Summer Bank Holiday", name: "Summer Bank Holiday", countryCode: "GB", fixed: false, global: true, types: ["Public"] },
    { date: "2026-12-25", localName: "Christmas Day", name: "Christmas Day", countryCode: "GB", fixed: false, global: true, types: ["Public"] },
    { date: "2026-12-28", localName: "Boxing Day (substitute)", name: "Boxing Day (substitute)", countryCode: "GB", fixed: false, global: true, types: ["Public"] }
  ],
  US_2026: [
    { date: "2026-01-01", localName: "New Year's Day", name: "New Year's Day", countryCode: "US", fixed: true, global: true, types: ["Public"] },
    { date: "2026-01-19", localName: "Martin Luther King, Jr. Day", name: "Martin Luther King, Jr. Day", countryCode: "US", fixed: false, global: true, types: ["Public"] },
    { date: "2026-02-16", localName: "Presidents' Day", name: "Presidents' Day", countryCode: "US", fixed: false, global: true, types: ["Public"] },
    { date: "2026-05-25", localName: "Memorial Day", name: "Memorial Day", countryCode: "US", fixed: false, global: true, types: ["Public"] },
    { date: "2026-06-19", localName: "Juneteenth National Independence Day", name: "Juneteenth National Independence Day", countryCode: "US", fixed: true, global: true, types: ["Public"] },
    { date: "2026-07-04", localName: "Independence Day", name: "Independence Day", countryCode: "US", fixed: true, global: true, types: ["Public"] },
    { date: "2026-09-07", localName: "Labor Day", name: "Labor Day", countryCode: "US", fixed: false, global: true, types: ["Public"] },
    { date: "2026-10-12", localName: "Columbus Day", name: "Columbus Day", countryCode: "US", fixed: false, global: true, types: ["Public"] },
    { date: "2026-11-11", localName: "Veterans Day", name: "Veterans Day", countryCode: "US", fixed: true, global: true, types: ["Public"] },
    { date: "2026-11-26", localName: "Thanksgiving Day", name: "Thanksgiving Day", countryCode: "US", fixed: false, global: true, types: ["Public"] },
    { date: "2026-12-25", localName: "Christmas Day", name: "Christmas Day", countryCode: "US", fixed: true, global: true, types: ["Public"] }
  ],
  JP_2026: [
    { date: "2026-01-01", localName: "元日", name: "New Year's Day", countryCode: "JP", fixed: true, global: true, types: ["Public"] },
    { date: "2026-01-12", localName: "成人の日", name: "Coming of Age Day", countryCode: "JP", fixed: false, global: true, types: ["Public"] },
    { date: "2026-02-11", localName: "建国記念の日", name: "National Foundation Day", countryCode: "JP", fixed: true, global: true, types: ["Public"] },
    { date: "2026-02-23", localName: "天皇誕生日", name: "The Emperor's Birthday", countryCode: "JP", fixed: true, global: true, types: ["Public"] },
    { date: "2026-03-20", localName: "春分の日", name: "Vernal Equinox Day", countryCode: "JP", fixed: false, global: true, types: ["Public"] },
    { date: "2026-04-29", localName: "昭和の日", name: "Shōwa Day", countryCode: "JP", fixed: true, global: true, types: ["Public"] },
    { date: "2026-05-03", localName: "憲法記念日", name: "Constitution Memorial Day", countryCode: "JP", fixed: true, global: true, types: ["Public"] },
    { date: "2026-05-04", localName: "みどりの日", name: "Greenery Day", countryCode: "JP", fixed: true, global: true, types: ["Public"] },
    { date: "2026-05-05", localName: "こどもの日", name: "Children's Day", countryCode: "JP", fixed: true, global: true, types: ["Public"] },
    { date: "2026-07-20", localName: "海の日", name: "Marine Day", countryCode: "JP", fixed: false, global: true, types: ["Public"] },
    { date: "2026-08-11", localName: "山の日", name: "Mountain Day", countryCode: "JP", fixed: true, global: true, types: ["Public"] },
    { date: "2026-09-21", localName: "敬老の日", name: "Respect for the Aged Day", countryCode: "JP", fixed: false, global: true, types: ["Public"] },
    { date: "2026-09-23", localName: "秋分の日", name: "Autumnal Equinox Day", countryCode: "JP", fixed: false, global: true, types: ["Public"] },
    { date: "2026-10-12", localName: "スポーツの日", name: "Sports Day", countryCode: "JP", fixed: false, global: true, types: ["Public"] },
    { date: "2026-11-03", localName: "文化の日", name: "Culture Day", countryCode: "JP", fixed: true, global: true, types: ["Public"] },
    { date: "2026-11-23", localName: "勤労感謝の日", name: "Labor Thanksgiving Day", countryCode: "JP", fixed: true, global: true, types: ["Public"] }
  ],
  IN_2026: [
    { date: "2026-01-26", localName: "गणतंत्र दिवस", name: "Republic Day", countryCode: "IN", fixed: true, global: true, types: ["Public"] },
    { date: "2026-03-04", localName: "होली", name: "Holi", countryCode: "IN", fixed: false, global: true, types: ["Public"] },
    { date: "2026-04-03", localName: "गुड फ्राइडे", name: "Good Friday", countryCode: "IN", fixed: false, global: true, types: ["Public"] },
    { date: "2026-08-15", localName: "स्वतंत्रता दिवस", name: "Independence Day", countryCode: "IN", fixed: true, global: true, types: ["Public"] },
    { date: "2026-10-02", localName: "गांधी जयंती", name: "Mahatma Gandhi Jayanti", countryCode: "IN", fixed: true, global: true, types: ["Public"] },
    { date: "2026-10-20", localName: "दशहरा", name: "Dussehra", countryCode: "IN", fixed: false, global: true, types: ["Public"] },
    { date: "2026-11-08", localName: "दिवाली", name: "Diwali", countryCode: "IN", fixed: false, global: true, types: ["Public"] },
    { date: "2026-12-25", localName: "क्रिसमस", name: "Christmas Day", countryCode: "IN", fixed: true, global: true, types: ["Public"] }
  ]
};

/**
 * Fetch Public Holidays from Nager.Date API
 * @param {string} countryCode ISO 3166-1 alpha-2 code (e.g. "US", "GB", "JP")
 * @param {number} year Calendar year (e.g. 2026)
 */
export async function fetchNagerHolidays(countryCode, year) {
  const normalizedCountry = (countryCode || 'US').trim().toUpperCase();
  const validYear = year || 2026;
  const cacheKey = `${normalizedCountry}_${validYear}`;

  if (holidayCache.has(cacheKey)) {
    return holidayCache.get(cacheKey);
  }

  const endpoint = `https://date.nager.at/api/v4/Holidays/${normalizedCountry}/${validYear}`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });
  } catch (netErr) {
    if (FALLBACK_HOLIDAYS_MAP[cacheKey]) {
      const fallback = FALLBACK_HOLIDAYS_MAP[cacheKey];
      holidayCache.set(cacheKey, fallback);
      return fallback;
    }
    throw new Error(`Unable to connect to holiday service. Please check your network and try again.`);
  }

  // Handle HTTP status codes
  if (!response.ok) {
    if (response.status === 404) {
      if (FALLBACK_HOLIDAYS_MAP[cacheKey]) {
        const fallback = FALLBACK_HOLIDAYS_MAP[cacheKey];
        holidayCache.set(cacheKey, fallback);
        return fallback;
      }
      throw new Error(`No holiday records found for ${getCountryDisplayName(normalizedCountry)} in ${validYear}.`);
    }
    if (response.status === 429) {
      throw new Error(`Holiday service rate limit reached. Please try again shortly.`);
    }
    throw new Error(`Unable to load holiday data (Status ${response.status}). Please try again.`);
  }

  // Safely parse JSON response
  let data;
  try {
    const text = await response.text();
    if (!text || !text.trim()) {
      throw new Error('Empty response');
    }
    data = JSON.parse(text);
  } catch (parseErr) {
    if (FALLBACK_HOLIDAYS_MAP[cacheKey]) {
      const fallback = FALLBACK_HOLIDAYS_MAP[cacheKey];
      holidayCache.set(cacheKey, fallback);
      return fallback;
    }
    throw new Error(`Unable to load holiday data. Please try again.`);
  }

  if (!Array.isArray(data)) {
    throw new Error(`Unable to parse holiday records. Please try again.`);
  }

  const normalizedData = data.map((item) => ({
    date: item.date,
    localName: item.localName || item.name,
    name: item.name,
    countryCode: item.countryCode || normalizedCountry,
    fixed: Boolean(item.fixed),
    global: item.global !== undefined ? item.global : true,
    counties: item.counties || null,
    launchYear: item.launchYear || null,
    types: item.types || item.holidayTypes || ['Public'],
    nationalHoliday: item.nationalHoliday !== undefined ? item.nationalHoliday : true,
  }));

  holidayCache.set(cacheKey, normalizedData);
  return normalizedData;
}
