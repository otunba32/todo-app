export type Taskpriority = "low" | "medium" | "high";
export type TaskStatus = "Overdue" | "today" | "upcoming" | "completed";

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
  priority?: Taskpriority;
  status: TaskStatus
}