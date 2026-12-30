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

export type CurrencyCode =
  | "USD"
  | "EUR"
  | "GBP"
  | "CAD"
  | "AUD"
  | "AED"
  | "SAR"
  | "EGP"
  | "KES"
  | "INR"
  | "JPY"
  | "SGD";

export interface FreelancerProfileRecord {
  id: string;
  user_id: string;
  full_name: string;
  professional_title: string;
  biography: string;
  skills: string[];
  years_of_experience: number;
  portfolio_url: string | null;
  hourly_rate: number;
  country: string;
  preferred_currency: CurrencyCode;
  created_at: string;
  updated_at: string;
}

export interface ProfileFormValues {
  fullName: string;
  professionalTitle: string;
  biography: string;
  skills: string[];
  yearsOfExperience: number;
  portfolioUrl: string;
  hourlyRate: number;
  country: string;
  preferredCurrency: CurrencyCode;
}

export type ProfileFieldErrors = Partial<Record<keyof ProfileFormValues, string>>;

export type ProposalWritingStyle =
  | "Professional"
  | "Friendly"
  | "Confident"
  | "Concise";

export interface ProposalRecord {
  id: string;
  user_id: string;
  job_title: string;
  job_description: string;
  proposal_content: string;
  writing_style: ProposalWritingStyle;
  created_at: string;
  updated_at: string;
}
