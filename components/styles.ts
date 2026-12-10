// Dokunmatik ekranlar için en az 44px yükseklik; 16px yazı iOS'ta odaklanınca yakınlaşmayı önler.
export const input =
  "block w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal outline-none focus:border-slate-900";

const button = "min-h-11 rounded-lg px-4 text-sm font-medium disabled:opacity-50";

export const buttonPrimary = `${button} bg-slate-900 text-white`;
export const buttonSecondary = `${button} border border-slate-300 bg-white text-slate-700`;
export const buttonDanger = `${button} bg-red-600 text-white`;
