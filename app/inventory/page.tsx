import { redirect } from "next/navigation";
import AppHeader from "../../components/AppHeader";
import AddItemForm from "../../components/inventory/AddItemForm";
import AssignForm from "../../components/inventory/AssignForm";
import AssignmentList from "../../components/inventory/AssignmentList";
import ItemList from "../../components/inventory/ItemList";
import MyAssignments from "../../components/inventory/MyAssignments";
import SummaryCards from "../../components/inventory/SummaryCards";
import Section from "../../components/Section";
import { getSessionProfile } from "../../lib/auth/session";
import { loadInventory } from "../../lib/inventory/queries";
import { summarize } from "../../lib/inventory/types";
import { isSupabaseConfigured } from "../../lib/supabase/env";
import { createClient } from "../../lib/supabase/server";

export default async function InventoryPage() {
  if (!isSupabaseConfigured) return null;

  const session = await getSessionProfile();
  if (!session) redirect("/login");
  const { user, profile } = session;
  if (!profile) redirect("/");

  const supabase = await createClient();
  const { data: team } = profile.team_id
    ? await supabase.from("teams").select("name").eq("id", profile.team_id).maybeSingle()
    : { data: null };

  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <AppHeader profile={profile} teamName={team?.name ?? null} />
      {!profile.team_id ? (
        <Section title="Envanter">
          <p className="text-sm text-slate-600">
            Envanter bir takıma bağlı hesaplarda kullanılır. Admin hesabının takımı olmadığı için envanter yoktur.
          </p>
        </Section>
      ) : (
        <InventoryBody isCoach={profile.role === "coach"} userId={user.id} />
      )}
    </main>
  );
}

async function InventoryBody({ isCoach, userId }: { isCoach: boolean; userId: string }) {
  const { items, assignments, players, error } = await loadInventory();
  const summary = summarize(items, assignments);
  const assignable = items
    .map((item) => ({ item, available: item.total_quantity - (summary.assignedByItem.get(item.id) ?? 0) }))
    .filter(({ available }) => available > 0);

  return (
    <>
      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <SummaryCards summary={summary} />

      {isCoach ? (
        <>
          <Section title="Yeni malzeme">
            <AddItemForm />
          </Section>
          <Section title={`Malzemeler (${items.length})`}>
            <ItemList items={items} summary={summary} canManage />
          </Section>
          <Section title="Zimmet ver">
            {assignable.length === 0 || players.length === 0 ? (
              <p className="text-sm text-slate-500">
                {players.length === 0
                  ? "Zimmet vermek için takımda oyuncu olmalı."
                  : "Zimmetlenebilir müsait malzeme yok."}
              </p>
            ) : (
              <AssignForm items={assignable} players={players} />
            )}
          </Section>
          <Section title="Zimmet kayıtları">
            <AssignmentList assignments={assignments} items={items} players={players} />
          </Section>
        </>
      ) : (
        <>
          <MyAssignments assignments={assignments.filter((a) => a.player_id === userId)} items={items} />
          <Section title="Takım envanteri">
            <ItemList items={items} summary={summary} canManage={false} />
          </Section>
        </>
      )}
    </>
  );
}
