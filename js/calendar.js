/**
 * AWN-0007-A｜物語の暦
 * Full monthly calendar with progressive unlock by real date
 */

(function () {
  "use strict";

  const ROOT_ID = "calendar-root";
  const DATA_URL = "data/events.json";
  const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

  let allEvents = [];
  let eventTypes = {};
  let currentYear = 2027;
  let currentMonth = 0; // 0-indexed, default January
  let selectedDate = null;

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function toISO(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  function formatDisplay(iso) {
    const [y, m, d] = iso.split("-");
    return `${y}年${Number(m)}月${Number(d)}日`;
  }

  function isFuture(iso) {
    return iso > todayISO();
  }

  function isToday(iso) {
    return iso === todayISO();
  }

  function eventsOn(iso) {
    return allEvents.filter((e) => e.date === iso);
  }

  function dominantType(events) {
    if (!events.length) return null;
    const priority = ["death", "change", "ritual", "record", "investigation", "story", "publication"];
    for (const t of priority) {
      if (events.some((e) => e.type === t)) return t;
    }
    return events[0].type;
  }

  async function loadData() {
    const res = await fetch(DATA_URL);
    if (!res.ok) throw new Error("events.json load failed");
    return res.json();
  }

  function buildMonthGrid(year, month) {
    const first = new Date(year, month, 1);
    const startDay = first.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startDay; i++) {
      cells.push({ empty: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toISO(year, month, d);
      const evs = eventsOn(iso);
      cells.push({
        empty: false,
        day: d,
        iso,
        events: evs,
        future: isFuture(iso),
        today: isToday(iso),
        type: dominantType(evs),
      });
    }
    return cells;
  }

  function renderHeader(root) {
    const header = document.createElement("div");
    header.className = "cal-header";

    const nav = document.createElement("div");
    nav.className = "cal-nav";

    const prev = document.createElement("button");
    prev.type = "button";
    prev.className = "cal-nav-btn";
    prev.setAttribute("aria-label", "前の月");
    prev.textContent = "‹";
    prev.addEventListener("click", () => {
      currentMonth--;
      if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
      }
      selectedDate = null;
      render(root);
    });

    const next = document.createElement("button");
    next.type = "button";
    next.className = "cal-nav-btn";
    next.setAttribute("aria-label", "次の月");
    next.textContent = "›";
    next.addEventListener("click", () => {
      currentMonth++;
      if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
      }
      selectedDate = null;
      render(root);
    });

    const title = document.createElement("div");
    title.className = "cal-month-title serif";
    title.textContent = `${currentYear}年 ${currentMonth + 1}月`;

    nav.appendChild(prev);
    nav.appendChild(title);
    nav.appendChild(next);

    const status = document.createElement("div");
    status.className = "cal-status";
    status.innerHTML = `本日 <span>${formatDisplay(todayISO())}</span> ／ 日付が進むと、より多くの記録が開かれます`;

    header.appendChild(nav);
    header.appendChild(status);
    return header;
  }

  function renderWeekdays() {
    const row = document.createElement("div");
    row.className = "cal-weekdays";
    WEEKDAYS.forEach((w, i) => {
      const cell = document.createElement("div");
      cell.className = "cal-weekday" + (i === 0 ? " sun" : i === 6 ? " sat" : "");
      cell.textContent = w;
      row.appendChild(cell);
    });
    return row;
  }

  function renderGrid(root) {
    const grid = document.createElement("div");
    grid.className = "cal-grid";
    const cells = buildMonthGrid(currentYear, currentMonth);

    cells.forEach((cell) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "cal-cell";

      if (cell.empty) {
        el.classList.add("empty");
        el.disabled = true;
        grid.appendChild(el);
        return;
      }

      if (cell.today) el.classList.add("today");
      if (cell.future) el.classList.add("future");
      if (cell.events.length) el.classList.add("has-events");
      if (cell.type) el.classList.add("type-" + cell.type);
      if (selectedDate === cell.iso) el.classList.add("selected");

      const num = document.createElement("span");
      num.className = "cal-day-num";
      num.textContent = cell.day;

      el.appendChild(num);

      if (cell.events.length && !cell.future) {
        const dots = document.createElement("span");
        dots.className = "cal-dots";
        const shown = cell.events.slice(0, 3);
        shown.forEach((ev) => {
          const dot = document.createElement("span");
          dot.className = "cal-dot";
          dot.dataset.type = ev.type;
          dots.appendChild(dot);
        });
        if (cell.events.length > 3) {
          const more = document.createElement("span");
          more.className = "cal-more";
          more.textContent = "+";
          dots.appendChild(more);
        }
        el.appendChild(dots);
      } else if (cell.events.length && cell.future) {
        const locked = document.createElement("span");
        locked.className = "cal-locked";
        locked.textContent = "·";
        el.appendChild(locked);
      }

      el.addEventListener("click", () => {
        selectedDate = cell.iso;
        render(root);
      });

      grid.appendChild(el);
    });

    return grid;
  }

  function renderDetail(root) {
    const panel = document.createElement("div");
    panel.className = "cal-detail";

    if (!selectedDate) {
      panel.innerHTML = `<p class="cal-detail-placeholder">日付を選ぶと、その日の記録が表示されます。</p>`;
      return panel;
    }

    const future = isFuture(selectedDate);
    const evs = eventsOn(selectedDate);

    const head = document.createElement("div");
    head.className = "cal-detail-head";
    head.innerHTML = `<span class="cal-detail-date serif">${formatDisplay(selectedDate)}</span>`;
    if (isToday(selectedDate)) {
      head.innerHTML += ` <span class="cal-detail-today-badge">本日</span>`;
    }
    panel.appendChild(head);

    if (!evs.length) {
      const empty = document.createElement("p");
      empty.className = "cal-detail-empty";
      empty.textContent = future
        ? "この日の記録はまだ開かれていません。"
        : "この日に記録された出来事はありません。";
      panel.appendChild(empty);
      return panel;
    }

    const list = document.createElement("div");
    list.className = "cal-detail-list";

    evs.forEach((ev) => {
      const item = document.createElement("article");
      item.className = "cal-detail-item";
      if (future) item.classList.add("locked");

      const meta = document.createElement("div");
      meta.className = "cal-detail-meta";

      const type = document.createElement("span");
      type.className = "cal-type";
      type.dataset.type = ev.type;
      type.textContent = eventTypes[ev.type] ? eventTypes[ev.type].label : ev.type;
      meta.appendChild(type);

      if (ev.time) {
        const time = document.createElement("span");
        time.className = "cal-detail-time";
        time.textContent = ev.time;
        meta.appendChild(time);
      }

      if (ev.episode != null) {
        const ep = document.createElement("span");
        ep.className = "cal-episode";
        ep.textContent = `第${ev.episode}話`;
        meta.appendChild(ep);
      }

      const title = document.createElement("h3");
      title.className = "cal-detail-title serif";
      title.textContent = future ? "？？？" : ev.title;

      const summary = document.createElement("p");
      summary.className = "cal-detail-summary";
      summary.textContent = future
        ? "この記録はまだ開かれていない。日付が進むと姿を現す。"
        : ev.summary;

      item.appendChild(meta);
      item.appendChild(title);
      item.appendChild(summary);
      list.appendChild(item);
    });

    panel.appendChild(list);
    return panel;
  }

  function renderLegend() {
    const legend = document.createElement("div");
    legend.className = "cal-legend";
    Object.entries(eventTypes).forEach(([key, meta]) => {
      const item = document.createElement("span");
      item.className = "cal-legend-item";
      item.innerHTML = `<span class="cal-dot" data-type="${key}"></span>${meta.label}`;
      legend.appendChild(item);
    });
    return legend;
  }

  function render(root) {
    root.innerHTML = "";
    root.appendChild(renderHeader(root));
    root.appendChild(renderWeekdays());
    root.appendChild(renderGrid(root));
    root.appendChild(renderDetail(root));
    root.appendChild(renderLegend());
  }

  async function init() {
    const root = document.getElementById(ROOT_ID);
    if (!root) return;

    try {
      const data = await loadData();
      allEvents = data.events || [];
      eventTypes = data.eventTypes || {};

      // Default to current real month if in 2027, else January 2027
      const now = new Date();
      if (now.getFullYear() === 2027) {
        currentYear = 2027;
        currentMonth = now.getMonth();
      } else {
        currentYear = 2027;
        currentMonth = 0;
      }

      // Pre-select today if it has events or is in view
      const t = todayISO();
      if (t.startsWith(`${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`)) {
        selectedDate = t;
      }

      render(root);
    } catch (err) {
      console.error(err);
      root.innerHTML = '<p class="cal-empty">暦の読み込みに失敗しました。</p>';
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
