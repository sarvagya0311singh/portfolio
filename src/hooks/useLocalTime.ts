import { useEffect, useState } from 'react';

export interface LocalTimeInfo {
  time: string;
  hour: number;
  hint: 'working hours' | 'probably asleep' | 'around';
}

function compute(timezone: string): LocalTimeInfo {
  try {
    const now = new Date();
    const time = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(now);
    const hourStr = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      hour12: false,
    }).format(now);
    const hour = Number(hourStr.replace(/[^0-9]/g, '')) % 24;
    const hint: LocalTimeInfo['hint'] =
      hour >= 23 || hour < 8 ? 'probably asleep' : hour >= 9 && hour < 19 ? 'working hours' : 'around';
    return { time, hour, hint };
  } catch {
    return { time: '', hour: 12, hint: 'around' };
  }
}

/**
 * Live local time in an IANA zone with a derived asleep/working hint. Uses real
 * Intl.DateTimeFormat so it stays correct across DST for any viewer. Ticks every
 * `intervalMs` (default one minute).
 */
export function useLocalTime(timezone: string, intervalMs = 60_000): LocalTimeInfo {
  // Start empty so server and first client render match (no hydration mismatch);
  // the real time is filled in on mount.
  const [info, setInfo] = useState<LocalTimeInfo>({ time: '', hour: 12, hint: 'around' });

  useEffect(() => {
    setInfo(compute(timezone));
    const id = setInterval(() => setInfo(compute(timezone)), intervalMs);
    return () => clearInterval(id);
  }, [timezone, intervalMs]);

  return info;
}
