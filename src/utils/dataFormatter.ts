export function formatDisplayDate(dateString: string | null | undefined): string {
  if (!dateString) return "-";
  try {
    const formatted = parseDisplayDate(dateString);
    if (formatted) return dateString;
    if (/^\d{2}[-/]\d{2}[-/]\d{4}$/.test(dateString)) {
      const normalized = dateString.replaceAll("/", "-");
      return parseDisplayDate(normalized) ? normalized : "-";
    }
    // Fast-path extraction for YYYY-MM-DD strictly preventing timezone shifts
    const ymdMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T.*$)/);
    if (ymdMatch) {
      const display = `${ymdMatch[3]}-${ymdMatch[2]}-${ymdMatch[1]}`;
      return parseDisplayDate(display) ? display : "-";
    }
    
    const dateObj = new Date(dateString);
    if (isNaN(dateObj.getTime())) return "-";
    
    // Utilize UTC extraction to strictly adhere to the database payload's calendar date
    const d = String(dateObj.getUTCDate()).padStart(2, '0');
    const m = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
    const y = dateObj.getUTCFullYear();
    
    return `${d}-${m}-${y}`;
  } catch {
    return "-";
  }
}

export function formatDisplayDateTime(dateString: string | null | undefined): string {
  if (!dateString) return "-";
  try {
    const dateObj = new Date(dateString);
    if (isNaN(dateObj.getTime())) return "-";
    
    const iso = new Date(dateObj.getTime() + 330 * 60 * 1000).toISOString();
    const date = iso.slice(0, 10).split("-").reverse().join("-");
    return `${date} ${iso.slice(11, 19)} IST`;
  } catch {
    return "-";
  }
}

/** Convert a strict DD-MM-YYYY calendar date to the existing ISO API format. */
export function parseDisplayDate(value: string): string | null {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  if (!match || match[3] === "0000") return null;
  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  const parsed = new Date(iso + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === iso ? iso : null;
}

/** Display the Indian business date for timestamps. */
export function formatLocalDisplayDate(value: string | null | undefined): string {
  return formatDisplayDateTime(value).split(" ")[0];
}

export function currentIstYear(): number {
  return Number(formatLocalDisplayDate(new Date().toISOString()).slice(-4));
}
