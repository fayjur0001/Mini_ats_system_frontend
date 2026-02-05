// src/lib/validators.ts
import { z } from 'zod';

// Auth Schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
  role: z.enum(['candidate', 'staff', 'admin']).optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Candidate Schemas
export const candidateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  yearsOfExperience: z.number().min(0).max(50),
  age: z.number().min(18).max(100),
  institutes: z.array(z.object({
    name: z.string(),
    position: z.string().optional(),
    duration: z.string().optional(),
    isCurrent: z.boolean().optional(),
  })).optional().default([]),
  skills: z.array(z.string()).optional().default([]),
  status: z.enum([
    'applied',
    'scheduled_first',
    'passed_first',
    'rejected_first',
    'scheduled_second',
    'passed_second',
    'hired',
    'rejected'
  ]).optional().default('applied'),
  notes: z.string().optional(),
});

export const importCandidateSchema = z.object({
  file: z.instanceof(File).refine(
    (file) => ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv'].includes(file.type),
    'Only Excel and CSV files are allowed'
  ).refine(
    (file) => file.size <= 10 * 1024 * 1024,
    'File size must be less than 10MB'
  ),
});

// Interview Schemas
export const interviewSchema = z.object({
  candidateId: z.string(),
  type: z.enum(['first', 'second']),
  scheduledAt: z.string().refine(
    (val) => new Date(val) > new Date(),
    'Interview date must be in the future'
  ),
  duration: z.number().min(15).max(240).default(60),
  meetingLink: z.string().url('Invalid URL').optional(),
  meetingPlatform: z.enum(['zoom', 'google_meet', 'teams', 'other']).optional(),
  interviewerNotes: z.string().optional(),
});

export const bulkInterviewSchema = z.object({
  candidateIds: z.array(z.string()).min(1, 'Select at least one candidate'),
  type: z.enum(['first', 'second']),
  scheduledAt: z.string().refine(
    (val) => new Date(val) > new Date(),
    'Interview date must be in the future'
  ),
  duration: z.number().min(15).max(240).default(60),
  meetingLink: z.string().url('Invalid URL').optional(),
});

// Status Update Schema
export const statusUpdateSchema = z.object({
  status: z.enum([
    'scheduled_first',
    'passed_first',
    'rejected_first',
    'scheduled_second',
    'passed_second',
    'hired',
    'rejected'
  ]),
  notes: z.string().optional(),
});

// Profile Update Schema
export const profileUpdateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(6, 'Password must be at least 6 characters'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Export types from schemas
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type CandidateFormData = z.infer<typeof candidateSchema>;
export type InterviewFormData = z.infer<typeof interviewSchema>;
export type BulkInterviewFormData = z.infer<typeof bulkInterviewSchema>;
export type StatusUpdateFormData = z.infer<typeof statusUpdateSchema>;
export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>;
export type PasswordChangeFormData = z.infer<typeof passwordChangeSchema>;