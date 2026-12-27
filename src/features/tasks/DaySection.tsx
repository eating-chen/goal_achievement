import { AddTaskForm } from "./AddTaskForm";
import { DataActions } from "./DataActions";
import { TaskItem } from "./TaskItem";
import type { NewTaskInput } from "../../hooks/useGoalState";
import { dayTitle } from "../../lib/calendar";
import type { Task, TaskStatus } from "../../types/task";

interface DaySectionProps {
  selectedKey: string;
  todayKey: string;
  dayTasks: Task[];
  rate: number | null;
  onSelectDate: (key: string) => void;
  onGoToday: () => void;
  onAdd: (input: NewTaskInput) => void;
  onToggleStatus: (task: Task, status: TaskStatus) => void;
  onEditDetails: (task: Task) => void;
  onDelete: (task: Task) => void;
  onLoadDemo: () => void;
  onImportIcs: (file: File) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
}

/** The selected day: progress bar, task list, add form, data actions. */
export function DaySection(props: DaySectionProps) {
  const sorted = [...props.dayTasks].sort((a, b) =>
    (a.time || "99").localeCompare(b.time || "99"),
  );
  return (
    <section className="card">
      <div className="row between">
        <h2>{dayTitle(props.selectedKey, props.todayKey)}</h2>
        <label className="date-pick">
          日期{" "}
          <input
            type="date"
            value={props.selectedKey}
            onChange={(e) => e.target.value && props.onSelectDate(e.target.value)}
          />
        </label>
      </div>
      <div className="progress" aria-hidden="true">
        <div className="progress-bar" style={{ width: `${props.rate || 0}%` }} />
      </div>
      <ul className="tasks">
        {sorted.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggleStatus={props.onToggleStatus}
            onEditDetails={props.onEditDetails}
            onDelete={props.onDelete}
          />
        ))}
      </ul>
      {props.dayTasks.length === 0 && props.selectedKey !== props.todayKey && (
        <p className="empty">
          這天沒有任務。你正在看的不是今天；今天的任務沒有不見。{" "}
          <button type="button" className="ghost" onClick={props.onGoToday}>
            回到今天
          </button>
        </p>
      )}
      {props.dayTasks.length === 0 && props.selectedKey === props.todayKey && (
        <p className="empty">
          這天還沒有任務。可以手動新增，或從 Google Calendar 匯出 .ics 後匯入。{" "}
          <button type="button" className="ghost" onClick={props.onLoadDemo}>
            載入範例看看
          </button>
        </p>
      )}
      <AddTaskForm onAdd={props.onAdd} />
      <DataActions
        onImportIcs={props.onImportIcs}
        onExportBackup={props.onExportBackup}
        onImportBackup={props.onImportBackup}
      />
    </section>
  );
}
