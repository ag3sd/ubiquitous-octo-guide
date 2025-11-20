export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  dueDate?: string; // ISO date string (YYYY-MM-DD)
}
