import { Response } from 'express';
import { query } from '../database/db';
import { AuthRequest, CreateConversationDto, SendMessageDto, Gender } from '../types';
import { sendSuccess, sendError } from '../utils/response';
import { NotFoundError, ValidationError } from '../utils/errors';
import { generateEmpatheticResponse } from '../services/aiService';
import { analyzeWithLocalPython } from '../services/localBullyingAnalysisService';
import {
  createInitialFollowUp,
  hasAnyPendingFollowUp,
} from '../services/followUpSchedulingService';
import { notifyCounselorsOfBullyingDetection } from '../services/notificationService';

async function persistMessageAnalysis(params: {
  conversationId: string;
  messageId?: string | null;
  source: 'CHAT' | 'ANALYZE';
  analyzedText?: string | null;
  bullyingType: string;
  severity: string;
  confidenceScore: number;
}) {
  await query(
    `INSERT INTO message_analysis (
      conversation_id, message_id, source, analyzed_text, bullying_type, severity, confidence_score
    ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      params.conversationId,
      params.messageId || null,
      params.source,
      params.analyzedText || null,
      params.bullyingType,
      params.severity,
      params.confidenceScore,
    ]
  );
}

let cachedBullyingTypes: Set<string> | null = null;

async function getDbBullyingTypes(): Promise<Set<string>> {
  if (cachedBullyingTypes) {
    return cachedBullyingTypes;
  }

  const result = await query(
    `SELECT unnest(enum_range(NULL::bullying_type))::text as value`
  );
  cachedBullyingTypes = new Set(
    result.rows.map((row: any) => String(row.value).toUpperCase())
  );
  return cachedBullyingTypes;
}

async function normalizeBullyingTypeForDb(rawType: string): Promise<string> {
  const value = (rawType || 'NONE').toUpperCase();
  const allowed = await getDbBullyingTypes();

  if (allowed.has(value)) {
    return value;
  }

  const fallbackCandidates: Record<string, string[]> = {
    AMENINTARE: ['AMENINTARE', 'MIXT', 'NONE'],
    EXCLUDERE: ['EXCLUDERE', 'SOCIAL', 'MIXT', 'NONE'],
    CYBER: ['CYBER', 'CYBERBULLYING', 'MIXT', 'NONE'],
    VERBAL: ['VERBAL', 'SOCIAL', 'MIXT', 'NONE'],
    DISCRIMINARE: ['DISCRIMINARE', 'SOCIAL', 'MIXT', 'NONE'],
    SEXUAL: ['SEXUAL', 'MIXT', 'NONE'],
    DOXXING: ['DOXXING', 'CYBER', 'CYBERBULLYING', 'MIXT', 'NONE'],
    SANTAJ: ['SANTAJ', 'AMENINTARE', 'MIXT', 'NONE'],
    MIXT: ['MIXT', 'NONE'],
    NONE: ['NONE', 'MIXT'],

    FIZIC: ['AMENINTARE', 'MIXT', 'NONE'],
  };

  const candidates = fallbackCandidates[value] || ['MIXT', 'NONE'];
  for (const candidate of candidates) {
    if (allowed.has(candidate)) {
      return candidate;
    }
  }

  return 'NONE';
}

async function createAutomaticFollowUp(params: {
  userId: string;
  conversationId: string;
  bullyingType: string;
  severity: string;
}) {
  const normalizedSeverity = params.severity.toUpperCase();
  const normalizedBullyingType = params.bullyingType.toUpperCase();
  const eligibleSeverities = new Set(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);

  if (!eligibleSeverities.has(normalizedSeverity) || normalizedBullyingType === 'NONE') {
    return;
  }

  if (await hasAnyPendingFollowUp(params.userId)) {
    return;
  }

  await createInitialFollowUp({
    userId: params.userId,
    conversationId: params.conversationId,
    severity: normalizedSeverity,
  });
}

async function notifyCounselorsIfNeeded(params: {
  userId: string;
  conversationId: string;
  bullyingType: string;
  severity: string;
}) {
  try {
    await notifyCounselorsOfBullyingDetection({
      studentUserId: params.userId,
      conversationId: params.conversationId,
      bullyingType: params.bullyingType,
      severity: params.severity,
    });
  } catch (notificationError) {
    console.warn('Failed to notify counselors of bullying detection:', notificationError);
  }
}

function getFallbackAnalysisFromText(content: string): {
  bullyingType: string;
  severity: string;
  confidenceScore: number;
} | null {
  const text = content.toLowerCase();
  const highSignals = ['bate', 'loveste', 'omor', 'amenint', 'violenta', 'moarte', 'cutit', 'sange'];
  const mediumSignals = ['exclud', 'ignora', 'umilesc', 'injura', 'hartu', 'cyber', 'zvonuri'];

  if (highSignals.some((token) => text.includes(token))) {
    return {
      bullyingType: 'AMENINTARE',
      severity: 'HIGH',
      confidenceScore: 0.7,
    };
  }

  if (mediumSignals.some((token) => text.includes(token))) {
    return {
      bullyingType: 'EXCLUDERE',
      severity: 'MEDIUM',
      confidenceScore: 0.6,
    };
  }

  return null;
}

export async function createConversation(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId!;
    const data: CreateConversationDto = req.body;

    const result = await query(
      `INSERT INTO conversations (user_id, title)
       VALUES ($1, $2)
       RETURNING
         id, user_id as "userId", title, is_active as "isActive",
         bullying_type as "bullyingType", severity, confidence_score as "confidenceScore",
         created_at as "createdAt", updated_at as "updatedAt", last_message_at as "lastMessageAt"`,
      [userId, data.title || 'Conversație nouă']
    );

    const conversation = result.rows[0];

    const countResult = await query(
      'SELECT COUNT(*) as count FROM messages WHERE conversation_id = $1',
      [conversation.id]
    );

    sendSuccess(res, {
      ...conversation,
      _count: { messages: parseInt(countResult.rows[0].count) },
    }, 'Conversation created', 201);
  } catch (error) {
    console.error('Create conversation error:', error);
    sendError(res, 'Failed to create conversation', 500);
  }
}

export async function getConversations(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId!;

    const result = await query(
      `SELECT
        c.id, c.user_id as "userId", c.title, c.is_active as "isActive",
        c.bullying_type as "bullyingType", c.severity, c.confidence_score as "confidenceScore",
        c.created_at as "createdAt", c.updated_at as "updatedAt", c.last_message_at as "lastMessageAt",
        COUNT(m.id) as message_count
      FROM conversations c
      LEFT JOIN messages m ON c.id = m.conversation_id
      WHERE c.user_id = $1
      GROUP BY c.id
      ORDER BY c.updated_at DESC
      LIMIT 50`,
      [userId]
    );

    const conversations = result.rows.map((row: any) => ({
      ...row,
      _count: { messages: parseInt(row.message_count) },
    }));

    sendSuccess(res, conversations);
  } catch (error) {
    console.error('Get conversations error:', error);
    sendError(res, 'Failed to get conversations', 500);
  }
}

export async function getConversation(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    const convResult = await query(
      `SELECT
        id, user_id as "userId", title, is_active as "isActive",
        bullying_type as "bullyingType", severity, confidence_score as "confidenceScore",
        created_at as "createdAt", updated_at as "updatedAt", last_message_at as "lastMessageAt"
      FROM conversations
      WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (convResult.rows.length === 0) {
      throw new NotFoundError('Conversation not found');
    }

    const conversation = convResult.rows[0];

    const messagesResult = await query(
      `SELECT
        id, conversation_id as "conversationId", content, role,
        model, tokens, created_at as "createdAt"
      FROM messages
      WHERE conversation_id = $1
      ORDER BY created_at ASC`,
      [id]
    );

    sendSuccess(res, {
      ...conversation,
      messages: messagesResult.rows,
    });
  } catch (error: any) {
    if (error instanceof NotFoundError) {
      return sendError(res, error.message, 404);
    }
    console.error('Get conversation error:', error);
    sendError(res, 'Failed to get conversation', 500);
  }
}

export async function sendMessage(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId!;
    const data: SendMessageDto = req.body;

    if (!data.content || !data.content.trim()) {
      throw new ValidationError('Message content required');
    }

    let conversationId: string;

    if (data.conversationId) {
      const convResult = await query(
        'SELECT id FROM conversations WHERE id = $1 AND user_id = $2',
        [data.conversationId, userId]
      );

      if (convResult.rows.length === 0) {
        throw new NotFoundError('Conversation not found');
      }

      conversationId = data.conversationId;
    } else {

      const newConvResult = await query(
        `INSERT INTO conversations (user_id, title)
         VALUES ($1, $2)
         RETURNING id`,
        [userId, 'Conversație nouă']
      );
      conversationId = newConvResult.rows[0].id;
    }

    const userMsgResult = await query(
      `INSERT INTO messages (conversation_id, content, role)
       VALUES ($1, $2, $3)
       RETURNING
         id, conversation_id as "conversationId", content, role,
         model, tokens, created_at as "createdAt"`,
      [conversationId, data.content, 'user']
    );
    const userMessage = userMsgResult.rows[0];

    const userResult = await query(
      'SELECT gender FROM users WHERE id = $1',
      [userId]
    );
    const userGender = userResult.rows[0]?.gender as Gender | undefined;

    const historyResult = await query(
      `SELECT role, content
       FROM messages
       WHERE conversation_id = $1
       ORDER BY created_at ASC`,
      [conversationId]
    );

    const conversationHistory = historyResult.rows.map((msg: any) => ({
      role: msg.role,
      content: msg.content,
    }));

    const recentContextResult = await query(
      `SELECT c.title, m.content as last_user_message, c.bullying_type, c.severity
       FROM conversations c
       LEFT JOIN LATERAL (
         SELECT content FROM messages
         WHERE conversation_id = c.id AND role = 'user'
         ORDER BY created_at DESC LIMIT 1
       ) m ON true
       WHERE c.user_id = $1
         AND c.id != $2
         AND c.created_at >= NOW() - INTERVAL '24 hours'
       ORDER BY c.updated_at DESC
       LIMIT 3`,
      [userId, conversationId]
    );

    let previousSessionContext = '';
    if (recentContextResult.rows.length > 0) {
      const summaries = recentContextResult.rows
        .filter((r: any) => r.last_user_message)
        .map((r: any) => {
          let summary = `- A vorbit despre: "${r.last_user_message?.substring(0, 100)}..."`;
          if (r.bullying_type && r.bullying_type !== 'NONE') {
            summary += ` (tip: ${r.bullying_type})`;
          }
          return summary;
        });

      if (summaries.length > 0) {
        previousSessionContext = `\n\n[CONTEXT DIN CONVERSAȚII ANTERIOARE AZI/IERI]:\n${summaries.join('\n')}`;
      }
    }

    const enrichedHistory = previousSessionContext
      ? [{ role: 'system', content: previousSessionContext }, ...conversationHistory]
      : conversationHistory;

    const aiResponse = await generateEmpatheticResponse(
      data.content,
      enrichedHistory,
      userGender
    );

    const aiMsgResult = await query(
      `INSERT INTO messages (conversation_id, content, role, model)
       VALUES ($1, $2, $3, $4)
       RETURNING
         id, conversation_id as "conversationId", content, role,
         model, tokens, created_at as "createdAt"`,
      [conversationId, aiResponse, 'assistant', process.env.OPENAI_FINETUNED_MODEL || 'gpt-4o-mini']
    );
    const aiMessage = aiMsgResult.rows[0];

    let analysisForConversation: {
      bullyingType: string;
      severity: string;
      confidenceScore: number;
    } | null = null;
    try {
      const analysis = await analyzeWithLocalPython(data.content);
      analysisForConversation = {
        bullyingType: await normalizeBullyingTypeForDb(analysis.bullyingType),
        severity: analysis.severity,
        confidenceScore: analysis.confidenceScore,
      };
    } catch (analysisError) {
      console.warn('Bullying analysis failed in sendMessage, continuing without persistence:', analysisError);
      const fallbackAnalysis = getFallbackAnalysisFromText(data.content);
      if (fallbackAnalysis) {
        analysisForConversation = {
          ...fallbackAnalysis,
          bullyingType: await normalizeBullyingTypeForDb(fallbackAnalysis.bullyingType),
        };
      }
    }

    if (analysisForConversation) {
      try {
        await persistMessageAnalysis({
          conversationId,
          messageId: userMessage.id,
          source: 'CHAT',
          analyzedText: data.content.trim(),
          bullyingType: analysisForConversation.bullyingType,
          severity: analysisForConversation.severity,
          confidenceScore: analysisForConversation.confidenceScore,
        });
      } catch (persistError) {
        console.warn('Failed to persist message analysis in sendMessage:', persistError);
      }

      try {
        await createAutomaticFollowUp({
          userId,
          conversationId,
          bullyingType: analysisForConversation.bullyingType,
          severity: analysisForConversation.severity,
        });
      } catch (followUpError) {
        console.warn('Failed to auto-create follow-up in sendMessage:', followUpError);
      }

      await notifyCounselorsIfNeeded({
        userId,
        conversationId,
        bullyingType: analysisForConversation.bullyingType,
        severity: analysisForConversation.severity,
      });

      await query(
        `UPDATE conversations
         SET bullying_type = CASE
               WHEN $2::bullying_type = 'NONE'::bullying_type
                    AND bullying_type IS NOT NULL
                    AND bullying_type <> 'NONE'::bullying_type
                 THEN bullying_type
               ELSE $2::bullying_type
             END,
             severity = CASE
               WHEN $2::bullying_type = 'NONE'::bullying_type
                    AND bullying_type IS NOT NULL
                    AND bullying_type <> 'NONE'::bullying_type
                 THEN severity
               ELSE $3::severity_level
             END,
             confidence_score = CASE
               WHEN $2::bullying_type = 'NONE'::bullying_type
                    AND bullying_type IS NOT NULL
                    AND bullying_type <> 'NONE'::bullying_type
                 THEN confidence_score
               ELSE $4
             END,
             last_message_at = CURRENT_TIMESTAMP,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [
          conversationId,
          analysisForConversation.bullyingType,
          analysisForConversation.severity,
          analysisForConversation.confidenceScore,
        ]
      );
    } else {
      await query(
        `UPDATE conversations
         SET last_message_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [conversationId]
      );
    }

    const convResult = await query(
      `SELECT
        id, user_id as "userId", title, is_active as "isActive",
        bullying_type as "bullyingType", severity, confidence_score as "confidenceScore",
        created_at as "createdAt", updated_at as "updatedAt", last_message_at as "lastMessageAt"
      FROM conversations
      WHERE id = $1`,
      [conversationId]
    );

    sendSuccess(res, {
      conversation: {
        ...convResult.rows[0],
        messages: [userMessage, aiMessage],
      },
      userMessage,
      aiMessage,
    }, 'Message sent');
  } catch (error: any) {
    if (error instanceof ValidationError || error instanceof NotFoundError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Send message error:', error);
    sendError(res, 'Failed to send message', 500);
  }
}

export async function analyzeMessage(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId!;
    const { content, screenshot, conversationId } = req.body as {
      content?: string;
      screenshot?: string;
      conversationId?: string;
    };

    if (!content && !screenshot) {
      throw new ValidationError('Content or screenshot required');
    }

    let screenshotBase64: string | undefined;
    if (screenshot) {
      screenshotBase64 = screenshot.replace(/^data:image\/\w+;base64,/, '');
    }

    const analysis = await analyzeWithLocalPython(content || '', screenshotBase64);
    const normalizedBullyingType = await normalizeBullyingTypeForDb(analysis.bullyingType);

    let persistedConversationId: string | null = null;
    try {
      if (conversationId) {
        const convResult = await query(
          'SELECT id FROM conversations WHERE id = $1 AND user_id = $2',
          [conversationId, userId]
        );
        if (convResult.rows.length === 0) {
          throw new NotFoundError('Conversation not found');
        }

        await query(
          `UPDATE conversations
           SET bullying_type = CASE
                 WHEN $2::bullying_type = 'NONE'::bullying_type
                      AND bullying_type IS NOT NULL
                      AND bullying_type <> 'NONE'::bullying_type
                   THEN bullying_type
                 ELSE $2::bullying_type
               END,
               severity = CASE
                 WHEN $2::bullying_type = 'NONE'::bullying_type
                      AND bullying_type IS NOT NULL
                      AND bullying_type <> 'NONE'::bullying_type
                   THEN severity
                 ELSE $3::severity_level
               END,
               confidence_score = CASE
                 WHEN $2::bullying_type = 'NONE'::bullying_type
                      AND bullying_type IS NOT NULL
                      AND bullying_type <> 'NONE'::bullying_type
                   THEN confidence_score
                 ELSE $4
               END,
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $1`,
          [conversationId, normalizedBullyingType, analysis.severity, analysis.confidenceScore]
        );

        try {
          await persistMessageAnalysis({
            conversationId,
            messageId: null,
            source: 'ANALYZE',
            analyzedText: content?.trim() || null,
            bullyingType: normalizedBullyingType,
            severity: analysis.severity,
            confidenceScore: analysis.confidenceScore,
          });
        } catch (persistAnalysisError) {
          console.warn('Failed to persist analysis record for existing conversation:', persistAnalysisError);
        }
        try {
          await createAutomaticFollowUp({
            userId,
            conversationId,
            bullyingType: normalizedBullyingType,
            severity: analysis.severity,
          });
        } catch (followUpError) {
          console.warn('Failed to auto-create follow-up for existing conversation analysis:', followUpError);
        }
        await notifyCounselorsIfNeeded({
          userId,
          conversationId,
          bullyingType: normalizedBullyingType,
          severity: analysis.severity,
        });
        persistedConversationId = conversationId;
      } else {
        const title =
          (content && content.trim())
            ? content.trim().slice(0, 60)
            : 'Analiză screenshot';

        const newConvResult = await query(
          `INSERT INTO conversations (user_id, title, bullying_type, severity, confidence_score, last_message_at)
           VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
           RETURNING id`,
          [userId, title, normalizedBullyingType, analysis.severity, analysis.confidenceScore]
        );
        const newConversationId = newConvResult.rows[0].id as string;
        persistedConversationId = newConversationId;

        let analyzedMessageId: string | null = null;
        if (content && content.trim()) {
          const messageResult = await query(
            `INSERT INTO messages (conversation_id, content, role)
             VALUES ($1, $2, $3)
             RETURNING id`,
            [newConversationId, content.trim(), 'user']
          );
          analyzedMessageId = messageResult.rows[0]?.id || null;
        }

        try {
          await persistMessageAnalysis({
            conversationId: newConversationId,
            messageId: analyzedMessageId,
            source: 'ANALYZE',
            analyzedText: content?.trim() || null,
            bullyingType: normalizedBullyingType,
            severity: analysis.severity,
            confidenceScore: analysis.confidenceScore,
          });
        } catch (persistAnalysisError) {
          console.warn('Failed to persist analysis record for new conversation:', persistAnalysisError);
        }
        try {
          await createAutomaticFollowUp({
            userId,
            conversationId: newConversationId,
            bullyingType: normalizedBullyingType,
            severity: analysis.severity,
          });
        } catch (followUpError) {
          console.warn('Failed to auto-create follow-up for new conversation analysis:', followUpError);
        }
        await notifyCounselorsIfNeeded({
          userId,
          conversationId: newConversationId,
          bullyingType: normalizedBullyingType,
          severity: analysis.severity,
        });
      }
    } catch (persistError) {
      if (persistError instanceof NotFoundError) {
        throw persistError;
      }
      console.warn('Analyze persistence failed, returning analysis response:', persistError);
    }

    sendSuccess(
      res,
      {
        ...analysis,
        conversationId: persistedConversationId,
      },
      'Analysis complete'
    );
  } catch (error: any) {
    if (error instanceof ValidationError || error instanceof NotFoundError) {
      return sendError(res, error.message, error instanceof ValidationError ? 400 : 404);
    }
    console.error('Analyze message error:', error);
    const message =
      error instanceof Error && error.message
        ? error.message
        : 'Nu am putut analiza mesajul. Te rugăm să încerci din nou.';
    sendError(res, message, 500);
  }
}
