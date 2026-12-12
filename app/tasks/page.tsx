import Link from "next/link";
import { redirect } from "next/navigation";
import TaskApp from "../../components/TaskApp";
import { isSupabaseConfigured } from "../../lib/supabase/env";
import { createClient } from "../../lib/supabase/server";
import type { Task } from "../../lib/types";

export default async function TasksPage() {
  if (!isSupabaseConfigured) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <>
      <div className="mx-auto max-w-xl px-4 pt-4">
        <Link href="/" className="text-sm text-slate-600 underline">
          ← Ana sayfa
        </Link>
      </div>
      <TaskApp
        userId={user.id}
        email={user.email ?? ""}
        initialTasks={(data ?? []) as Task[]}
        loadError={error?.message ?? ""}
      />
    </>
  );
}
