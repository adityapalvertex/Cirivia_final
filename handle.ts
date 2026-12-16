/** Handle rules, ported from prototype `sendinvite` (app.js). */
export const HANDLE_RE = /^[a-z0-9._]{3,24}$/;

export type HandleResult =
  | { ok: true; handle: string }
  | { ok: false; reason: 'format' | 'self' | 'friend' };

/** Normalises "@Name " -> "name" (no @, lower case). */
export const normaliseHandle = (raw: string): string =>
  raw.trim().replace(/^@/, '').toLowerCase();

export function validateHandle(
  raw: string,
  ownHandle: string,
  friendHandles: readonly string[] = [],
): HandleResult {
  const h = normaliseHandle(raw);
  if (!HANDLE_RE.test(h)) return { ok: false, reason: 'format' };
  if (h === normaliseHandle(ownHandle)) return { ok: false, reason: 'self' };
  if (friendHandles.some((f) => normaliseHandle(f) === h)) return { ok: false, reason: 'friend' };
  return { ok: true, handle: h };
}

/** Deterministic friendship document id: both uids sorted and joined (matches firestore.rules). */
export const pairId = (a: string, b: string): string => (a < b ? `${a}_${b}` : `${b}_${a}`);
