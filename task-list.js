"use strict";

/** Task list rendering: one row per task, with status buttons. */
(function () {
  const GA = window.GoalAchievement;
  const app = window.GoalApp;
  const { $ } = app;
  const render = () => app.render();

  function renderTaskList(dayTasks) {
    const list = $("taskList");
    list.innerHTML = "";
    [...dayTasks]
      .sort((a, b) => (a.time || "99").localeCompare(b.time || "99"))
      .forEach((task) => list.append(taskElement(task)));
  }

  function taskElement(task) {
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
    meta.append(detailElement(task));
    li.append(meta, buttonsElement(task));
    return li;
  }

  function detailElement(task) {
    const detail = document.createElement("div");
    detail.className = "detail";
    if (task.doneCriteria) {
      const criteria = document.createElement("p");
      criteria.className = "criteria";
      criteria.textContent = `怎樣算達成：${task.doneCriteria}`;
      detail.append(criteria);
    }
    const link = GA.safeLink(task.linkUrl);
    if (link) {
      const a = document.createElement("a");
      a.href = link;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.className = "task-link";
      a.textContent = link.includes("notion.") ? "開啟 Notion 追蹤頁 ↗" : "開啟相關連結 ↗";
      detail.append(a);
    }
    if (!task.doneCriteria && !link) {
      const empty = document.createElement("p");
      empty.className = "criteria muted";
      empty.textContent = "還沒有連結與達成標準，點「編輯詳情」補上。";
      detail.append(empty);
    }
    return detail;
  }

  function buttonsElement(task) {
    const btns = document.createElement("div");
    btns.className = "status-btns";
    const statuses = [["done", "完成"], ["partial", "部分"], ["missed", "未完成"], ["excluded", "不計入"]];
    for (const [status, label] of statuses) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      btn.setAttribute("aria-pressed", String(task.status === status));
      btn.addEventListener("click", () => {
        task.status = task.status === status ? "pending" : status;
        app.save(); render();
      });
      btns.append(btn);
    }
    btns.append(editButton(task), deleteButton(task));
    return btns;
  }

  function editButton(task) {
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "編輯詳情";
    edit.addEventListener("click", () => {
      const nextLink = prompt("相關連結（https://…，留空清除）", task.linkUrl || "");
      if (nextLink === null) return;
      const nextCriteria = prompt("怎樣算達成（留空清除）", task.doneCriteria || "");
      if (nextCriteria === null) return;
      const linkUrl = GA.safeLink(nextLink);
      const doneCriteria = nextCriteria.trim();
      // Apply to every same-title task and remember as the template,
      // so next week's recurring task carries it automatically.
      for (const dayTasks of Object.values(app.state.days)) {
        for (const t of dayTasks) if (t.title === task.title) { t.linkUrl = linkUrl; t.doneCriteria = doneCriteria; }
      }
      app.rememberTemplate(task.title, linkUrl, doneCriteria);
      app.save(); render();
    });
    return edit;
  }

  function deleteButton(task) {
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "刪除";
    del.setAttribute("aria-label", `刪除 ${task.title}`);
    del.addEventListener("click", () => {
      app.state.days[app.selectedKey] = app.tasksOf(app.selectedKey).filter((t) => t.id !== task.id);
      app.save(); render();
    });
    return del;
  }

  app.renderTaskList = renderTaskList;
})();
