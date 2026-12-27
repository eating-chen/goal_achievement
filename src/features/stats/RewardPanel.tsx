import { rewardCounts } from "../../lib/dashboard";
import type { AppState, DaySummary, Task } from "../../types/task";
import { RewardBox } from "./RewardBox";

interface RewardPanelProps {
  state: AppState;
  selectedKey: string;
  day: DaySummary;
  dayTasks: Task[];
  streakDays: number;
  onClaim: () => void;
}

/** 獎勵紀錄 tab: today's claim panel, tier counts, claim history. */
export function RewardPanel(props: RewardPanelProps) {
  const monthPrefix = props.selectedKey.slice(0, 8);
  const counts = rewardCounts(props.state, monthPrefix);
  const history = Object.entries(props.state.claimedRewards)
    .sort(([a], [b]) => b.localeCompare(a));

  return (
    <>
      <section className="card" aria-label="今日獎勵">
        <h2>今日獎勵</h2>
        <RewardBox
          day={props.day}
          dayTasks={props.dayTasks}
          claimed={props.state.claimedRewards[props.selectedKey]}
          streakDays={props.streakDays}
          onClaim={props.onClaim}
        />
      </section>

      <section className="card" aria-label="本月各級距領取次數">
        <h2>本月各級距領取次數</h2>
        <div className="reward-counts">
          {counts.map((item) => (
            <span className="reward-chip" key={item.tier}>
              {item.emoji} {item.title} ×{item.count}
            </span>
          ))}
        </div>
      </section>

      <section className="card" aria-label="領取紀錄">
        <h2>領取紀錄</h2>
        {history.length === 0 ? (
          <p className="empty">還沒有領取紀錄。全部任務確認完、達成 25% 以上就能領第一個 reward。</p>
        ) : (
          <ul className="reward-history">
            {history.map(([date, claim]) => (
              <li key={date}>
                <span>{date}</span>
                <strong>{claim.emoji} {claim.title}</strong>
                <span className="stat-detail">達成率 {claim.rate}%</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
