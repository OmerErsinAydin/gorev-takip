export type Task = {
  id: string;
  user_id: string;
  title: string;
  notes: string | null;
  is_completed: boolean;
  created_at: string;
};
