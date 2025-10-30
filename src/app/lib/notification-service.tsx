import { message, notification } from "antd"
import { BellOutlined } from "@ant-design/icons"

export interface NotificationOptions {
    title: string
    description?: string
    type?: "success" | "info" | "warning" | "error"
    duration: number
}

// In-app toast notification
export const showToastNotification = (options: NotificationOptions) => {
  const { title, type = "info", duration = 4.5 } = options
  message[type](title, duration)
}

// In-app notification center
export const showNotification = (options: NotificationOptions) => {
  const { title, description, type = "info", duration = 4.5 } = options
  notification[type]({
    message: title,
    description,
    duration,
    icon: <BellOutlined />,
  })
}

// Check if user has opted in for email reminders
export const getEmailReminderPreference = (userId: string): boolean => {
    try {
        const preferences = localStorage.getItem
        (`reminder-prefs-${userId}`)
        return preferences ? JSON.parse(preferences).
        emailReminder != false : true
    } catch {
        return true
    }
}

// save email reminder preference
export const setEmailReminderPreference = (userId: string, enabled: boolean) => {
    try {
        const preferences = {
            emailReminders: enabled,
            updatedAt: new Date().toISOString(),
        }
        localStorage.setItem(`reminder-prefs-${userId}`, JSON.stringify(preferences))
    } catch (error) {
        console.error("Error saving reminder preference", error)
    }
}
