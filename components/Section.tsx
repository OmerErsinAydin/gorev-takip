// Panellerdeki kart bölümü. Sonraki adımlardaki modüller (takvim, duyuru, envanter)
// dashboard bileşenlerine yeni <Section> olarak eklenir.
export default function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}
