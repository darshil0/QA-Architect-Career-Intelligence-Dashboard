/**
 * Type declarations for QA Architect Career Intelligence Dashboard
 */

export enum QAExperienceLevel {
  SENIOR_QA_ENGINEER = "Senior QA Engineer",
  SDET = "SDET (Software Development Engineer in Test)",
  TEST_ARCHITECT = "Test Architect",
  QA_MANAGER = "QA Manager/Lead",
}

export interface QAProfile {
  name: string;
  targetRole: QAExperienceLevel;
  skills: string[];
  masterResume: string;
  cleanedResume?: string;
  lastUpdated?: string;
}

export interface JobLead {
  id: string;
  title: string;
  company: string;
  salaryRange?: string;
  source: "LinkedIn" | "Dice" | "Indeed" | "Glassdoor" | "Manual";
  status: "Discovered" | "Applied" | "Interviewing" | "Offered" | "Rejected";
  highValueReasons: string[]; // e.g. "Excellent remote policy", "SDET Lead path", "Great tech stack (Playwright + Go)"
  contactPerson?: string;
  notes?: string;
  createdAt: string;
  appliedDate?: string;
  lastFollowUpDate?: string;
}

export interface ScraperConfig {
  id: string;
  name: string;
  sourceUrl: string;
  keywords: string;
  location: string;
  limit: number;
  strictCompliance: boolean;
  userAgent: string;
  delayMs: number;
}

export interface ScraperLogEntry {
  id: string;
  timestamp: string;
  level: "info" | "warn" | "error" | "compliance";
  message: string;
}

export interface ScraperRunResult {
  id: string;
  configName: string;
  source: string;
  timestamp: string;
  status: "success" | "warning" | "failed";
  jobsFound: number;
  complianceScansPassed: boolean;
  developerLogs: ScraperLogEntry[];
  rawOutputSample?: string;
}

export interface ResumeComparison {
  matchScore: number; // 0-100%
  experienceMatch: boolean;
  matchedStrengths: string[];
  missingKeywords: string[];
  inventedExperienceWarning?: string; // Strict compliance check
  resumeActionItems: string[];
  tailoringRecommendations: string; // Tailoring details strictly based on resume only
}

export interface OutreachRecommendation {
  subject: string;
  body: string;
  outreachType: "LinkedIn Connection" | "Recruiter Email" | "Hiring Manager DM" | "Follow-up WEEK after applied";
}
