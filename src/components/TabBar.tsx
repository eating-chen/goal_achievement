export type TabId = "overview" | "tasks" | "calendar" | "rewards";

export interface Tab {
  id: TabId;
  label: string;
  /** Small count badge, e.g. pending tasks; hidden when 0/undefined. */
  badge?: number;
  /** Dot badge, e.g. a reward ready to claim. */
  dot?: boolean;
}

interface TabBarProps {
  tabs: Tab[];
  active: TabId;
  onSelect: (tab: TabId) => void;
}

/** Sticky top tab bar: 總覽 / 每日任務 / 月曆檢視 / 獎勵紀錄. */
export function TabBar({ tabs, active, onSelect }: TabBarProps) {
  return (
    <nav className="tab-bar" aria-label="主要分頁">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={"tab" + (tab.id === active ? " active" : "")}
          aria-current={tab.id === active ? "page" : undefined}
          onClick={() => onSelect(tab.id)}
        >
          {tab.label}
          {tab.badge ? <span className="tab-badge">{tab.badge}</span> : null}
          {tab.dot ? <span className="tab-dot" aria-label="可領取" /> : null}
        </button>
      ))}
    </nav>
  );
}
