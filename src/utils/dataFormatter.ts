export function formatDisplayDate(dateString: string | null | undefined): string {
  if (!dateString) return "-";
  try {
    // Fast-path extraction for YYYY-MM-DD strictly preventing timezone shifts
    const ymdMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (ymdMatch) {
      return `${ymdMatch[3]}-${ymdMatch[2]}-${ymdMatch[1]}`;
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
    
    const d = String(dateObj.getDate()).padStart(2, '0');
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const y = dateObj.getFullYear();
    const time = dateObj.toLocaleTimeString();
    
    return `${d}-${m}-${y} ${time}`;
  } catch {
    return "-";
  }
}