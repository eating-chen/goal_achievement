import { REWARD_TIERS, claimReward, rewardFor } from "../../lib/rate";
import type { ClaimedReward, DaySummary, Task } from "../../types/task";

interface RewardBoxProps {
  day: DaySummary;
  dayTasks: Task[];
  claimed?: ClaimedReward;
  streakDays: number;
  onClaim: () => void;
}

/** Today's reward: tier list, and a claim button that stays
 *  disabled until every counted task is confirmed. */
export function RewardBox({ day, dayTasks, claimed, streakDays, onClaim }: RewardBoxProps) {
  const reward = rewardFor(day.rate);
  let text = reward.text;
  if (streakDays >= 3 && (day.rate ?? 0) >= 75 && day.pending === 0) {
    text += ` 連續 ${streakDays} 天達標，週末再給自己一個小獎勵吧（打球、看劇或吃一頓喜歡的）。`;
  }
  const check = claimReward(dayTasks, Boolean(claimed));
  const buttonText = claimed
    ? `已領取 ${claimed.emoji} ${claimed.title}`
    : day.pending > 0
      ? `還剩 ${day.pending} 項未確認，全部確認完才能領`
      : check.ok
        ? `領取 ${reward.emoji} ${reward.title}`
        : "未達 25%，明天再接再厲";

  return (
    <div className="stat reward">
      <span className="stat-label">今日 Reward</span>
      <strong>
        {reward.emoji} {reward.title}
      </strong>
      <span className="stat-detail">{text}</span>
      <span className="stat-detail">
        {REWARD_TIERS.map((t) => `${t.min}% ${t.emoji}${t.title}`).join("・")}
      </span>
      <button type="button" disabled={!check.ok} onClick={onClaim}>
        {buttonText}
      </button>
    </div>
  );
}
