import dayjs from "dayjs"

export const isTaskOverdue = (dueDate: string | undefined, completed: boolean): boolean => {
    if (!dueDate || completed) return false

    const due = dayjs(dueDate, "MMM DD, YYYY")
    const today = dayjs().startOf("day")

    return due.isBefore(today)
}

export const isTaskToday = (dueDate: string | undefined, completed: boolean): boolean => {
  if (!dueDate || completed) return false

  const due = dayjs(dueDate, "MMM DD, YYY")
  const today = dayjs().startOf("day")

  return due.isSame(today, "day")
}

export const IsTaskUpcoming = (dueDate: string | undefined, completed: boolean) : boolean => {
    if (!dueDate || completed) return false

    const due = dayjs(dueDate, "MMM DD, YYYY")
    const today = dayjs().startOf("day")

    return due.isAfter(today)
}