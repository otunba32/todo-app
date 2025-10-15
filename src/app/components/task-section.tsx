"use client"

import { Space } from "antd"
import TaskCard from "./task-card"
import type { Todo } from "@/app/types/todo"

interface TaskSectionProps {
  title: string
  icon: string
  iconColor: string
  count: number
  tasks: Todo[]
  onToggleTask: (taskId: string) => void
  onEditTask: (task: Todo) => void
  onDeleteTask: (taskId: string) => void
  borderColor?: string
}

export default function TaskSection({ title, icon, iconColor, count, tasks, onToggleTask, onEditTask, onDeleteTask }: TaskSectionProps) {
  if (tasks.length === 0) return null

  return (
    <div>
      <h3 className="mb-4 text-xl font-semibold flex items-center gap-2">
        <span className={`material-symbols-outlined ${iconColor}`}>{icon}</span>
        {title} <span className="text-sm font-normal text-gray-500">({count})</span>
      </h3>
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onToggle={onToggleTask} onDelete={onDeleteTask} onEdit={onEditTask} />
        ))}
      </Space>
    </div>
  )
}
