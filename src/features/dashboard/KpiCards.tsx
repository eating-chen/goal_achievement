import { Stat } from "../../components/Stat";
import type { DashboardKpis } from "../../lib/dashboard";

interface KpiCardsProps {
  kpis: DashboardKpis;
}

/** Six headline numbers for the overview dashboard. */
export function KpiCards({ kpis }: KpiCardsProps) {
  const delta = kpis.monthRateDelta;
  const deltaText =
    delta === null ? "已結算日＋今天進度" : `較上月 ${delta >= 0 ? "+" : ""}${delta}%`;
  return (
    <section className="stats kpis" aria-label="關鍵指標">
      <div className="card kpi">
        <Stat label="完成進度" value={`${kpis.doneToday}/${kpis.totalToday}`} detail="今天已完成任務" />
      </div>
      <div className="card kpi">
        <Stat label="待確認" value={`${kpis.pendingToday} 項`} detail="今晚逐項確認" />
      </div>
      <div className="card kpi">
        <Stat
          label="本月達成率"
          value={kpis.monthRate === null ? "—" : `${kpis.monthRate}%`}
          detail={deltaText}
        />
      </div>
      <div className="card kpi">
        <Stat label="連續達標" value={`${kpis.streakDays} 天`} detail="75%+ 連續天數" />
      </div>
      <div className="card kpi">
        <Stat label="本月完成任務" value={`${kpis.monthDoneTasks} 項`} detail="已結算日＋今天" />
      </div>
      <div className="card kpi">
        <Stat
          label="結算天數"
          value={`${kpis.settledDays}/${kpis.elapsedDays} 天`}
          detail="全部確認完的日子"
        />
      </div>
    </section>
  );
}
