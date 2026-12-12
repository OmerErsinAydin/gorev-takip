export function calendarHref(params: { month?: string; date?: string; event?: string }) {
  const query = new URLSearchParams();
  if (params.month) query.set("month", params.month);
  if (params.date) query.set("date", params.date);
  if (params.event) query.set("event", params.event);
  const qs = query.toString();
  return qs ? `/calendar?${qs}` : "/calendar";
}
