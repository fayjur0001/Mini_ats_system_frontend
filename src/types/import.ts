// src/types/import.ts

/**
 * Raw Excel row data - can have various column names
 */
export interface ExcelCandidateRow {
  // Name variations
  'Full Name'?: string;
  'Name'?: string;
  'Candidate Name'?: string;
  'First Name'?: string;
  'Last Name'?: string;
  
  // Email variations
  'Email'?: string;
  'Email Address'?: string;
  'E-mail'?: string;
  
  // Phone variations
  'Phone'?: string;
  'Contact'?: string;
  'Phone Number'?: string;
  'Mobile'?: string;
  'Telephone'?: string;
  
  // Experience variations
  'Experience'?: string | number;
  'Years of Experience'?: string | number;
  'Years Experience'?: string | number;
  'Total Experience'?: string | number;
  'Work Experience'?: string | number;
  
  // Age variations
  'Age'?: string | number;
  'Candidate Age'?: string | number;
  'Date of Birth'?: string; // Can be parsed to age
  
  // Institute/Company variations
  'Institutes'?: string;
  'Previous Institutes'?: string;
  'Work History'?: string;
  'Companies'?: string;
  'Previous Companies'?: string;
  'Employment History'?: string;
  
  // Skills variations
  'Skills'?: string;
  'Technical Skills'?: string;
  'Qualifications'?: string;
  'Expertise'?: string;
  'Proficiencies'?: string;
  
  // Additional optional fields
  'Current Company'?: string;
  'Current Position'?: string;
  'Expected Salary'?: string | number;
  'Notice Period'?: string;
  'Location'?: string;
  'Resume Link'?: string;
  'LinkedIn Profile'?: string;
  'Source'?: string;
  'Applied Date'?: string;
  'Status'?: string;
  
  // Allow any other column
  [key: string]: string | number | undefined;
}

/**
 * Transformed and validated candidate data for import
 */
export interface ImportCandidateData {
  // Required fields
  name: string;
  email: string;
  phone: string;
  yearsOfExperience: number;
  age: number;
  
  // Optional fields
  institutes: Array<{
    name: string;
    position?: string;
    duration?: string;
    isCurrent?: boolean;
  }>;
  skills: string[];
  
  // Metadata
  source: 'excel_import';
  status: 'applied';
  rowNumber: number;
  
  // Additional optional fields
  currentCompany?: string;
  currentPosition?: string;
  expectedSalary?: number;
  noticePeriod?: string;
  location?: string;
  resumeLink?: string;
  linkedInProfile?: string;
  notes?: string;
}

/**
 * Result of Excel parsing validation
 */
export interface ExcelValidationResult {
  isValid: boolean;
  errors: string[];
  candidateData?: ImportCandidateData;
}

/**
 * Preview data for showing Excel content
 */
export interface ExcelPreviewData {
  headers: string[];
  rows: ExcelCandidateRow[];
  stats: {
    totalRows: number;
    validRows: number;
    invalidRows: number;
    duplicateEmails: number;
  };
  validationErrors: Array<{
    row: number;
    errors: string[];
    rawData: ExcelCandidateRow;
  }>;
}

/**
 * Complete import result from backend
 */
export interface ImportResult {
  total: number;
  imported: number;
  updated: number;
  skipped: number;
  duplicates: number;
  errors: Array<{
    row: number;
    error: string;
    candidate?: string;
    field?: string;
    value?: string;
  }>;
  successRate: number;
  timestamp: string;
  fileName: string;
  fileSize: number;
}

/**
 * Column mapping configuration
 */
export interface ColumnMapping {
  name: string;
  sourceColumns: string[];
  isRequired: boolean;
  dataType: 'string' | 'number' | 'date' | 'array' | 'object';
  validationRules: {
    min?: number;
    max?: number;
    pattern?: RegExp;
    required?: boolean;
  };
}

/**
 * File upload state
 */
export interface FileUploadState {
  file: File | null;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadProgress: number;
  isUploading: boolean;
  isParsing: boolean;
  lastUpdated: string;
}

/**
 * Import configuration
 */
export interface ImportConfig {
  maxFileSize: number; // in bytes
  allowedFileTypes: string[];
  maxRows: number;
  autoMapColumns: boolean;
  strictValidation: boolean;
  updateExisting: boolean;
  sendNotifications: boolean;
  defaultStatus: string;
}

/**
 * Default column mappings for Excel import
 */
export const DEFAULT_COLUMN_MAPPINGS: ColumnMapping[] = [
  {
    name: 'name',
    sourceColumns: ['Full Name', 'Name', 'Candidate Name'],
    isRequired: true,
    dataType: 'string',
    validationRules: {
      required: true,
      min: 2,
      pattern: /^[a-zA-Z\s]+$/,
    },
  },
  {
    name: 'email',
    sourceColumns: ['Email', 'Email Address', 'E-mail'],
    isRequired: true,
    dataType: 'string',
    validationRules: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
  },
  {
    name: 'phone',
    sourceColumns: ['Phone', 'Contact', 'Phone Number', 'Mobile'],
    isRequired: true,
    dataType: 'string',
    validationRules: {
      required: true,
      pattern: /^[\d\s\+\-\(\)]+$/,
    },
  },
  {
    name: 'yearsOfExperience',
    sourceColumns: ['Years of Experience', 'Experience', 'Years Experience'],
    isRequired: true,
    dataType: 'number',
    validationRules: {
      required: true,
      min: 0,
      max: 50,
    },
  },
  {
    name: 'age',
    sourceColumns: ['Age', 'Candidate Age'],
    isRequired: true,
    dataType: 'number',
    validationRules: {
      required: true,
      min: 18,
      max: 100,
    },
  },
  {
    name: 'institutes',
    sourceColumns: ['Previous Institutes', 'Work History', 'Companies'],
    isRequired: false,
    dataType: 'array',
    validationRules: {},
  },
  {
    name: 'skills',
    sourceColumns: ['Skills', 'Technical Skills', 'Qualifications'],
    isRequired: false,
    dataType: 'array',
    validationRules: {},
  },
  {
    name: 'currentCompany',
    sourceColumns: ['Current Company'],
    isRequired: false,
    dataType: 'string',
    validationRules: {},
  },
  {
    name: 'currentPosition',
    sourceColumns: ['Current Position'],
    isRequired: false,
    dataType: 'string',
    validationRules: {},
  },
  {
    name: 'expectedSalary',
    sourceColumns: ['Expected Salary'],
    isRequired: false,
    dataType: 'number',
    validationRules: {
      min: 0,
    },
  },
  {
    name: 'location',
    sourceColumns: ['Location'],
    isRequired: false,
    dataType: 'string',
    validationRules: {},
  },
];

/**
 * Default import configuration
 */
export const DEFAULT_IMPORT_CONFIG: ImportConfig = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedFileTypes: [
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
  ],
  maxRows: 10000,
  autoMapColumns: true,
  strictValidation: true,
  updateExisting: true,
  sendNotifications: false,
  defaultStatus: 'applied',
};

/**
 * Import statistics for dashboard
 */
export interface ImportStats {
  totalImports: number;
  successfulImports: number;
  failedImports: number;
  totalCandidatesImported: number;
  averageSuccessRate: number;
  lastImportDate?: string;
  recentImports: Array<{
    fileName: string;
    date: string;
    imported: number;
    updated: number;
    successRate: number;
  }>;
}

/**
 * Import session data
 */
export interface ImportSession {
  id: string;
  fileName: string;
  fileSize: number;
  totalRows: number;
  validRows: number;
  importedAt: string;
  importedBy: string;
  results: ImportResult;
  columnMappings: Record<string, string>;
  validationErrors: Array<{
    row: number;
    column: string;
    error: string;
    value: string;
  }>;
}

/**
 * Template column definition
 */
export interface TemplateColumn {
  name: string;
  description: string;
  required: boolean;
  example: string;
  validation: string;
  columnHeader: string;
}

/**
 * Excel template configuration
 */
export interface ExcelTemplate {
  columns: TemplateColumn[];
  sampleData: ExcelCandidateRow[];
  instructions: string[];
  formattingRules: string[];
}

/**
 * Default Excel template
 */
export const DEFAULT_EXCEL_TEMPLATE: ExcelTemplate = {
  columns: [
    {
      name: 'Full Name',
      description: 'Candidate full name',
      required: true,
      example: 'John Doe',
      validation: 'Required, min 2 characters',
      columnHeader: 'Full Name',
    },
    {
      name: 'Email',
      description: 'Valid email address',
      required: true,
      example: 'john.doe@example.com',
      validation: 'Required, valid email format',
      columnHeader: 'Email',
    },
    {
      name: 'Phone',
      description: 'Contact phone number',
      required: true,
      example: '+1 (555) 123-4567',
      validation: 'Required, valid phone format',
      columnHeader: 'Phone',
    },
    {
      name: 'Years of Experience',
      description: 'Total years of experience',
      required: true,
      example: '5',
      validation: 'Required, number between 0-50',
      columnHeader: 'Years of Experience',
    },
    {
      name: 'Age',
      description: 'Candidate age',
      required: true,
      example: '30',
      validation: 'Required, number between 18-100',
      columnHeader: 'Age',
    },
    {
      name: 'Previous Institutes',
      description: 'Previous companies/institutes worked at',
      required: false,
      example: 'Google,Software Engineer,2 years;Microsoft,Senior Developer,3 years',
      validation: 'Optional, semicolon separated',
      columnHeader: 'Previous Institutes',
    },
    {
      name: 'Skills',
      description: 'Technical skills and qualifications',
      required: false,
      example: 'JavaScript,React,Node.js,TypeScript',
      validation: 'Optional, comma separated',
      columnHeader: 'Skills',
    },
    {
      name: 'Current Company',
      description: 'Current employer',
      required: false,
      example: 'Tech Corp Inc.',
      validation: 'Optional',
      columnHeader: 'Current Company',
    },
    {
      name: 'Current Position',
      description: 'Current job title',
      required: false,
      example: 'Senior Software Engineer',
      validation: 'Optional',
      columnHeader: 'Current Position',
    },
    {
      name: 'Expected Salary',
      description: 'Expected annual salary',
      required: false,
      example: '85000',
      validation: 'Optional, number',
      columnHeader: 'Expected Salary',
    },
    {
      name: 'Location',
      description: 'Current location/city',
      required: false,
      example: 'San Francisco, CA',
      validation: 'Optional',
      columnHeader: 'Location',
    },
  ],
  sampleData: [
    {
      'Full Name': 'John Doe',
      'Email': 'john.doe@example.com',
      'Phone': '+1 (555) 123-4567',
      'Years of Experience': 5,
      'Age': 30,
      'Previous Institutes': 'Google,Software Engineer,2 years;Microsoft,Senior Developer,3 years',
      'Skills': 'JavaScript,React,Node.js,TypeScript,Python',
      'Current Company': 'Tech Corp Inc.',
      'Current Position': 'Senior Software Engineer',
      'Expected Salary': 95000,
      'Location': 'San Francisco, CA',
    },
    {
      'Full Name': 'Jane Smith',
      'Email': 'jane.smith@example.com',
      'Phone': '+1 (555) 987-6543',
      'Years of Experience': 3,
      'Age': 28,
      'Previous Institutes': 'Amazon,Frontend Developer,1 year;Startup XYZ,Web Developer,2 years',
      'Skills': 'Vue.js,CSS,HTML,Tailwind,JavaScript',
      'Current Company': 'Digital Solutions Ltd.',
      'Current Position': 'Frontend Developer',
      'Expected Salary': 75000,
      'Location': 'New York, NY',
    },
  ],
  instructions: [
    'Keep column headers exactly as shown above',
    'Do not change the order of columns',
    'Fill all required fields (marked with *)',
    'For optional fields, leave blank if not applicable',
    'Save file as .xlsx for best compatibility',
    'Remove any formulas or macros from cells',
    'Ensure data follows the validation rules',
    'Check for duplicate email addresses',
  ],
  formattingRules: [
    'Use plain text format for all cells',
    'Do not use merged cells',
    'Remove any blank rows from the file',
    'Avoid special characters in required fields',
    'Use standard date formats if including dates',
    'Do not exceed 10,000 rows per file',
    'File size must be under 10MB',
  ],
};

/**
 * Import error types
 */
export const ImportErrorType = {
  REQUIRED_FIELD_MISSING: 'REQUIRED_FIELD_MISSING',
  INVALID_FORMAT: 'INVALID_FORMAT',
  DUPLICATE_EMAIL: 'DUPLICATE_EMAIL',
  VALUE_OUT_OF_RANGE: 'VALUE_OUT_OF_RANGE',
  INVALID_DATA_TYPE: 'INVALID_DATA_TYPE',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  UNSUPPORTED_FILE_TYPE: 'UNSUPPORTED_FILE_TYPE',
  PARSE_ERROR: 'PARSE_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
} as const;

export type ImportErrorType = typeof ImportErrorType[keyof typeof ImportErrorType];

/**
 * Import error with details
 */
export interface ImportError {
  type: ImportErrorType;
  message: string;
  details?: Record<string, any>;
  row?: number;
  column?: string;
  timestamp: string;
}

/**
 * Bulk import request payload
 */
export interface BulkImportRequest {
  file: File;
  config: Partial<ImportConfig>;
  columnMappings?: Record<string, string>;
  options: {
    updateExisting: boolean;
    sendEmailNotifications: boolean;
    assignToRecruiter?: string;
    tag?: string;
    source: string;
  };
}

/**
 * Bulk import response
 */
export interface BulkImportResponse {
  success: boolean;
  data: ImportResult;
  warnings: string[];
  sessionId: string;
  duration: number; // in milliseconds
}

/**
 * Import history item
 */
export interface ImportHistoryItem {
  id: string;
  fileName: string;
  fileSize: number;
  importedAt: string;
  importedBy: string;
  totalRows: number;
  imported: number;
  updated: number;
  status: 'success' | 'partial' | 'failed';
  successRate: number;
  downloadUrl?: string;
  errors?: ImportError[];
}

// Type guards
export function isExcelCandidateRow(obj: any): obj is ExcelCandidateRow {
  return obj && typeof obj === 'object';
}

export function isImportCandidateData(obj: any): obj is ImportCandidateData {
  return (
    obj &&
    typeof obj === 'object' &&
    typeof obj.name === 'string' &&
    typeof obj.email === 'string' &&
    typeof obj.phone === 'string' &&
    typeof obj.yearsOfExperience === 'number' &&
    typeof obj.age === 'number' &&
    Array.isArray(obj.institutes) &&
    Array.isArray(obj.skills) &&
    obj.source === 'excel_import' &&
    obj.status === 'applied' &&
    typeof obj.rowNumber === 'number'
  );
}

export function isImportResult(obj: any): obj is ImportResult {
  return (
    obj &&
    typeof obj === 'object' &&
    typeof obj.total === 'number' &&
    typeof obj.imported === 'number' &&
    typeof obj.updated === 'number' &&
    typeof obj.skipped === 'number' &&
    Array.isArray(obj.errors)
  );
}

// Utility types
export type ImportStatus = 'idle' | 'uploading' | 'parsing' | 'validating' | 'importing' | 'completed' | 'error';

export interface ImportState {
  status: ImportStatus;
  file: File | null;
  preview: ExcelPreviewData | null;
  result: ImportResult | null;
  errors: ImportError[];
  progress: number;
  sessionId?: string;
}

// Helper function to create default import state
export function createDefaultImportState(): ImportState {
  return {
    status: 'idle',
    file: null,
    preview: null,
    result: null,
    errors: [],
    progress: 0,
  };
}