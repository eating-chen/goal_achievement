import { toKey } from "./lib/core";
import { monthRate, streak, summarize } from "./lib/rate";
import { useDataActions } from "./hooks/useDataActions";
import { useGoalState } from "./hooks/useGoalState";
import { DaySection } from "./features/tasks/DaySection";
import { MonthGrid } from "./features/stats/MonthGrid";
import { StatsSection } from "./features/stats/StatsSection";

/** Composition only: wires state and features together. */
export function App() {
  const goal = useGoalState();
  const data = useDataActions(goal.state, goal.setState, goal.selectedKey);

  const todayKey = toKey(new Date());
  const [year, month] = goal.selectedKey.split("-").map(Number);
  const dayTasks = goal.tasksOf(goal.selectedKey);
  const day = summarize(dayTasks);
  const monthPrefix = `${year}-${String(month).padStart(2, "0")}-`;

  return (
    <main className="wrap">
      <header>
        <h1>🌸 Goal Achievement</h1>
        <p className="sub">每天列出任務、晚上逐項確認、看見自己的達成率，再給自己一個小 reward。</p>
      </header>

      <StatsSection
        day={day}
        dayTasks={dayTasks}
        monthRate={monthRate(goal.state.days, monthPrefix, todayKey)}
        streakDays={streak(goal.state.days, todayKey)}
        claimed={goal.state.claimedRewards[goal.selectedKey]}
        onClaim={goal.claim}
      />

      <DaySection
        selectedKey={goal.selectedKey}
        todayKey={todayKey}
        dayTasks={dayTasks}
        rate={day.rate}
        onSelectDate={goal.setSelectedKey}
        onAdd={goal.addTask}
        onToggleStatus={goal.toggleStatus}
        onEditDetails={goal.editDetails}
        onDelete={goal.deleteTask}
        onLoadDemo={data.loadDemo}
        onImportIcs={data.importIcs}
        onExportBackup={data.exportBackup}
        onImportBackup={data.importBackup}
      />

      <section className="card">
        <h2>本月足跡</h2>
        <MonthGrid
          year={year}
          month={month}
          todayKey={todayKey}
          tasksOf={goal.tasksOf}
          onSelect={goal.setSelectedKey}
        />
        <label className="reflection">
          今晚的一句話回顧
          <textarea
            rows={2}
            maxLength={280}
            placeholder="今天最值得記住的一件事是…"
            value={goal.state.reflections[goal.selectedKey] || ""}
            onChange={(e) => goal.setReflection(e.target.value)}
          />
        </label>
      </section>

      <footer>
        <p>
          完成 = 1、部分完成 = 0.5、未完成／未確認 = 0，分母是當天全部任務（不計入除外）——做完
          1/7 是 14%，不是 100%。Reward 分 25%／50%／75%／100%
          四級，全部確認完才能領。低達成率的日子不懲罰，只把明天的第一步變小一點。🌱
        </p>
      </footer>
    </main>
  );
}
