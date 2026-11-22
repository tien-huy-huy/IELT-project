// Shapes returned by the backend (GET /test, GET /test/:testId).
// ids arrive as strings (BigInt) and decimals such as points / bandScore as strings.

export type TSkill = 'LISTENING' | 'READING' | 'WRITING' | 'SPEAKING';
export type TCategory = 'ACADEMIC' | 'GENERAL_TRAINING';
export type TAttemptStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED' | 'ABANDONED';

export type TPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

// Every backend response is wrapped like this. `pagination` only exists on list endpoints.
export type TApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  pagination?: TPagination;
};

// The logged-in user's latest attempt on a test. null for guests / tests never started.
export type TTestProgress = {
  id: string; // attempt id
  testId: string;
  status: TAttemptStatus;
  startedAt: string;
  lastSavedAt: string;
  submittedAt: string | null;
  timeSpentSeconds: number;
  currentPartNo: number;
  correctCount: number | null;
  totalQuestions: number | null;
  bandScore: string | null;
  answeredCount: number;
};

export type TTestSummary = {
  id: string;
  skill: TSkill;
  category: TCategory;
  title: string;
  description: string | null;
  level: string | null;
  partsCount: number;
  durationMinutes: number | null;
  createdAt: string;
  updatedAt: string;
  progress: TTestProgress | null;
  totalQuestions: number;
};

export type TestSummary = TTestSummary;

// GET /test/:testId = the summary plus a compact list of parts.
export type TTestDetail = TTestSummary & {
  parts: { 
    id: string; 
    partNo: number; 
    title: string | null
    questionGroups: { 
      id: string; 
      groupNo: number; 
      questionType: string;
      _count: { questions: number }
    }[];
  }[];
};