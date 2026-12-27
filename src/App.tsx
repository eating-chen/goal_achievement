import { useState } from "react";
import { TabBar, type TabId } from "./components/TabBar";
import { OverviewPanel } from "./features/dashboard/OverviewPanel";
import { MonthGrid } from "./features/stats/MonthGrid";
import { RewardPanel } from "./features/stats/RewardPanel";
import { DaySection } from "./features/tasks/DaySection";
import { useDataActions } from "./hooks/useDataActions";
import { useGoalState } from "./hooks/useGoalState";
import { toKey } from "./lib/core";
import { claimReward, streak, summarize } from "./lib/rate";

/** Composition only: tab state plus wiring features together. */
export function App() {
  const goal = useGoalState();
  const data = useDataActions(goal.state, goal.setState, goal.selectedKey);
  const [tab, setTab] = useState<TabId>("overview");

  const todayKey = toKey(new Date());
  const [year, month] = goal.selectedKey.split("-").map(Number);
  const dayTasks = goal.tasksOf(goal.selectedKey);
  const day = summarize(dayTasks);
  const todayPending = summarize(goal.tasksOf(todayKey)).pending;
  const rewardReady = claimReward(
    goal.tasksOf(todayKey),
    Boolean(goal.state.claimedRewards[todayKey]),
  ).ok;

  function openDay(key: string) {
    goal.setSelectedKey(key);
    setTab("tasks");
  }

  return (
    <main className="wrap">
      <header>
        <h1>🌸 Goal Achievement</h1>
        <p className="sub">每天列出任務、晚上逐項確認、看見自己的達成率，再給自己一個小 reward。</p>
      </header>

      <TabBar
        active={tab}
        onSelect={setTab}
        tabs={[
          { id: "overview", label: "總覽" },
          { id: "tasks", label: "每日任務", badge: todayPending },
          { id: "calendar", label: "月曆檢視" },
          { id: "rewards", label: "獎勵紀錄", dot: rewardReady },
        ]}
      />

      {tab === "overview" && (
        <OverviewPanel state={goal.state} todayKey={todayKey} onGoTasks={() => openDay(todayKey)} />
      )}

      {tab === "tasks" && (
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
      )}

      {tab === "calendar" && (
        <section className="card">
          <div className="row between">
            <h2>{year} 年 {month} 月</h2>
            {goal.selectedKey !== todayKey && (
              <button type="button" className="ghost" onClick={() => openDay(todayKey)}>
                回到今天
              </button>
            )}
          </div>
          <MonthGrid
            year={year}
            month={month}
            todayKey={todayKey}
            tasksOf={goal.tasksOf}
            onSelect={openDay}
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
      )}

      {tab === "rewards" && (
        <RewardPanel
          state={goal.state}
          selectedKey={goal.selectedKey}
          day={day}
          dayTasks={dayTasks}
          streakDays={streak(goal.state.days, todayKey)}
          onClaim={goal.claim}
        />
      )}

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
