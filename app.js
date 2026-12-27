"use strict";

/** Event wiring: add/import/export, reward claiming, first render. */
(function () {
  const GA = window.GoalAchievement;
  const app = window.GoalApp;
  const { $ } = app;
  const render = () => app.render();

  $("dateInput").addEventListener("change", (e) => {
    if (e.target.value) { app.selectedKey = e.target.value; render(); }
  });

  $("claimBtn").addEventListener("click", () => {
    const claimed = app.state.claimedRewards[app.selectedKey];
    const result = GA.claimReward(app.tasksOf(app.selectedKey), Boolean(claimed));
    if (!result.ok) {
      alert(result.reason === "pending"
        ? `還剩 ${result.pending} 項未確認，全部確認完才能領 reward 🌸`
        : "這個 reward 現在還不能領，明天再接再厲 🌱");
      return;
    }
    app.state.claimedRewards[app.selectedKey] = {
      tier: result.reward.tier, emoji: result.reward.emoji,
      title: result.reward.title, rate: result.rate,
      claimedAt: new Date().toISOString(),
    };
    app.save(); render();
    alert(`${result.reward.emoji} ${result.reward.title}領取成功！${result.reward.text}`);
  });

  $("addForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = $("newTitle").value.trim();
    if (!title) return;
    const task = app.withTemplate({
      id: app.uid(), title, time: $("newTime").value, status: "pending",
      linkUrl: GA.safeLink($("newLink").value), doneCriteria: $("newCriteria").value.trim(),
    });
    const result = GA.addTaskUnique(app.tasksOf(app.selectedKey), task, app.selectedKey);
    app.state.days[app.selectedKey] = result.tasks;
    app.rememberTemplate(title, task.linkUrl, task.doneCriteria);
    if (!result.added) alert("這項任務今天已經有了，已合併成一份，不會重複計算 🌸");
    $("newTitle").value = ""; $("newTime").value = ""; $("newLink").value = ""; $("newCriteria").value = "";
    app.save(); render();
  });

  $("reflection").addEventListener("input", (e) => {
    app.state.reflections[app.selectedKey] = e.target.value;
    app.save();
  });

  $("icsInput").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const events = GA.parseIcs(await file.text());
    let added = 0;
    for (const ev of events) {
      // Identity is date + title + start time, not the calendar UID:
      // a task added manually and later imported (or re-imported under
      // a different UID) merges into the existing copy, keeping its
      // confirmed status and any link/criteria already set.
      const result = GA.addTaskUnique(app.tasksOf(ev.date), app.withTemplate({
        id: app.uid(), title: ev.title, time: ev.time, status: "pending",
        source: "google-calendar-ics", linkUrl: ev.linkUrl || "", doneCriteria: ev.doneCriteria || "",
      }, true), ev.date);
      app.state.days[ev.date] = result.tasks;
      if (result.added) added += 1;
    }
    app.save(); render();
    alert(`已匯入 ${added} 項任務（重複的已略過）。今晚再逐項確認完成狀態就好 🌸`);
    e.target.value = "";
  });

  $("demoBtn").addEventListener("click", () => {
    const demo = [
      ["AI/ML 閱讀＋英文寫作", "讀一篇短篇專業英文素材；產出 120–150 字工作摘要，先自己寫再修正。"],
      ["NativeCamp 口說 25 分鐘", "使用至少 2 個新表達，紀錄 2 個錯誤。"],
      ["晚上戶外籃球", "打滿 40 分鐘，結束後拉筋 5 分鐘。"],
      ["睡前回顧今天", "寫下一句話回顧，並選出明天最重要的一件事。"],
    ];
    app.state.days[app.selectedKey] = demo.map(([title, doneCriteria], i) => ({
      id: app.uid(), title, time: "", status: i === 0 ? "done" : "pending", linkUrl: "", doneCriteria,
    }));
    app.save(); render();
  });

  $("exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(app.state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `goal-achievement-${GA.toKey(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  $("importJsonInput").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || typeof parsed.days !== "object") throw new Error("bad format");
      app.state = app.dedupeState({ ...app.emptyState(), ...parsed });
      app.save(); render();
    } catch (_) { alert("這個備份檔格式不正確，沒有還原。"); }
    e.target.value = "";
  });

  render();
})();
