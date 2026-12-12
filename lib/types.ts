export type Task = {
  id: string;
  user_id: string;
  title: string;
  notes: string | null;
  is_completed: boolean;
  created_at: string;
};

export type Role = "admin" | "coach" | "player";

export type Team = {
  id: string;
  name: string;
  created_at: string;
};

export type Profile = {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
  role: Role;
  team_id: string | null;
  position: string | null;
  phone: string | null;
  age: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  created_at: string;
};
