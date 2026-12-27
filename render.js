"use strict";

/** Rendering: stats, reward box, task list and the month grid. */
(function () {
  const GA = window.GoalAchievement;
  const app = window.GoalApp;
  const { $ } = app;

  function render() {
    const todayKey = GA.toKey(new Date());
    const [y, m] = app.selectedKey.split("-").map(Number);
    const dayTasks = app.tasksOf(app.selectedKey);
    const day = GA.summarize(dayTasks);
    const monthPrefix = `${y}-${String(m).padStart(2, "0")}-`;
    const mRate = GA.monthRate(app.state.days, monthPrefix, todayKey);
    const streakDays = GA.streak(app.state.days, todayKey);

    $("dateInput").value = app.selectedKey;
    $("dayTitle").textContent = app.selectedKey === todayKey ? "今天的任務" : `${app.selectedKey} 的任務`;
    $("todayRate").textContent = day.rate === null ? "—" : `${day.rate}%`;
    $("todayDetail").textContent = day.total === 0
      ? "這天還沒有任務"
      : `完成 ${day.done}・部分 ${day.partial}・未完成 ${day.missed}・待確認 ${day.pending}`
        + (day.excluded ? `・不計入 ${day.excluded}` : "");
    $("monthRate").textContent = mRate === null ? "—" : `${mRate}%`;
    $("monthDetail").textContent = "已確認完的日子＋今天進度";
    $("streak").textContent = `${streakDays} 天`;
    $("progressBar").style.width = `${day.rate || 0}%`;
    $("emptyState").hidden = dayTasks.length > 0;
    $("reflection").value = app.state.reflections[app.selectedKey] || "";

    renderReward(day, streakDays);
    app.renderTaskList(dayTasks);
    renderMonth(y, m, todayKey);
  }

  function renderReward(day, streakDays) {
    const claimed = app.state.claimedRewards[app.selectedKey];
    const reward = GA.rewardFor(day.rate);
    $("rewardTitle").textContent = `${reward.emoji} ${reward.title}`;
    let text = reward.text;
    if (streakDays >= 3 && day.rate >= 75 && day.pending === 0) {
      text += ` 連續 ${streakDays} 天達標，週末再給自己一個小獎勵吧（打球、看劇或吃一頓喜歡的）。`;
    }
    $("rewardText").textContent = text;
    $("rewardTiers").textContent = GA.REWARD_TIERS
      .map((t) => `${t.min}% ${t.emoji}${t.title}`).join("・");

    const btn = $("claimBtn");
    const check = GA.claimReward(app.tasksOf(app.selectedKey), Boolean(claimed));
    btn.disabled = !check.ok;
    btn.textContent = claimed
      ? `已領取 ${claimed.emoji} ${claimed.title}`
      : day.pending > 0
        ? `還剩 ${day.pending} 項未確認，全部確認完才能領`
        : check.ok ? `領取 ${reward.emoji} ${reward.title}` : "未達 25%，明天再接再厲";
  }

  function renderMonth(year, month, todayKey) {
    const grid = $("monthGrid");
    grid.innerHTML = "";
    const daysInMonth = new Date(year, month, 0).getDate();
    for (let d = 1; d <= daysInMonth; d += 1) {
      const key = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const day = GA.summarize(app.tasksOf(key));
      const rate = day.rate;
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "day-cell" + (key === todayKey ? " today" : "")
        + (rate === null || day.pending > 0 ? "" : rate >= 75 ? " great" : rate >= 50 ? " ok" : " low");
      cell.innerHTML = `<b>${d}</b><span>${rate === null ? "·" : rate + "%"}</span>`;
      cell.title = rate === null ? `${key} 沒有任務` : `${key} 達成率 ${rate}%（待確認 ${day.pending} 項）`;
      cell.addEventListener("click", () => { app.selectedKey = key; render(); });
      grid.append(cell);
    }
  }

  app.render = render;
})();
