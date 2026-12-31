"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getEarningsData() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      invoices: [],
      payments: [],
      error: "Not authenticated",
    };
  }

  const [invoicesResult, paymentsResult] = await Promise.all([
    supabase
      .from("invoices")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("payments")
      .select("*")
      .eq("user_id", user.id)
      .order("payment_date", { ascending: false }),
  ]);

  if (invoicesResult.error || paymentsResult.error) {
    return {
      success: false,
      invoices: [],
      payments: [],
      error: "Unable to load earnings data",
    };
  }

  return {
    success: true,
    invoices: invoicesResult.data ?? [],
    payments: paymentsResult.data ?? [],
    error: null,
  };
}

export async function createInvoice(data: {
  client_id: string;
  invoice_number: string;
  project_name: string;
  amount: number;
  currency: "USD" | "KES";
  due_date: string;
  notes?: string;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      error: "Not authenticated",
    };
  }

  const { error } = await supabase.from("invoices").insert({
    user_id: user.id,
    client_id: data.client_id,
    invoice_number: data.invoice_number,
    project_name: data.project_name,
    amount: data.amount,
    currency: data.currency,
    due_date: data.due_date,
    notes: data.notes || null,
    status: "Pending",
  });

  if (error) {
    return {
      success: false,
      error: "Unable to create invoice",
    };
  }

  revalidatePath("/earnings");

  return { success: true };
}

export async function recordPayment(data: {
  invoice_id: string;
  amount: number;
  currency: "USD" | "KES";
  payment_date: string;
  payment_method?: string;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      error: "Not authenticated",
    };
  }

  const { error } = await supabase.from("payments").insert({
    user_id: user.id,
    invoice_id: data.invoice_id,
    amount: data.amount,
    currency: data.currency,
    payment_date: data.payment_date,
    payment_method: data.payment_method || null,
  });

  if (error) {
    return {
      success: false,
      error: "Unable to record payment",
    };
  }

  revalidatePath("/earnings");

  return { success: true };
}