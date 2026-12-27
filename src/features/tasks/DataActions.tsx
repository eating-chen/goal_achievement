import type { ChangeEvent } from "react";

interface DataActionsProps {
  onImportIcs: (file: File) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
}

/** Import/export row: Google Calendar .ics in, JSON backup in/out. */
export function DataActions({ onImportIcs, onExportBackup, onImportBackup }: DataActionsProps) {
  function pick(handler: (file: File) => void) {
    return (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handler(file);
      e.target.value = "";
    };
  }

  return (
    <>
      <div className="row actions">
        <label className="file-btn">
          匯入 Google Calendar (.ics)
          <input type="file" accept=".ics,text/calendar" hidden onChange={pick(onImportIcs)} />
        </label>
        <button type="button" className="ghost" onClick={onExportBackup}>
          匯出備份 JSON
        </button>
        <label className="file-btn ghost">
          還原備份
          <input type="file" accept="application/json" hidden onChange={pick(onImportBackup)} />
        </label>
      </div>
      <p className="hint">
        資料只存在你的瀏覽器（localStorage），不會上傳到任何伺服器。Google Calendar
        匯出方式：設定 → 匯入與匯出 → 匯出。
      </p>
    </>
  );
}
