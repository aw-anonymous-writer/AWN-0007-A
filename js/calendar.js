/**
 * AWN-0007-A｜物語の暦
 * Date-aware event calendar driven by data/events.json
 */

(function () {
  "use strict";

  const ROOT_ID = "calendar-root";
  const DATA_URL = "data/events.json";

  let allEvents = [];
  let eventTypes = {};
  let activeFilter = "all";

  function todayISO() {
    const d = new Date();
    // Use local date (JST expected for this project)
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function formatDisplayDate(iso) {
    const [y, m, d] = iso.split("-");
    return `${y}/${Number(m)}/${Number(d)}`;
  }

  function isFuture(eventDate) {
    return eventDate > todayISO();
  }

  async function loadData() {
    const res = await fetch(DATA_URL);
    if (!res.ok) throw new Error("Failed to load events.json");
    return res.json();
  }

  function renderStatus(container, data) {
    const status = document.createElement("div");
    status.className = "calendar-status";

    const todayEl = document.createElement("div");
    todayEl.className = "calendar-today";
    todayEl.innerHTML = `本日 <span>${formatDisplayDate(todayISO())}</span>`;
    status.appendChild(todayEl);

    const filters = document.createElement("div");
    filters.className = "calendar-filters";

    const allBtn = document.createElement("button");
    allBtn.className = "calendar-filter active";
    allBtn.type = "button";
    allBtn.dataset.filter = "all";
    allBtn.textContent = "すべて";
    filters.appendChild(allBtn);

    Object.entries(data.eventTypes || {}).forEach(([key, meta]) => {
      const btn = document.createElement("button");
      btn.className = "calendar-filter";
      btn.type = "button";
      btn.dataset.filter = key;
      btn.textContent = meta.label;
      filters.appendChild(btn);
    });

    filters.addEventListener("click", (e) => {
      const btn = e.target.closest(".calendar-filter");
      if (!btn) return;
      activeFilter = btn.dataset.filter;
      filters.querySelectorAll(".calendar-filter").forEach((b) => {
        b.classList.toggle("active", b.dataset.filter === activeFilter);
      });
      renderList(container.querySelector(".calendar-list") || container);
    });

    status.appendChild(filters);
    return status;
  }

  function createEventCard(ev) {
    const future = isFuture(ev.date);
    const article = document.createElement("article");
    article.className = "cal-event" + (future ? " future" : "");
    article.dataset.type = ev.type;
    article.dataset.date = ev.date;

    const dateCol = document.createElement("div");
    dateCol.className = "cal-event-date";
    dateCol.innerHTML = `${formatDisplayDate(ev.date)}<span class="time">${ev.time || ""}</span>`;

    const body = document.createElement("div");
    body.className = "cal-event-body";

    const meta = document.createElement("div");
    meta.className = "cal-event-meta";

    const typeEl = document.createElement("span");
    typeEl.className = "cal-type";
    typeEl.dataset.type = ev.type;
    const typeMeta = eventTypes[ev.type];
    typeEl.textContent = typeMeta ? typeMeta.label : ev.type;
    meta.appendChild(typeEl);

    if (ev.episode != null) {
      const ep = document.createElement("span");
      ep.className = "cal-episode";
      ep.textContent = `第${ev.episode}話`;
      meta.appendChild(ep);
    }

    const title = document.createElement("h3");
    title.className = "cal-event-title";
    title.textContent = future ? "？？？" : ev.title;

    const summary = document.createElement("p");
    summary.className = "cal-event-summary";
    summary.textContent = future
      ? "この記録はまだ開かれていない。日付が進むと姿を現す。"
      : ev.summary;

    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(summary);

    article.appendChild(dateCol);
    article.appendChild(body);
    return article;
  }

  function renderList(listEl) {
    if (!listEl) return;
    listEl.innerHTML = "";

    let filtered = allEvents.slice();

    if (activeFilter !== "all") {
      filtered = filtered.filter((e) => e.type === activeFilter);
    }

    // Sort by date + time
    filtered.sort((a, b) => {
      const da = a.date + (a.time || "00:00");
      const db = b.date + (b.time || "00:00");
      return da.localeCompare(db);
    });

    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "cal-empty";
      empty.textContent = "該当する記録はありません。";
      listEl.appendChild(empty);
      return;
    }

    filtered.forEach((ev) => {
      listEl.appendChild(createEventCard(ev));
    });
  }

  async function init() {
    const root = document.getElementById(ROOT_ID);
    if (!root) return;

    try {
      const data = await loadData();
      allEvents = data.events || [];
      eventTypes = data.eventTypes || {};

      root.innerHTML = "";
      root.appendChild(renderStatus(root, data));

      const list = document.createElement("div");
      list.className = "calendar-list";
      root.appendChild(list);

      renderList(list);
    } catch (err) {
      console.error(err);
      root.innerHTML = '<p class="cal-empty">暦の読み込みに失敗しました。</p>';
    }
  }

  // Run after DOM ready (and after main site may become visible)
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
