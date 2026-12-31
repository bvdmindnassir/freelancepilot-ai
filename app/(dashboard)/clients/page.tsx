import { ManageSection } from "@/components/records/ManageSection";
import type { Metadata } from "next";
import { ClientsDirectory } from "@/components/clients/ClientsDirectory";
import { createClient } from "@/lib/supabase/server";
import type { Client } from "@/types";

export const metadata: Metadata = {
  title: "Clients",
};

export default async function ClientsPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("user_id", auth.user?.id ?? "")
    .order("created_at", { ascending: false });

  if (!auth.user || error) {
    return (
      <div className="card-surface p-6 text-sm text-red-300">
        Unable to load your clients. Sign in and refresh the page.
      </div>
    );
  }

  const clients: Client[] = data.map((row) => ({
    id: row.id,
    name: row.name,
    company: row.company,
    email: row.email || "No email",
    location: row.location || "Not set",
    industry: row.industry || "Not set",
    recentProject: row.recent_project || "None yet",
    status: row.status,
    lastContact: row.created_at.slice(0, 10),
    // Not tracked yet: these will come from projects and earnings.
    activeProjects: 0,
    totalSpent: 0,
    avatarColor: "bg-gradient-to-br from-blue-500 to-violet-600",
  }));

  return <>
      <ClientsDirectory initialClients={clients} />
      <ManageSection table="clients" />
    </>;
}
