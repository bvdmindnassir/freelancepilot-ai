import { ManageSection } from "@/components/records/ManageSection";
import type { Metadata } from "next";
import { Suspense } from "react";

import { EarningsAnalytics } from "@/components/earnings/EarningsAnalytics";
import { InvoiceForm } from "@/components/earnings/InvoiceForm";
import { getEarningsData } from "./actions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Earnings",
};

async function EarningsContent() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return (
      <div className="card-surface p-6 text-sm text-red-300">
        Please sign in to view earnings.
      </div>
    );
  }

  const [earningsResult, clientsResult] = await Promise.all([
    getEarningsData(),

    supabase
      .from("clients")
      .select("id, name, company")
      .eq("user_id", user.id)
      .order("name"),
  ]);

  if (!earningsResult.success || clientsResult.error) {
    return (
      <div className="card-surface p-6 text-sm text-red-300">
        Unable to load earnings data.
        Please refresh the page.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <EarningsAnalytics
        initialInvoices={earningsResult.invoices}
        initialPayments={earningsResult.payments}
      />

      <InvoiceForm clients={clientsResult.data ?? []} />
      <ManageSection table="invoices" />
    </div>
  );
}

export default function EarningsPage() {
  return (
    <Suspense
      fallback={
        <div className="card-surface p-8 text-center text-sm text-slate-400">
          Loading your earnings...
        </div>
      }
    >
      <EarningsContent />
    </Suspense>
  );
}
