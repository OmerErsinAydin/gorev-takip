import Link from "next/link";
import type { Profile, Role } from "../lib/types";
import SignOutButton from "./SignOutButton";
import { navLink, roleBadge } from "./styles";

export const roleLabels: Record<Role, string> = {
  admin: "Admin",
  coach: "Koç",
  player: "Oyuncu",
};

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={navLink}>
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
        <NavLink href="/">Ana sayfa</NavLink>
        {profile.role !== "admin" && <NavLink href="/calendar">Takvim</NavLink>}
        {profile.role !== "admin" && <NavLink href="/announcements">Duyurular</NavLink>}
        <NavLink href="/tasks">Görevler</NavLink>
      </nav>
    </header>
  );
}
