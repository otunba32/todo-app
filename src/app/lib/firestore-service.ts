import { db } from "./firebase"
import { collection, addDoc, updateDoc, deleteDoc, doc, query, where, onSnapshot, Timestamp } from "firebase/firestore"
import type { Todo } from "../types/todo"

const TODOS_COLLECTION = "todos"

// Create a new task
export const createTask = async (userId: string, task: Omit<Todo, "id">) => {
  try {
    const docRef = await addDoc(collection(db, TODOS_COLLECTION), {
      ...task,
      userId,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    })
    return { id: docRef.id, ...task }
  } catch (error) {
    console.error("[xx] Error creating task:", error)
    throw error
  }
}

// Read tasks for a specific user with real-time updates
export const subscribeToUserTasks = (userId: string, callback: (tasks: Todo[]) => void) => {
  try {
    const q = query(collection(db, TODOS_COLLECTION), where("userId", "==", userId))
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasks: Todo[] = []
      snapshot.forEach((doc) => {
        tasks.push({
          id: doc.id,
          title: doc.data().title,
          completed: doc.data().completed,
          dueDate: doc.data().dueDate,
          priority: doc.data().priority,
          status: doc.data().status,
        })
      })
      callback(tasks)
    })
    return unsubscribe
  } catch (error) {
    console.error("[xx] Error subscribing to tasks:", error)
    throw error
  }
}

// Update a task
export const updateTask = async (taskId: string, updates: Partial<Todo>) => {
  try {
    const taskRef = doc(db, TODOS_COLLECTION, taskId)
    await updateDoc(taskRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    })
  } catch (error) {
    console.error("[v0] Error updating task:", error)
    throw error
  }
}

// Delete a task
export const deleteTask = async (taskId: string) => {
  try {
    await deleteDoc(doc(db, TODOS_COLLECTION, taskId))
  } catch (error) {
    console.error("[v0] Error deleting task:", error)
    throw error
  }
}

// Toggle task completion status
export const toggleTaskCompletion = async (taskId: string, completed: boolean) => {
  try {
    await updateTask(taskId, { completed })
  } catch (error) {
    console.error("[v0] Error toggling task:", error)
    throw error
  }
}
