"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "../lib/supabase/client";
import { buttonSecondary } from "./styles";

export default function SignOutButton() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function signOut() {
    // Yalnızca bu cihazdaki oturumu kapatır.
    const { error } = await createClient().auth.signOut({ scope: "local" });
    if (error) {
      setError("Çıkış yapılamadı.");
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  return (
    <>
      <button type="button" onClick={signOut} className={`${buttonSecondary} shrink-0`}>
        Çıkış
      </button>
      {error && (
        <span role="alert" className="text-sm text-red-600">
          {error}
        </span>
      )}
    </>
  );
}
