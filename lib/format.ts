/**
 * Shared formatting and date helpers.
 *
 * Business timezone: Africa/Ouagadougou, which is UTC+0 all year (no DST), so a
 * "business day" is simply the UTC calendar date. Change BUSINESS_DAY_OFFSET_MS
 * if the business timezone ever changes.
 *
 * TODO(ICMA-42): agents are now assigned to an unloading site. Bamako and
 * Bobo-Dioulasso are also UTC+0, but Niamey is UTC+1: derive the offset from
 * the agent's site once sites come from the API.
 */
const BUSINESS_DAY_OFFSET_MS = 0;
const DAY_MS = 24 * 60 * 60 * 1000;

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function formatAmount(amount: number) {
  return `${amount.toLocaleString("fr-FR")} F`;
}

export function formatVolume(volume: number) {
  return `${volume.toFixed(2)} m³`;
}

/** "YYYY-MM-DD" of the business day containing `date`. */
export function businessDayKey(date: Date | string = new Date()) {
  const time = new Date(date).getTime() + BUSINESS_DAY_OFFSET_MS;
  return new Date(time).toISOString().slice(0, 10);
}

/** Whole business days elapsed from `from` to `to` (0 on the same day). */
export function daysSince(from: string, to: Date = new Date()) {
  const start = Date.parse(`${businessDayKey(from)}T00:00:00Z`);
  const end = Date.parse(`${businessDayKey(to)}T00:00:00Z`);
  return Math.round((end - start) / DAY_MS);
}

/** ISO timestamp `days` days before now (mock data helper). */
export function daysAgo(days: number, hour = 9) {
  const date = new Date(Date.now() - days * DAY_MS);
  date.setUTCHours(hour, 0, 0, 0);
  return date.toISOString();
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Client-generated unique id, used for idempotent operations and baskets. */
export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function matches(query: string, ...fields: (string | undefined)[]) {
  const needle = normalize(query);
  if (!needle) return true;
  return fields.some((field) => field !== undefined && normalize(field).includes(needle));
}
