import type { Todo } from "@/app/types/todo"
import dayjs from "dayjs"

// check if task is expiring in the next 24hrs

export const isTaskExpiringIn24Hours = (task: Todo): boolean => {
    if (!task.dueDate || task.completed || task.status === "completed") {
        return false
    }
    const dueDate = dayjs(task.dueDate)
    const now = dayjs()
    const hoursUntilDue = dueDate.diff(now, "hour", true)

    // Return true if task is due within 24hrs and not already overdue 
    return hoursUntilDue > 0 && hoursUntilDue <= 24
}

// Get all task expiring in 24hrs 
export const getTasksExpiringIn24Hours = (task: Todo[]): Todo[] => {
    return task.filter(isTaskExpiringIn24Hours)
}

// Format task reminder message
export const formatReminderMessage = (task: Todo): string => {
    const dueDate = dayjs(task.dueDate)
    const hoursUntilDue = dueDate.diff(dayjs(), "hour")

    if (hoursUntilDue < 1) {
        return `"${task.title}" is due in less than an hour!`
    }
    return `"${task.title}" is due in ${hoursUntilDue} hours`
}
