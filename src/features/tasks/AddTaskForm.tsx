import { useState } from "react";
import type { FormEvent } from "react";
import type { NewTaskInput } from "../../hooks/useGoalState";

interface AddTaskFormProps {
  onAdd: (input: NewTaskInput) => void;
}

/** Manual task entry: title, optional time, link and done criteria. */
export function AddTaskForm({ onAdd }: AddTaskFormProps) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [doneCriteria, setDoneCriteria] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd({ title: trimmed, time, linkUrl, doneCriteria: doneCriteria.trim() });
    setTitle("");
    setTime("");
    setLinkUrl("");
    setDoneCriteria("");
  }

  return (
    <>
      <form className="add" onSubmit={submit}>
        <input
          className="new-title"
          type="text"
          placeholder="新增任務，例如：NativeCamp 口說 25 分鐘"
          required
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="time"
          aria-label="時間（可選）"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
        <input
          className="new-detail"
          type="url"
          placeholder="相關連結（可選），例如 Notion 追蹤頁"
          maxLength={1000}
          value={linkUrl}
          onChange={(e) => setLinkUrl(e.target.value)}
        />
        <input
          className="new-detail"
          type="text"
          placeholder="怎樣算達成（可選），例如：使用至少 2 個新表達，紀錄 2 個錯誤"
          maxLength={1000}
          value={doneCriteria}
          onChange={(e) => setDoneCriteria(e.target.value)}
        />
        <button type="submit">加入</button>
      </form>
      <p className="hint">同名任務會自動帶出先前定下的連結與達成標準，不用每週重填。</p>
    </>
  );
}
