import Link from "next/link";
import { monthGrid, monthTitle, shiftMonth, todayIso } from "../../lib/calendar/dates";
import { calendarHref } from "../../lib/calendar/links";
import type { TeamEvent } from "../../lib/calendar/types";

const weekdays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

const dot: Record<TeamEvent["event_type"], string> = {
  training: "bg-emerald-500",
  match: "bg-rose-500",
  meeting: "bg-sky-500",
};

// Sunucuda üretilen ay ızgarası; gün hücreleri bağlantıdır (JS gerektirmez).
export default function MonthGrid({
  month,
  selectedDate,
  events,
}: {
  month: string;
  selectedDate: string | null;
  events: TeamEvent[];
}) {
  const today = todayIso();
  const byDate = new Map<string, TeamEvent[]>();
  for (const event of events) {
    byDate.set(event.event_date, [...(byDate.get(event.event_date) ?? []), event]);
  }

  const nav = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-emerald-200 bg-white px-3 text-sm text-emerald-800 hover:bg-emerald-50";

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link href={calendarHref({ month: shiftMonth(month, -1) })} aria-label="Önceki ay" className={nav}>
          ‹
        </Link>
        <h2 className="text-center text-lg font-semibold">{monthTitle(month)}</h2>
        <Link href={calendarHref({ month: shiftMonth(month, 1) })} aria-label="Sonraki ay" className={nav}>
          ›
        </Link>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500">
        {weekdays.map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {monthGrid(month).flat().map((date, index) => {
          if (!date) return <div key={`empty-${index}`} />;
          const dayEvents = byDate.get(date) ?? [];
          const isSelected = date === selectedDate;
          return (
            <Link
              key={date}
              href={calendarHref({ month, date })}
              aria-label={`${date}${dayEvents.length ? `, ${dayEvents.length} etkinlik` : ""}`}
              aria-current={isSelected ? "date" : undefined}
              className={`flex min-h-12 flex-col items-center justify-start rounded-lg border p-1 text-sm ${
                isSelected
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : date === today
                    ? "border-emerald-600 bg-emerald-50 font-semibold"
                    : "border-slate-200 bg-white"
              }`}
            >
              <span>{Number(date.slice(8))}</span>
              <span className="mt-0.5 flex flex-wrap justify-center gap-0.5">
                {dayEvents.slice(0, 3).map((event) => (
                  <span key={event.id} className={`size-1.5 rounded-full ${dot[event.event_type]}`} />
                ))}
              </span>
            </Link>
          );
        })}
      </div>

      <p className="mt-2 flex flex-wrap gap-x-3 text-xs text-slate-500">
        <span><span className="mr-1 inline-block size-2 rounded-full bg-emerald-500" />Antrenman</span>
        <span><span className="mr-1 inline-block size-2 rounded-full bg-rose-500" />Maç</span>
        <span><span className="mr-1 inline-block size-2 rounded-full bg-sky-500" />Toplantı</span>
      </p>
    </div>
  );
}
