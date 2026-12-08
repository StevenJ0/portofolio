// No current activity has been verified for publication yet.
export type NowContent = { status: 'draft' | 'published'; entries: readonly string[] };
export const now: NowContent = { status: 'draft', entries: [] };
