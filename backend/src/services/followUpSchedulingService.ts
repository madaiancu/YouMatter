import { query } from '../database/db';

export const REMINDER_INTERVAL_DAYS: Record<string, number> = {
  LOW: 8,
  MEDIUM: 5,
  HIGH: 1,
  CRITICAL: 1,
};

export const INITIAL_SCHEDULE_HOURS: Record<string, number> = {
  LOW: 72,
  MEDIUM: 48,
  HIGH: 24,
  CRITICAL: 24,
};

export async function hasAnyPendingFollowUp(userId: string): Promise<boolean> {
  const result = await query(
    `SELECT id FROM follow_ups WHERE user_id = $1 AND status = 'PENDING' LIMIT 1`,
    [userId]
  );
  return result.rows.length > 0;
}

export async function getReminderIntervalDays(conversationId?: string | null): Promise<number> {
  if (!conversationId) {
    return REMINDER_INTERVAL_DAYS.MEDIUM;
  }

  const severityResult = await query(
    `SELECT COALESCE(ma_latest.severity, c.severity) as severity
     FROM conversations c
     LEFT JOIN LATERAL (
       SELECT ma.severity
       FROM message_analysis ma
       WHERE ma.conversation_id = c.id
       ORDER BY ma.created_at DESC
       LIMIT 1
     ) ma_latest ON true
     WHERE c.id = $1
     LIMIT 1`,
    [conversationId]
  );

  const severity = String(severityResult.rows[0]?.severity || 'MEDIUM').toUpperCase();
  return REMINDER_INTERVAL_DAYS[severity] || REMINDER_INTERVAL_DAYS.MEDIUM;
}

export async function getHighestSeverityConversationId(
  userId: string,
  conversationIds: (string | null)[]
): Promise<string | null> {
  const ids = conversationIds.filter(Boolean) as string[];
  if (ids.length === 0) return null;
  if (ids.length === 1) return ids[0];

  const severityOrder: Record<string, number> = {
    LOW: 1,
    MEDIUM: 2,
    HIGH: 3,
    CRITICAL: 4,
  };

  const result = await query(
    `SELECT c.id,
            COALESCE(ma_latest.severity, c.severity) as severity
     FROM conversations c
     LEFT JOIN LATERAL (
       SELECT ma.severity
       FROM message_analysis ma
       WHERE ma.conversation_id = c.id
       ORDER BY ma.created_at DESC
       LIMIT 1
     ) ma_latest ON true
     WHERE c.id = ANY($1::uuid[]) AND c.user_id = $2`,
    [ids, userId]
  );

  let bestId: string | null = ids[0];
  let bestRank = 0;
  for (const row of result.rows) {
    const rank = severityOrder[String(row.severity || 'MEDIUM').toUpperCase()] || 2;
    if (rank > bestRank) {
      bestRank = rank;
      bestId = row.id;
    }
  }
  return bestId;
}

export async function createInitialFollowUp(params: {
  userId: string;
  conversationId: string;
  severity: string;
}): Promise<boolean> {
  const normalizedSeverity = params.severity.toUpperCase();
  const scheduleHours =
    INITIAL_SCHEDULE_HOURS[normalizedSeverity] ?? INITIAL_SCHEDULE_HOURS.MEDIUM;

  const followUpMessage =
    normalizedSeverity === 'CRITICAL'
      ? 'Vreau sa verific cum esti. Daca te simti in pericol, spune unui adult de incredere chiar azi.'
      : normalizedSeverity === 'HIGH'
        ? 'Revin cu un mesaj de follow-up. Ai reusit sa vorbesti cu un adult de incredere despre ce s-a intamplat?'
        : 'Revin cu un mesaj de follow-up. Cum te simti acum dupa ce ai vorbit cu mine?';

  await query(
    `INSERT INTO follow_ups (user_id, conversation_id, message, scheduled_for)
     VALUES ($1, $2, $3, NOW() + ($4 || ' hours')::interval)`,
    [params.userId, params.conversationId, followUpMessage, scheduleHours]
  );
  return true;
}

export async function createReminderFollowUp(
  userId: string,
  conversationId: string | null,
  intervalDays: number
): Promise<void> {
  const message =
    'Check-in: Cum te simți acum? Dacă poți, încearcă să vorbești cu un adult de încredere.';
  await query(
    `INSERT INTO follow_ups (user_id, conversation_id, message, scheduled_for, adult_type)
     VALUES ($1, $2, $3, CURRENT_TIMESTAMP + ($4 || ' days')::interval, 'AUTO_REMINDER')`,
    [userId, conversationId, message, intervalDays]
  );
}
