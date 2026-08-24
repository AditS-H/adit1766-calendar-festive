/**
 * HyperDart Natural Language Holiday Query Parser
 * Parses natural language holiday queries received via searchData prop.
 */

const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december'
];

const MONTH_ABBRS = [
  'jan', 'feb', 'mar', 'apr', 'may', 'jun',
  'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
];

const COUNTRY_KEYWORDS = {
  'uk': { code: 'GB', name: 'United Kingdom' },
  'united kingdom': { code: 'GB', name: 'United Kingdom' },
  'britain': { code: 'GB', name: 'United Kingdom' },
  'england': { code: 'GB', name: 'United Kingdom' },
  'scotland': { code: 'GB', name: 'United Kingdom' },
  'wales': { code: 'GB', name: 'United Kingdom' },
  'us': { code: 'US', name: 'United States' },
  'usa': { code: 'US', name: 'United States' },
  'united states': { code: 'US', name: 'United States' },
  'america': { code: 'US', name: 'United States' },
  'japan': { code: 'JP', name: 'Japan' },
  'tokyo': { code: 'JP', name: 'Japan' },
  'india': { code: 'IN', name: 'India' },
  'canada': { code: 'CA', name: 'Canada' },
  'germany': { code: 'DE', name: 'Germany' },
  'france': { code: 'FR', name: 'France' },
  'australia': { code: 'AU', name: 'Australia' },
  'singapore': { code: 'SG', name: 'Singapore' },
  'brazil': { code: 'BR', name: 'Brazil' },
  'mexico': { code: 'MX', name: 'Mexico' },
  'spain': { code: 'ES', name: 'Spain' },
  'italy': { code: 'IT', name: 'Italy' },
  'netherlands': { code: 'NL', name: 'Netherlands' },
  'switzerland': { code: 'CH', name: 'Switzerland' },
  'new zealand': { code: 'NZ', name: 'New Zealand' },
  'ireland': { code: 'IE', name: 'Ireland' },
};

export function parseHolidayQuery(searchData = {}) {
  const rawQuery = searchData?.query || searchData?.queryTerm || '';
  const queryLower = (typeof rawQuery === 'string' ? rawQuery : '').toLowerCase().trim();

  // 1. Resolve Country Code & Country Name
  let countryCode = 'US';
  let countryName = 'United States';

  // Check query keywords first if explicitly specified in query
  for (const [key, val] of Object.entries(COUNTRY_KEYWORDS)) {
    const regex = new RegExp(`\\b${key}\\b`, 'i');
    if (regex.test(queryLower)) {
      countryCode = val.code;
      countryName = val.name;
      break;
    }
  }

  // If not found in query text, check HyperDart NER entity in searchData
  if (countryCode === 'US' && !queryLower.includes('us') && !queryLower.includes('usa') && !queryLower.includes('america')) {
    if (searchData?.entities && searchData.entities.length > 0) {
      const primaryEntity = searchData.entities[0];
      const geo = primaryEntity?.entityInfo?.geo;
      if (geo?.countryCode) {
        countryCode = geo.countryCode.toUpperCase();
      }
      if (geo?.country || primaryEntity?.entityInfo?.hdLabel) {
        countryName = geo?.country || primaryEntity.entityInfo?.hdLabel || countryName;
      }
    } else if (searchData?.userLocation?.position?.countryCode) {
      countryCode = searchData.userLocation.position.countryCode.toUpperCase();
      countryName = searchData.userLocation.position.country || countryName;
    }
  }

  // Base reference date
  const refDate = searchData?.time ? new Date(searchData.time) : new Date();
  const currentRefYear = isNaN(refDate.getFullYear()) ? 2026 : refDate.getFullYear();
  const currentRefMonth = isNaN(refDate.getMonth()) ? 7 : refDate.getMonth(); // 0-indexed

  // 2. Parse Year
  let year = currentRefYear;
  let isRelativeYear = false;

  const yearMatch = queryLower.match(/\b(19\d{2}|20\d{2}|2100)\b/);
  if (yearMatch) {
    year = parseInt(yearMatch[1], 10);
  } else if (queryLower.includes('next year')) {
    year = currentRefYear + 1;
    isRelativeYear = true;
  } else if (queryLower.includes('last year') || queryLower.includes('previous year')) {
    year = currentRefYear - 1;
    isRelativeYear = true;
  } else if (queryLower.includes('this year')) {
    year = currentRefYear;
    isRelativeYear = true;
  }

  // 3. Parse Month
  let month = null; // 1 to 12
  let isRelativeMonth = false;

  if (queryLower.includes('next month')) {
    const nextM = currentRefMonth + 1;
    if (nextM > 11) {
      month = 1;
      if (!yearMatch && !isRelativeYear) year += 1;
    } else {
      month = nextM + 1; // 1-indexed
    }
    isRelativeMonth = true;
  } else if (queryLower.includes('this month') || queryLower.includes('current month')) {
    month = currentRefMonth + 1;
    isRelativeMonth = true;
  } else {
    for (let i = 0; i < MONTH_NAMES.length; i++) {
      const full = MONTH_NAMES[i];
      const abbr = MONTH_ABBRS[i];
      const regex = new RegExp(`\\b(${full}|${abbr})\\b`, 'i');
      if (regex.test(queryLower)) {
        month = i + 1; // 1-indexed
        break;
      }
    }
  }

  // 4. Parse Exact Date & Day
  let day = null;

  const isoDateMatch = queryLower.match(/\b\d{4}-(\d{2})-(\d{2})\b/);
  if (isoDateMatch) {
    month = parseInt(isoDateMatch[1], 10);
    day = parseInt(isoDateMatch[2], 10);
  }

  if (day === null && month !== null) {
    const monthName = MONTH_NAMES[month - 1];
    const monthAbbr = MONTH_ABBRS[month - 1];

    const monthDayRegex = new RegExp(`(?:${monthName}|${monthAbbr})\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b`, 'i');
    const matchMD = queryLower.match(monthDayRegex);
    if (matchMD) {
      const parsedDay = parseInt(matchMD[1], 10);
      if (parsedDay >= 1 && parsedDay <= 31) {
        day = parsedDay;
      }
    }

    if (day === null) {
      const dayMonthRegex = new RegExp(`(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(?:${monthName}|${monthAbbr})\\b`, 'i');
      const matchDM = queryLower.match(dayMonthRegex);
      if (matchDM) {
        const parsedDay = parseInt(matchDM[1], 10);
        if (parsedDay >= 1 && parsedDay <= 31) {
          day = parsedDay;
        }
      }
    }
  }

  // 5. Determine Intent ('exact_date' | 'month' | 'year')
  let intent = 'year';
  let targetDateStr = null;

  if (day !== null && month !== null) {
    intent = 'exact_date';
    const mm = month.toString().padStart(2, '0');
    const dd = day.toString().padStart(2, '0');
    targetDateStr = `${year}-${mm}-${dd}`;
  } else if (month !== null) {
    intent = 'month';
  } else {
    intent = 'year';
  }

  return {
    rawQuery,
    countryCode,
    countryName,
    year,
    month,
    day,
    targetDateStr,
    intent,
    isRelativeYear,
    isRelativeMonth
  };
}
