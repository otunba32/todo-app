export type Taskpriority = "low" | "medium" | "high";
export type TaskStatus = "0verdue" | "today" | "upcoming" | "completed";

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
  prioirity?: Taskpriority;  
}