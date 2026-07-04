const SESSION_PREFIX = 'youmatter_followup_done_';

export function markFollowUpDoneThisSession(userId: string): void {
  sessionStorage.setItem(`${SESSION_PREFIX}${userId}`, '1');
}

export function isFollowUpDoneThisSession(userId: string): boolean {
  return sessionStorage.getItem(`${SESSION_PREFIX}${userId}`) === '1';
}

export function clearFollowUpSessionFlags(): void {
  for (const key of Object.keys(sessionStorage)) {
    if (key.startsWith(SESSION_PREFIX)) {
      sessionStorage.removeItem(key);
    }
  }
}
