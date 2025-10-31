"use client"

import React from "react"

import dayjs, { Dayjs } from "dayjs"
import { useState } from "react"
import { Input, Button, Modal, Form, Select, DatePicker, Space, message } from "antd"
import { SearchOutlined, PlusCircleOutlined, FieldTimeOutlined, CarryOutOutlined, LoadingOutlined, CloseCircleOutlined, WarningOutlined } from "@ant-design/icons"
import Header from "@/app/components/header"
import TaskSection from "@/app/components/task-section"
import ProtectedRoute from "@/app/components/protected-route"
import { useFirebaseAuth } from "@/app/hooks/useFirebaseAuth"
import { useFirestoreTasks } from "@/app/hooks/useFirestoreTask"
import { useTaskReminders } from "@/app/hooks/useTaskReminders"
import { createTask, updateTask } from "@/app/lib/firestore-service"
import { isTaskOverdue, isTaskToday, IsTaskUpcoming } from "@/app/lib/date-utils"
import type { TaskStatus, Taskpriority, Todo } from "@/app/types/todo"

function normalizeTaskStatus(dueDate: Dayjs): TaskStatus {
  const date = dueDate.toDate()
  const today = new Date()
  const isOverdue = date < today
  const isToday = date.toDateString() === today.toDateString()
  const isUpcoming = date > today

  if (isOverdue) return "Expired"
  if (isToday) return "today"
  if (isUpcoming) return "upcoming"
  return "upcoming"
}

function HomeContent() {
  const { user } = useFirebaseAuth()
  const { tasks, loading } = useFirestoreTasks(user?.uid || null)
  useTaskReminders(tasks, user?.uid || null)

  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all")
  const [priorityFilter, setPriorityFilter] = useState<Taskpriority  | "all">("all")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Todo | null>(null)
  const [form] = Form.useForm()
  const [editForm] = Form.useForm()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const updateOverdueTasks = async () => {
    for (const task of tasks) {
      if (!task.completed && task.dueDate && task.status !== "completed") {
        if (isTaskOverdue(task.dueDate, task.completed) && task.status !== "Expired") {
          await updateTask(task.id, { status: "Expired" })
        } else if (isTaskToday(task.dueDate, task.completed) && task.status !== "today") {
          await updateTask(task.id, { status: "today" })
        } else if (IsTaskUpcoming(task.dueDate, task.completed) && task.status !== "upcoming") {
          await updateTask(task.id, { status: "upcoming" })
        }
      }
    }
  }

  React.useEffect(() => {
    if (tasks.length > 0) {
      updateOverdueTasks()
    }
  }, [tasks])

  const handleAddTask = () => {
    setIsModalOpen(true)
  }

  const handleEditTask = (task: Todo) => {
    setEditingTask(task)
    editForm.setFieldsValue({
      title: task.title,
      dueDate: task.dueDate ? dayjs(task.dueDate) : undefined,
      priority: task.priority,
      status: task.status,
    })
    setIsEditModalOpen(true)
  }

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields()
      if (!user) {
        message.error("User not authenticated")
        return
      }

      setIsSubmitting(true)
      const dueDate = values.dueDate ? (values.dueDate as Dayjs).format("MMM DD, YYYY") : undefined

      const normalizedStatus = dueDate ? normalizeTaskStatus(values.dueDate) : values.status || "upcoming"

      await createTask(user.uid, {
        title: values.title,
        completed: false,
        dueDate,
        priority: values.priority || "medium",
        status: normalizedStatus,
      })

      message.success("Task created successfully")
      form.resetFields()
      setIsModalOpen(false)
    } catch (error) {
      console.log("Form validation or submission failed:", error)
      message.error("Failed to create task")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditModalOk = async () => {
    try {
      const values = await editForm.validateFields()
      if (!editingTask) {
        message.error("No task selected for editing")
        return
      }

      setIsSubmitting(true)
      const dueDate = values.dueDate ? (values.dueDate as Dayjs).format("MMM DD, YYYY") : undefined

      const normalizedStatus = dueDate ? normalizeTaskStatus(values.dueDate) : values.status || "upcoming"

      await updateTask(editingTask.id, {
        title: values.title,
        dueDate,
        priority: values.priority,
        status: normalizedStatus,
      })

      message.success("Task updated successfully")
      editForm.resetFields()
      setIsEditModalOpen(false)
      setEditingTask(null)
    } catch (error) {
      console.log("Edit form validation or submission failed:", error)
      message.error("Failed to update task")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleModalCancel = () => {
    setIsModalOpen(false)
    form.resetFields()
  }

  const handleEditModalCancel = () => {
    setIsEditModalOpen(false)
    editForm.resetFields()
    setEditingTask(null)
  }

  const filteredTodos = tasks.filter((todo) => {
    const matchesSearch = todo.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || todo.status === statusFilter
    const matchesPriority = priorityFilter === "all" || todo.priority === priorityFilter
    return matchesSearch && matchesStatus && matchesPriority
  })

  
  const expiredTasks = filteredTodos.filter((t) => t.status === "Expired")
  const todayTasks = filteredTodos.filter((t) => t.status === "today")
  const upcomingTasks = filteredTodos.filter((t) => t.status === "upcoming")
  const completedTasks = filteredTodos.filter((t) => t.status === "completed")

  const expiredCount = expiredTasks.length
  const todayCount = todayTasks.length
  const upcomingCount = upcomingTasks.length

  return (
    <div className="flex min-h-screen w-full flex-col ">
      <Header onAddTask={handleAddTask} />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">My Tasks</h2>
              <p className="">{"Here's what you've got on your plate."}</p>
            </div>
            <Button
              type="primary"
              size="large"
              icon={<PlusCircleOutlined />}
              onClick={handleAddTask}
              className="hidden sm:flex"
            >
              Add New Task
            </Button>
          </div>

          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Input
              size="large"
              placeholder="Search tasks..."
              prefix={<SearchOutlined />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ maxWidth: 320 }}
            />
            <Space>
              <Select
                size="large"
                value={statusFilter}
                onChange={(value) => setStatusFilter(value as TaskStatus | "all")}
                style={{ width: 150 }}
                options={[
                  { value: "all", label: "All Status" },
                  { value: "today", label: "Today" },
                  { value: "upcoming", label: "Upcoming" },
                  { value: "Expired", label: "Expired" },
                ]}
              />
              <Select
                size="large"
                value={priorityFilter}
                onChange={(value) => setPriorityFilter(value as Taskpriority | "all")}
                style={{ width: 150 }}
                options={[
                  { value: "all", label: "All Priority" },
                  { value: "high", label: "High" },
                  { value: "medium", label: "Medium" },
                  { value: "low", label: "Low" },
                ]}
              />
            </Space>
          </div>

          <div className="space-y-6">
            
            <TaskSection
              title="Today"
              icon={<FieldTimeOutlined style={{ color: "purple"}}/>}
              iconColor=""
              count={todayCount}
              tasks={todayTasks}
              onEditTask={handleEditTask}
            />
            <TaskSection
              title="Upcoming"
              icon={<LoadingOutlined style={{ color: "yellow"}}/>}
              iconColor=""
              count={upcomingCount}
              tasks={upcomingTasks}
              onEditTask={handleEditTask}
            />
            <TaskSection
              title="Completed"
              icon={<CarryOutOutlined style={{ color: "green"}}/>}
              iconColor="text-green-500"
              count={completedTasks.length}
              tasks={completedTasks}
              onEditTask={handleEditTask}
            />
            <TaskSection
              title="Expired"
              icon={<CloseCircleOutlined style={{ color: "red"}}/>}
              iconColor="text-red-600"
              count={expiredCount}
              tasks={expiredTasks}
              borderColor="border-red-500/50"
              onEditTask={handleEditTask}
            />
          </div>
        </div>
      </main>

      <Modal
        title="Add New Task"
        open={isModalOpen}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText="Add Task"
        cancelText="Cancel"
        confirmLoading={isSubmitting}
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item label="Task Title" name="title" rules={[{ required: true, message: "Please enter a task title" }]}>
            <Input placeholder="Enter task title" />
          </Form.Item>
          <Form.Item label="Due Date" name="dueDate" rules={[
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve()
                  const selectedDate = value.toDate()
                  const today = new Date()
                  today.setHours(0, 0, 0, 0)
                  if (selectedDate < today) {
                    return Promise.reject(new Error("Due date cannot be in the past"))
                  }
                  return Promise.resolve()
                },
              },
            ]}>
            <DatePicker style={{ width: "100%" }} disabledDate={(current) => {
                if (!current) return false
                const today = dayjs().startOf("day")
                return current.isBefore(today)
              }}/>
          </Form.Item>
          <Form.Item label="Priority" name="priority" initialValue="medium">
            <Select
              options={[
                { value: "low", label: "Low" },
                { value: "medium", label: "Medium" },
                { value: "high", label: "High" },
              ]}
            />
          </Form.Item>
          <Form.Item label="Status" name="status" initialValue="upcoming">
            <Select
              options={[
                { value: "Overdue", label: "Overdue" },
                { value: "today", label: "Today" },
                { value: "upcoming", label: "Upcoming" },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Edit Task"
        open={isEditModalOpen}
        onOk={handleEditModalOk}
        onCancel={handleEditModalCancel}
        okText="Update Task"
        cancelText="Cancel"
        confirmLoading={isSubmitting}
      >
        <Form form={editForm} layout="vertical" className="mt-4">
          <Form.Item label="Task Title" name="title" rules={[{ required: true, message: "Please enter a task title" }]}>
            <Input placeholder="Enter task title" />
          </Form.Item>
          <Form.Item label="Due Date" name="dueDate" rules={[
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve()
                  const selectedDate = value.toDate()
                  const today = new Date()
                  today.setHours(0, 0, 0, 0)
                  if (selectedDate < today) {
                    return Promise.reject(new Error("Due date cannot be in the past"))
                  }
                  return Promise.resolve()
                },
              },
            ]}>
            <DatePicker style={{ width: "100%" }}  disabledDate={(current) => {
                if (!current) return false
                const today = dayjs().startOf("day")
                return current.isBefore(today)
              }}/>
          </Form.Item>
          <Form.Item label="Priority" name="priority">
            <Select
              options={[
                { value: "low", label: "Low" },
                { value: "medium", label: "Medium" },
                { value: "high", label: "High" },
              ]}
            />
          </Form.Item>
          <Form.Item label="Status" name="status">
            <Select
              options={[
                { value: "Overdue", label: "Overdue" },
                { value: "today", label: "Today" },
                { value: "upcoming", label: "Upcoming" },
                { value: "completed", label: "Completed" },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default function Home() {
  return (
    <ProtectedRoute>
      <HomeContent />
    </ProtectedRoute>
  )
}
