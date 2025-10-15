"use client";

import { useState } from "react";
import type { Todo } from "@/app/types/todo";
import {
  Button,
  Dropdown,
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  message,
} from "antd";
import { MoreOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

interface TaskCardProps {
  task: Todo;
  onToggle: (taskId: string) => void;
  onEdit: (updatedTask: Todo) => void;
  onDelete: (taskId: string) => void;
  borderColor?: string;
}

const priorityStyles: Record<string, string> = {
  high: "bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-300",
  medium:
    "bg-orange-100 dark:bg-orange-900/50 text-orange-800 dark:text-orange-300",
  low: "bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300",
};

function PriorityBadge({ priority }: { priority: string }) {
  const style = priorityStyles[priority] || priorityStyles.low;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </span>
  );
}

export default function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
  borderColor,
}: TaskCardProps) {
  const {
    id,
    title,
    completed,
    dueDate,
    priority = "low",
    status,
  } = { ...task, priority: task.priority ?? "low" };

  const borderClass = borderColor || "border-slate-200 dark:border-slate-800";
  const completedClass = completed ? "opacity-60" : "";

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleEditClick = () => {
    const parsedDate = dayjs(dueDate, "MMM D, YYYY", true);
    form.setFieldsValue({
      title,
      dueDate: parsedDate.isValid() ? parsedDate : null,
      priority,
      status,
    });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = () => {
    form.validateFields().then((values) => {
      const updatedTask: Todo = {
        ...task,
        title: values.title,
        dueDate: dayjs(values.dueDate).format("MMM D, YYYY"),
        priority: values.priority,
        status: values.status,
      };
      onEdit(updatedTask);
      setIsEditModalOpen(false);
      message.success("Task updated successfully");
    });
  };

  const handleDeleteClick = () => {
    onDelete(id);
    message.success("Task deleted successfully");
  };

  const menuItems = [
    {
      key: "edit",
      label: "Edit",
      icon: <EditOutlined />,
    },
    {
      key: "delete",
      label: "Delete",
      icon: <DeleteOutlined />,
      danger: true,
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === "edit") handleEditClick();
    if (key === "delete") handleDeleteClick();
  };

  return (
    <div
      className={`flex items-center justify-between rounded-lg bg-card-light dark:bg-card-dark p-4 shadow-sm border ${borderClass} ${completedClass}`}
    >
      <div className="flex items-center gap-4">
        <input
          type="checkbox"
          id={`task-checkbox-${id}`}
          className="form-checkbox h-5 w-5 rounded text-primary focus:ring-primary"
          checked={completed}
          onChange={() => onToggle(id)}
          aria-label={completed ? "Mark as incomplete" : "Mark as complete"}
        />
        <label htmlFor={`task-checkbox-${id}`} className="cursor-pointer ">
          <p className={`font-medium ${completed ? "line-through" : ""}`}>
            {title}
          </p>
          <p
            className={`text-sm text-text-muted-light dark:text-text-muted-dark ${
              completed ? "line-through" : ""
            }`}
          >
            {completed ? "Completed" : `Due ${dueDate}`}
          </p>
        </label>
      </div>
      <div className="flex items-center gap-2">
        {completed ? (
          <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-700 px-2.5 py-0.5 text-xs font-medium text-slate-800 dark:text-slate-300">
            Completed
          </span>
        ) : (
          <PriorityBadge priority={priority} />
        )}
        <Dropdown
          menu={{ items: menuItems, onClick: handleMenuClick }}
          placement="bottomRight"
          trigger={["click"]}
        >
          <Button
            type="text"
            shape="circle"
            icon={<MoreOutlined />}
            aria-label="Task Options"
          />
        </Dropdown>
      </div>
      <Modal
        title="Edit Task"
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        onOk={handleSaveEdit}
        okText="Save Changes"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="title"
            label="Task Title"
            rules={[{ required: true, message: "Please enter the title" }]}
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
  );
}
