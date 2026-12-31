"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Server actions can be called with any input, so TypeScript types are not enough.
const isDate = (value: unknown) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  new Date(`${value}T00:00:00Z`).toJSON()?.slice(0, 10) === value;
const isAmount = (value: unknown) =>
  typeof value === "number" &&
  value >= 0.01 &&
  value <= 9999999999.99 &&
  Math.abs(value * 100 - Math.round(value * 100)) < 1e-4;
const isText = (value: unknown, max: number) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= max;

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

  let invalid = "";
  if (!UUID.test(data.client_id)) invalid = "Select a client.";
  else if (!isText(data.invoice_number, 100)) invalid = "Enter an invoice number (up to 100 characters).";
  else if (!isText(data.project_name, 200)) invalid = "Enter a project name (up to 200 characters).";
  else if (!isAmount(data.amount)) invalid = "Enter an amount above 0 with at most 2 decimals.";
  else if (data.currency !== "USD" && data.currency !== "KES") invalid = "Choose USD or KES.";
  else if (!isDate(data.due_date)) invalid = "Enter a valid due date.";
  else if ((data.notes?.length ?? 0) > 2000) invalid = "Notes are limited to 2000 characters.";
  if (invalid) return { success: false, error: invalid };

  const { error } = await supabase.from("invoices").insert({
    user_id: user.id,
    client_id: data.client_id,
    invoice_number: data.invoice_number.trim(),
    project_name: data.project_name.trim(),
    amount: data.amount,
    currency: data.currency,
    due_date: data.due_date,
    notes: data.notes || null,
    status: "Pending",
  });

  if (error) {
    return {
      success: false,
      error:
        error.code === "23505"
          ? "That invoice number already exists."
          : "Unable to create invoice",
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

  if (
    !UUID.test(data.invoice_id) ||
    !isAmount(data.amount) ||
    (data.currency !== "USD" && data.currency !== "KES") ||
    !isDate(data.payment_date) ||
    (data.payment_method?.length ?? 0) > 100
  ) {
    return { success: false, error: "Check the payment details." };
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