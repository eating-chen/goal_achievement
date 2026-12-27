import { Stat } from "../../components/Stat";
import { RewardBox } from "./RewardBox";
import type { ClaimedReward, DaySummary, Task } from "../../types/task";

interface StatsSectionProps {
  day: DaySummary;
  dayTasks: Task[];
  monthRate: number | null;
  streakDays: number;
  claimed?: ClaimedReward;
  onClaim: () => void;
}

/** Top card: today rate, month rate, streak, and today's reward. */
export function StatsSection(props: StatsSectionProps) {
  const { day, monthRate, streakDays } = props;
  const dayDetail =
    day.total === 0
      ? "這天還沒有任務"
      : `完成 ${day.done}・部分 ${day.partial}・未完成 ${day.missed}・待確認 ${day.pending}` +
        (day.excluded ? `・不計入 ${day.excluded}` : "");

  return (
    <section className="card stats" aria-label="達成率總覽">
      <Stat
        label="今日達成率"
        value={day.rate === null ? "—" : `${day.rate}%`}
        detail={dayDetail}
      />
      <Stat
        label="本月達成率"
        value={monthRate === null ? "—" : `${monthRate}%`}
        detail="已確認完的日子＋今天進度"
      />
      <Stat label="75%+ 連續天數" value={`${streakDays} 天`} detail="連續 3 天有週末小獎勵" />
      <RewardBox
        day={day}
        dayTasks={props.dayTasks}
        claimed={props.claimed}
        streakDays={streakDays}
        onClaim={props.onClaim}
      />
    </section>
  );
}
