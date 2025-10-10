"use client";

import type { Todo } from "@/app/types/todo";
import { Button } from "antd";
import { MoreOutlined } from "@ant-design/icons";

interface TaskCardProps {
  task: Todo;
  onToggle: (taskId: string) => void;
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
  borderColor,
}: TaskCardProps) {
  const {
    id,
    title,
    completed,
    dueDate,
    priority = "low",
  } = { ...task, priority: task.priority ?? "low" };
  const borderClass = borderColor || "border-slate-200 dark:border-slate-800";
  const completedClass = completed ? "opacity-60" : "";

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
        <label
          htmlFor={`task-checkbox-${id}`}
          className="cursor-pointer select-none"
        >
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
        <Button type="text" shape="circle" />
        <Button
          type="text"
          shape="circle"
          icon={
            <span className="material-symbols-outlined text-sm">
              <MoreOutlined />
            </span>
          }
        />
        
      </div>
    </div>
  );
}
