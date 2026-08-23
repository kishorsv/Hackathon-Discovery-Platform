import confetti from 'canvas-confetti';

export function formatCurrency(amount: number, currency: string = '₹'): string {
  if (amount >= 10000000) {
    return `${currency}${(amount / 10000000).toFixed(1)} Cr`;
  }
  if (amount >= 100000) {
    return `${currency}${(amount / 100000).toFixed(1)} Lakh`;
  }
  if (amount >= 1000) {
    return `${currency}${(amount / 1000).toFixed(0)}K`;
  }
  return `${currency}${amount.toLocaleString()}`;
}

/**
 * Parses numeric value from a currency/amount string like '₹7,50,000', '$10,000', '50K', '1.5 Lakhs'
 */
export function parsePrizeAmount(amountStr: string | number | undefined | null): number {
  if (typeof amountStr === 'number') return amountStr;
  if (!amountStr) return 0;
  
  const str = String(amountStr).trim();
  
  // Check for Lakhs / Crores / K / M multipliers
  const lakhMatch = str.match(/([\d.]+)\s*(?:lakh|lac|lakhs|lacs)/i);
  if (lakhMatch) {
    return parseFloat(lakhMatch[1]) * 100000;
  }
  
  const croreMatch = str.match(/([\d.]+)\s*(?:cr|crore|crores)/i);
  if (croreMatch) {
    return parseFloat(croreMatch[1]) * 10000000;
  }
  
  const kMatch = str.match(/([\d.]+)\s*k/i);
  if (kMatch) {
    return parseFloat(kMatch[1]) * 1000;
  }
  
  const mMatch = str.match(/([\d.]+)\s*m/i);
  if (mMatch) {
    return parseFloat(mMatch[1]) * 1000000;
  }

  // Strip all non-numeric characters except decimals
  const cleaned = str.replace(/[^\d.]/g, '');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

export function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return isoString;
  }
}

export function formatDateTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export function getTimeRemaining(deadlineIso: string): {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalHours: number;
  isUnder48Hours: boolean;
  isUrgent: boolean;
  isCritical: boolean;
  isExpired: boolean;
} {
  const totalMs = new Date(deadlineIso).getTime() - Date.now();
  if (totalMs <= 0 || isNaN(totalMs)) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalHours: 0,
      isUnder48Hours: false,
      isUrgent: false,
      isCritical: false,
      isExpired: true,
    };
  }

  const seconds = Math.floor((totalMs / 1000) % 60);
  const minutes = Math.floor((totalMs / 1000 / 60) % 60);
  const hours = Math.floor((totalMs / (1000 * 60 * 60)) % 24);
  const days = Math.floor(totalMs / (1000 * 60 * 60 * 24));
  const totalHours = Math.floor(totalMs / (1000 * 60 * 60));

  // Urgency thresholds
  const isUnder48Hours = totalMs < 48 * 60 * 60 * 1000;
  const isCritical = totalMs < 12 * 60 * 60 * 1000; // less than 12h
  const isUrgent = isUnder48Hours;

  return {
    totalMs,
    days,
    hours,
    minutes,
    seconds,
    totalHours,
    isUnder48Hours,
    isUrgent,
    isCritical,
    isExpired: false,
  };
}

export function getRegistrationProgress(
  deadlineIso: string,
  startIso?: string
): {
  percentElapsed: number;
  percentRemaining: number;
  isUnder48Hours: boolean;
  urgentProgress: number;
  isExpired: boolean;
  startDateFormatted: string;
  deadlineDateFormatted: string;
  statusLabel: string;
  daysRemaining: number;
} {
  const deadline = new Date(deadlineIso).getTime();
  const now = Date.now();
  const totalMs = deadline - now;
  const deadlineDateFormatted = formatDate(deadlineIso);

  // Calculate start date (fallback to 14 days before deadline if not provided or in future)
  let start = startIso ? new Date(startIso).getTime() : 0;
  if (!start || isNaN(start) || start >= deadline) {
    start = deadline - 14 * 24 * 60 * 60 * 1000;
  }
  if (start > now) {
    start = now - 1000;
  }
  const startDateFormatted = formatDate(new Date(start).toISOString());

  if (isNaN(deadline) || totalMs <= 0) {
    return {
      percentElapsed: 100,
      percentRemaining: 0,
      isUnder48Hours: false,
      urgentProgress: 100,
      isExpired: true,
      startDateFormatted,
      deadlineDateFormatted,
      statusLabel: 'Registration Closed (100% elapsed)',
      daysRemaining: 0,
    };
  }

  const totalDuration = Math.max(1000, deadline - start);
  const elapsed = Math.max(0, now - start);
  const percentElapsed = Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)));
  const percentRemaining = Math.max(0, 100 - percentElapsed);

  const fortyEightHoursMs = 48 * 60 * 60 * 1000;
  const isUnder48Hours = totalMs <= fortyEightHoursMs;
  
  // For urgent events (<48h), urgentProgress shows the urgency meter (0% at 48h remaining -> 100% at deadline)
  const urgentElapsed = Math.max(0, fortyEightHoursMs - totalMs);
  const urgentProgress = Math.min(100, Math.max(1, Math.round((urgentElapsed / fortyEightHoursMs) * 100)));
  const daysRemaining = Math.max(0, Math.ceil(totalMs / (1000 * 60 * 60 * 24)));

  let statusLabel = `${percentElapsed}% Elapsed`;
  if (percentElapsed >= 90 || isUnder48Hours) {
    statusLabel = `${percentElapsed}% Elapsed • Closing Soon`;
  } else if (percentElapsed < 30) {
    statusLabel = `${percentElapsed}% Elapsed • Early Registration`;
  }

  return {
    percentElapsed,
    percentRemaining,
    isUnder48Hours,
    urgentProgress,
    isExpired: false,
    startDateFormatted,
    deadlineDateFormatted,
    statusLabel,
    daysRemaining,
  };
}

export function triggerConfetti() {
  confetti({
    particleCount: 70,
    spread: 60,
    origin: { y: 0.8 },
    colors: ['#06b6d4', '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'],
  });
}

/**
 * Calculates estimated reading time based on a standard 200 words per minute average reading speed.
 */
export function calculateReadingTime(text: string | undefined | null, wordsPerMinute: number = 200): {
  minutes: number;
  wordCount: number;
  displayText: string;
} {
  if (!text || typeof text !== 'string') {
    return {
      minutes: 1,
      wordCount: 0,
      displayText: '1 min read',
    };
  }

  // Count words by trimming and splitting across whitespace
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      minutes: 1,
      wordCount: 0,
      displayText: '1 min read',
    };
  }

  const words = trimmed.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const rawMinutes = wordCount / wordsPerMinute;
  const minutes = Math.max(1, Math.ceil(rawMinutes));

  return {
    minutes,
    wordCount,
    displayText: `${minutes} min read`,
  };
}

/**
 * Calculates the great-circle distance between two points on Earth in kilometers using the Haversine formula
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371; // Radius of the Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 10) / 10;
}

/**
 * Formats distance in km to a clean human-readable string
 */
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  if (distanceKm >= 1000) {
    return `${Math.round(distanceKm).toLocaleString()} km`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

/**
 * Formats an ISO date string to UTC iCalendar format: YYYYMMDDTHHMMSSZ
 */
export function formatIcsDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) {
      return new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    }
    return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  } catch {
    return new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  }
}

/**
 * Escapes characters according to RFC 5545 specifications
 */
export function escapeIcsText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '');
}

/**
 * Generates valid RFC 5545 .ics iCalendar file content for a hackathon
 */
export function generateIcsContent(hackathon: {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  description?: string;
  tagline?: string;
  organizer?: string;
  location?: string;
  mode?: string;
  city?: string;
  registrationUrl?: string;
  officialUrl?: string;
  prizePool?: number;
  currency?: string;
}): string {
  const dtStamp = formatIcsDate(new Date().toISOString());
  const dtStart = formatIcsDate(hackathon.startDate);
  const dtEnd = formatIcsDate(hackathon.endDate);

  const descriptionLines = [
    hackathon.tagline ? `Tagline: ${hackathon.tagline}` : '',
    hackathon.organizer ? `Organizer: ${hackathon.organizer}` : '',
    hackathon.prizePool ? `Prize Pool: ${hackathon.currency || '₹'}${hackathon.prizePool.toLocaleString()}` : '',
    hackathon.mode ? `Event Mode: ${hackathon.mode}` : '',
    hackathon.location ? `Venue: ${hackathon.location}` : '',
    hackathon.registrationUrl ? `Registration URL: ${hackathon.registrationUrl}` : '',
    '',
    hackathon.description || '',
  ].filter(Boolean).join('\n');

  const locationText = hackathon.location || (hackathon.mode === 'Online' ? 'Online Event' : hackathon.city || 'India');
  const eventUrl = hackathon.registrationUrl || hackathon.officialUrl || 'https://devpulse.io';

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HACKFLOW//Hackathon Discovery Engine//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${hackathon.id || 'hackathon'}-${Date.now()}@hackflow.dev`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(hackathon.title)}`,
    `DESCRIPTION:${escapeIcsText(descriptionLines)}`,
    `LOCATION:${escapeIcsText(locationText)}`,
    `URL:${eventUrl}`,
    'STATUS:CONFIRMED',
    hackathon.organizer ? `ORGANIZER;CN=${escapeIcsText(hackathon.organizer)}:MAILTO:noreply@hackflow.dev` : '',
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`Reminder: ${hackathon.title} starts tomorrow!`)}`,
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`Reminder: ${hackathon.title} starts in 2 hours!`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n');
}

/**
 * Triggers a browser download of the generated .ics file for a hackathon
 */
export function exportHackathonToIcs(hackathon: {
  id: string;
  slug?: string;
  title: string;
  startDate: string;
  endDate: string;
  description?: string;
  tagline?: string;
  organizer?: string;
  location?: string;
  mode?: string;
  city?: string;
  registrationUrl?: string;
  officialUrl?: string;
  prizePool?: number;
  currency?: string;
}): boolean {
  try {
    const icsContent = generateIcsContent(hackathon);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const sanitizedTitle = (hackathon.slug || hackathon.title || 'hackathon')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const filename = `${sanitizedTitle || 'hackathon'}-schedule.ics`;

    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  } catch (error) {
    console.error('Failed to export .ics calendar file:', error);
    // Fallback to server endpoint if available
    window.location.href = `/api/calendar/${hackathon.id}`;
    return false;
  }
}

