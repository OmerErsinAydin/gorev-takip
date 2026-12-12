"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { usernameToEmail } from "../lib/auth/username";
import { showDemoUsers } from "../lib/demo-users";
import { createClient } from "../lib/supabase/client";
import DemoAccounts from "./DemoAccounts";
import { buttonPrimary, input } from "./styles";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setPending(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: usernameToEmail(username),
      password,
    });

    if (error) {
      setError("Kullanıcı adı veya şifre hatalı.");
      setPending(false);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium">
            Kullanıcı Adı
            <input
              type="text"
              required
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`${input} mt-1`}
            />
          </label>
          <label className="block text-sm font-medium">
            Şifre
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${input} mt-1`}
            />
          </label>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
            {pending ? "Bekleyin…" : "Giriş yap"}
          </button>
        </form>
      </div>

      {showDemoUsers && (
        <DemoAccounts
          onFill={(demoUsername, demoPassword) => {
            setUsername(demoUsername);
            setPassword(demoPassword);
            setError("");
          }}
        />
      )}
    </>
  );
}
