// app/lib/date-utils.ts
import dayjs, { Dayjs } from "dayjs"

export const isTaskOverdue = (dueDate: string | undefined, completed: boolean): boolean => {
  if (!dueDate || completed) return false
  const due = dayjs(dueDate, "MMM DD, YYYY").startOf("day")
  const today = dayjs().startOf("day")
  return due.isBefore(today)
}

export const isTaskToday = (dueDate: string | undefined, completed: boolean): boolean => {
  if (!dueDate || completed) return false
  const due = dayjs(dueDate, "MMM DD, YYYY").startOf("day")   // ← fixed typo
  const today = dayjs().startOf("day")
  return due.isSame(today, "day")
}

export const IsTaskUpcoming = (dueDate: string | undefined, completed: boolean): boolean => {
  if (!dueDate || completed) return false
  const due = dayjs(dueDate, "MMM DD, YYYY").startOf("day")
  const today = dayjs().startOf("day")
  return due.isAfter(today)
}

/**
 * Returns the **section** a task belongs to.
 * This is the single source of truth for UI sections.
 */
// app/lib/date-utils.ts
export const calculateTaskStatus = (dueDate: string | undefined, completed: boolean): string => {
  if (completed) return "completed"
  if (!dueDate) return "unattended"

  const due = dayjs(dueDate, "MMM DD, YYYY")
  const today = dayjs().startOf("day")

  if (due.isBefore(today)) return "Expired"
  if (due.isSame(today, "day")) return "today"
  return "upcoming"
}
/**
 * Used only when **creating** a task – writes the correct status to Firestore.
 */
export const getInitialTaskStatus = (dueDate?: Dayjs): "today" | "upcoming" | "Overdue" => {
  if (!dueDate) return "upcoming"
  const due = dueDate.startOf("day")
  const today = dayjs().startOf("day")
  if (due.isBefore(today)) return "Overdue"
  if (due.isSame(today, "day")) return "today"
  return "upcoming"
}