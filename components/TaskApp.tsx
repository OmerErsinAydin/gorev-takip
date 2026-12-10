"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "../lib/supabase/client";
import type { Task } from "../lib/types";
import TaskItem from "./TaskItem";
import { buttonPrimary, buttonSecondary, input } from "./styles";

const filters = [
  { value: "all", label: "Tümü" },
  { value: "open", label: "Açık" },
  { value: "done", label: "Tamamlanan" },
] as const;

type Filter = (typeof filters)[number]["value"];

export type TaskChanges = Partial<Pick<Task, "title" | "notes" | "is_completed">>;

export default function TaskApp({
  userId,
  email,
  initialTasks,
  loadError,
}: {
  userId: string;
  email: string;
  initialTasks: Task[];
  loadError: string;
}) {
  const router = useRouter();
  const [supabase] = useState(createClient);
  const [tasks, setTasks] = useState(initialTasks);
  const [filter, setFilter] = useState<Filter>("all");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState(loadError && `Görevler yüklenemedi: ${loadError}`);

  const visible = tasks.filter(
    (task) => filter === "all" || task.is_completed === (filter === "done"),
  );

  async function addTask(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    setAdding(true);
    setError("");

    const { data, error } = await supabase
      .from("tasks")
      .insert({ user_id: userId, title: title.trim(), notes: notes.trim() || null })
      .select()
      .single();

    if (error) {
      setError(`Görev eklenemedi: ${error.message}`);
    } else {
      setTasks((current) => [data as Task, ...current]);
      setTitle("");
      setNotes("");
    }
    setAdding(false);
  }

  async function updateTask(id: string, changes: TaskChanges) {
    setError("");
    const { data, error } = await supabase
      .from("tasks")
      .update(changes)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      setError(`Görev güncellenemedi: ${error.message}`);
      return false;
    }
    setTasks((current) => current.map((task) => (task.id === id ? (data as Task) : task)));
    return true;
  }

  async function deleteTask(id: string) {
    setError("");
    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      setError(`Görev silinemedi: ${error.message}`);
      return;
    }
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  async function signOut() {
    // Yalnızca bu cihazdaki oturumu kapatır.
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) {
      setError(`Çıkış yapılamadı: ${error.message}`);
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">Görevlerim</h1>
          <p className="truncate text-sm text-slate-500">{email}</p>
        </div>
        <button type="button" onClick={signOut} className={`${buttonSecondary} shrink-0`}>
          Çıkış
        </button>
      </header>

      <form onSubmit={addTask} className="mt-6 space-y-2">
        <input
          aria-label="Görev başlığı"
          placeholder="Yeni görev"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={input}
        />
        <textarea
          aria-label="Not"
          placeholder="Kısa not (isteğe bağlı)"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={input}
        />
        <button type="submit" disabled={adding || !title.trim()} className={`${buttonPrimary} w-full`}>
          {adding ? "Ekleniyor…" : "Ekle"}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div role="group" aria-label="Filtre" className="mt-6 grid grid-cols-3 gap-2">
        {filters.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={filter === value ? buttonPrimary : buttonSecondary}
          >
            {label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">Bu listede görev yok.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {visible.map((task) => (
            <TaskItem key={task.id} task={task} onUpdate={updateTask} onDelete={deleteTask} />
          ))}
        </ul>
      )}
    </main>
  );
}
