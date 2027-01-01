/**
 * AWN-0007-A｜物語の暦
 * Compact monthly calendar + modal detail
 * Only in-story events (no publication)
 */

(function () {
  "use strict";

  const ROOT_ID = "calendar-root";
  const DATA_URL = "data/events.json";
  const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];
  // 作中系のみ（話公開は除外）
  const ALLOWED_TYPES = ["story", "record", "death", "change", "investigation", "ritual"];

  let allEvents = [];
  let eventTypes = {};
  let currentYear = 2027;
  let currentMonth = 0;
  let selectedDate = null;

  function todayISO() {
    const d = new Date();
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }

  function toISO(y, m, d) {
    return y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  }

  function formatDisplay(iso) {
    const p = iso.split("-");
    return p[0] + "年" + Number(p[1]) + "月" + Number(p[2]) + "日";
  }

  function isFuture(iso) {
    return iso > todayISO();
  }

  function isToday(iso) {
    return iso === todayISO();
  }

  function eventsOn(iso) {
    return allEvents.filter(function (e) {
      return e.date === iso && ALLOWED_TYPES.indexOf(e.type) !== -1;
    });
  }

  function dominantType(events) {
    if (!events.length) return null;
    var priority = ["death", "change", "ritual", "record", "investigation", "story"];
    for (var i = 0; i < priority.length; i++) {
      for (var j = 0; j < events.length; j++) {
        if (events[j].type === priority[i]) return priority[i];
      }
    }
    return events[0].type;
  }

  function loadData() {
    return fetch(DATA_URL).then(function (res) {
      if (!res.ok) throw new Error("events.json load failed");
      return res.json();
    });
  }

  function buildMonthGrid(year, month) {
    var first = new Date(year, month, 1);
    var startDay = first.getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var cells = [];
    var i, d, iso, evs;

    for (i = 0; i < startDay; i++) {
      cells.push({ empty: true });
    }
    for (d = 1; d <= daysInMonth; d++) {
      iso = toISO(year, month, d);
      evs = eventsOn(iso);
      cells.push({
        empty: false,
        day: d,
        iso: iso,
        events: evs,
        future: isFuture(iso),
        today: isToday(iso),
        type: dominantType(evs),
      });
    }
    return cells;
  }

  function closeModal() {
    var existing = document.getElementById("cal-modal");
    if (existing) existing.remove();
    document.body.classList.remove("cal-modal-open");
    selectedDate = null;
  }

  function openModal(iso) {
    closeModal();
    selectedDate = iso;

    var future = isFuture(iso);
    var evs = eventsOn(iso);

    var overlay = document.createElement("div");
    overlay.id = "cal-modal";
    overlay.className = "cal-modal";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");

    var panel = document.createElement("div");
    panel.className = "cal-modal-panel";

    var head = document.createElement("div");
    head.className = "cal-modal-head";

    var title = document.createElement("div");
    title.className = "cal-modal-date serif";
    title.textContent = formatDisplay(iso);
    if (isToday(iso)) {
      var badge = document.createElement("span");
      badge.className = "cal-modal-today";
      badge.textContent = "本日";
      title.appendChild(document.createTextNode(" "));
      title.appendChild(badge);
    }

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "cal-modal-close";
    closeBtn.setAttribute("aria-label", "閉じる");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", closeModal);

    head.appendChild(title);
    head.appendChild(closeBtn);
    panel.appendChild(head);

    var body = document.createElement("div");
    body.className = "cal-modal-body";

    if (!evs.length) {
      var empty = document.createElement("p");
      empty.className = "cal-modal-empty";
      empty.textContent = future
        ? "この日の記録はまだ開かれていません。"
        : "この日に記録された出来事はありません。";
      body.appendChild(empty);
    } else {
      evs.forEach(function (ev) {
        var item = document.createElement("article");
        item.className = "cal-modal-item" + (future ? " locked" : "");

        var meta = document.createElement("div");
        meta.className = "cal-modal-meta";

        var typeEl = document.createElement("span");
        typeEl.className = "cal-type";
        typeEl.dataset.type = ev.type;
        typeEl.textContent = eventTypes[ev.type] ? eventTypes[ev.type].label : ev.type;
        meta.appendChild(typeEl);

        if (ev.time) {
          var timeEl = document.createElement("span");
          timeEl.className = "cal-modal-time";
          timeEl.textContent = ev.time;
          meta.appendChild(timeEl);
        }

        var h = document.createElement("h3");
        h.className = "cal-modal-title serif";
        h.textContent = future ? "？？？" : ev.title;

        var p = document.createElement("p");
        p.className = "cal-modal-summary";
        p.textContent = future
          ? "この記録はまだ開かれていない。日付が進むと姿を現す。"
          : ev.summary;

        item.appendChild(meta);
        item.appendChild(h);
        item.appendChild(p);
        body.appendChild(item);
      });
    }

    panel.appendChild(body);
    overlay.appendChild(panel);

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeModal();
    });

    document.addEventListener("keydown", function onKey(e) {
      if (e.key === "Escape") {
        closeModal();
        document.removeEventListener("keydown", onKey);
      }
    });

    document.body.appendChild(overlay);
    document.body.classList.add("cal-modal-open");
    closeBtn.focus();
  }

  function renderHeader(root) {
    var header = document.createElement("div");
    header.className = "cal-header";

    var nav = document.createElement("div");
    nav.className = "cal-nav";

    var prev = document.createElement("button");
    prev.type = "button";
    prev.className = "cal-nav-btn";
    prev.setAttribute("aria-label", "前の月");
    prev.textContent = "‹";
    prev.addEventListener("click", function () {
      currentMonth--;
      if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
      }
      render(root);
    });

    var next = document.createElement("button");
    next.type = "button";
    next.className = "cal-nav-btn";
    next.setAttribute("aria-label", "次の月");
    next.textContent = "›";
    next.addEventListener("click", function () {
      currentMonth++;
      if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
      }
      render(root);
    });

    var title = document.createElement("div");
    title.className = "cal-month-title serif";
    title.textContent = currentYear + "年 " + (currentMonth + 1) + "月";

    nav.appendChild(prev);
    nav.appendChild(title);
    nav.appendChild(next);

    var status = document.createElement("div");
    status.className = "cal-status";
    status.innerHTML =
      "本日 <span>" +
      formatDisplay(todayISO()) +
      "</span> ／ 日付をクリックすると記録が開きます";

    header.appendChild(nav);
    header.appendChild(status);
    return header;
  }

  function renderWeekdays() {
    var row = document.createElement("div");
    row.className = "cal-weekdays";
    WEEKDAYS.forEach(function (w, i) {
      var cell = document.createElement("div");
      cell.className = "cal-weekday" + (i === 0 ? " sun" : i === 6 ? " sat" : "");
      cell.textContent = w;
      row.appendChild(cell);
    });
    return row;
  }

  function renderGrid(root) {
    var grid = document.createElement("div");
    grid.className = "cal-grid";
    var cells = buildMonthGrid(currentYear, currentMonth);

    cells.forEach(function (cell) {
      var el = document.createElement("button");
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

      var num = document.createElement("span");
      num.className = "cal-day-num";
      num.textContent = cell.day;
      el.appendChild(num);

      if (cell.events.length && !cell.future) {
        var dots = document.createElement("span");
        dots.className = "cal-dots";
        cell.events.slice(0, 3).forEach(function (ev) {
          var dot = document.createElement("span");
          dot.className = "cal-dot";
          dot.dataset.type = ev.type;
          dots.appendChild(dot);
        });
        el.appendChild(dots);
      } else if (cell.events.length && cell.future) {
        var locked = document.createElement("span");
        locked.className = "cal-locked";
        locked.textContent = "·";
        el.appendChild(locked);
      }

      el.addEventListener("click", function () {
        openModal(cell.iso);
      });

      grid.appendChild(el);
    });

    return grid;
  }

  function renderLegend() {
    var legend = document.createElement("div");
    legend.className = "cal-legend";
    ALLOWED_TYPES.forEach(function (key) {
      var meta = eventTypes[key];
      if (!meta) return;
      var item = document.createElement("span");
      item.className = "cal-legend-item";
      item.innerHTML =
        '<span class="cal-dot" data-type="' + key + '"></span>' + meta.label;
      legend.appendChild(item);
    });
    return legend;
  }

  function render(root) {
    root.innerHTML = "";
    root.appendChild(renderHeader(root));
    root.appendChild(renderWeekdays());
    root.appendChild(renderGrid(root));
    root.appendChild(renderLegend());
  }

  function init() {
    var root = document.getElementById(ROOT_ID);
    if (!root) return;

    loadData()
      .then(function (data) {
        allEvents = data.events || [];
        eventTypes = data.eventTypes || {};

        var now = new Date();
        if (now.getFullYear() === 2027) {
          currentYear = 2027;
          currentMonth = now.getMonth();
        } else {
          currentYear = 2027;
          currentMonth = 0;
        }

        render(root);
      })
      .catch(function (err) {
        console.error(err);
        root.innerHTML = '<p class="cal-empty">暦の読み込みに失敗しました。</p>';
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
