"use client";

import { useState, type FormEvent } from "react";
import type { Task } from "../lib/types";
import type { TaskChanges } from "./TaskApp";
import { buttonDanger, buttonPrimary, buttonSecondary, input } from "./styles";

export default function TaskItem({
  task,
  onUpdate,
  onDelete,
}: {
  task: Task;
  onUpdate: (id: string, changes: TaskChanges) => Promise<boolean>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [mode, setMode] = useState<"view" | "edit" | "confirmDelete">("view");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState(false);

  async function run<T>(action: () => Promise<T>) {
    setPending(true);
    try {
      return await action();
    } finally {
      setPending(false);
    }
  }

  function startEdit() {
    setTitle(task.title);
    setNotes(task.notes ?? "");
    setMode("edit");
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    const saved = await run(() =>
      onUpdate(task.id, { title: title.trim(), notes: notes.trim() || null }),
    );
    if (saved) setMode("view");
  }

  const card = "rounded-xl border border-emerald-100 bg-white p-3 shadow-sm";

  if (mode === "edit") {
    return (
      <li className={card}>
        <form onSubmit={save} className="space-y-2">
          <input
            aria-label="Görev başlığı"
            required
            autoFocus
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
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setMode("view")} className={buttonSecondary}>
              Vazgeç
            </button>
            <button type="submit" disabled={pending || !title.trim()} className={buttonPrimary}>
              Kaydet
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={card}>
      <label className="flex min-h-11 items-start gap-3 py-2">
        <input
          type="checkbox"
          checked={task.is_completed}
          disabled={pending}
          onChange={(e) => run(() => onUpdate(task.id, { is_completed: e.target.checked }))}
          className="mt-0.5 size-5 shrink-0 accent-emerald-700"
        />
        <span className="min-w-0 break-words">
          <span className={task.is_completed ? "text-slate-400 line-through" : "font-medium"}>
            {task.title}
          </span>
          {task.notes && (
            <span className="mt-1 block whitespace-pre-wrap text-sm text-slate-500">
              {task.notes}
            </span>
          )}
        </span>
      </label>

      {mode === "confirmDelete" ? (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="mr-auto text-sm text-slate-600">Bu görev silinsin mi?</span>
          <button type="button" onClick={() => setMode("view")} className={buttonSecondary}>
            Vazgeç
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => onDelete(task.id))}
            className={buttonDanger}
          >
            Evet, sil
          </button>
        </div>
      ) : (
        <div className="flex justify-end gap-2">
          <button type="button" onClick={startEdit} className={buttonSecondary}>
            Düzenle
          </button>
          <button type="button" onClick={() => setMode("confirmDelete")} className={buttonSecondary}>
            Sil
          </button>
        </div>
      )}
    </li>
  );
}
