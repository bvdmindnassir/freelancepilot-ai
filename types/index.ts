export type ApplicationStatus =
  | "Interviewing"
  | "Proposal Sent"
  | "Accepted"
  | "Applied"
  | "Declined";

export type ClientStatus = "Active" | "Retainer" | "Prospect" | "Completed";

export type InvoiceStatus = "Paid" | "Pending" | "Overdue";

export type ProposalTone = "Professional" | "Persuasive" | "Concise" | "Technical";

export interface JobApplication {
  id: string;
  jobTitle: string;
  clientName: string;
  company: string;
  platform: "Upwork" | "Direct" | "Toptal" | "LinkedIn" | "Contra";
  budget: number;
  budgetType: "Fixed" | "Hourly";
  appliedDate: string;
  status: ApplicationStatus;
  matchScore: number;
  notes: string;
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  location: string;
  status: ClientStatus;
  activeProjects: number;
  totalSpent: number;
  lastContact: string;
  industry: string;
  avatarColor: string;
  recentProject: string;
}

export interface MonthlyEarning {
  month: string;
  earnings: number;
  goal: number;
  projects: number;
}

export interface CategoryEarning {
  name: string;
  value: number;
  color: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  project: string;
  issuedDate: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
}

export interface ProposalDraft {
  id: string;
  jobTitle: string;
  clientName: string;
  tone: ProposalTone;
  rate: string;
  timeline: string;
  createdAt: string;
  content: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  category: string;
  outcome: string;
  year: string;
}

export interface FreelancerProfile {
  fullName: string;
  title: string;
  email: string;
  location: string;
  timezone: string;
  hourlyRate: number;
  availability: "Available Now" | "Limited Availability" | "Booked";
  bio: string;
  skills: string[];
  website: string;
  responseTime: string;
  completedProjects: number;
  satisfactionRate: number;
}
