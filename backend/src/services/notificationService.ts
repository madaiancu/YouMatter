import { query } from '../database/db';
import { NotificationType } from '../types';

const SEVERITY_RANK: Record<string, number> = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
  CRITICAL: 4,
};

const MIN_NOTIFY_SEVERITY = SEVERITY_RANK.MEDIUM;

const BULLYING_TYPE_LABELS: Record<string, string> = {
  VERBAL: 'verbal',
  FIZIC: 'amenințare',
  SOCIAL: 'excludere',
  CYBER: 'cyber',
  CYBERBULLYING: 'cyber',
  AMENINTARE: 'amenințare',
  EXCLUDERE: 'excludere',
  DISCRIMINARE: 'discriminare',
  SEXUAL: 'sexual',
  DOXXING: 'doxxing',
  SANTAJ: 'șantaj',
  MIXT: 'mixt',
};

const SEVERITY_LABELS: Record<string, string> = {
  MEDIUM: 'medie',
  HIGH: 'ridicată',
  CRITICAL: 'critică',
};

function counselorNotificationLink(conversationId: string): string {
  return `/consilier?conversation=${conversationId}`;
}

export async function notifyCounselorsOfBullyingDetection(params: {
  studentUserId: string;
  conversationId: string;
  bullyingType: string;
  severity: string;
}): Promise<void> {
  const bullyingType = params.bullyingType.toUpperCase();
  const severity = params.severity.toUpperCase();

  if (bullyingType === 'NONE') {
    return;
  }

  if ((SEVERITY_RANK[severity] || 0) < MIN_NOTIFY_SEVERITY) {
    return;
  }

  const link = counselorNotificationLink(params.conversationId);

  const existingResult = await query(
    `SELECT id FROM notifications WHERE type = $1 AND link = $2 LIMIT 1`,
    [NotificationType.CASE_ALERT, link]
  );
  if (existingResult.rows.length > 0) {
    return;
  }

  const studentResult = await query(
    `SELECT school_id FROM users WHERE id = $1`,
    [params.studentUserId]
  );
  const schoolId = studentResult.rows[0]?.school_id as string | undefined;
  if (!schoolId) {
    return;
  }

  const counselorsResult = await query(
    `SELECT id FROM users WHERE school_id = $1 AND role IN ('CONSILIER', 'ADMIN')`,
    [schoolId]
  );
  if (counselorsResult.rows.length === 0) {
    return;
  }

  const typeLabel = BULLYING_TYPE_LABELS[bullyingType] || bullyingType.toLowerCase();
  const severityLabel = SEVERITY_LABELS[severity] || severity.toLowerCase();
  const title = 'Situație nouă detectată';
  const message = `Conversație monitorizată: bullying ${typeLabel}, severitate ${severityLabel} (date anonimizate).`;

  for (const counselor of counselorsResult.rows) {
    await query(
      `INSERT INTO notifications (user_id, type, title, message, link)
       VALUES ($1, $2, $3, $4, $5)`,
      [counselor.id, NotificationType.CASE_ALERT, title, message, link]
    );
  }
}
