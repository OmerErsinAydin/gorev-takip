import Link from "next/link";
import { dateTitle, monthOf, timeLabel } from "../../lib/calendar/dates";
import { calendarHref } from "../../lib/calendar/links";
import { eventTypeLabels, type TeamEvent } from "../../lib/calendar/types";

export default function DayEvents({
  date,
  events,
  selectedId,
}: {
  date: string;
  events: TeamEvent[];
  selectedId: string | null;
}) {
  return (
    <div>
      <h3 className="mb-2 font-medium">{dateTitle(date)}</h3>
      {events.length === 0 ? (
        <p className="text-sm text-slate-500">Bu günde etkinlik yok.</p>
      ) : (
        <ul className="space-y-2">
          {events.map((event) => (
            <li key={event.id}>
              <Link
                href={calendarHref({ month: monthOf(date), date, event: event.id })}
                aria-current={event.id === selectedId ? "true" : undefined}
                className={`flex min-h-11 items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                  event.id === selectedId ? "border-slate-900 bg-slate-50" : "border-slate-200 bg-white"
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{event.title}</span>
                  <span className="block truncate text-xs text-slate-500">
                    {eventTypeLabels[event.event_type]}
                    {event.start_time && ` · ${timeLabel(event.start_time)}`}
                    {event.location && ` · ${event.location}`}
                  </span>
                </span>
                {event.event_type === "match" && event.is_match_finished && (
                  <span className="shrink-0 rounded bg-slate-200 px-1.5 py-0.5 text-xs">Bitti</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
