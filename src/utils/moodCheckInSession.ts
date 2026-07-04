const DISMISS_PREFIX = 'youmatter_mood_checkin_dismissed_';

export function clearMoodCheckInDismiss(userId: string): void {
  sessionStorage.removeItem(`${DISMISS_PREFIX}${userId}`);
}
