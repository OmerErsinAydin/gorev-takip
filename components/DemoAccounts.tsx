"use client";

import { DEMO_PASSWORD, demoUsers } from "../lib/demo-users";
import { buttonSecondary } from "./styles";

export default function DemoAccounts({
  onFill,
}: {
  onFill: (username: string, password: string) => void;
}) {
  return (
    <section className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <h2 className="text-sm font-semibold text-amber-900">Örnek test hesapları</h2>
      <p className="mt-1 text-xs text-amber-800">
        Uygulamayı denemek için hazır hesaplar. Ortak şifre:{" "}
        <code className="rounded bg-white px-1 font-mono">{DEMO_PASSWORD}</code>
      </p>
      <ul className="mt-3 space-y-2">
        {demoUsers.map((user) => (
          <li
            key={user.username}
            className="flex items-center justify-between gap-2 rounded-lg bg-white p-2"
          >
            <span className="min-w-0 text-sm">
              <span className="block truncate font-mono font-medium">{user.username}</span>
              <span className="block truncate text-xs text-slate-500">
                {user.role} · {user.team}
              </span>
            </span>
            <button
              type="button"
              onClick={() => onFill(user.username, DEMO_PASSWORD)}
              className={`${buttonSecondary} shrink-0`}
            >
              Doldur
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
