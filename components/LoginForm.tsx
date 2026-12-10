"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "../lib/supabase/client";
import { buttonPrimary, input } from "./styles";

export default function LoginForm({ initialError }: { initialError: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [info, setInfo] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setInfo("");
    setPending(true);

    const supabase = createClient();
    const { data, error } =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
          });

    if (error) {
      setError(error.message);
    } else if (data.session) {
      router.replace("/");
      router.refresh();
      return;
    } else {
      setInfo("Kayıt alındı. E-postanıza gelen doğrulama bağlantısına tıklayın.");
    }
    setPending(false);
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium">
          E-posta
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${input} mt-1`}
          />
        </label>
        <label className="block text-sm font-medium">
          Şifre
          <input
            type="password"
            required
            minLength={6}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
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
        {info && (
          <p role="status" className="text-sm text-emerald-700">
            {info}
          </p>
        )}

        <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
          {pending ? "Bekleyin…" : mode === "login" ? "Giriş yap" : "Kayıt ol"}
        </button>
      </form>

      <button
        type="button"
        onClick={() => {
          setMode(mode === "login" ? "signup" : "login");
          setError("");
          setInfo("");
        }}
        className="mt-3 min-h-11 w-full text-sm text-slate-600 underline"
      >
        {mode === "login" ? "Hesabın yok mu? Kayıt ol" : "Zaten hesabın var mı? Giriş yap"}
      </button>
    </div>
  );
}
