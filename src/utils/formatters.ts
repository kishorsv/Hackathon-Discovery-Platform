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
} {
  const deadline = new Date(deadlineIso).getTime();
  const now = Date.now();
  const totalMs = deadline - now;

  if (isNaN(deadline) || totalMs <= 0) {
    return {
      percentElapsed: 100,
      percentRemaining: 0,
      isUnder48Hours: false,
      urgentProgress: 100,
      isExpired: true,
    };
  }

  // Calculate start date (fallback to 14 days before deadline if not provided or in future)
  let start = startIso ? new Date(startIso).getTime() : 0;
  if (!start || isNaN(start) || start >= deadline) {
    start = deadline - 14 * 24 * 60 * 60 * 1000;
  }
  if (start > now) {
    start = now - 1000;
  }

  const totalDuration = deadline - start;
  const elapsed = Math.max(0, now - start);
  const percentElapsed = Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)));
  const percentRemaining = Math.max(0, 100 - percentElapsed);

  const fortyEightHoursMs = 48 * 60 * 60 * 1000;
  const isUnder48Hours = totalMs <= fortyEightHoursMs;
  
  // For urgent events (<48h), urgentProgress shows the urgency meter (0% at 48h remaining -> 100% at deadline)
  const urgentElapsed = Math.max(0, fortyEightHoursMs - totalMs);
  const urgentProgress = Math.min(100, Math.max(1, Math.round((urgentElapsed / fortyEightHoursMs) * 100)));

  return {
    percentElapsed,
    percentRemaining,
    isUnder48Hours,
    urgentProgress,
    isExpired: false,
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
