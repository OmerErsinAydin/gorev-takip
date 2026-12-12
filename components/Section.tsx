import { card } from "./styles";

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
    <section className={`mt-6 p-4 ${card}`}>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}
