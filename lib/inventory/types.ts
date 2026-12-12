// Envanter modülünün kendi tipleri; başka modüllere bağımlı değildir.
export type ItemCondition = "new" | "good" | "worn" | "maintenance";
export type AssignmentStatus = "active" | "returned";

export type InventoryItem = {
  id: string;
  team_id: string;
  name: string;
  category: string | null;
  total_quantity: number;
  condition: ItemCondition;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Assignment = {
  id: string;
  team_id: string;
  item_id: string;
  player_id: string;
  quantity: number;
  status: AssignmentStatus;
  notes: string | null;
  assigned_at: string;
  returned_at: string | null;
};

export type InventoryActionState = { error?: string; success?: string };

export const conditionLabels: Record<ItemCondition, string> = {
  new: "Yeni",
  good: "İyi",
  worn: "Yıpranmış",
  maintenance: "Bakımda",
};

export const assignmentStatusLabels: Record<AssignmentStatus, string> = {
  active: "Zimmette",
  returned: "İade edildi",
};

export const itemConditions = Object.keys(conditionLabels) as ItemCondition[];

export type InventorySummary = {
  itemKinds: number;
  totalStock: number;
  assigned: number;
  available: number;
  assignedPercent: number;
  // malzeme id -> zimmetteki adet
  assignedByItem: Map<string, number>;
};

// Aktif zimmetler stoktan düşülür; iade edilenler müsaite döner.
export function summarize(items: InventoryItem[], assignments: Assignment[]): InventorySummary {
  const assignedByItem = new Map<string, number>();
  for (const a of assignments) {
    if (a.status === "active") assignedByItem.set(a.item_id, (assignedByItem.get(a.item_id) ?? 0) + a.quantity);
  }
  const totalStock = items.reduce((sum, item) => sum + item.total_quantity, 0);
  const assigned = items.reduce((sum, item) => sum + (assignedByItem.get(item.id) ?? 0), 0);
  return {
    itemKinds: items.length,
    totalStock,
    assigned,
    available: totalStock - assigned,
    assignedPercent: totalStock > 0 ? Math.round((assigned / totalStock) * 100) : 0,
    assignedByItem,
  };
}
