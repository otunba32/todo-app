"use client"

import { Card, Checkbox, Tag, Dropdown, Button, Space, message } from "antd"
import { MoreOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons"
import { toggleTaskCompletion, deleteTask } from "../lib/firestore-service"
import type { Todo } from "../types/todo"
import type { MenuProps } from "antd"
import { useState } from "react"

interface TaskCardProps {
  task: Todo
  onEdit?: (task: Todo) => void
}

const priorityColors = {
  high: "red",
  medium: "orange",
  low: "green",
}

export default function TaskCard({ task, onEdit }: TaskCardProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleToggle = async () => {
    try {
      await toggleTaskCompletion(task.id, !task.completed)
      message.success(task.completed ? "Task marked as incomplete" : "Task marked as complete")
    } catch (error) {
      console.error("[v0] Error toggling task:", error)
      message.error("Failed to update task")
    }
  }

  const handleDelete = async () => {
    try {
      setIsDeleting(true)
      await deleteTask(task.id)
      message.success("Task deleted successfully")
    } catch (error) {
      console.error("[v0] Error deleting task:", error)
      message.error("Failed to delete task")
    } finally {
      setIsDeleting(false)
    }
  }

  const menuItems: MenuProps["items"] = [
    {
      key: "edit",
      label: "Edit",
      icon: <EditOutlined />,
      onClick: () => onEdit?.(task),
    },
    {
      key: "delete",
      label: "Delete",
      danger: true,
      icon: <DeleteOutlined />,
    },
  ]

  const handleMenuClick = (key: string) => {
    if (key === "delete") {
      handleDelete()
    }
  }

  return (
    <Card
      size="small"
      className={`${task.completed ? "opacity-60" : ""} hover:shadow-md transition-shadow`}
      styles={{
        body: { padding: "16px" },
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 flex-1">
          <Checkbox checked={task.completed} onChange={handleToggle} />
          <div className="flex-1">
            <p className={`font-medium ${task.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
              {task.title}
            </p>
            <p className={`text-sm text-muted-foreground ${task.completed ? "line-through" : ""}`}>
              {task.completed ? "Completed" : `Due ${task.dueDate || "No date"}`}
            </p>
          </div>
        </div>
        <Space>
          {task.completed ? (
            <Tag>Completed</Tag>
          ) : (
            task.priority && (
              <Tag color={priorityColors[task.priority]}>
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
              </Tag>
            )
          )}
          <Dropdown menu={{ items: menuItems, onClick: (e) => handleMenuClick(e.key) }} trigger={["click"]}>
            <Button type="text" shape="circle" icon={<MoreOutlined />} loading={isDeleting} />
          </Dropdown>
        </Space>
      </div>
    </Card>
  )
}
