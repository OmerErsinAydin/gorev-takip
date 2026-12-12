import AdminDashboard from "../components/admin/AdminDashboard";
import AppHeader from "../components/AppHeader";
import CoachDashboard from "../components/coach/CoachDashboard";
import PlayerDashboard from "../components/player/PlayerDashboard";
import SignOutButton from "../components/SignOutButton";
import { getSessionProfile } from "../lib/auth/session";
import { isSupabaseConfigured } from "../lib/supabase/env";
import { createClient } from "../lib/supabase/server";
import { redirect } from "next/navigation";

export default async function HomePage() {
  if (!isSupabaseConfigured) return null;

  const session = await getSessionProfile();
  if (!session) redirect("/login");

  const { profile } = session;

  if (!profile) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="text-xl font-semibold">Hesap hazır değil</h1>
        <p className="mt-3 text-slate-600">
          Hesabınıza bağlı bir profil bulunamadı. Lütfen yöneticinizle iletişime geçin.
        </p>
        <div className="mt-4">
          <SignOutButton />
        </div>
      </main>
    );
  }

  let teamName: string | null = null;
  if (profile.team_id) {
    const supabase = await createClient();
    const { data } = await supabase.from("teams").select("name").eq("id", profile.team_id).maybeSingle();
    teamName = data?.name ?? null;
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <AppHeader profile={profile} teamName={teamName} />
      {profile.role === "admin" && <AdminDashboard />}
      {profile.role === "coach" && <CoachDashboard profile={profile} />}
      {profile.role === "player" && <PlayerDashboard profile={profile} />}
    </main>
  );
}
