export type Table = "job_applications" | "clients" | "invoices";
export interface Field {
  name: string;
  label: string;
  type?: "number" | "date" | "email" | "select";
  required?: boolean;
  options?: string[];
}

export const RECORDS: Record<Table, { title: string; summary: string[]; fields: Field[]; warning: string }> = {
  job_applications: {
    title: "Edit or delete applications",
    summary: ["job_title", "client_name"],
    warning: "Delete this application?",
    fields: [
      { name: "job_title", label: "Job title", required: true },
      { name: "client_name", label: "Client name", required: true },
      { name: "company", label: "Company" },
      { name: "budget", label: "Budget", type: "number", required: true },
      { name: "notes", label: "Notes" },
    ],
  },
  clients: {
    title: "Edit or delete clients",
    summary: ["name", "company"],
    warning: "Delete this client?",
    fields: [
      { name: "name", label: "Contact name", required: true },
      { name: "company", label: "Company", required: true },
      { name: "email", label: "Email", type: "email" },
      { name: "location", label: "Location" },
      { name: "industry", label: "Industry" },
      { name: "status", label: "Status", type: "select", options: ["Active", "Retainer", "Prospect", "Completed"], required: true },
    ],
  },
  invoices: {
    title: "Edit or delete invoices",
    summary: ["invoice_number", "project_name"],
    warning: "Delete this invoice AND all payments recorded against it?",
    fields: [
      { name: "invoice_number", label: "Invoice number", required: true },
      { name: "project_name", label: "Project name", required: true },
      { name: "amount", label: "Amount", type: "number", required: true },
      { name: "due_date", label: "Due date", type: "date", required: true },
    ],
  },
};
