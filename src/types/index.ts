// src/types/index.ts

// User Types
export type UserRole = 'admin' | 'staff' | 'candidate';

export interface IUser {
  _id: string;
  email: string;
  name: string;
  role: UserRole;
  candidateProfile?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

// Candidate Types
export interface IInstitute {
  name: string;
  position?: string;
  duration?: string;
  isCurrent?: boolean;
}

export type CandidateStatus = 
  | 'applied'
  | 'scheduled_first'
  | 'passed_first'
  | 'rejected_first'
  | 'scheduled_second'
  | 'passed_second'
  | 'hired'
  | 'rejected';

export interface ICandidate {
  _id: string;
  name: string;
  email: string;
  phone: string;
  yearsOfExperience: number; // Keeping for backward compatibility
  experience_years?: number; // New requirement
  age: number;
  institutes: IInstitute[]; // Keeping for backward compatibility
  previous_experience?: Record<string, string>; // New requirement: JSON { "Institute": "Position" }
  skills: string[];
  status: CandidateStatus;
  currentInterview?: string;
  previousInterviews: string[];
  source: string;
  notes?: string;
  hiredAt?: string;
  rejectedAt?: string;
  user?: string;
  createdAt: string;
  updatedAt: string;
}

// Interview Types
export type InterviewType = 'first' | 'second';
export type InterviewStatus = 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
export type InterviewResult = 'pending' | 'passed' | 'failed' | 'no_show';

export interface IInterview {
  _id: string;
  candidate: ICandidate | string;
  type: InterviewType;
  scheduledAt: string;
  duration: number;
  meetingLink?: string;
  meetingPlatform?: 'zoom' | 'google_meet' | 'teams' | 'other';
  status: InterviewStatus;
  result: InterviewResult;
  interviewerNotes?: string;
  technicalScore?: number;
  communicationScore?: number;
  scheduledBy: IUser | string;
  createdAt: string;
  updatedAt: string;
}

// Auth Types
export interface AuthState {
  user: IUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  candidateProfile?: Partial<ICandidate>;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message: string;
  timestamp: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Dashboard Stats
export interface DashboardStats {
  totalCandidates: number;
  hiredThisMonth: number;
  interviewScheduled: number;
  statusDistribution: { status: CandidateStatus; count: number }[];
  averageExperience: number;
  upcomingInterviews: IInterview[];
  recentActivity: any[];
}

export interface ExcelCandidateRow {
  'Full Name'?: string;
  'Name'?: string;
  'Candidate Name'?: string;
  'Email'?: string;
  'Email Address'?: string;
  'Phone'?: string;
  'Contact'?: string;
  'Phone Number'?: string;
  'Experience'?: string | number;
  'Years of Experience'?: string | number;
  'Years Experience'?: string | number;
  'Age'?: string | number;
  'Candidate Age'?: string | number;
  'Institutes'?: string;
  'Previous Institutes'?: string;
  'Work History'?: string;
  'Skills'?: string;
  'Technical Skills'?: string;
  'Qualifications'?: string;
  [key: string]: string | number | undefined;
}

export interface ImportCandidateData {
  name: string;
  email: string;
  phone: string;
  yearsOfExperience: number;
  age: number;
  institutes: Array<{
    name: string;
    position?: string;
    duration?: string;
    isCurrent?: boolean;
  }>;
  skills: string[];
  source: 'excel_import';
  status: 'applied';
  rowNumber: number;
}

export interface ImportResult {
  total: number;
  imported: number;
  updated: number;
  skipped: number;
  errors: Array<{
    row: number;
    error: string;
    candidate?: string;
  }>;
}

export interface ExcelPreviewData {
  headers: string[];
  rows: ExcelCandidateRow[];
  stats: {
    totalRows: number;
    validRows: number;
    invalidRows: number;
  };
}