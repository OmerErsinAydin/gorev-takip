import { createClient } from "../../lib/supabase/server";
import type { Profile } from "../../lib/types";
import Section from "../Section";
import TeamRoster from "../TeamRoster";
import OwnProfileForm from "./OwnProfileForm";

export default async function PlayerDashboard({ profile }: { profile: Profile }) {
  // RLS: oyuncu yalnızca kendi takımındaki profilleri okuyabilir.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("team_id", profile.team_id)
    .order("last_name");
  const members = (data ?? []) as Profile[];

  return (
    <>
      <Section title="Takım">
        {error && (
          <p role="alert" className="mb-3 text-sm text-red-600">
            Takım yüklenemedi.
          </p>
        )}
        <TeamRoster
          members={[...members.filter((m) => m.role === "coach"), ...members.filter((m) => m.role !== "coach")]}
          emptyText="Takım üyesi bulunamadı."
          showRole
        />
      </Section>

      <Section title="Profilim">
        <OwnProfileForm profile={profile} />
      </Section>
    </>
  );
}
