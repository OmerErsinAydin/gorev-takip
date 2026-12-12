import { dateTitle, timeLabel } from "../../lib/calendar/dates";
import {
  eventTypeLabels,
  type Attendance,
  type StatDefinition,
  type StatValue,
  type TeamEvent,
} from "../../lib/calendar/types";
import type { Profile } from "../../lib/types";
import { eventTypeBadge } from "../styles";
import AttendanceEditor from "./AttendanceEditor";
import AttendanceList from "./AttendanceList";
import EventActions from "./EventActions";
import MatchStatsEditor from "./MatchStatsEditor";
import MatchStatsList from "./MatchStatsList";
import TextBlockEditor from "./TextBlockEditor";

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5 border-t border-slate-100 pt-4">
      <h4 className="mb-2 font-medium">{title}</h4>
      {children}
    </div>
  );
}

function ReadOnlyText({ value, empty }: { value: string | null; empty: string }) {
  return value ? (
    <p className="whitespace-pre-wrap break-words text-sm">{value}</p>
  ) : (
    <p className="text-sm text-slate-500">{empty}</p>
  );
}

// Seçili etkinliğin ayrıntısı. Koç düzenler; oyuncu yalnızca görüntüler.
export default function EventDetail({
  event,
  isCoach,
  currentUserId,
  players,
  attendance,
  definitions,
  stats,
}: {
  event: TeamEvent;
  isCoach: boolean;
  currentUserId: string;
  players: Profile[];
  attendance: Attendance[];
  definitions: StatDefinition[];
  stats: StatValue[];
}) {
  return (
    <div>
      <p><span className={eventTypeBadge[event.event_type]}>{eventTypeLabels[event.event_type]}</span></p>
      <h3 className="break-words text-xl font-semibold">{event.title}</h3>
      <p className="text-sm text-slate-600">
        {dateTitle(event.event_date)}
        {event.start_time && ` · ${timeLabel(event.start_time)}`}
        {event.location && ` · ${event.location}`}
      </p>
      {event.notes && <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-600">{event.notes}</p>}

      {event.event_type === "training" && (
        <>
          <Block title="Antrenman planı">
            {isCoach ? (
              <TextBlockEditor eventId={event.id} field="training_plan" label="Plan" value={event.training_plan} />
            ) : (
              <ReadOnlyText value={event.training_plan} empty="Henüz plan girilmemiş." />
            )}
          </Block>
          <Block title="Yoklama">
            {isCoach ? (
              <AttendanceEditor eventId={event.id} players={players} attendance={attendance} />
            ) : (
              <AttendanceList players={players} attendance={attendance} currentUserId={currentUserId} />
            )}
          </Block>
        </>
      )}

      {event.event_type === "match" && (
        <>
          <Block title="Maç kadrosu">
            {isCoach ? (
              <TextBlockEditor eventId={event.id} field="match_squad" label="Kadro" value={event.match_squad} />
            ) : (
              <ReadOnlyText value={event.match_squad} empty="Henüz kadro girilmemiş." />
            )}
          </Block>
          <Block title="Maç istatistikleri">
            {!event.is_match_finished ? (
              <p className="text-sm text-slate-500">İstatistikler maç bittikten sonra girilir.</p>
            ) : isCoach ? (
              <MatchStatsEditor eventId={event.id} players={players} definitions={definitions} values={stats} />
            ) : (
              <MatchStatsList players={players} definitions={definitions} values={stats} />
            )}
          </Block>
        </>
      )}

      {isCoach && (
        <Block title="Etkinlik işlemleri">
          <EventActions
            eventId={event.id}
            date={event.event_date}
            isMatch={event.event_type === "match"}
            isFinished={event.is_match_finished}
          />
        </Block>
      )}
    </div>
  );
}
