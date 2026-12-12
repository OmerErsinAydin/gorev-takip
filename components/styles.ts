// Tema: zümrüt/yeşil ana renk, yumuşak açık yüzeyler, net kenarlık ve kontrast.
// Dokunmatik ekranlar için en az 44px yükseklik; 16px yazı iOS'ta odaklanınca yakınlaşmayı önler.
export const input =
  "block w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/25";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 disabled:opacity-50";

export const buttonPrimary = `${button} bg-emerald-700 text-white hover:bg-emerald-800`;
export const buttonSecondary = `${button} border border-slate-300 bg-white text-slate-700 hover:bg-emerald-50`;
export const buttonDanger = `${button} bg-red-600 text-white hover:bg-red-700`;

// Kart yüzeyi
export const card = "rounded-xl border border-emerald-100 bg-white shadow-sm";

// Üst gezinme bağlantısı
export const navLink = `${button} border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50`;

// Rozetler
const badge = "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium";

export const roleBadge: Record<"admin" | "coach" | "player", string> = {
  admin: `${badge} bg-violet-100 text-violet-800`,
  coach: `${badge} bg-amber-100 text-amber-800`,
  player: `${badge} bg-emerald-100 text-emerald-800`,
};

export const eventTypeBadge: Record<"training" | "match" | "meeting", string> = {
  training: `${badge} bg-emerald-100 text-emerald-800`,
  match: `${badge} bg-rose-100 text-rose-800`,
  meeting: `${badge} bg-sky-100 text-sky-800`,
};

export const scopeBadge: Record<"all" | "position", string> = {
  all: `${badge} bg-sky-100 text-sky-800`,
  position: `${badge} bg-amber-100 text-amber-800`,
};

export const conditionBadge: Record<"new" | "good" | "worn" | "maintenance", string> = {
  new: `${badge} bg-emerald-100 text-emerald-800`,
  good: `${badge} bg-sky-100 text-sky-800`,
  worn: `${badge} bg-amber-100 text-amber-800`,
  maintenance: `${badge} bg-rose-100 text-rose-800`,
};

export const assignmentStatusBadge: Record<"active" | "returned", string> = {
  active: `${badge} bg-amber-100 text-amber-800`,
  returned: `${badge} bg-slate-100 text-slate-600`,
};
