import { redirect } from "next/navigation";
import AppHeader from "../../components/AppHeader";
import AddEventForm from "../../components/calendar/AddEventForm";
import DayEvents from "../../components/calendar/DayEvents";
import EventDetail from "../../components/calendar/EventDetail";
import MonthGrid from "../../components/calendar/MonthGrid";
import StatDefinitionsManager from "../../components/calendar/StatDefinitionsManager";
import Section from "../../components/Section";
import { getSessionProfile } from "../../lib/auth/session";
import { isValidDate, isValidMonth, monthOf, todayIso } from "../../lib/calendar/dates";
import { loadEventDetail, loadMonth } from "../../lib/calendar/queries";
import { isSupabaseConfigured } from "../../lib/supabase/env";
import { createClient } from "../../lib/supabase/server";

type SearchParams = Promise<{ month?: string; date?: string; event?: string }>;

export default async function CalendarPage({ searchParams }: { searchParams: SearchParams }) {
  if (!isSupabaseConfigured) return null;

  const session = await getSessionProfile();
  if (!session) redirect("/login");
  const { user, profile } = session;
  if (!profile) redirect("/");

  const supabase = await createClient();
  const { data: team } = profile.team_id
    ? await supabase.from("teams").select("name").eq("id", profile.team_id).maybeSingle()
    : { data: null };

  const params = await searchParams;
  const date = isValidDate(params.date) ? params.date : null;
  const month = isValidMonth(params.month) ? params.month : monthOf(date ?? todayIso());
  const selectedDate = date && monthOf(date) === month ? date : null;
  const isCoach = profile.role === "coach";

  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <AppHeader profile={profile} teamName={team?.name ?? null} />

      {!profile.team_id ? (
        <Section title="Takvim">
          <p className="text-sm text-slate-600">
            Takvim bir takıma bağlı hesaplarda kullanılır. Admin hesabının takımı olmadığı için takvim yoktur.
          </p>
        </Section>
      ) : (
        <CalendarBody
          month={month}
          selectedDate={selectedDate}
          eventParam={params.event}
          isCoach={isCoach}
          userId={user.id}
        />
      )}
    </main>
  );
}

async function CalendarBody({
  month,
  selectedDate,
  eventParam,
  isCoach,
  userId,
}: {
  month: string;
  selectedDate: string | null;
  eventParam: string | undefined;
  isCoach: boolean;
  userId: string;
}) {
  const { events, definitions, players, error } = await loadMonth(month);

  const dayEvents = selectedDate ? events.filter((e) => e.event_date === selectedDate) : [];
  const selected = dayEvents.find((e) => e.id === eventParam) ?? dayEvents[0] ?? null;
  const detail = selected ? await loadEventDetail(selected.id) : null;

  return (
    <>
      <Section title="Takvim">
        {error && (
          <p role="alert" className="mb-3 text-sm text-red-600">
            {error}
          </p>
        )}
        <MonthGrid month={month} selectedDate={selectedDate} events={events} />
      </Section>

      {selectedDate && (
        <Section title="Gün">
          <DayEvents date={selectedDate} events={dayEvents} selectedId={selected?.id ?? null} />
        </Section>
      )}

      {selected && detail && (
        <Section title="Etkinlik">
          {detail.error && (
            <p role="alert" className="mb-3 text-sm text-red-600">
              {detail.error}
            </p>
          )}
          <EventDetail
            key={selected.id}
            event={selected}
            isCoach={isCoach}
            currentUserId={userId}
            players={players}
            attendance={detail.attendance}
            definitions={definitions}
            stats={detail.stats}
          />
        </Section>
      )}

      {isCoach && (
        <>
          <Section title="Yeni etkinlik">
            <AddEventForm key={selectedDate ?? month} defaultDate={selectedDate ?? (monthOf(todayIso()) === month ? todayIso() : `${month}-01`)} />
          </Section>
          <Section title="İstatistik parametreleri">
            <StatDefinitionsManager definitions={definitions} />
          </Section>
        </>
      )}
    </>
  );
}
