"use strict";
const GA = window.GoalAchievement;
const STORAGE_KEY = "goal-achievement-v1";
const $ = (id) => document.getElementById(id);

let state = load();
let selectedKey = GA.toKey(new Date());

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (parsed && typeof parsed === "object") return { days: {}, reflections: {}, ...parsed };
  } catch (_) { /* corrupted storage falls back to empty */ }
  return { days: {}, reflections: {} };
}
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function tasksOf(key) { return state.days[key] || []; }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

function monthTasks(year, month) {
  return Object.entries(state.days)
    .filter(([key]) => key.startsWith(`${year}-${String(month).padStart(2, "0")}-`))
    .flatMap(([, tasks]) => tasks);
}

function render() {
  const todayKey = GA.toKey(new Date());
  const [y, m] = selectedKey.split("-").map(Number);
  const dayTasks = tasksOf(selectedKey);
  const day = GA.summarize(dayTasks);
  const month = GA.summarize(monthTasks(y, m));
  const streakDays = GA.streak(state.days, todayKey);
  const reward = GA.rewardFor(day.rate);

  $("dateInput").value = selectedKey;
  $("dayTitle").textContent = selectedKey === todayKey ? "今天的任務" : `${selectedKey} 的任務`;
  $("todayRate").textContent = day.rate === null ? "—" : `${day.rate}%`;
  $("todayDetail").textContent = day.total === 0
    ? "這天還沒有任務"
    : `完成 ${day.done}・部分 ${day.partial}・未完成 ${day.missed}・待確認 ${day.pending}`;
  $("monthRate").textContent = month.rate === null ? "—" : `${month.rate}%`;
  $("monthDetail").textContent = month.total === 0
    ? "本月還沒有任務"
    : `本月共 ${month.total} 項，已確認 ${month.total - month.pending} 項`;
  $("streak").textContent = `${streakDays} 天`;
  $("rewardTitle").textContent = `${reward.emoji} ${reward.title}`;
  $("rewardText").textContent = streakDays >= 3 && day.rate >= 80
    ? `${reward.text} 連續 ${streakDays} 天達標，週末再給自己一個小獎勵吧（打球、看劇或吃一頓喜歡的）。`
    : reward.text;
  $("progressBar").style.width = `${day.rate || 0}%`;
  $("emptyState").hidden = dayTasks.length > 0;
  $("reflection").value = state.reflections[selectedKey] || "";

  const list = $("taskList");
  list.innerHTML = "";
  [...dayTasks].sort((a, b) => (a.time || "99").localeCompare(b.time || "99")).forEach((task) => {
    const li = document.createElement("li");
    li.className = "task";
    li.dataset.status = task.status;
    const meta = document.createElement("div");
    meta.className = "meta";
    const title = document.createElement("div");
    title.className = "title";
    title.textContent = task.title;
    meta.append(title);
    if (task.time) {
      const time = document.createElement("div");
      time.className = "time";
      time.textContent = task.time;
      meta.append(time);
    }
    const btns = document.createElement("div");
    btns.className = "status-btns";
    [["done", "完成"], ["partial", "部分"], ["missed", "未完成"]].forEach(([status, label]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      btn.setAttribute("aria-pressed", String(task.status === status));
      btn.addEventListener("click", () => {
        task.status = task.status === status ? "pending" : status;
        save(); render();
      });
      btns.append(btn);
    });
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "刪除";
    del.setAttribute("aria-label", `刪除 ${task.title}`);
    del.addEventListener("click", () => {
      state.days[selectedKey] = tasksOf(selectedKey).filter((t) => t.id !== task.id);
      save(); render();
    });
    btns.append(del);
    li.append(meta, btns);
    list.append(li);
  });

  renderMonth(y, m, todayKey);
}

function renderMonth(year, month, todayKey) {
  const grid = $("monthGrid");
  grid.innerHTML = "";
  const daysInMonth = new Date(year, month, 0).getDate();
  for (let d = 1; d <= daysInMonth; d += 1) {
    const key = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const rate = GA.achievementRate(tasksOf(key));
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "day-cell" + (key === todayKey ? " today" : "")
      + (rate === null ? "" : rate >= 80 ? " great" : rate >= 50 ? " ok" : " low");
    cell.innerHTML = `<b>${d}</b><span>${rate === null ? "·" : rate + "%"}</span>`;
    cell.title = rate === null ? `${key} 尚未確認` : `${key} 達成率 ${rate}%`;
    cell.addEventListener("click", () => { selectedKey = key; render(); });
    grid.append(cell);
  }
}

$("dateInput").addEventListener("change", (e) => { if (e.target.value) { selectedKey = e.target.value; render(); } });
$("addForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = $("newTitle").value.trim();
  if (!title) return;
  (state.days[selectedKey] ||= []).push({ id: uid(), title, time: $("newTime").value, status: "pending" });
  $("newTitle").value = ""; $("newTime").value = "";
  save(); render();
});
$("reflection").addEventListener("input", (e) => { state.reflections[selectedKey] = e.target.value; save(); });

$("icsInput").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const events = GA.parseIcs(await file.text());
  let added = 0;
  for (const ev of events) {
    const day = (state.days[ev.date] ||= []);
    const duplicate = day.some((t) => t.title === ev.title && (t.time || "") === (ev.time || ""));
    if (!duplicate) { day.push({ id: uid(), title: ev.title, time: ev.time, status: "pending", source: "google-calendar-ics" }); added += 1; }
  }
  save(); render();
  alert(`已匯入 ${added} 項任務（重複的已略過）。今晚再逐項確認完成狀態就好 🌸`);
  e.target.value = "";
});

$("demoBtn").addEventListener("click", () => {
  const demo = ["AI/ML 閱讀＋英文寫作", "NativeCamp 口說 25 分鐘", "晚上戶外籃球", "睡前回顧今天"];
  state.days[selectedKey] = demo.map((title, i) => ({ id: uid(), title, time: "", status: i === 0 ? "done" : "pending" }));
  save(); render();
});

$("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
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
    state = { days: {}, reflections: {}, ...parsed };
    save(); render();
  } catch (_) { alert("這個備份檔格式不正確，沒有還原。"); }
  e.target.value = "";
});

render();
