import { redirect } from "next/navigation";
import AnnouncementForm from "../../components/announcements/AnnouncementForm";
import AnnouncementList from "../../components/announcements/AnnouncementList";
import PositionsManager from "../../components/announcements/PositionsManager";
import AppHeader from "../../components/AppHeader";
import Section from "../../components/Section";
import { loadAnnouncements, loadPositions } from "../../lib/announcements/queries";
import { getSessionProfile } from "../../lib/auth/session";
import { isSupabaseConfigured } from "../../lib/supabase/env";
import { createClient } from "../../lib/supabase/server";

export default async function AnnouncementsPage() {
  if (!isSupabaseConfigured) return null;

  const session = await getSessionProfile();
  if (!session) redirect("/login");
  const { profile } = session;
  if (!profile) redirect("/");

  const supabase = await createClient();
  const { data: team } = profile.team_id
    ? await supabase.from("teams").select("name").eq("id", profile.team_id).maybeSingle()
    : { data: null };

  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <AppHeader profile={profile} teamName={team?.name ?? null} />
      {!profile.team_id ? (
        <Section title="Duyurular">
          <p className="text-sm text-slate-600">
            Duyurular bir takıma bağlı hesaplarda kullanılır. Admin hesabının takımı olmadığı için duyuru yoktur.
          </p>
        </Section>
      ) : profile.role === "coach" ? (
        <CoachView />
      ) : (
        <PlayerView position={profile.position} />
      )}
    </main>
  );
}

async function CoachView() {
  const [{ positions, error: positionError }, { announcements, error: announcementError }] = await Promise.all([
    loadPositions(),
    loadAnnouncements(),
  ]);
  const error = positionError || announcementError;

  return (
    <>
      <Section title="Mevkiler">
        <PositionsManager positions={positions} />
      </Section>

      <Section title="Yeni duyuru">
        <AnnouncementForm positions={positions} />
      </Section>

      <Section title={`Duyurular (${announcements.length})`}>
        {error && (
          <p role="alert" className="mb-3 text-sm text-red-600">
            {error}
          </p>
        )}
        <AnnouncementList announcements={announcements} canManage emptyText="Henüz duyuru yok." />
      </Section>
    </>
  );
}

async function PlayerView({ position }: { position: string | null }) {
  const { announcements, error } = await loadAnnouncements();

  return (
    <Section title="Duyurular">
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-600">
          {error}
        </p>
      )}
      {!position && (
        <p className="mb-3 text-sm text-slate-500">
          Mevkiniz tanımlı değil; yalnızca tüm takıma yönelik duyuruları görürsünüz.
        </p>
      )}
      <AnnouncementList announcements={announcements} canManage={false} emptyText="Henüz duyuru yok." />
    </Section>
  );
}
