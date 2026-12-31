"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { RECORDS, type Table } from "@/lib/record-config";

async function session(table: Table) {
  if (!Object.hasOwn(RECORDS, table)) throw new Error("Unknown record type");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Not authenticated");
  return { supabase, userId: data.user.id };
}

function explain(code: string, message: string) {
  if (code === "23503") return "This client has invoices. Delete those first.";
  if (code === "23505") return "That invoice number already exists.";
  if (code === "P0001") return message; // raised by our own database checks
  return "The change could not be saved.";
}

export async function updateRecord(table: Table, id: string, input: Record<string, string>) {
  const { supabase, userId } = await session(table);
  const values: Record<string, string | number> = {};

  // Only the listed fields can be changed.
  for (const field of RECORDS[table].fields) {
    const value = String(input[field.name] ?? "").trim();
    if (field.required && !value) return `${field.label} is required.`;
    if (value.length > 2000) return `${field.label} is too long.`;
    if (field.options && !field.options.includes(value)) return `Choose a valid ${field.label}.`;
    if (field.type === "number") {
      const amount = Number(value);
      const min = table === "invoices" ? 0.01 : 0;
      if (!Number.isFinite(amount) || amount < min || amount > 9999999999) return `Enter a valid ${field.label}.`;
      values[field.name] = amount;
    } else values[field.name] = value;
  }

  const { error } = await supabase.from(table).update(values).eq("id", id).eq("user_id", userId).select("id").single();
  if (error) return explain(error.code, error.message);
  revalidatePath("/", "layout");
  return null;
}

export async function deleteRecord(table: Table, id: string) {
  const { supabase, userId } = await session(table);
  const { error } = await supabase.from(table).delete().eq("id", id).eq("user_id", userId).select("id").single();
  if (error) return explain(error.code, error.message);
  revalidatePath("/", "layout");
  return null;
}
