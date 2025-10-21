"use client"

import { useState, useEffect } from "react"
import { Input, Button, Space, Modal, Form, DatePicker, Select } from "antd"
import { SearchOutlined, PlusCircleOutlined } from "@ant-design/icons"
import Header from "@/app/components/header"
import TaskSection from "@/app/components/task-section"
import { useSelector, useDispatch } from "react-redux"
import { RootState, AppDispatch } from "@/app/store"
import { toggleTodo, addTodo, deleteTodo, updateTodo } from "@/app/store/todoSlice"
import type { TaskStatus, Taskpriority, Todo } from "@/app/types/todo"
import dayjs from "dayjs"

const initialTasks: Todo[] = [
  {
    id: "1",
    title: "Finalize project proposal",
    dueDate: "Yesterday",
    priority: "high",
    status: "Overdue",
    completed: false,
  },
  {
    id: "2",
    title: "Client follow-up",
    dueDate: "2 days ago",
    priority: "medium",
    status: "Overdue",
    completed: false,
  },
  {
    id: "3",
    title: "Design team sync",
    dueDate: "Today at 11:00 AM",
    priority: "high",
    status: "today",
    completed: false,
  },
  {
    id: "4",
    title: "Submit expense report",
    dueDate: "End of Day",
    priority: "low",
    status: "today",
    completed: false,
  },
  {
    id: "5",
    title: "Pick up groceries",
    dueDate: "Completed",
    priority: "low",
    status: "today",
    completed: true,
  },
  {
    id: "6",
    title: "Prepare for Q3 planning meeting",
    dueDate: "Tomorrow",
    priority: "medium",
    status: "upcoming",
    completed: false,
  },
]

export default function Home() {
  const dispatch = useDispatch<AppDispatch>()
  const tasks = useSelector((state: RootState) => state.todos.todos)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all")
  const [priorityFilter, setPriorityFilter] = useState<Taskpriority | "all">("all")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    if (tasks.length === 0) {
      initialTasks.forEach((task) => dispatch(addTodo(task)))
    }
  }, [dispatch, tasks.length])

  const toggleTaskCompletion = (taskId: string) => {
    dispatch(toggleTodo(taskId))
  }
  const toggleDeleteTodo = (taskId: string) => {
    console.log("Dispatching delete for:", taskId)
    dispatch(deleteTodo(taskId))
  }
  const toggleEditTodo = (updatedTask: Todo) => {
    dispatch(updateTodo({ id: updatedTask.id, updates: updatedTask }))
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || task.status === statusFilter
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter
    return matchesSearch && matchesStatus && matchesPriority
  })

  const overdueCount = filteredTasks.filter((t) => t.status === "Overdue").length
  const todayCount = filteredTasks.filter((t) => t.status === "today").length
  const upcomingCount = filteredTasks.filter((t) => t.status === "upcoming").length

  const handleAddTask = () => {
    form.validateFields().then((values) => {
      const newTask: Todo = {
        id: Date.now().toString(),
        title: values.title,
        dueDate: dayjs(values.dueDate).format("MMM D, YYYY"),
        priority: values.priority,
        status: values.status,
        completed: false,
      }
      dispatch(addTodo(newTask))
      form.resetFields()
      setIsModalOpen(false)
    })
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">My Tasks</h2>
              <p className="text-gray-500">{"Here's what you've got on your plate."}</p>
            </div>
            <Button
              type="primary"
              size="large"
              icon={<PlusCircleOutlined />}
              onClick={() => setIsModalOpen(true)}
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
                  { value: "Overdue", label: "Overdue" },
                  { value: "today", label: "Today" },
                  { value: "upcoming", label: "Upcoming" },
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
              title="Overdue"
              icon="schedule"
              iconColor="text-red-500"
              count={overdueCount}
              tasks={filteredTasks.filter((t) => t.status === "Overdue")}
              onToggleTask={toggleTaskCompletion}
              onEditTask={toggleEditTodo}
              onDeleteTask={toggleDeleteTodo}
              borderColor="border-red-500/50"
            />
            <TaskSection
              title="Today"
              icon="today"
              iconColor="text-blue-500"
              count={todayCount}
              tasks={filteredTasks.filter((t) => t.status === "today")}
              onToggleTask={toggleTaskCompletion}
              onEditTask={toggleEditTodo}
              onDeleteTask={toggleDeleteTodo}
            />
            <TaskSection
              title="Upcoming"
              icon="event_upcoming"
              iconColor="text-purple-500"
              count={upcomingCount}
              tasks={filteredTasks.filter((t) => t.status === "upcoming")}
              onToggleTask={toggleTaskCompletion}
              onEditTask={toggleEditTodo}
              onDeleteTask={toggleDeleteTodo}
            />
          </div>
        </div>
      </main>

      <Modal
        title="Add New Task"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleAddTask}
        okText="Add Task"
      >
        <Form layout="vertical" form={form}>
          <Form.Item
            name="title"
            label="Task Title"
            rules={[{ required: true, message: "Please enter the task title" }]}
          >
            <Input placeholder="Enter task title" />
          </Form.Item>

          <Form.Item
            name="dueDate"
            label="Due Date"
            rules={[{ required: true, message: "Please select a due date" }]}
          >
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            name="priority"
            label="Priority"
            rules={[{ required: true, message: "Please select a priority" }]}
          >
            <Select
              options={[
                { value: "high", label: "High" },
                { value: "medium", label: "Medium" },
                { value: "low", label: "Low" },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: "Please select a status" }]}
          >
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
    </div>
  )
}