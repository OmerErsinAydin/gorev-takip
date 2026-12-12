import { createClient } from "../../lib/supabase/server";
import type { Profile, Team } from "../../lib/types";
import Section from "../Section";
import TeamRoster from "../TeamRoster";
import CreateCoachForm from "./CreateCoachForm";
import CreateTeamForm from "./CreateTeamForm";

export default async function AdminDashboard() {
  // Kullanıcı oturumuyla okunur; admin RLS politikaları tüm takımları ve koçları döndürür.
  const supabase = await createClient();
  const [{ data: teams, error: teamError }, { data: coaches, error: coachError }] = await Promise.all([
    supabase.from("teams").select("*").order("created_at", { ascending: false }),
    supabase.from("profiles").select("*").eq("role", "coach"),
  ]);

  const teamList = (teams ?? []) as Team[];
  const coachList = (coaches ?? []) as Profile[];
  const loadError = teamError || coachError;

  return (
    <>
      <Section title="Yeni takım">
        <CreateTeamForm />
      </Section>

      <Section title="Takıma koç ekle">
        <CreateCoachForm teams={teamList} />
      </Section>

      <Section title={`Takımlar (${teamList.length})`}>
        {loadError && (
          <p role="alert" className="mb-3 text-sm text-red-600">
            Liste yüklenemedi.
          </p>
        )}
        {teamList.length === 0 ? (
          <p className="text-sm text-slate-500">Henüz takım yok.</p>
        ) : (
          <ul className="space-y-4">
            {teamList.map((team) => (
              <li key={team.id}>
                <h3 className="font-medium">{team.name}</h3>
                <TeamRoster
                  members={coachList.filter((coach) => coach.team_id === team.id)}
                  emptyText="Bu takımın henüz koçu yok."
                />
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
