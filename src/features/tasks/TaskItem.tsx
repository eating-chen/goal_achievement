import { safeLink } from "../../lib/ics";
import type { Task, TaskStatus } from "../../types/task";

interface TaskItemProps {
  task: Task;
  onToggleStatus: (task: Task, status: TaskStatus) => void;
  onEditDetails: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const STATUS_BUTTONS: Array<[TaskStatus, string]> = [
  ["done", "完成"],
  ["partial", "部分"],
  ["missed", "未完成"],
  ["excluded", "不計入"],
];

/** One task row: title, time, link/criteria detail, status buttons.
 *  Clicking the active status again returns the task to pending. */
export function TaskItem({ task, onToggleStatus, onEditDetails, onDelete }: TaskItemProps) {
  const link = safeLink(task.linkUrl);
  return (
    <li className="task" data-status={task.status}>
      <div className="meta">
        <div className="title">{task.title}</div>
        {task.time && <div className="time">{task.time}</div>}
        <div className="detail">
          {task.doneCriteria && <p className="criteria">怎樣算達成：{task.doneCriteria}</p>}
          {link && (
            <a className="task-link" href={link} target="_blank" rel="noopener noreferrer">
              {link.includes("notion.") ? "開啟 Notion 追蹤頁 ↗" : "開啟相關連結 ↗"}
            </a>
          )}
          {!task.doneCriteria && !link && (
            <p className="criteria muted">還沒有連結與達成標準，點「編輯詳情」補上。</p>
          )}
        </div>
      </div>
      <div className="status-btns">
        {STATUS_BUTTONS.map(([status, label]) => (
          <button
            key={status}
            type="button"
            aria-pressed={task.status === status}
            onClick={() => onToggleStatus(task, status)}
          >
            {label}
          </button>
        ))}
        <button type="button" onClick={() => onEditDetails(task)}>
          編輯詳情
        </button>
        <button type="button" aria-label={`刪除 ${task.title}`} onClick={() => onDelete(task)}>
          刪除
        </button>
      </div>
    </li>
  );
}
