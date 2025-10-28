"use client";

import { Space, Empty } from "antd";
import TaskCard from "./task-card";
import type { Todo } from "@/app/types/todo";

interface TaskSectionProps {
  title: string;
  icon: string | React.ReactNode;
  iconColor: string;
  count: number;
  tasks: Todo[];
  borderColor?: string
  onEditTask: (task: Todo) => void;
}

export default function TaskSection({
  title,
  icon,
  iconColor,
  count,
  tasks,
  onEditTask,
}: TaskSectionProps) {
  if (tasks.length === 0)
    return (
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-8">
        <h3 className="mb-4 text-xl font-semibold flex items-center gap-2">
          <span className="{`material-symbols.outlined ${iconColor}`}">
            {icon}
          </span>{" "}
          {title}
          <span className="text-sm font-normal text-gray-500">(0)</span>
          <Empty description="No tasks" />
        </h3>
      </div>
    );
  return (
    <div>
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="mb-4 text-xl font-semibold flex items-center gap-2">
          <span className={`material-symbols-outlined ${iconColor}`}>
            {icon}
          </span>
          {title}{" "}
          <span className="text-sm font-normal text-gray-500">({count})</span>
        </h3>
        <Space direction="vertical" size="middle" style={{ display: "flex" }}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onEdit={onEditTask} />
          ))}
        </Space>
      </div>
    </div>
  );
}
