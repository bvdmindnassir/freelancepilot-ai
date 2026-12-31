import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Table } from "@/lib/record-config";
import { ManageRecords } from "./ManageRecords";

async function Records({ table }: { table: Table }) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data, error } = await supabase.from(table).select("*").eq("user_id", auth.user.id).order("created_at", { ascending: false });
  if (error) return <p className="mt-4 text-sm text-red-300">Unable to load records for editing.</p>;
  return <ManageRecords table={table} rows={data} />;
}

export function ManageSection({ table }: { table: Table }) {
  return (
    <Suspense fallback={null}>
      <Records table={table} />
    </Suspense>
  );
}
