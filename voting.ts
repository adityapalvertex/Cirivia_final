/** Poll tally and lock decision, ported from prototype `lock` action. Host-only; ties need a host choice. */
export interface PollOption { id: string; votes: readonly string[] }

export type LockDecision =
  | { kind: 'no-votes' }
  | { kind: 'not-host' }
  | { kind: 'winner'; optionId: string }
  | { kind: 'tie'; optionIds: string[] };

export function decideLock(options: readonly PollOption[], hostId: string, actorId: string): LockDecision {
  if (hostId !== actorId) return { kind: 'not-host' };
  const max = Math.max(0, ...options.map((o) => o.votes.length));
  if (max === 0) return { kind: 'no-votes' };
  const lead = options.filter((o) => o.votes.length === max);
  if (lead.length > 1) return { kind: 'tie', optionIds: lead.map((o) => o.id) };
  return { kind: 'winner', optionId: lead[0]!.id };
}

/** Toggle one person's vote on one option; one vote per option per person, others untouched. */
export function toggleVote<T extends PollOption>(options: readonly T[], optionId: string, userId: string): T[] {
  return options.map((o) =>
    o.id !== optionId
      ? o
      : { ...o, votes: o.votes.includes(userId) ? o.votes.filter((v) => v !== userId) : [...o.votes, userId] },
  );
}
