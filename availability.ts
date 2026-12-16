/** Free-time overlap, ported from prototype (windows/best/booked in app.js).
 *  Grid: day 0..6 (Mon..Sun), hour 8..21 (a cell = the hour starting at h). */
export type Grid = boolean[][]; // [day][hour 0..23]
export interface Slot { d: number; s: number; e: number }
export interface Window extends Slot { len: number }
export interface ConfirmedPlan { status: string; slot?: Slot | null; going: readonly string[] }
export interface Person { id: string; grid: Grid }
export interface Now { d: number; h: number }

export const DAY_START = 8;
export const DAY_END = 22;

export function isBooked(id: string, d: number, h: number, plans: readonly ConfirmedPlan[]): boolean {
  return plans.some(
    (m) => m.status === 'confirmed' && !!m.slot && m.slot.d === d && h >= m.slot.s && h < m.slot.e && m.going.includes(id),
  );
}

export function isFree(p: Person | undefined, d: number, h: number, plans: readonly ConfirmedPlan[]): boolean {
  return !!p && !!p.grid[d]?.[h] && !isBooked(p.id, d, h, plans);
}

/** Contiguous windows (>= minLen hours) when EVERY listed person is free. Empty list => []. */
export function windows(
  people: readonly (Person | undefined)[],
  plans: readonly ConfirmedPlan[],
  now: Now,
  minLen = 2,
): Window[] {
  if (people.length === 0) return [];
  const out: Window[] = [];
  for (let d = 0; d < 7; d++) {
    let s: number | null = null;
    for (let h = DAY_START; h <= DAY_END; h++) {
      const ok = h < DAY_END && (d > now.d || h >= now.h) && people.every((p) => isFree(p, d, h, plans));
      if (ok && s === null) s = h;
      if (!ok && s !== null) {
        if (h - s >= minLen) out.push({ d, s, e: h, len: h - s });
        s = null;
      }
    }
  }
  return out;
}

/** Longest first, then earliest. */
export const best = (w: Window[], n = 5): Window[] =>
  [...w].sort((a, b) => b.len - a.len || a.d - b.d || a.s - b.s).slice(0, n);

export function freeHours(p: Person | undefined, plans: readonly ConfirmedPlan[]): number {
  let n = 0;
  for (let d = 0; d < 7; d++) for (let h = DAY_START; h < DAY_END; h++) if (isFree(p, d, h, plans)) n++;
  return n;
}
