import { loadPositions } from "../../lib/announcements/queries";
import { createClient } from "../../lib/supabase/server";
import type { Profile } from "../../lib/types";
import Section from "../Section";
import TeamRoster from "../TeamRoster";
import AddPlayerForm from "./AddPlayerForm";

// Koç paneli. Takvim, duyuru ve envanter modülleri sonraki adımlarda buraya yeni <Section> olarak eklenecek.
export default async function CoachDashboard({ profile }: { profile: Profile }) {
  // RLS yalnızca koçun kendi takımındaki satırları döndürür; filtre yine de açıkça yazılır.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("team_id", profile.team_id)
    .eq("role", "player")
    .order("last_name");
  const players = (data ?? []) as Profile[];
  const { positions } = await loadPositions();

  return (
    <>
      <Section title={`Oyuncular (${players.length})`}>
        {error && (
          <p role="alert" className="mb-3 text-sm text-red-600">
            Oyuncular yüklenemedi.
          </p>
        )}
        <TeamRoster members={players} emptyText="Takımınızda henüz oyuncu yok." />
      </Section>

      <Section title="Yeni oyuncu ekle">
        <AddPlayerForm positionOptions={positions.map((p) => p.name)} />
      </Section>
    </>
  );
}
