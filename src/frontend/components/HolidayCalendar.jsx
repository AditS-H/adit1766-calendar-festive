/**
 * HyperDart Celestial Holiday Calendar Component & Query Suite
 * -----------------------------------------------------------
 * Fully responsive in both Mainline (~720px) and Sidebar (~340px-440px) formats.
 * Perfectly fitted 7-column calendar matrix (Mon-Sun), natural language search bar,
 * black & white (dark/light) theme engine, and high-visibility SVG iconography.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { parseHolidayQuery } from '../utils/queryParser';
import {
  fetchNagerHolidays,
  getCountryFlag,
  getCountryDisplayName,
  COUNTRY_METADATA
} from '../services/nagerDateApi';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  XCircle,
  Info,
  Sparkles,
  CalendarCheck,
  Compass,
  PartyPopper,
  Flame,
  SunMedium,
  Copy,
  Check,
  Palmtree,
  Star,
  MapPin,
  Clock3,
  ImageIcon,
  Search,
  Moon,
  Sun,
  Maximize2,
  Sidebar as SidebarIcon,
  Code2
} from './Icons';

const SEASON_IMAGES = {
  spring: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=800&q=80',
  summer: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=800&q=80',
  autumn: 'https://images.unsplash.com/photo-1507371341162-763b5e419408?auto=format&fit=crop&w=800&q=80',
  winter: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=800&q=80'
};

const MONTH_BACKDROPS = [
  'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&w=1200&q=80', // 0: Jan
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80', // 1: Feb
  'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=1200&q=80', // 2: Mar
  'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80', // 3: Apr
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80', // 4: May
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80', // 5: Jun
  'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80', // 6: Jul
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80', // 7: Aug
  'https://images.unsplash.com/photo-1507371341162-763b5e419408?auto=format&fit=crop&w=1200&q=80', // 8: Sep
  'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80', // 9: Oct
  'https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=1200&q=80', // 10: Nov
  'https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=1200&q=80'  // 11: Dec
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const SEASONS = [
  { id: 'q1', label: 'Q1 • New Year & Spring Solstice', months: [0, 1, 2], icon: SunMedium },
  { id: 'q2', label: 'Q2 • Spring Bloom & Midyear', months: [3, 4, 5], icon: Palmtree },
  { id: 'q3', label: 'Q3 • Summer Sun & Harvest', months: [6, 7, 8], icon: Flame },
  { id: 'q4', label: 'Q4 • Autumn & Festive Holidays', months: [9, 10, 11], icon: Star },
];

const SAMPLE_QUERIES = [
  { label: '🇬🇧 UK Dec 25', query: 'Is December 25 a holiday in UK 2026' },
  { label: '🇺🇸 US July 4', query: 'Is July 4 a holiday in USA 2026' },
  { label: '🇯🇵 Japan July', query: 'Holidays in Japan July 2026' },
  { label: '🇮🇳 India 2026', query: 'Public holidays in India 2026' },
  { label: '🇩🇪 Germany 2026', query: 'Public holidays in Germany 2026' },
  { label: '🇨🇦 Canada Aug', query: 'Show holidays in Canada August' }
];

export function HolidayCalendar({
  searchData: initialSearchData,
  format: initialFormat = 'mainline',
  theme: initialTheme = 'light',
  className = '',
  onLoaded
}) {
  // Current Search Data payload
  const [currentSearchData, setCurrentSearchData] = useState(() => {
    return initialSearchData || { query: 'Is December 25 a holiday in UK 2026' };
  });

  useEffect(() => {
    if (initialSearchData) {
      setCurrentSearchData(initialSearchData);
    }
  }, [initialSearchData]);

  // UI Theme & Format states
  const [currentFormat, setCurrentFormat] = useState(initialFormat || 'mainline');
  const [currentTheme, setCurrentTheme] = useState(initialTheme || 'light');

  useEffect(() => {
    if (initialTheme) {
      setCurrentTheme(initialTheme);
    }
  }, [initialTheme]);

  useEffect(() => {
    if (initialFormat) {
      setCurrentFormat(initialFormat);
    }
  }, [initialFormat]);

  // Search input & controls states
  const [customQueryInput, setCustomQueryInput] = useState('');
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);
  const [showJsonInspector, setShowJsonInspector] = useState(false);
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  // Parse natural-language query
  const parsedQuery = useMemo(() => {
    return parseHolidayQuery(currentSearchData);
  }, [currentSearchData]);

  // Country, Year, Month states
  const [selectedCountryCode, setSelectedCountryCode] = useState(parsedQuery.countryCode || 'US');
  const [activeYear, setActiveYear] = useState(parsedQuery.year || 2026);
  const [activeMonthIndex, setActiveMonthIndex] = useState(
    parsedQuery.month ? parsedQuery.month - 1 : (new Date().getMonth())
  );
  const [selectedHoliday, setSelectedHoliday] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [copiedKey, setCopiedKey] = useState(null);

  // Holidays data state
  const [holidays, setHolidays] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [monthChangeKey, setMonthChangeKey] = useState(0);

  // Sync state on query change
  useEffect(() => {
    if (parsedQuery.countryCode) {
      setSelectedCountryCode(parsedQuery.countryCode);
    }
    setActiveYear(parsedQuery.year || 2026);
    if (parsedQuery.month) {
      setActiveMonthIndex(parsedQuery.month - 1);
    } else {
      setActiveMonthIndex(new Date().getMonth());
    }
  }, [parsedQuery]);

  // Fetch holidays from API
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setFetchError(null);

    fetchNagerHolidays(selectedCountryCode, activeYear)
      .then((data) => {
        if (isMounted) {
          setHolidays(data || []);
          setFetchError(null);
          setIsLoading(false);
          if (onLoaded) onLoaded();
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error('Error fetching holidays from Nager.Date', err);
          setFetchError(err?.message || 'Unable to load holiday data. Please try again.');
          setIsLoading(false);
          if (onLoaded) onLoaded();
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedCountryCode, activeYear, onLoaded]);

  // Query Submit Handler
  const handleQuerySubmit = (queryText) => {
    const q = (queryText || customQueryInput).trim();
    if (!q) return;

    const qLower = q.toLowerCase();
    let countryCode = 'US';
    let countryName = 'United States';

    if (qLower.includes('uk') || qLower.includes('united kingdom') || qLower.includes('britain') || qLower.includes('england') || qLower.includes('scotland')) {
      countryCode = 'GB';
      countryName = 'United Kingdom';
    } else if (qLower.includes('japan') || qLower.includes('tokyo') || qLower.includes('jp')) {
      countryCode = 'JP';
      countryName = 'Japan';
    } else if (qLower.includes('canada') || qLower.includes('ca')) {
      countryCode = 'CA';
      countryName = 'Canada';
    } else if (qLower.includes('india') || qLower.includes('in')) {
      countryCode = 'IN';
      countryName = 'India';
    } else if (qLower.includes('germany') || qLower.includes('de')) {
      countryCode = 'DE';
      countryName = 'Germany';
    } else if (qLower.includes('france') || qLower.includes('fr')) {
      countryCode = 'FR';
      countryName = 'France';
    } else if (qLower.includes('australia') || qLower.includes('au')) {
      countryCode = 'AU';
      countryName = 'Australia';
    } else if (qLower.includes('singapore') || qLower.includes('sg')) {
      countryCode = 'SG';
      countryName = 'Singapore';
    } else if (qLower.includes('brazil') || qLower.includes('br')) {
      countryCode = 'BR';
      countryName = 'Brazil';
    } else if (qLower.includes('spain') || qLower.includes('es')) {
      countryCode = 'ES';
      countryName = 'Spain';
    } else if (qLower.includes('italy') || qLower.includes('it')) {
      countryCode = 'IT';
      countryName = 'Italy';
    } else if (qLower.includes('mexico') || qLower.includes('mx')) {
      countryCode = 'MX';
      countryName = 'Mexico';
    }

    const newSearchData = {
      component: "@hyperdart/holidaycalendar",
      entities: [
        {
          word: countryName,
          collectionType: "HD_LOCATION",
          entityType: "LOCATION",
          entityInfo: {
            geo: {
              country: countryName,
              countryCode: countryCode,
            },
            hdLabel: countryName,
          }
        }
      ],
      query: q,
      queryTerm: qLower,
      componentEnabled: true,
      time: new Date().toISOString(),
    };

    setCurrentSearchData(newSearchData);
    setCustomQueryInput('');
  };

  // Exact date matching
  const exactDateResult = useMemo(() => {
    if (parsedQuery.intent !== 'exact_date' || !parsedQuery.targetDateStr) {
      return null;
    }
    const match = holidays.find(h => h.date === parsedQuery.targetDateStr);
    return {
      targetDate: parsedQuery.targetDateStr,
      isHoliday: Boolean(match),
      holiday: match || null,
    };
  }, [parsedQuery, holidays]);

  const getWeekendImpact = (dateStr) => {
    if (!dateStr) return { type: 'midweek', label: 'Mid-Week Holiday', score: 1 };
    const [y, m, d] = dateStr.split('-').map(Number);
    const dayOfWeek = new Date(y, m - 1, d).getDay();
    if (dayOfWeek === 1) return { type: 'long_weekend', label: '3-Day Weekend (Mon)', score: 3 };
    if (dayOfWeek === 5) return { type: 'long_weekend', label: '3-Day Weekend (Fri)', score: 3 };
    if (dayOfWeek === 4) return { type: 'bridge', label: 'Bridge Potential (Thu + Fri off)', score: 4 };
    if (dayOfWeek === 2) return { type: 'bridge', label: 'Bridge Potential (Mon off + Tue)', score: 4 };
    if (dayOfWeek === 0 || dayOfWeek === 6) return { type: 'weekend', label: 'Falls on Weekend', score: 0 };
    return { type: 'midweek', label: 'Mid-Week Holiday (Wed)', score: 1 };
  };

  const upcomingHoliday = useMemo(() => {
    if (!holidays || holidays.length === 0) return null;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const future = holidays.filter(h => h.date >= todayStr);
    return future.length > 0 ? future[0] : holidays[0];
  }, [holidays]);

  const totalLongWeekendsInYear = useMemo(() => {
    if (!holidays) return 0;
    return holidays.filter(h => {
      const impact = getWeekendImpact(h.date);
      return impact.type === 'long_weekend';
    }).length;
  }, [holidays]);

  const activeMonthHolidays = useMemo(() => {
    if (!holidays) return [];
    const monthPrefix = `${activeYear}-${String(activeMonthIndex + 1).padStart(2, '0')}`;
    let filtered = holidays.filter(h => h.date.startsWith(monthPrefix));

    if (activeFilter === 'national') {
      filtered = filtered.filter(h => h.nationalHoliday || h.types?.includes('Public') || h.types?.includes('National'));
    } else if (activeFilter === 'long_weekend') {
      filtered = filtered.filter(h => {
        const impact = getWeekendImpact(h.date);
        return impact.type === 'long_weekend' || impact.type === 'bridge';
      });
    }

    return filtered;
  }, [holidays, activeYear, activeMonthIndex, activeFilter]);

  // 7-Column Days matrix computation (Monday through Sunday)
  const calendarMatrix = useMemo(() => {
    const year = activeYear;
    const month = activeMonthIndex;

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    let startDay = firstDayOfMonth.getDay() - 1;
    if (startDay === -1) startDay = 6;

    const totalDays = lastDayOfMonth.getDate();
    const days = [];

    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDay - 1; i >= 0; i--) {
      const d = prevMonthLastDay - i;
      const prevM = month === 0 ? 12 : month;
      const prevY = month === 0 ? year - 1 : year;
      const dateStr = `${prevY}-${String(prevM).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({ dayNumber: d, dateStr, isCurrentMonth: false });
    }

    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const holiday = holidays?.find(h => h.date === dateStr);
      days.push({ dayNumber: d, dateStr, isCurrentMonth: true, holiday });
    }

    const remaining = (7 - (days.length % 7)) % 7;
    for (let d = 1; d <= remaining; d++) {
      const nextM = month === 11 ? 1 : month + 2;
      const nextY = month === 11 ? year + 1 : year;
      const dateStr = `${nextY}-${String(nextM).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({ dayNumber: d, dateStr, isCurrentMonth: false });
    }

    return days;
  }, [activeYear, activeMonthIndex, holidays]);

  const countryFlag = getCountryFlag(selectedCountryCode);
  const countryName = getCountryDisplayName(selectedCountryCode);
  const isSidebar = currentFormat === 'sidebar';
  const isDark = currentTheme === 'dark';

  const handlePrevMonth = () => {
    setMonthChangeKey(k => k + 1);
    if (activeMonthIndex === 0) {
      setActiveMonthIndex(11);
      setActiveYear(prev => prev - 1);
    } else {
      setActiveMonthIndex(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    setMonthChangeKey(k => k + 1);
    if (activeMonthIndex === 11) {
      setActiveMonthIndex(0);
      setActiveYear(prev => prev + 1);
    } else {
      setActiveMonthIndex(prev => prev + 1);
    }
  };

  const handleJumpToUpcoming = () => {
    if (!upcomingHoliday) return;
    const [, m] = upcomingHoliday.date.split('-').map(Number);
    setActiveMonthIndex(m - 1);
    setSelectedHoliday(upcomingHoliday);
    setMonthChangeKey(k => k + 1);
  };

  const formatFullDate = (dateStr) => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDaysUntil = (dateStr) => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const target = new Date(y, m - 1, d);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 0) return `${Math.abs(diffDays)}d ago`;
    return `in ${diffDays} days`;
  };

  const handleCopyDetails = (holiday) => {
    const text = `🎉 ${holiday.name} (${holiday.localName || ''})\n📅 ${formatFullDate(holiday.date)} • ${countryName}\n📍 Official Holiday Status: ${holiday.types?.join(', ') || 'Public Holiday'}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
    }
    setCopiedKey(holiday.date);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const currentSeason = SEASONS.find(s => s.months.includes(activeMonthIndex)) || SEASONS[0];
  const SeasonIcon = currentSeason.icon;

  // Theme Design Tokens
  const themeStyles = {
    cardBg: isDark ? '#121824' : '#FCFBF9',
    headerBg: isDark ? 'rgba(22, 31, 46, 0.96)' : 'rgba(248, 244, 236, 0.96)',
    topBarBg: isDark ? 'rgba(17, 23, 34, 0.98)' : 'rgba(250, 247, 242, 0.98)',
    border: isDark ? '#222E42' : '#E7DFD4',
    borderLight: isDark ? '#1E293B' : '#EAE3D8',
    textMain: isDark ? '#F3F0E6' : '#2C241B',
    textMuted: isDark ? '#9AA5B8' : '#7A6E5F',
    textDim: isDark ? '#6B7A90' : '#A09485',
    subCardBg: isDark ? '#161F2E' : '#F6F1E7',
    subCardBorder: isDark ? '#233148' : '#E8DFD1',
    gridBg: isDark ? 'rgba(21, 29, 44, 0.95)' : 'rgba(247, 243, 235, 0.95)',
    gridBorder: isDark ? '#24334A' : '#E4DDD0',
    inputBg: isDark ? '#161F2E' : '#FAF7F2',
    inputBorder: isDark ? '#26354B' : '#DDD3C4',
    pillBg: isDark ? '#182232' : '#EFE8DD',
    pillBorder: isDark ? '#293A52' : '#DDD4C5',
    activeNavBtnBg: isDark ? '#253349' : '#FCFBF9',
    goldAccent: isDark ? '#F59E0B' : '#B45309'
  };

  return (
    <div
      id="hyperdart-holiday-calendar-component"
      className={`${isDark ? 'dark' : ''} ${className}`}
      style={{
        width: '100%',
        maxWidth: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: 'transparent',
        fontFamily: 'var(--hd-font-sans)',
        color: themeStyles.textMain,
        boxSizing: 'border-box',
        padding: '0'
      }}
    >
      {/* ============================================================= */}
      {/* 1. TOP CONTROL BAR & NATURAL LANGUAGE SEARCH ENGINE           */}
      {/* ============================================================= */}
      <div
        style={{
          width: '100%',
          maxWidth: isSidebar ? '100%' : '900px',
          backgroundColor: themeStyles.topBarBg,
          backdropFilter: 'blur(12px)',
          border: `1px solid ${themeStyles.border}`,
          borderRadius: '0.875rem',
          padding: '0.625rem 0.875rem',
          marginBottom: '0.625rem',
          boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 15px rgba(66, 32, 6, 0.04)',
          boxSizing: 'border-box'
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>

          {/* Header Row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.375rem', flexWrap: 'wrap' }}>

            {/* Brand Logo & Title */}
            <div
              onClick={() => setIsHeaderCollapsed(prev => !prev)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer' }}
              title="Click to toggle search bar"
            >
              <div style={{ position: 'relative', width: '1.85rem', height: '1.85rem', flexShrink: 0 }}>
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '0.5rem',
                    background: 'linear-gradient(135deg, #B45309, #D97706, #F59E0B)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF'
                  }}
                >
                  <Compass size={14} style={{ color: '#FFFFFF' }} />
                </div>
                <div
                  style={{
                    position: 'absolute',
                    bottom: '-1px',
                    right: '-1px',
                    width: '6px',
                    height: '6px',
                    backgroundColor: '#059669',
                    border: `1.5px solid ${themeStyles.cardBg}`,
                    borderRadius: '9999px'
                  }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <span className="font-serif" style={{ fontSize: '0.825rem', fontWeight: 800, color: themeStyles.textMain }}>
                    @hyperdart/holidaycalendar
                  </span>
                  <span
                    className="font-mono"
                    style={{
                      padding: '0.05rem 0.3rem',
                      borderRadius: '9999px',
                      fontSize: '8.5px',
                      fontWeight: 700,
                      backgroundColor: isDark ? '#1E293B' : '#EFE8DC',
                      color: isDark ? '#F5C77E' : '#92400E',
                      border: `1px solid ${themeStyles.border}`
                    }}
                  >
                    v1.0.0
                  </span>
                </div>
                {!isHeaderCollapsed && (
                  <p style={{ fontSize: '9.5px', color: themeStyles.textMuted, margin: 0, fontWeight: 500 }}>
                    Nager.Date API v4 • Natural Language Query Engine
                  </p>
                )}
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexWrap: 'nowrap' }}>

              {/* Format Switcher */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: isDark ? '#182130' : '#EFE9DF',
                  padding: '2px',
                  borderRadius: '0.5rem',
                  border: `1px solid ${themeStyles.border}`
                }}
              >
                <button
                  onClick={() => setCurrentFormat('mainline')}
                  title="Mainline Format"
                  style={{
                    padding: '0.15rem 0.4rem',
                    borderRadius: '0.4rem',
                    fontSize: '9.5px',
                    fontWeight: currentFormat === 'mainline' ? 700 : 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px',
                    backgroundColor: currentFormat === 'mainline' ? themeStyles.activeNavBtnBg : 'transparent',
                    color: currentFormat === 'mainline' ? (isDark ? '#FFFFFF' : '#2C241B') : themeStyles.textMuted,
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <Maximize2 size={11} />
                  <span>Main</span>
                </button>

                <button
                  onClick={() => setCurrentFormat('sidebar')}
                  title="Sidebar Format"
                  style={{
                    padding: '0.15rem 0.4rem',
                    borderRadius: '0.4rem',
                    fontSize: '9.5px',
                    fontWeight: currentFormat === 'sidebar' ? 700 : 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px',
                    backgroundColor: currentFormat === 'sidebar' ? themeStyles.activeNavBtnBg : 'transparent',
                    color: currentFormat === 'sidebar' ? (isDark ? '#FFFFFF' : '#2C241B') : themeStyles.textMuted,
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <SidebarIcon size={11} />
                  <span>Side</span>
                </button>
              </div>

              {/* Theme Toggle Button (Black / White) */}
              <button
                onClick={() => setCurrentTheme(prev => prev === 'dark' ? 'light' : 'dark')}
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                style={{
                  padding: '0.3rem 0.4rem',
                  borderRadius: '0.5rem',
                  border: `1px solid ${themeStyles.border}`,
                  color: isDark ? '#F59E0B' : '#655848',
                  backgroundColor: isDark ? '#1C273A' : '#FAF7F2',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {isDark ? (
                  <Sun size={14} style={{ color: '#F59E0B' }} />
                ) : (
                  <Moon size={14} style={{ color: '#554737' }} />
                )}
              </button>

              {/* JSON Props Inspector Button */}
              <button
                onClick={() => setShowJsonInspector(prev => !prev)}
                title="Inspect searchData JSON Payload"
                style={{
                  padding: '0.3rem 0.4rem',
                  borderRadius: '0.5rem',
                  border: `1px solid ${showJsonInspector ? '#D97706' : themeStyles.border}`,
                  backgroundColor: showJsonInspector ? (isDark ? 'rgba(217, 119, 6, 0.2)' : '#FEF3C7') : (isDark ? '#1C273A' : '#FAF7F2'),
                  color: showJsonInspector ? '#D97706' : themeStyles.textMuted,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Code2 size={14} />
              </button>

              {/* Collapse/Expand Toggle Button */}
              <button
                onClick={() => setIsHeaderCollapsed(prev => !prev)}
                title={isHeaderCollapsed ? "Expand Search Bar" : "Hide Search Bar"}
                style={{
                  padding: '0.25rem 0.4rem',
                  borderRadius: '0.5rem',
                  backgroundColor: isDark ? '#1E293B' : '#EFE8DC',
                  border: `1px solid ${themeStyles.border}`,
                  color: isDark ? '#F5C77E' : '#92400E',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px',
                  fontSize: '9.5px',
                  fontWeight: 600
                }}
              >
                {isHeaderCollapsed ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
                <span>{isHeaderCollapsed ? 'Search' : 'Hide'}</span>
              </button>

            </div>
          </div>

          {/* Search Input Form & Query Presets */}
          {!isHeaderCollapsed && (
            <div style={{ paddingTop: '0.35rem', borderTop: `1px solid ${themeStyles.borderLight}`, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleQuerySubmit();
                }}
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
                  <Search
                    size={13}
                    style={{
                      position: 'absolute',
                      left: '0.65rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: themeStyles.textDim
                    }}
                  />
                  <input
                    type="text"
                    value={customQueryInput}
                    onChange={(e) => setCustomQueryInput(e.target.value)}
                    placeholder={`e.g. "Holidays in Japan July 2026", "Is Dec 25 a holiday in UK"...`}
                    style={{
                      width: '100%',
                      paddingLeft: '2rem',
                      paddingRight: '0.65rem',
                      paddingTop: '0.4rem',
                      paddingBottom: '0.4rem',
                      borderRadius: '0.5rem',
                      border: `1px solid ${themeStyles.inputBorder}`,
                      backgroundColor: themeStyles.inputBg,
                      color: themeStyles.textMain,
                      fontSize: '0.725rem',
                      fontWeight: 500,
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <button
                  type="submit"
                  className="font-serif"
                  style={{
                    padding: '0.4rem 0.75rem',
                    borderRadius: '0.5rem',
                    backgroundColor: '#B45309',
                    color: '#FFFFFF',
                    fontSize: '0.725rem',
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 2px 6px rgba(180, 83, 9, 0.25)',
                    flexShrink: 0
                  }}
                >
                  Consult
                </button>
              </form>

              {/* Sample Presets */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', overflowX: 'auto', paddingBottom: '2px' }}>
                <span style={{ fontSize: '9.5px', fontWeight: 600, color: themeStyles.textDim, whiteSpace: 'nowrap' }}>
                  Presets:
                </span>
                {SAMPLE_QUERIES.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuerySubmit(item.query)}
                    style={{
                      padding: '0.1rem 0.4rem',
                      borderRadius: '9999px',
                      fontSize: '9.5px',
                      fontWeight: 600,
                      backgroundColor: isDark ? '#1C273A' : '#EFE8DD',
                      color: isDark ? '#D1DBEA' : '#6A5C4C',
                      border: `1px solid ${themeStyles.border}`,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      flexShrink: 0
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Query Status Pill */}
      <div style={{ marginBottom: '0.5rem', textAlign: 'center', maxWidth: '100%', overflow: 'hidden' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            padding: '0.15rem 0.65rem',
            borderRadius: '9999px',
            backgroundColor: themeStyles.pillBg,
            border: `1px solid ${themeStyles.pillBorder}`,
            fontSize: '0.7rem',
            color: themeStyles.textMuted,
            maxWidth: '100%',
            boxSizing: 'border-box'
          }}
        >
          <span style={{ fontWeight: 600, color: themeStyles.textDim, flexShrink: 0 }}>searchData.query:</span>
          <span className="font-mono" style={{ fontWeight: 700, color: themeStyles.textMain, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            "{currentSearchData?.query || 'Holidays'}"
          </span>
        </div>
      </div>

      {/* ============================================================= */}
      {/* 2. MAIN HOLIDAY CALENDAR COMPONENT CONTAINER                  */}
      {/* ============================================================= */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: isSidebar ? '100%' : '900px',
          borderRadius: '0.875rem',
          backgroundColor: themeStyles.cardBg,
          border: `1px solid ${themeStyles.border}`,
          boxShadow: isDark ? '0 20px 30px rgba(0,0,0,0.6)' : '0 20px 25px -5px rgba(66, 32, 6, 0.05)',
          overflow: 'hidden',
          color: themeStyles.textMain,
          transition: 'all 0.3s ease',
          boxSizing: 'border-box'
        }}
        className="will-animate animate-card-in"
      >
        {/* Dynamic Month Backdrop */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${MONTH_BACKDROPS[activeMonthIndex] || MONTH_BACKDROPS[0]})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: isDark ? 0.08 : 0.05,
            pointerEvents: 'none',
            filter: 'saturate(1.2)'
          }}
        />

        {/* Header: Proclamation Crest */}
        <div
          id="hd-calendar-header"
          style={{
            position: 'relative',
            padding: '0.75rem 1rem',
            borderBottom: `1px solid ${themeStyles.borderLight}`,
            backgroundColor: themeStyles.headerBg,
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            flexWrap: 'wrap',
            boxSizing: 'border-box'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
            <div
              onClick={() => setShowCountryPicker(!showCountryPicker)}
              title="Click to change country"
              style={{
                width: '2.25rem',
                height: '2.25rem',
                borderRadius: '0.75rem',
                backgroundColor: isDark ? '#1C273A' : '#F0EAE0',
                border: `1px solid ${themeStyles.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                cursor: 'pointer',
                userSelect: 'none',
                flexShrink: 0
              }}
            >
              {countryFlag}
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexWrap: 'wrap' }}>
                <h2
                  className="font-serif"
                  style={{
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    color: themeStyles.textMain,
                    margin: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {countryName}
                </h2>
                <button
                  onClick={() => setShowCountryPicker(!showCountryPicker)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '2px',
                    padding: '0.08rem 0.45rem',
                    borderRadius: '9999px',
                    fontSize: '9.5px',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontWeight: 700,
                    backgroundColor: isDark ? '#202C3F' : '#EFE8DC',
                    color: isDark ? '#F5C77E' : '#8C6B3E',
                    border: `1px solid ${themeStyles.border}`,
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >
                  <MapPin size={9} />
                  {selectedCountryCode} ▼
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '2px', fontSize: '0.7rem', color: themeStyles.textMuted, fontWeight: 500, flexWrap: 'nowrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <SeasonIcon size={12} style={{ color: isDark ? '#F59E0B' : '#D97706' }} />
                  {currentSeason.label.split('•')[1]?.trim() || 'Solstice'}
                </span>
                <span style={{ color: themeStyles.textDim }}>•</span>
                <span style={{ flexShrink: 0 }}>{activeYear}</span>
              </div>
            </div>
          </div>

          {/* Year Navigator Stepper */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '2px',
              backgroundColor: isDark ? '#1C2638' : '#EFE9DE',
              padding: '2px',
              borderRadius: '0.5rem',
              border: `1px solid ${themeStyles.border}`,
              flexShrink: 0
            }}
          >
            <button
              id="hd-btn-prev-year"
              onClick={() => setActiveYear(prev => prev - 1)}
              aria-label="Previous year"
              style={{
                padding: '0.25rem',
                borderRadius: '0.4rem',
                color: themeStyles.textMuted,
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ChevronLeft size={13} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '3px', padding: '0 0.35rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 900, fontSize: '0.8rem', color: themeStyles.textMain }}>
              <Compass size={12} style={{ color: isDark ? '#F59E0B' : '#D97706', opacity: 0.85 }} />
              <span>{activeYear}</span>
            </div>

            <button
              id="hd-btn-next-year"
              onClick={() => setActiveYear(prev => prev + 1)}
              aria-label="Next year"
              style={{
                padding: '0.25rem',
                borderRadius: '0.4rem',
                color: themeStyles.textMuted,
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>

        {/* Country Selector Dropdown Bar */}
        {showCountryPicker && (
          <div
            style={{
              padding: '0.5rem 0.875rem',
              backgroundColor: isDark ? '#161F2E' : '#F5EFE4',
              borderBottom: `1px solid ${themeStyles.borderLight}`,
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              flexWrap: 'wrap'
            }}
          >
            <span style={{ fontSize: '10.5px', fontWeight: 700, color: themeStyles.textMain }}>Select:</span>
            {Object.entries(COUNTRY_METADATA).map(([code, meta]) => (
              <button
                key={code}
                onClick={() => {
                  setSelectedCountryCode(code);
                  setShowCountryPicker(false);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.2rem',
                  padding: '0.15rem 0.4rem',
                  borderRadius: '0.4rem',
                  fontSize: '10.5px',
                  fontWeight: selectedCountryCode === code ? 700 : 500,
                  backgroundColor: selectedCountryCode === code ? '#B45309' : (isDark ? '#1C273A' : '#FCFBF9'),
                  color: selectedCountryCode === code ? '#FFFFFF' : themeStyles.textMain,
                  border: '1px solid',
                  borderColor: selectedCountryCode === code ? '#B45309' : themeStyles.border,
                  cursor: 'pointer'
                }}
              >
                <span>{meta.flag}</span>
                <span>{meta.name}</span>
              </button>
            ))}
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div
            id="hd-calendar-loading"
            style={{
              padding: '2.5rem 1rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              color: themeStyles.textMuted
            }}
          >
            <div style={{ position: 'relative', width: '2.25rem', height: '2.25rem' }}>
              <div
                className="animate-spin"
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '9999px',
                  border: isDark ? '2px solid rgba(245, 158, 11, 0.2)' : '2px solid rgba(251, 191, 36, 0.3)',
                  borderTopColor: '#D97706'
                }}
              />
              <Sparkles
                size={13}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  color: '#F59E0B'
                }}
              />
            </div>
            <span className="font-serif" style={{ fontSize: '0.75rem', fontWeight: 600, color: themeStyles.textMain }}>
              Fetching {countryName} {activeYear} Almanac...
            </span>
          </div>
        )}

        {/* Error State */}
        {fetchError && !isLoading && (
          <div
            id="hd-calendar-error"
            style={{
              margin: '0.75rem',
              padding: '1rem',
              borderRadius: '0.75rem',
              backgroundColor: isDark ? '#1E1714' : '#FFF8ED',
              border: isDark ? '1px solid #4D3222' : '1px solid #F3DFC1',
              fontSize: '0.75rem',
              color: isDark ? '#F3B775' : '#8A531C',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: '0.35rem'
            }}
          >
            <Info size={20} style={{ color: '#D97706' }} />
            <div className="font-serif" style={{ fontWeight: 700, fontSize: '0.825rem' }}>Almanac Record Unavailable</div>
            <p style={{ maxWidth: '24rem', color: isDark ? '#CBB59D' : '#755734', margin: 0 }}>{fetchError}</p>
            <button
              onClick={() => {
                setIsLoading(true);
                setFetchError(null);
                fetchNagerHolidays(selectedCountryCode, activeYear)
                  .then((data) => {
                    setHolidays(data || []);
                    setIsLoading(false);
                  })
                  .catch((err) => {
                    setFetchError(err?.message || 'Unable to load holiday data. Please try again.');
                    setIsLoading(false);
                  });
              }}
              style={{
                marginTop: '0.3rem',
                padding: '0.35rem 0.75rem',
                borderRadius: '0.5rem',
                backgroundColor: '#B45309',
                color: '#FFFFFF',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Main Content Body */}
        {!isLoading && !fetchError && (
          <div style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.875rem', boxSizing: 'border-box' }}>

            {/* A. Almanac Highlights Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.5rem', boxSizing: 'border-box' }}>

              {/* Total Holidays */}
              <div
                style={{
                  padding: '0.625rem',
                  borderRadius: '0.75rem',
                  backgroundColor: themeStyles.subCardBg,
                  border: `1px solid ${themeStyles.subCardBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  minWidth: 0,
                  boxSizing: 'border-box'
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: '10px', fontWeight: 600, color: themeStyles.textMuted, display: 'block' }}>
                    Total in {activeYear}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginTop: '1px' }}>
                    <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 900, color: themeStyles.textMain }}>
                      {holidays.length}
                    </span>
                    <span style={{ fontSize: '9.5px', fontWeight: 500, color: themeStyles.textMuted }}>holidays</span>
                  </div>
                </div>
                <div
                  style={{
                    width: '1.75rem',
                    height: '1.75rem',
                    borderRadius: '0.5rem',
                    backgroundColor: isDark ? 'rgba(245, 158, 11, 0.2)' : '#FEF3C7',
                    border: isDark ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid #FDE68A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isDark ? '#F5C77E' : '#B45309',
                    flexShrink: 0
                  }}
                >
                  <CalendarCheck size={13} />
                </div>
              </div>

              {/* 3-Day Weekends */}
              <div
                style={{
                  padding: '0.625rem',
                  borderRadius: '0.75rem',
                  backgroundColor: themeStyles.subCardBg,
                  border: `1px solid ${themeStyles.subCardBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  minWidth: 0,
                  boxSizing: 'border-box'
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: '10px', fontWeight: 600, color: themeStyles.textMuted, display: 'block' }}>
                    3-Day Weekends
                  </span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginTop: '1px' }}>
                    <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 900, color: isDark ? '#34D399' : '#065F46' }}>
                      {totalLongWeekendsInYear}
                    </span>
                    <span style={{ fontSize: '9.5px', fontWeight: 500, color: isDark ? '#34D399' : '#047857' }}>getaways</span>
                  </div>
                </div>
                <div
                  style={{
                    width: '1.75rem',
                    height: '1.75rem',
                    borderRadius: '0.5rem',
                    backgroundColor: isDark ? 'rgba(5, 150, 105, 0.2)' : '#D1FAE5',
                    border: isDark ? '1px solid rgba(5, 150, 105, 0.4)' : '1px solid #A7F3D0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isDark ? '#34D399' : '#047857',
                    flexShrink: 0
                  }}
                >
                  <Palmtree size={13} />
                </div>
              </div>

              {/* Next Celebration */}
              {upcomingHoliday && (
                <div
                  onClick={handleJumpToUpcoming}
                  title="Click to jump to this holiday in calendar"
                  style={{
                    padding: '0.625rem',
                    borderRadius: '0.75rem',
                    backgroundColor: themeStyles.subCardBg,
                    border: `1px solid ${themeStyles.subCardBorder}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    minWidth: 0,
                    boxSizing: 'border-box'
                  }}
                >
                  <div style={{ minWidth: 0, paddingRight: '0.25rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: isDark ? '#F59E0B' : '#B45309', display: 'flex', alignItems: 'center', gap: '2px' }}>
                      <Clock3 size={11} />
                      Next Celebration
                    </span>
                    <span style={{ fontSize: '0.725rem', fontWeight: 700, color: themeStyles.textMain, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block', marginTop: '1px' }}>
                      {upcomingHoliday.name}
                    </span>
                  </div>
                  <div style={{ flexShrink: 0 }}>
                    <span
                      className="font-mono"
                      style={{
                        fontSize: '9.5px',
                        fontWeight: 700,
                        padding: '0.1rem 0.4rem',
                        borderRadius: '9999px',
                        backgroundColor: isDark ? '#202C3F' : 'rgba(253, 230, 138, 0.8)',
                        color: isDark ? '#F5C77E' : '#78350F',
                        border: `1px solid ${themeStyles.border}`
                      }}
                    >
                      {getDaysUntil(upcomingHoliday.date)}
                    </span>
                  </div>
                </div>
              )}

            </div>

            {/* B. Exact Date Proclamation Card */}
            {parsedQuery.intent === 'exact_date' && exactDateResult && (
              <div
                id="hd-exact-date-card"
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: '0.75rem',
                  border: exactDateResult.isHoliday
                    ? (isDark ? '1px solid rgba(52, 211, 153, 0.4)' : '1px solid rgba(5, 150, 105, 0.4)')
                    : `1px solid ${themeStyles.border}`,
                  background: exactDateResult.isHoliday
                    ? (isDark
                      ? 'linear-gradient(to bottom right, rgba(6, 78, 59, 0.4), rgba(4, 120, 87, 0.2), rgba(245, 158, 11, 0.15))'
                      : 'linear-gradient(to bottom right, rgba(6, 78, 59, 0.05), rgba(4, 120, 87, 0.05), rgba(245, 158, 11, 0.1))')
                    : (isDark
                      ? 'linear-gradient(to bottom right, #182130, #131A26, transparent)'
                      : 'linear-gradient(to bottom right, #F4EFE6, rgba(239, 233, 220, 0.6), transparent)')
                }}
                className="will-animate animate-scale-in"
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexWrap: 'wrap' }}>
                      {exactDateResult.isHoliday ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', padding: '0.15rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: 700, backgroundColor: isDark ? '#059669' : '#047857', color: '#FFFFFF' }}>
                          <CheckCircle2 size={12} />
                          Official Public Holiday
                        </span>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', padding: '0.15rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: 700, backgroundColor: isDark ? '#34445C' : '#695B4C', color: '#FFFFFF' }}>
                          <XCircle size={12} />
                          Working Day
                        </span>
                      )}

                      <span style={{ fontSize: '0.7rem', fontWeight: 600, color: themeStyles.textMuted }}>
                        in {countryName} ({activeYear})
                      </span>

                      {exactDateResult.isHoliday && (
                        <span style={{ fontSize: '9.5px', fontWeight: 700, padding: '0.08rem 0.4rem', borderRadius: '9999px', backgroundColor: isDark ? '#202C3F' : '#FEF3C7', color: isDark ? '#F5C77E' : '#92400E', border: `1px solid ${themeStyles.border}` }}>
                          {getWeekendImpact(exactDateResult.targetDate).label}
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif" style={{ fontSize: '1.2rem', fontWeight: 700, color: themeStyles.textMain, margin: '0.15rem 0 0 0' }}>
                      {formatFullDate(exactDateResult.targetDate)}
                    </h3>

                    {exactDateResult.isHoliday && exactDateResult.holiday && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', paddingTop: '0.15rem' }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: isDark ? '#34D399' : '#064E3B', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <span>{exactDateResult.holiday.name}</span>
                          <PartyPopper size={14} style={{ color: isDark ? '#34D399' : '#047857' }} />
                        </div>

                        {exactDateResult.holiday.localName && exactDateResult.holiday.localName !== exactDateResult.holiday.name && (
                          <div style={{ fontSize: '0.7rem', color: isDark ? '#6EE7B7' : '#065F46', fontWeight: 500 }}>
                            Native: <span style={{ fontWeight: 700 }}>{exactDateResult.holiday.localName}</span>
                          </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexWrap: 'wrap', paddingTop: '0.15rem' }}>
                          {exactDateResult.holiday.types?.map((type, i) => (
                            <span
                              key={i}
                              style={{
                                padding: '0.08rem 0.45rem',
                                borderRadius: '0.3rem',
                                fontSize: '9.5px',
                                fontWeight: 600,
                                backgroundColor: isDark ? 'rgba(5, 150, 105, 0.2)' : '#D1FAE5',
                                color: isDark ? '#34D399' : '#064E3B',
                                border: isDark ? '1px solid rgba(5, 150, 105, 0.4)' : '1px solid #A7F3D0'
                              }}
                            >
                              {type}
                            </span>
                          ))}
                          <button
                            onClick={() => handleCopyDetails(exactDateResult.holiday)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '2px',
                              fontSize: '10.5px',
                              fontWeight: 500,
                              color: themeStyles.textMuted,
                              backgroundColor: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              marginLeft: '0.25rem'
                            }}
                          >
                            {copiedKey === exactDateResult.holiday.date ? (
                              <>
                                <Check size={11} style={{ color: '#059669' }} />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={11} />
                                <span>Share</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.5rem',
                      borderRadius: '0.625rem',
                      backgroundColor: isDark ? '#1C273A' : '#FCFBF9',
                      border: `1px solid ${themeStyles.border}`,
                      minWidth: '64px',
                      textAlign: 'center',
                      flexShrink: 0
                    }}
                  >
                    <span className="font-serif" style={{ fontSize: '9.5px', fontWeight: 800, textTransform: 'uppercase', color: isDark ? '#F59E0B' : '#B45309', letterSpacing: '0.05em' }}>
                      {MONTH_NAMES[parseInt(exactDateResult.targetDate.split('-')[1], 10) - 1]?.slice(0, 3)}
                    </span>
                    <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 900, color: themeStyles.textMain, lineHeight: 1, margin: '0.15rem 0' }}>
                      {parseInt(exactDateResult.targetDate.split('-')[2], 10)}
                    </span>
                    <span style={{ fontSize: '8.5px', fontWeight: 700, color: themeStyles.textDim }}>
                      {exactDateResult.targetDate.split('-')[0]}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* C. Dual View: Calendar Matrix & Agenda List */}
            <div style={{ display: 'grid', gridTemplateColumns: isSidebar ? '100%' : 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.875rem', width: '100%', boxSizing: 'border-box' }}>

              {/* Left: 7-Column Days Matrix */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>

                {/* Month Title & Nav */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <div className="animate-pulse" style={{ width: '0.45rem', height: '0.45rem', borderRadius: '9999px', backgroundColor: isDark ? '#F59E0B' : '#D97706' }} />
                    <h4 className="font-serif" style={{ fontSize: '0.9rem', fontWeight: 700, color: themeStyles.textMain, margin: 0 }}>
                      {MONTH_NAMES[activeMonthIndex]} <span className="font-mono" style={{ fontWeight: 400, fontSize: '0.8rem', color: themeStyles.textMuted }}>{activeYear}</span>
                    </h4>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    <button
                      id="hd-btn-prev-month"
                      onClick={handlePrevMonth}
                      aria-label="Previous month"
                      style={{
                        padding: '0.25rem',
                        borderRadius: '0.5rem',
                        border: `1px solid ${themeStyles.border}`,
                        backgroundColor: isDark ? '#1C273A' : '#FAF7F2',
                        color: themeStyles.textMuted,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <button
                      id="hd-btn-next-month"
                      onClick={handleNextMonth}
                      aria-label="Next month"
                      style={{
                        padding: '0.25rem',
                        borderRadius: '0.5rem',
                        border: `1px solid ${themeStyles.border}`,
                        backgroundColor: isDark ? '#1C273A' : '#FAF7F2',
                        color: themeStyles.textMuted,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>
                </div>

                {/* 7-Days Grid Container */}
                <div
                  key={monthChangeKey}
                  id="hd-calendar-grid"
                  style={{
                    position: 'relative',
                    width: '100%',
                    overflow: 'hidden',
                    borderRadius: '0.75rem',
                    border: `1px solid ${themeStyles.gridBorder}`,
                    backgroundColor: themeStyles.gridBg,
                    padding: '0.5rem 0.35rem',
                    boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.03)',
                    boxSizing: 'border-box'
                  }}
                  className="will-animate animate-card-in"
                >
                  {/* Atmospheric Backdrop */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundImage: `url(${MONTH_BACKDROPS[activeMonthIndex] || MONTH_BACKDROPS[0]})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      opacity: isDark ? 0.09 : 0.06,
                      pointerEvents: 'none'
                    }}
                  />

                  {/* Weekday Headers (7 Columns: Mon to Sun) */}
                  <div
                    style={{
                      position: 'relative',
                      zIndex: 10,
                      display: 'grid',
                      gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                      gap: '2px',
                      textAlign: 'center',
                      marginBottom: '0.25rem',
                      width: '100%',
                      boxSizing: 'border-box'
                    }}
                  >
                    {DAYS_OF_WEEK.map((d, i) => (
                      <div
                        key={d}
                        style={{
                          fontSize: '9.5px',
                          fontWeight: 700,
                          padding: '0.15rem 0',
                          color: i >= 5 ? (isDark ? '#F5C77E' : '#92400E') : themeStyles.textMuted,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {d}
                      </div>
                    ))}
                  </div>

                  {/* 7-Days Matrix */}
                  <div
                    style={{
                      position: 'relative',
                      zIndex: 10,
                      display: 'grid',
                      gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                      gap: '2px',
                      width: '100%',
                      boxSizing: 'border-box'
                    }}
                  >
                    {calendarMatrix.map((item, idx) => {
                      const isHoliday = Boolean(item.holiday);
                      const isTargetDate = parsedQuery.targetDateStr === item.dateStr;
                      const isSelected = selectedHoliday?.date === item.dateStr;
                      const impact = item.holiday ? getWeekendImpact(item.holiday.date) : null;

                      let bg = 'transparent';
                      let color = isDark ? '#9DAEC4' : '#55493B';
                      let border = '1px solid transparent';
                      let fontWeight = 500;

                      if (!item.isCurrentMonth) {
                        color = isDark ? '#3D4D65' : '#BDB3A4';
                      } else if (isSelected) {
                        bg = isDark ? '#D97706' : '#B45309';
                        color = '#FFFFFF';
                        fontWeight = 700;
                      } else if (isTargetDate && isHoliday) {
                        bg = isDark ? '#059669' : '#047857';
                        color = '#FFFFFF';
                        border = '1.5px solid #F59E0B';
                        fontWeight = 700;
                      } else if (isHoliday) {
                        bg = isDark ? '#1F2C3F' : 'rgba(234, 225, 209, 0.95)';
                        border = isDark ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid rgba(245, 158, 11, 0.5)';
                        color = themeStyles.textMain;
                        fontWeight = 700;
                      }

                      return (
                        <button
                          key={`${item.dateStr}-${idx}`}
                          disabled={!item.isCurrentMonth}
                          onClick={() => {
                            if (item.holiday) {
                              setSelectedHoliday(item.holiday);
                            }
                          }}
                          style={{
                            width: '100%',
                            minWidth: 0,
                            minHeight: '40px',
                            padding: '2px',
                            borderRadius: '0.45rem',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            fontSize: '0.7rem',
                            backgroundColor: bg,
                            color: color,
                            border: border,
                            fontWeight: fontWeight,
                            cursor: item.isCurrentMonth ? 'pointer' : 'default',
                            opacity: !item.isCurrentMonth ? 0.25 : 1,
                            transition: 'all 0.15s ease',
                            boxSizing: 'border-box',
                            overflow: 'hidden'
                          }}
                        >
                          <span className="font-mono" style={{ fontSize: '9.5px', fontWeight: 600, alignSelf: 'flex-start', marginLeft: '2px' }}>
                            {item.dayNumber}
                          </span>

                          {isHoliday && (
                            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingBottom: '1px', minWidth: 0, overflow: 'hidden' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                                <span
                                  style={{
                                    width: '4.5px',
                                    height: '4.5px',
                                    borderRadius: '9999px',
                                    backgroundColor: isSelected || isTargetDate ? '#FFFFFF' : (isDark ? '#F59E0B' : '#D97706')
                                  }}
                                />
                                {impact?.type === 'long_weekend' && (
                                  <span style={{ fontSize: '7.5px', fontWeight: 900, color: isSelected ? '#FFFFFF' : (isDark ? '#34D399' : '#92400E') }}>
                                    3D
                                  </span>
                                )}
                              </div>
                              <span
                                style={{
                                  fontSize: '7.5px',
                                  fontWeight: 600,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  maxWidth: '100%',
                                  padding: '0 1px',
                                  color: isSelected || isTargetDate ? '#FFFFFF' : (isDark ? '#F5C77E' : '#78350F')
                                }}
                              >
                                {item.holiday?.name.split(' ')[0]}
                              </span>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 12 Months Scroll Tabs */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '2px', overflowX: 'auto', padding: '2px 0', width: '100%', boxSizing: 'border-box' }} className="scrollbar-thin">
                  {MONTH_SHORT.map((m, idx) => (
                    <button
                      key={m}
                      onClick={() => {
                        setMonthChangeKey(k => k + 1);
                        setActiveMonthIndex(idx);
                      }}
                      style={{
                        padding: '0.18rem 0.425rem',
                        borderRadius: '0.45rem',
                        fontSize: '9.5px',
                        fontWeight: activeMonthIndex === idx ? 700 : 600,
                        backgroundColor: activeMonthIndex === idx ? '#B45309' : 'transparent',
                        color: activeMonthIndex === idx ? '#FFFFFF' : themeStyles.textMuted,
                        border: 'none',
                        flexShrink: 0,
                        cursor: 'pointer'
                      }}
                    >
                      {m}
                    </button>
                  ))}
                </div>

              </div>

              {/* Right: Celebrations Agenda */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.3rem', flexWrap: 'wrap' }}>
                  <h4 className="font-serif" style={{ fontSize: '0.825rem', fontWeight: 700, color: themeStyles.textMain, display: 'flex', alignItems: 'center', gap: '0.3rem', margin: 0 }}>
                    <CalendarCheck size={13} style={{ color: isDark ? '#F59E0B' : '#B45309' }} />
                    <span>In {MONTH_NAMES[activeMonthIndex]}</span>
                  </h4>

                  {/* Filter Pills */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '9.5px', fontWeight: 500, backgroundColor: isDark ? '#1C2638' : '#EFE9DF', padding: '2px', borderRadius: '0.45rem', border: `1px solid ${themeStyles.border}` }}>
                    <button
                      onClick={() => setActiveFilter('all')}
                      style={{
                        padding: '0.08rem 0.35rem',
                        borderRadius: '0.35rem',
                        border: 'none',
                        backgroundColor: activeFilter === 'all' ? (isDark ? '#2A3950' : '#FCFBF9') : 'transparent',
                        color: activeFilter === 'all' ? (isDark ? '#FFFFFF' : '#2C241B') : themeStyles.textMuted,
                        fontWeight: activeFilter === 'all' ? 700 : 500,
                        cursor: 'pointer'
                      }}
                    >
                      All ({holidays.filter(h => h.date.startsWith(`${activeYear}-${String(activeMonthIndex + 1).padStart(2, '0')}`)).length})
                    </button>
                    <button
                      onClick={() => setActiveFilter('national')}
                      style={{
                        padding: '0.08rem 0.35rem',
                        borderRadius: '0.35rem',
                        border: 'none',
                        backgroundColor: activeFilter === 'national' ? (isDark ? '#2A3950' : '#FCFBF9') : 'transparent',
                        color: activeFilter === 'national' ? (isDark ? '#FFFFFF' : '#2C241B') : themeStyles.textMuted,
                        fontWeight: activeFilter === 'national' ? 700 : 500,
                        cursor: 'pointer'
                      }}
                    >
                      Public
                    </button>
                    <button
                      onClick={() => setActiveFilter('long_weekend')}
                      style={{
                        padding: '0.08rem 0.35rem',
                        borderRadius: '0.35rem',
                        border: 'none',
                        backgroundColor: activeFilter === 'long_weekend' ? (isDark ? '#2A3950' : '#FCFBF9') : 'transparent',
                        color: activeFilter === 'long_weekend' ? (isDark ? '#34D399' : '#047857') : themeStyles.textMuted,
                        fontWeight: activeFilter === 'long_weekend' ? 700 : 500,
                        cursor: 'pointer'
                      }}
                    >
                      Long Wknd
                    </button>
                  </div>
                </div>

                {/* Holiday Cards in Month */}
                {activeMonthHolidays.length === 0 ? (
                  <div
                    id="hd-no-holidays-box"
                    style={{
                      borderRadius: '0.75rem',
                      border: `1px solid ${themeStyles.borderLight}`,
                      overflow: 'hidden',
                      backgroundColor: themeStyles.cardBg,
                      boxSizing: 'border-box'
                    }}
                    className="will-animate animate-card-in"
                  >
                    <div style={{ position: 'relative', height: '5rem', width: '100%', overflow: 'hidden' }}>
                      <img
                        src={MONTH_BACKDROPS[activeMonthIndex] || MONTH_BACKDROPS[0]}
                        alt={MONTH_NAMES[activeMonthIndex]}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div style={{ position: 'absolute', inset: 0, background: isDark ? 'linear-gradient(to top, #121824, rgba(0, 0, 0, 0.6), transparent)' : 'linear-gradient(to top, #FCFBF9, rgba(0, 0, 0, 0.4), transparent)' }} />
                      <div style={{ position: 'absolute', top: '0.4rem', left: '0.5rem', padding: '0.08rem 0.4rem', borderRadius: '9999px', fontSize: '9px', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', backgroundColor: 'rgba(0,0,0,0.6)', color: '#FDE68A' }}>
                        {MONTH_NAMES[activeMonthIndex]} • Almanac
                      </div>
                    </div>

                    <div style={{ padding: '0.625rem', textAlign: 'center' }}>
                      <p className="font-serif" style={{ fontSize: '0.725rem', fontWeight: 700, color: themeStyles.textMain, margin: 0 }}>
                        No statutory observances in {MONTH_NAMES[activeMonthIndex]} {activeYear}
                      </p>
                      <p style={{ fontSize: '10px', color: themeStyles.textMuted, marginTop: '2px', margin: 0 }}>
                        A peaceful month in {countryName}.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxHeight: '280px', overflowY: 'auto', paddingRight: '2px', width: '100%', boxSizing: 'border-box' }} className="scrollbar-thin">
                    {activeMonthHolidays.map((holiday) => {
                      const [, , day] = holiday.date.split('-');
                      const isSelected = selectedHoliday?.date === holiday.date;
                      const impact = getWeekendImpact(holiday.date);

                      return (
                        <div
                          key={holiday.date}
                          onClick={() => setSelectedHoliday(holiday)}
                          style={{
                            padding: '0.5rem 0.625rem',
                            borderRadius: '0.625rem',
                            border: isSelected ? '1px solid #F59E0B' : `1px solid ${themeStyles.border}`,
                            backgroundColor: isSelected ? (isDark ? '#1D293C' : '#F4ECE0') : (isDark ? '#161F2E' : '#FCFBF9'),
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '0.5rem',
                            cursor: 'pointer',
                            textAlign: 'left',
                            minWidth: 0,
                            boxSizing: 'border-box'
                          }}
                        >
                          <div
                            style={{
                              flexShrink: 0,
                              width: '2.2rem',
                              height: '2.2rem',
                              borderRadius: '0.5rem',
                              backgroundColor: isDark ? '#1D293C' : '#F4EDE2',
                              border: `1px solid ${themeStyles.border}`,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              textAlign: 'center'
                            }}
                          >
                            <span style={{ fontSize: '8px', fontWeight: 700, textTransform: 'uppercase', color: isDark ? '#F5C77E' : '#92400E', lineHeight: 1 }}>
                              {MONTH_SHORT[activeMonthIndex]}
                            </span>
                            <span className="font-mono" style={{ fontSize: '0.75rem', fontWeight: 900, color: themeStyles.textMain, lineHeight: 1.2 }}>
                              {parseInt(day, 10)}
                            </span>
                          </div>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.2rem' }}>
                              <h5 style={{ fontSize: '0.725rem', fontWeight: 700, color: themeStyles.textMain, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {holiday.name}
                              </h5>
                              <span className="font-mono" style={{ fontSize: '9px', fontWeight: 500, color: themeStyles.textMuted, flexShrink: 0 }}>
                                {getDaysUntil(holiday.date)}
                              </span>
                            </div>

                            {holiday.localName && holiday.localName !== holiday.name && (
                              <p style={{ fontSize: '10px', color: themeStyles.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '1px', margin: 0 }}>
                                {holiday.localName}
                              </p>
                            )}

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                              {impact.type === 'long_weekend' && (
                                <span style={{ padding: '0.08rem 0.35rem', borderRadius: '0.25rem', fontSize: '9px', fontWeight: 700, backgroundColor: isDark ? 'rgba(5, 150, 105, 0.2)' : '#D1FAE5', color: isDark ? '#34D399' : '#065F46', border: isDark ? '1px solid rgba(5, 150, 105, 0.4)' : '1px solid #A7F3D0' }}>
                                  🌴 {impact.label}
                                </span>
                              )}
                              {holiday.types?.map((t, i) => (
                                <span
                                  key={i}
                                  style={{ padding: '0.08rem 0.3rem', borderRadius: '0.25rem', fontSize: '9px', fontWeight: 500, backgroundColor: isDark ? '#202C3F' : '#EFE9DE', color: themeStyles.textMuted }}
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Selected Holiday Detail Card */}
                {selectedHoliday && (
                  <div
                    style={{
                      padding: '0.75rem',
                      borderRadius: '0.75rem',
                      backgroundColor: isDark ? '#1A2536' : '#F6EFE3',
                      border: isDark ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid rgba(245, 158, 11, 0.5)',
                      fontSize: '0.725rem',
                      boxSizing: 'border-box'
                    }}
                    className="will-animate animate-scale-in"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: themeStyles.textMuted, marginBottom: '0.2rem' }}>
                      <span className="font-serif" style={{ fontWeight: 700, color: themeStyles.textMain, display: 'flex', alignItems: 'center', gap: '2px' }}>
                        <Sparkles size={12} style={{ color: isDark ? '#F59E0B' : '#D97706' }} />
                        Proclamation Details
                      </span>
                      <span className="font-mono" style={{ fontSize: '10px' }}>{formatFullDate(selectedHoliday.date)}</span>
                    </div>

                    <div style={{ fontWeight: 700, fontSize: '0.8rem', color: themeStyles.textMain }}>
                      {selectedHoliday.name}
                    </div>

                    {selectedHoliday.localName && selectedHoliday.localName !== selectedHoliday.name && (
                      <div style={{ color: themeStyles.textMuted, fontSize: '10px', marginTop: '1px' }}>
                        Native: <span style={{ fontWeight: 600, color: themeStyles.textMain }}>{selectedHoliday.localName}</span>
                      </div>
                    )}

                    <div style={{ marginTop: '0.35rem', paddingTop: '0.35rem', borderTop: isDark ? '1px solid rgba(245, 158, 11, 0.2)' : '1px solid rgba(245, 158, 11, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '10px', fontWeight: 600, color: isDark ? '#34D399' : '#065F46' }}>
                        {getWeekendImpact(selectedHoliday.date).label}
                      </span>
                      <button
                        onClick={() => handleCopyDetails(selectedHoliday)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '2px',
                          fontSize: '10px',
                          fontWeight: 600,
                          color: isDark ? '#F5C77E' : '#92400E',
                          backgroundColor: 'transparent',
                          border: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        {copiedKey === selectedHoliday.date ? (
                          <>
                            <Check size={11} style={{ color: '#059669' }} />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={11} />
                            <span>Copy Summary</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

              </div>

            </div>

            {/* D. Global Festival Chronicles & Solstice Seasons */}
            <div style={{ paddingTop: '0.4rem', borderTop: `1px solid ${themeStyles.borderLight}` }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <ImageIcon size={13} style={{ color: isDark ? '#F59E0B' : '#D97706' }} />
                  <h4 className="font-serif" style={{ fontSize: '0.8rem', fontWeight: 700, color: themeStyles.textMain, margin: 0 }}>
                    Global Festival Chronicles & Solstice Seasons
                  </h4>
                </div>
                <span style={{ fontSize: '9.5px', fontWeight: 500, color: themeStyles.textMuted }}>
                  Explore
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.5rem', boxSizing: 'border-box' }}>
                {[
                  {
                    title: 'Spring Bloom & Equinox',
                    months: 'Mar – May',
                    targetMonth: 2,
                    image: SEASON_IMAGES.spring,
                    badge: 'Renewal',
                    desc: 'Cherry blossom rites & national rebirth.'
                  },
                  {
                    title: 'Summer Solstice & Fetes',
                    months: 'Jun – Aug',
                    targetMonth: 5,
                    image: SEASON_IMAGES.summer,
                    badge: 'Solstice',
                    desc: 'Midsummer daylight & coastal holidays.'
                  },
                  {
                    title: 'Autumn Moon & Harvest',
                    months: 'Sep – Nov',
                    targetMonth: 8,
                    image: SEASON_IMAGES.autumn,
                    badge: 'Harvest',
                    desc: 'Diwali illumination & harvest traditions.'
                  },
                  {
                    title: 'Winter Solstice Cheer',
                    months: 'Dec – Feb',
                    targetMonth: 11,
                    image: SEASON_IMAGES.winter,
                    badge: 'Festive',
                    desc: 'Twilight markets & New Year countdowns.'
                  }
                ].map((season, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setActiveMonthIndex(season.targetMonth);
                      setMonthChangeKey(k => k + 1);
                    }}
                    style={{
                      position: 'relative',
                      borderRadius: '0.625rem',
                      overflow: 'hidden',
                      border: `1px solid ${themeStyles.border}`,
                      backgroundColor: isDark ? '#151D2C' : '#FAF7F2',
                      cursor: 'pointer',
                      minWidth: 0,
                      boxSizing: 'border-box'
                    }}
                  >
                    <div style={{ position: 'relative', height: '5rem', width: '100%', overflow: 'hidden' }}>
                      <img
                        src={season.image}
                        alt={season.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.3), transparent)' }} />

                      <span
                        className="font-mono"
                        style={{
                          position: 'absolute',
                          top: '0.35rem',
                          left: '0.35rem',
                          padding: '0.08rem 0.35rem',
                          borderRadius: '9999px',
                          fontSize: '8px',
                          fontWeight: 700,
                          backgroundColor: 'rgba(0,0,0,0.6)',
                          color: '#FDE68A'
                        }}
                      >
                        {season.months}
                      </span>

                      <span
                        className="font-serif"
                        style={{
                          position: 'absolute',
                          bottom: '0.25rem',
                          left: '0.35rem',
                          right: '0.35rem',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          color: '#FFFFFF',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {season.title}
                      </span>
                    </div>

                    <div style={{ padding: '0.35rem', display: 'flex', flexDirection: 'column', gap: '1px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '8.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: isDark ? '#F5C77E' : '#92400E' }}>
                          {season.badge}
                        </span>
                        <span style={{ fontSize: '8.5px', fontWeight: 600, color: themeStyles.textMuted }}>
                          View →
                        </span>
                      </div>
                      <p style={{ fontSize: '9.5px', color: themeStyles.textMuted, margin: 0, lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {season.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Footer */}
        <div
          style={{
            padding: '0.5rem 0.875rem',
            backgroundColor: themeStyles.headerBg,
            borderTop: `1px solid ${themeStyles.borderLight}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '9.5px',
            color: themeStyles.textMuted,
            boxSizing: 'border-box'
          }}
        >
          <div className="font-serif" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
            <Sparkles size={11} style={{ color: isDark ? '#F59E0B' : '#D97706' }} />
            <span>Celestial Holiday Almanac</span>
          </div>
          <span
            className="font-mono"
            style={{
              fontSize: '8.5px',
              backgroundColor: isDark ? '#1E2A3C' : '#EDE5D8',
              padding: '0.08rem 0.4rem',
              borderRadius: '9999px',
              fontWeight: 700,
              color: isDark ? '#9FB1C8' : '#554838',
              border: `1px solid ${themeStyles.border}`
            }}
          >
            Nager.Date v4 • ISO {selectedCountryCode}
          </span>
        </div>

      </div>

      {/* JSON Payload Inspector */}
      {showJsonInspector && (
        <div
          style={{
            width: '100%',
            maxWidth: isSidebar ? '100%' : '900px',
            marginTop: '0.5rem',
            borderRadius: '0.75rem',
            border: `1px solid ${themeStyles.border}`,
            backgroundColor: themeStyles.cardBg,
            boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
            padding: '0.75rem',
            fontSize: '0.7rem',
            boxSizing: 'border-box'
          }}
          className="will-animate animate-card-in"
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '0.35rem', marginBottom: '0.35rem', borderBottom: `1px solid ${themeStyles.borderLight}` }}>
            <span className="font-mono" style={{ fontWeight: 700, color: themeStyles.textMain, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Code2 size={13} style={{ color: '#D97706' }} />
              HyperDart searchData Payload Passed to Component
            </span>
            <button
              onClick={() => setShowJsonInspector(false)}
              style={{
                color: themeStyles.textMuted,
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              Close ✕
            </button>
          </div>
          <pre
            className="scrollbar-thin"
            style={{
              maxHeight: '180px',
              overflow: 'auto',
              padding: '0.5rem',
              borderRadius: '0.5rem',
              backgroundColor: isDark ? '#0B0F17' : '#F7F3EB',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '9.5px',
              color: isDark ? '#D1DBEA' : '#2C241B',
              border: `1px solid ${themeStyles.borderLight}`,
              margin: 0
            }}
          >
            {JSON.stringify(currentSearchData, null, 2)}
          </pre>
        </div>
      )}

    </div>
  );
}

export default HolidayCalendar;
