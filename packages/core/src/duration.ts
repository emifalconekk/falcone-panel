const MM_SS = /^(\d{1,3}):([0-5]\d)$/;
const H_MM_SS = /^(\d{1,2}):([0-5]\d):([0-5]\d)$/;

/** Seconds from "mm:ss" or "h:mm:ss"; null for anything else. */
export function parseDuration(text: string): number | null {
  const short = MM_SS.exec(text.trim());
  if (short) return Number(short[1]) * 60 + Number(short[2]);
  const long = H_MM_SS.exec(text.trim());
  if (long) return Number(long[1]) * 3600 + Number(long[2]) * 60 + Number(long[3]);
  return null;
}

export function formatDuration(seconds: number): string {
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = String(total % 60).padStart(2, '0');
  if (hours === 0) return `${minutes}:${secs}`;
  return `${hours}:${String(minutes).padStart(2, '0')}:${secs}`;
}
