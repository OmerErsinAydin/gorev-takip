// Takvim modülünün kendi tipleri; başka modüllere bağımlı değildir.
export type EventType = "training" | "match" | "meeting";
export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export type TeamEvent = {
  id: string;
  team_id: string;
  event_type: EventType;
  title: string;
  event_date: string; // YYYY-MM-DD
  start_time: string | null; // HH:MM:SS
  location: string | null;
  training_plan: string | null;
  match_squad: string | null;
  is_match_finished: boolean;
  notes: string | null;
  created_by: string | null;
  created_at: string;
};

export type Attendance = {
  id: string;
  team_id: string;
  event_id: string;
  player_id: string;
  status: AttendanceStatus;
  note: string | null;
  updated_at: string;
};

export type StatDefinition = {
  id: string;
  team_id: string;
  name: string;
  unit: string | null;
  sort_order: number;
  created_at: string;
};

export type StatValue = {
  id: string;
  team_id: string;
  event_id: string;
  definition_id: string;
  player_id: string | null;
  value: number;
  created_at: string;
};

export type CalendarActionState = { error?: string; success?: string };

export const eventTypeLabels: Record<EventType, string> = {
  training: "Antrenman",
  match: "Maç",
  meeting: "Toplantı",
};

export const attendanceLabels: Record<AttendanceStatus, string> = {
  present: "Katıldı",
  absent: "Katılmadı",
  late: "Geç kaldı",
  excused: "İzinli",
};

export const eventTypes = Object.keys(eventTypeLabels) as EventType[];
export const attendanceStatuses = Object.keys(attendanceLabels) as AttendanceStatus[];
