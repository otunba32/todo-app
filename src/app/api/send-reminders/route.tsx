import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/app/lib/firebase"
import { collection, getDocs } from "firebase/firestore"
import type { Todo } from "@/app/types/todo"
import dayjs from "dayjs"

// This endpoint should be called by a cron job service
// You can use: https://cron-job.org or Vercel Cron Jobs
export async function POST(request: NextRequest) {
  try {
    // Verify the request is from a trusted source (optional but recommended)
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get all tasks from Firestore
    const tasksSnapshot = await getDocs(collection(db, "todos"))
    const remindersToSend: Array<{ email: string; task: Todo; userId: string }> = []

    // Check each task for reminders
    tasksSnapshot.forEach((doc) => {
      const task = {
        id: doc.id,
        ...doc.data(),
      } as Todo & { userId: string; userEmail?: string }

      if (!task.completed && task.dueDate && task.status !== "completed") {
        const dueDate = dayjs(task.dueDate)
        const now = dayjs()
        const hoursUntilDue = dueDate.diff(now, "hour", true)

        // Check if task is expiring in 24 hours
        if (hoursUntilDue > 0 && hoursUntilDue <= 24) {
          remindersToSend.push({
            email: task.userEmail || "",
            task,
            userId: task.userId,
          })
        }
      }
    })

    // Send emails (integrate with your email service)
    // Example: SendGrid, Resend, or Mailgun
    for (const reminder of remindersToSend) {
      await sendReminderEmail(reminder.email, reminder.task)
    }

    return NextResponse.json({
      success: true,
      remindersSent: remindersToSend.length,
    })
  } catch (error) {
    console.error("[v0] Error sending reminders:", error)
    return NextResponse.json({ error: "Failed to send reminders" }, { status: 500 })
  }
}

// Helper function to send email
async function sendReminderEmail(email: string, task: Todo) {
  // Example using Resend (you can replace with SendGrid, Mailgun, etc.)
  // Install: npm install resend

  try {
    // Uncomment and configure based on your email service
    /*
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "noreply@taskflow.com",
        to: email,
        subject: `Reminder: ${task.title}`,
        html: `
          <h2>Task Reminder</h2>
          <p>Your task "<strong>${task.title}</strong>" is due soon!</p>
          <p>Due Date: ${task.dueDate}</p>
          <p>Priority: ${task.priority}</p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}">View Task</a>
        `,
      }),
    })
    */

    console.log(`Reminder email would be sent to ${email} for task: ${task.title}`)
  } catch (error) {
    console.error("Error sending email:", error)
  }
}
