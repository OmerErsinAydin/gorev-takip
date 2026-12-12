import Link from "next/link";
import type { Profile, Role } from "../lib/types";
import { BoxIcon, CalendarIcon, HomeIcon, ListIcon, MegaphoneIcon } from "./Icons";
import SignOutButton from "./SignOutButton";
import { navLink, roleBadge } from "./styles";

export const roleLabels: Record<Role, string> = {
  admin: "Admin",
  coach: "Koç",
  player: "Oyuncu",
};

function NavLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={`${navLink} gap-2`}>
      {icon}
      {children}
    </Link>
  );
}

export default function AppHeader({
  profile,
  teamName,
}: {
  profile: Profile;
  teamName?: string | null;
}) {
  return (
    <header>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold">
            {profile.first_name} {profile.last_name}
          </h1>
          <p className="truncate text-sm text-slate-500">
            <span className={roleBadge[profile.role]}>
              {roleLabels[profile.role]}
            </span>{" "}
            {teamName ?? "Tüm takımlar"} · @{profile.username}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <SignOutButton />
        </div>
      </div>
      <nav aria-label="Ana gezinme" className="mt-3 flex flex-wrap gap-2">
        <NavLink href="/" icon={<HomeIcon className="size-4" />}>
          Ana sayfa
        </NavLink>
        {profile.role !== "admin" && (
          <>
            <NavLink href="/calendar" icon={<CalendarIcon className="size-4" />}>
              Takvim
            </NavLink>
            <NavLink href="/announcements" icon={<MegaphoneIcon className="size-4" />}>
              Duyurular
            </NavLink>
            <NavLink href="/inventory" icon={<BoxIcon className="size-4" />}>
              Envanter
            </NavLink>
          </>
        )}
        <NavLink href="/tasks" icon={<ListIcon className="size-4" />}>
          Görevler
        </NavLink>
      </nav>
    </header>
  );
}
