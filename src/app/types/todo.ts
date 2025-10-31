export type Taskpriority = "low" | "medium" | "high";
export type TaskStatus = "today" | "upcoming" | "completed" | "Expired" ;

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
  priority?: Taskpriority;
  status: TaskStatus
}