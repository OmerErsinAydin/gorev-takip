import Link from "next/link";

// Boş listeler için ikonlu, yönlendirici kutu.
export default function EmptyState({
  icon,
  title,
  hint,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  hint?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-dashed border-emerald-200 bg-emerald-50/40 px-4 py-6 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        {icon}
      </span>
      <p className="mt-2 font-medium text-slate-800">{title}</p>
      {hint && <p className="mt-1 text-sm text-slate-500">{hint}</p>}
      {action && (
        <Link
          href={action.href}
          className="mt-3 inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-emerald-700 underline"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
