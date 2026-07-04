export enum UserRole {
  ELEV = 'ELEV',
  CONSILIER = 'CONSILIER',
  ADMIN = 'ADMIN',
}

export enum Gender {
  BAIAT = 'BAIAT',
  FATA = 'FATA',
}

export enum BullyingType {
  VERBAL = 'VERBAL',
  AMENINTARE = 'AMENINTARE',
  DISCRIMINARE = 'DISCRIMINARE',
  SEXUAL = 'SEXUAL',
  CYBER = 'CYBER',
  DOXXING = 'DOXXING',
  SANTAJ = 'SANTAJ',
  EXCLUDERE = 'EXCLUDERE',
  MIXT = 'MIXT',
  NONE = 'NONE',
}

export enum SeverityLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum CaseStatus {
  NOU = 'NOU',
  IN_PROGRES = 'IN_PROGRES',
  REZOLVAT = 'REZOLVAT',
  ESCALADAT = 'ESCALADAT',
  INCHIS = 'INCHIS',
}

export enum TestType {
  AUTO_EVALUARE = 'AUTO_EVALUARE',
  EMPATIE = 'EMPATIE',
  QUIZ_EDUCATIONAL = 'QUIZ_EDUCATIONAL',
  PERSONALITATE = 'PERSONALITATE',
  REZILIENTA = 'REZILIENTA',
}

export enum MoodLevel {
  FOARTE_RAU = 'FOARTE_RAU',
  RAU = 'RAU',
  NEUTRU = 'NEUTRU',
  BINE = 'BINE',
  FOARTE_BINE = 'FOARTE_BINE',
}

export enum FollowUpStatus {
  PENDING = 'PENDING',
  RESPONDED = 'RESPONDED',
  COMPLETED = 'COMPLETED',
  DECLINED = 'DECLINED',
}

export enum NotificationType {
  FOLLOW_UP = 'FOLLOW_UP',
  CASE_ALERT = 'CASE_ALERT',
  CASE_UPDATE = 'CASE_UPDATE',
  TEST_REMINDER = 'TEST_REMINDER',
  MOOD_REMINDER = 'MOOD_REMINDER',
  SYSTEM = 'SYSTEM',
}

export enum BadgeType {
  PRIMA_CONVERSATIE = 'PRIMA_CONVERSATIE',
  PRIMUL_PAS = 'PRIMUL_PAS',
  CURAJOS = 'CURAJOS',
  REZILIENT = 'REZILIENT',
  EMPATIC = 'EMPATIC',
  INVATA_MULT = 'INVATA_MULT',
  AJUTOR_CAUTAT = 'AJUTOR_CAUTAT',
  STREAK_7 = 'STREAK_7',
  STREAK_30 = 'STREAK_30',
}

export interface AuthRequest extends Express.Request {
  userId?: string;
  user?: {
    id: string;
    email: string;
    role: UserRole;
    name: string;
  };
}

export interface CreateUserDto {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  gender?: Gender;
  age?: number;
  class?: string;
  schoolId?: string;
  schoolName?: string;
  schoolCity?: string;
  function?: string;
  accessCode?: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface CreateConversationDto {
  title?: string;
}

export interface SendMessageDto {
  content: string;
  conversationId?: string;
}

export interface AnalysisResult {
  bullyingType: BullyingType;
  severity: SeverityLevel;
  confidenceScore: number;
  recommendations?: string[];
}

export interface CreateCaseDto {
  studentId?: string;
  title: string;
  description: string;
  bullyingType: BullyingType;
  severity: SeverityLevel;
  conversationId?: string;
}

export interface UpdateCaseDto {
  title?: string;
  description?: string;
  status?: CaseStatus;
  actions?: string;
  notes?: string;
}

export interface CreateTestResultDto {
  testType: TestType;
  score?: number;
  result?: any;
  answers?: any;
}

export interface CreateMoodEntryDto {
  mood: MoodLevel;
  score: number;
  notes?: string;
  emotions?: string[];
}

export interface CreateFollowUpDto {
  message: string;
  scheduledFor: Date;
  conversationId?: string;
}

export interface UpdateFollowUpDto {
  status?: FollowUpStatus;
  response?: string;
  talkedToAdult?: boolean;
  adultType?: string;
  responseType?: 'talked' | 'not_yet' | 'dont_want' | 'feeling_better';
}

export interface CreateNotificationDto {
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
}
