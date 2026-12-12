// Ad-soyad baş harflerinden dairesel avatar; renk addan deterministik türetilir.
const palette = [
  "bg-emerald-100 text-emerald-800",
  "bg-sky-100 text-sky-800",
  "bg-amber-100 text-amber-800",
  "bg-rose-100 text-rose-800",
  "bg-violet-100 text-violet-800",
  "bg-teal-100 text-teal-800",
];

export function initials(firstName: string, lastName: string) {
  const first = Array.from(firstName.trim())[0] ?? "";
  const last = Array.from(lastName.trim())[0] ?? "";
  return (first + last).toLocaleUpperCase("tr-TR") || "?";
}

export default function Avatar({
  firstName,
  lastName,
  size = "md",
}: {
  firstName: string;
  lastName: string;
  size?: "sm" | "md";
}) {
  const seed = `${firstName}${lastName}`;
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${
        size === "sm" ? "size-8 text-xs" : "size-10 text-sm"
      } ${palette[hash % palette.length]}`}
    >
      {initials(firstName, lastName)}
    </span>
  );
}
