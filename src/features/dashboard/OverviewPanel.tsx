import { RateRing } from "../../components/RateRing";
import {
  dashboardKpis,
  rewardCounts,
  statusDistribution,
  trend,
  weekdayAverages,
} from "../../lib/dashboard";
import { summarize } from "../../lib/rate";
import type { AppState } from "../../types/task";
import { KpiCards } from "./KpiCards";
import { StatusDonut } from "./StatusDonut";
import { TrendChart } from "./TrendChart";
import { WeekdayChart } from "./WeekdayChart";

interface OverviewPanelProps {
  state: AppState;
  todayKey: string;
  onGoTasks: () => void;
}

/** 總覽 dashboard: ring, KPIs, trend, status mix, weekday, rewards.
 *  All numbers come from lib/dashboard over the real task data. */
export function OverviewPanel({ state, todayKey, onGoTasks }: OverviewPanelProps) {
  const monthPrefix = todayKey.slice(0, 8);
  const today = summarize(state.days[todayKey] || []);
  const counts = rewardCounts(state, monthPrefix);

  return (
    <>
      <section className="card overview-head" aria-label="今日達成率">
        <RateRing
          rate={today.rate}
          label="今日達成率"
          detail={today.total === 0
            ? "今天還沒有任務"
            : `完成 ${today.done}・部分 ${today.partial}・未完成 ${today.missed}・待確認 ${today.pending}`}
        />
        <div className="overview-cta">
          <p>
            {today.pending > 0
              ? `還有 ${today.pending} 項待確認，晚上逐項打勾後 reward 就能領。`
              : today.total === 0
                ? "先把今天的任務列出來，晚上再逐項確認。"
                : "今天全部確認完了，安心休息吧 🌸"}
          </p>
          <button type="button" onClick={onGoTasks}>確認今日任務</button>
        </div>
      </section>

      <KpiCards kpis={dashboardKpis(state, todayKey)} />
      <TrendChart points={trend(state.days, todayKey)} />
      <div className="chart-grid">
        <StatusDonut slices={statusDistribution(state.days, monthPrefix, todayKey)} />
        <WeekdayChart averages={weekdayAverages(state.days, monthPrefix, todayKey)} />
      </div>

      <section className="card chart" aria-label="本月獎勵領取次數">
        <h2>本月獎勵領取</h2>
        <div className="reward-counts">
          {counts.map((item) => (
            <span className="reward-chip" key={item.tier}>
              {item.emoji} {item.title} ×{item.count}
            </span>
          ))}
        </div>
      </section>
    </>
  );
}
