"use client"

import { useState, useEffect } from "react"
import { subscribeToUserTasks } from "../lib/firestore-service"
import type { Todo } from "../types/todo"

export const useFirestoreTasks = (userId: string | null) => {
  const [tasks, setTasks] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const unsubscribe = subscribeToUserTasks(userId, (updatedTasks) => {
        setTasks(updatedTasks)
        setLoading(false)
      })

      return () => unsubscribe()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks")
      setLoading(false)
    }
  }, [userId])

  return { tasks, loading, error }
}
