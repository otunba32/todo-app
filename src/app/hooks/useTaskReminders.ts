"use client"

import { useEffect, useState } from "react"
import type { Todo } from "@/app/types/todo"
import { getTasksExpiringIn24Hours, formatReminderMessage } from "@/app/lib/reminder-utils"
import { showNotification, getEmailReminderPreference } from "@/app/lib/notification-service"

export const useTaskReminders = (tasks: Todo[], userId: string | null) => {
  const [remindersSent, setRemindersSent] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!userId || tasks.length === 0) return

    const expiringTasks = getTasksExpiringIn24Hours(tasks)
    const emailRemindersEnabled = getEmailReminderPreference(userId)

    expiringTasks.forEach((task) => {
      // Only show notification once per session
      if (!remindersSent.has(task.id)) {
        const message = formatReminderMessage(task)

        // Show in-app notification
        showNotification({
          title: "Task Reminder",
          description: message,
          type: "warning",
          duration: 6,
        })

        // Mark as sent
        setRemindersSent((prev) => new Set(prev).add(task.id))

        // Optionally trigger email reminder
        if (emailRemindersEnabled) {
          triggerEmailReminder(task, userId)
        }
      }
    })
  }, [tasks, userId, remindersSent])

  return { remindersSent }
}

// Trigger email reminder via API
async function triggerEmailReminder(task: Todo, userId: string) {
  try {
    // This would call your backend to send email
    // For now, just log it
    console.log(`[v0] Email reminder triggered for task: ${task.title}`)
  } catch (error) {
    console.error("[v0] Error triggering email reminder:", error)
  }
}
