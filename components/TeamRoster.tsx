import { roleLabels } from "./AppHeader";
import { roleBadge } from "./styles";
import type { Profile } from "../lib/types";

// Takım üyelerini listeler (koç ve oyuncu ekranlarında ortak, salt okunur).
export default function TeamRoster({
  members,
  emptyText,
  showRole = false,
}: {
  members: Profile[];
  emptyText: string;
  showRole?: boolean;
}) {
  if (members.length === 0) {
    return <p className="py-4 text-sm text-slate-500">{emptyText}</p>;
  }

  return (
    <ul className="divide-y divide-slate-100">
      {members.map((member) => (
        <li key={member.id} className="flex items-center justify-between gap-3 py-2">
          <span className="min-w-0">
            <span className="block truncate font-medium">
              {member.first_name} {member.last_name}
            </span>
            <span className="block truncate text-sm text-slate-500">@{member.username}</span>
          </span>
          <span className="shrink-0 text-right text-sm text-slate-600">
            {showRole && <span className={`${roleBadge[member.role]} mb-0.5`}>{roleLabels[member.role]}</span>}{showRole && <br />}
            {member.position ?? "—"}
          </span>
        </li>
      ))}
    </ul>
  );
}
