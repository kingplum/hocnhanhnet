export type ActiveTab =
  | 'home'
  | 'formulas'
  | 'tips'
  | 'exams'
  | 'planner'
  | 'tutor';

export type SubjectName =
  | 'Toán học'
  | 'Vật lý'
  | 'Hóa học'
  | 'Ngữ văn'
  | 'Tiếng Anh'
  | 'Sinh học'
  | 'Ôn thi';

export type GradeLevel = 'Lớp 10' | 'Lớp 11' | 'Lớp 12' | 'THPTQG';

export interface SectionStyleConfig {
  mode: 'default' | 'solid' | 'gradient' | 'image';
  solidColor: string;
  gradientType: 'linear' | 'radial' | 'conic';
  gradientAngle: number;
  gradientFrom: string;
  gradientTo: string;
  imageUrl: string;
  overlayColor: string;
  overlayOpacity: number;
  bgSize: 'cover' | 'contain' | 'auto';
  bgPosition: 'center' | 'top' | 'bottom';
  bgRepeat: 'no-repeat' | 'repeat';
  textColor: string;
  headingColor: string;
  accentColor: string;
}

export interface PageSeoConfig {
  id: string;
  label: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  heroHeading?: string;
  heroSubheading?: string;
}

export interface PaginationColors {
  buttonBg: string;
  buttonText: string;
  buttonBorder: string;
  activeBg: string;
  activeText: string;
}

export interface PaginationListConfig {
  mode: 'pages' | 'loadMore' | 'all';
  pageSize: number;
  prevLabel: string;
  nextLabel: string;
  loadMoreLabel: string;
  collapseLabel: string;
  summaryTemplate: string;
  useCustomColors: boolean;
  colors: PaginationColors;
}

export interface LanguageItem {
  code: string;
  label: string;
  name: string;
}

export interface QuickAccessTile {
  id: string;
  title: string;
  description: string;
  iconName: string;
  iconImageUrl?: string;
  iconColor: string;
  iconBg: string;
  targetTab: ActiveTab;
  badgeText?: string;
  visible: boolean;
}

export interface FormulaEntry {
  label: string;
  expression: string;
  note: string;
}

export interface FormulaItem {
  id: string;
  title: string;
  subject: SubjectName;
  grade: GradeLevel;
  summary: string;
  entries: FormulaEntry[];
  quickTip: string;
  showOnHome: boolean;
  order: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sectionTitle?: string;
  passage?: string;
}

export interface TrueFalseStatement {
  label: 'a' | 'b' | 'c' | 'd';
  text: string;
  isTrue: boolean;
  explanation: string;
}

export interface TrueFalseQuestion {
  prompt: string;
  statements: TrueFalseStatement[];
}

export interface ShortAnswerQuestion {
  question: string;
  correctAnswer: string;
  acceptedAnswers?: string[];
  unit?: string;
  explanation: string;
}

export interface StudyArticleItem {
  id: string;
  title: string;
  subject: SubjectName;
  grade: GradeLevel;
  summary: string;
  readMinutes: number;
  keyPoints: string[];
  memoryHacks: string[];
  commonTraps: string[];
  markdownContent: string;
  quickQuiz: QuizQuestion[];
  source: 'curated' | 'ai_schedule' | 'auto_cms';
  scheduleSlotLabel?: string;
  sourceLinks?: Array<{ title?: string; url: string }>;
  createdAt: string;
  showOnHome: boolean;
  order: number;
}

export interface MockExamItem {
  id: string;
  title: string;
  subject: SubjectName;
  grade: GradeLevel;
  year: string;
  examCode?: string;
  structureLabel?: string;
  durationMinutes: number;
  difficulty: 'Cơ bản' | 'Chuẩn THPTQG' | 'Vận dụng cao';
  questions: QuizQuestion[];
  trueFalseQuestions?: TrueFalseQuestion[];
  shortAnswerQuestions?: ShortAnswerQuestion[];
  scoringWeights?: {
    mcqPoints: number;
    shortAnswerPoints: number;
  };
  showOnHome: boolean;
  order: number;
}

export interface MediaLibraryItem {
  id: string;
  name: string;
  url: string;
  createdAt: string;
}

export interface CmsData {
  brand: {
    namePrefix: string;
    nameAccent: string;
    tagline: string;
    copyright: string;
    logoIcon: string;
    logoImageUrl: string;
  };
  theme: {
    primaryColor: string;
    bgMain: string;
    bgAlt: string;
    accentOrange: string;
  };
  hero: {
    headlineDark: string;
    headlineAccent: string;
    subtitle: string;
    searchHeading: string;
    searchPlaceholder: string;
    quickTags: string[];
    stats: Array<{ value: string; label: string; color: string; bg: string; iconName: string }>;
  };
  examBanner: {
    title: string;
    description: string;
    ctaLabel: string;
    card1Title: string;
    card1Points: string[];
    card2Title: string;
    card2Points: string[];
  };
  valueProps: Array<{
    id: string;
    title: string;
    description: string;
    iconName: string;
    iconColor: string;
    iconBg: string;
  }>;
  sectionOrder: string[];
  sectionVisibility: Record<string, boolean>;
  sectionStyles: Record<string, SectionStyleConfig>;
  pages: Record<string, PageSeoConfig>;
  pagination: {
    defaultColors: PaginationColors;
    lists: {
      formulas: PaginationListConfig;
      tips: PaginationListConfig;
      exams: PaginationListConfig;
    };
  };
  languages: {
    sourceLang: string;
    enabled: LanguageItem[];
  };
  allowSearchIndex: boolean;
  quickAccess: QuickAccessTile[];
  formulas: FormulaItem[];
  tips: StudyArticleItem[];
  exams: MockExamItem[];
  media: MediaLibraryItem[];
}

export interface AdminProfile {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  avatarUrl: string;
  bio: string;
}

export interface EmailPublicConfig {
  provider: 'gmail_oauth' | 'smtp';
  notifyEmails: string;
  enableNotifications: boolean;
  autoReplyStudent: boolean;
  gmailClientId: string;
  hasGmailClientSecret: boolean;
  gmailConnected: boolean;
  gmailEmail: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  hasSmtpPassword: boolean;
  fromName: string;
}

export interface StudentInquiry {
  id: string;
  studentName: string;
  email: string;
  grade: string;
  topic: string;
  message: string;
  createdAt: string;
}

// Student Local Study State
export interface ScheduleSlot {
  id: string;
  dayOfWeek: 'Thứ 2' | 'Thứ 3' | 'Thứ 4' | 'Thứ 5' | 'Thứ 6' | 'Thứ 7' | 'Chủ nhật';
  startTime: string;
  endTime: string;
  subject: SubjectName;
  grade: GradeLevel;
  topic: string;
  examBlock: 'Khối A00' | 'Khối A01' | 'Khối B00' | 'Khối D01' | 'Khối C00';
  priority: 'Cao' | 'Trung bình' | 'Ôn nhẹ';
  completed: boolean;
  linkedArticleId?: string;
}

export interface StudentGoal {
  studentName: string;
  grade: GradeLevel;
  examBlock: 'Khối A00' | 'Khối A01' | 'Khối B00' | 'Khối D01' | 'Khối C00';
  targetUniversity: string;
  targetScore: number;
  examDate: string;
  completedMilestones: string[];
  focusedMinutesToday: number;
  pomodoroSessionsCompleted: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  imagePreview?: string;
  subject?: string;
  timestamp: string;
}

// Admin Scheduled Auto-Publisher & Editorial Review Queue
export type AutoEngineType = 'gemini_free' | 'internal_engine';
export type AutoPublishMode = 'review_then_auto_publish' | 'manual_approval' | 'instant_publish';
export type AutoFrequency = 'daily' | 'every_2_days' | 'every_3_days' | 'weekly';

export interface AutoTopicItem {
  id: string;
  subject: SubjectName;
  grade: GradeLevel;
  topic: string;
  keywords: string;
  style: 'quick_summary' | 'memory_hacks' | 'exam_strategy' | 'deep_guide';
  status: 'queued' | 'done';
  createdAt: string;
}

export interface AutoArticleDraft {
  id: string;
  topicId?: string;
  engineUsed: AutoEngineType;
  status: 'pending_review' | 'published' | 'rejected';
  createdAt: string;
  autoPublishAt?: string;
  publishedAt?: string;
  emailNotified: boolean;
  emailDetail?: string;
  article: StudyArticleItem;
}

export interface AutoPublishLog {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'error';
  message: string;
}

export interface AutoPublisherConfig {
  enabled: boolean;
  engine: AutoEngineType;
  enableWebResearch: boolean;
  publishMode: AutoPublishMode;
  reviewLeadHours: number;
  frequency: AutoFrequency;
  publishTime: string; // HH:mm
  notifyAdminEmail: boolean;
  autoCycleBuiltInTopics: boolean;
  showPublishedOnHome: boolean;
  lastRunAt?: string;
  nextRunAt?: string;
}

export interface AutoPublisherState {
  config: AutoPublisherConfig;
  topicQueue: AutoTopicItem[];
  drafts: AutoArticleDraft[];
  logs: AutoPublishLog[];
}

