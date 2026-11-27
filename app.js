/* 춘원님 비서실 — app.js */
(function () {
  "use strict";

  /* ---------- storage (private mode safe) ---------- */
  var KEY = "chunwonOffice.v1.";
  function load(name, fallback) {
    try {
      var raw = localStorage.getItem(KEY + name);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function save(name, value) {
    try { localStorage.setItem(KEY + name, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[role=tab]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll("[role=tabpanel]"));

  function activateTab(name, focus) {
    tabs.forEach(function (t) {
      var on = t.dataset.tab === name;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panels.forEach(function (p) {
      var on = p.id === "panel-" + name;
      p.classList.toggle("is-active", on);
      if (on) { p.removeAttribute("hidden"); } else { p.setAttribute("hidden", ""); }
    });
    save("tab", name);
    if (history.replaceState) history.replaceState(null, "", "#" + name);
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { activateTab(tab.dataset.tab, false); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      if (next !== null) { e.preventDefault(); activateTab(tabs[next].dataset.tab, true); }
    });
  });

  var startTab = (location.hash || "").replace("#", "");
  var validTab = tabs.some(function (t) { return t.dataset.tab === startTab; });
  if (!validTab) startTab = load("tab", "office");
  if (!tabs.some(function (t) { return t.dataset.tab === startTab; })) startTab = "office";
  activateTab(startTab, false);

  /* ---------- header shadow ---------- */
  var topbar = document.getElementById("topbar");
  function onScroll() { topbar.classList.toggle("is-stuck", window.scrollY > 6); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- clock ---------- */
  var clockEl = document.getElementById("clock");
  var todayEl = document.getElementById("today-label");
  var WEEK = ["일", "월", "화", "수", "목", "금", "토"];
  function tick() {
    var d = new Date();
    var hh = String(d.getHours()).padStart(2, "0");
    var mm = String(d.getMinutes()).padStart(2, "0");
    if (clockEl) clockEl.textContent = hh + ":" + mm;
    if (todayEl) todayEl.textContent = (d.getMonth() + 1) + "월 " + d.getDate() + "일 (" + WEEK[d.getDay()] + ")";
  }
  tick();
  window.setInterval(tick, 15000);

  /* ---------- theme ---------- */
  var themeButtons = Array.prototype.slice.call(document.querySelectorAll("[data-theme-set]"));
  function applyTheme(theme) {
    document.body.dataset.theme = theme === "clay" ? "clay" : "basic";
    themeButtons.forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.themeSet === theme ? "true" : "false");
    });
    save("theme", theme);
  }
  themeButtons.forEach(function (b) {
    b.addEventListener("click", function () { applyTheme(b.dataset.themeSet); });
  });
  applyTheme(load("theme", "basic") === "clay" ? "clay" : "basic");

  /* ---------- motion ---------- */
  var motionToggle = document.getElementById("motion-toggle");
  var motionLabel = document.getElementById("motion-label");
  function applyMotion(on) {
    document.body.classList.toggle("motion-on", !!on);
    document.body.classList.toggle("motion-off", !on);
    if (motionToggle) motionToggle.checked = !!on;
    if (motionLabel) motionLabel.textContent = on ? "움직임 ON" : "움직임 OFF";
  }
  if (motionToggle) {
    motionToggle.addEventListener("change", function () {
      applyMotion(motionToggle.checked);
      save("motion", motionToggle.checked);
    });
  }
  var storedMotion = load("motion", null);
  applyMotion(storedMotion === null ? !reduceMotion : !!storedMotion);

  /* ---------- rooms ---------- */
  var ROOMS = {
    jihwi: {
      emoji: "🌀", name: "지휘실", sub: "지휘 · 일정 총괄", url: "#work",
      desc: "대장님 바로 옆에서 오늘의 일정과 알림을 총괄하는 방이에요. 일정 토끼가 이 방에서 하루 동선을 짜고, 놓친 알림이 없는지 마지막으로 확인합니다.",
      items: ["오늘 18:00 주유 알림 준비", "18:10 중리동 이동 동선 확인", "22:00 자전거 탈 준비 리마인더", "새 일정이 생기면 가장 먼저 등록"],
      members: ["🐰 일정 토끼"]
    },
    daehoe: {
      emoji: "🏛️", name: "대회의실", sub: "안건 회의 · 의사결정", url: "#meeting",
      desc: "여러 비서가 한자리에 모여 안건을 맞추는 방이에요. 지금은 세 가지 안건이 올라와 있고, 결정된 안건은 회의실 탭에서 하나씩 완료 처리할 수 있습니다.",
      items: ["주식 자동매매 백테스트 결과 공유", "노션 메모장 활용 방식 정리", "비서실 대시보드 개선안 논의"],
      members: ["🐰 일정 토끼", "🦉 주식 부엉이", "🐱 쇼핑 고양이", "🐶 취미 강아지"]
    },
    jakeop: {
      emoji: "💼", name: "작업실", sub: "실무 · 조사 · 실행", url: "#work",
      desc: "세 비서가 각자 책상에서 실제 업무를 처리하는 방이에요. 백테스트, 상품 비교, 이벤트 응모처럼 손이 필요한 일이 여기서 진행됩니다.",
      items: ["자동매매 전략 백테스트 돌리기", "쿠팡체험단 · 알리 상품 비교", "로또 1252회·퀴즈 이벤트 확인", "배움스쿨 5분 간격 감시"],
      members: ["🦉 주식 부엉이", "🐱 쇼핑 고양이", "🐶 취미 강아지"]
    },
    lounge: {
      emoji: "☕", name: "라운지", sub: "휴식 · 대기", url: "#work",
      desc: "소파와 커피 테이블이 있는 쉼터예요. 대기 중인 비서들이 여기서 다음 지시를 기다리고, 급하지 않은 이야기는 이 방에서 천천히 정리합니다.",
      items: ["커피 한 잔과 함께 다음 일정 정리", "대기 중인 요청 보관", "가벼운 아이디어 메모"],
      members: ["🐰 일정 토끼", "🐶 취미 강아지"]
    }
  };

  var roomGrid = document.getElementById("room-grid");
  if (roomGrid) {
    roomGrid.innerHTML = Object.keys(ROOMS).map(function (id) {
      var r = ROOMS[id];
      return '<button class="room-card" type="button" data-room="' + id + '">' +
        '<span class="room-card__top"><span class="room-card__emoji" aria-hidden="true">' + r.emoji + '</span>' +
        '<span class="room-card__name">' + esc(r.name) + '</span></span>' +
        '<span class="room-card__meta">' + esc(r.sub) + ' · ' + r.members.length + '명</span>' +
        '<span class="room-card__open">방 열기 →</span></button>';
    }).join("");
  }

  var modal = document.getElementById("room-modal");
  var mEmoji = document.getElementById("room-modal-emoji");
  var mTitle = document.getElementById("room-modal-title");
  var mSub = document.getElementById("room-modal-sub");
  var mDesc = document.getElementById("room-modal-desc");
  var mList = document.getElementById("room-modal-list");
  var mMembers = document.getElementById("room-modal-members");
  var mGoto = document.getElementById("room-modal-goto");
  var lastFocus = null;
  var currentRoom = null;

  function openRoom(id) {
    var r = ROOMS[id];
    if (!r || !modal) return;
    currentRoom = id;
    lastFocus = document.activeElement;
    mEmoji.textContent = r.emoji;
    mTitle.textContent = r.name;
    mSub.textContent = r.sub;
    mDesc.textContent = r.desc;
    mList.innerHTML = r.items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    mMembers.innerHTML = r.members.map(function (t) { return '<span class="pill pill--clay">' + esc(t) + "</span>"; }).join("");
    mGoto.textContent = id === "daehoe" ? "회의실 안건 보기" : "이 방 업무 보기";
    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", "");
  }
  function closeRoom() {
    if (!modal) return;
    if (typeof modal.close === "function" && modal.open) modal.close();
    else modal.removeAttribute("open");
  }

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest ? e.target.closest("[data-room]") : null;
    if (trigger) openRoom(trigger.dataset.room);
  });
  var mClose = document.getElementById("room-modal-close");
  var mOk = document.getElementById("room-modal-ok");
  if (mClose) mClose.addEventListener("click", closeRoom);
  if (mOk) mOk.addEventListener("click", closeRoom);
  if (mGoto) mGoto.addEventListener("click", function () {
    var id = currentRoom;
    closeRoom();
    activateTab(id === "daehoe" ? "meeting" : "work", false);
  });
  if (modal) {
    modal.addEventListener("click", function (e) { if (e.target === modal) closeRoom(); });
    modal.addEventListener("close", function () {
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    });
  }

  /* ---------- agenda (회의실) ---------- */
  var AGENDA_SEED = [
    { id: "a1", title: "주식 자동매매 백테스트", note: "3년치 데이터로 전략 검증 · 결과는 다음 회의에서 공유", by: "🦉 주식 부엉이", done: false, created: "2026-11-24" },
    { id: "a2", title: "노션 메모장 활용", note: "메모 → 노션 정리 흐름 만들기", by: "🐰 일정 토끼", done: false, created: "2026-11-25" },
    { id: "a3", title: "비서실 대시보드", note: "이 페이지 · 오피스 맵과 작업실 연동 점검", by: "👑 춘원님", done: false, created: "2026-11-26" }
  ];
  var agenda = load("agenda", AGENDA_SEED);
  if (!Array.isArray(agenda)) agenda = AGENDA_SEED;
  var agendaList = document.getElementById("agenda-list");
  var agendaCount = document.getElementById("meeting-count");
  var agendaForm = document.getElementById("agenda-form");
  var agendaInput = document.getElementById("agenda-input");
  var agendaFilter = "all";

  function saveAgenda() { save("agenda", agenda); }

  function renderAgenda() {
    if (!agendaList) return;
    var open = agenda.filter(function (a) { return !a.done; }).length;
    var done = agenda.length - open;
    if (agendaCount) agendaCount.textContent = "진행 " + open + " · 완료 " + done;

    var shown = agenda.filter(function (a) {
      return agendaFilter === "all" || (agendaFilter === "open" ? !a.done : a.done);
    });

    if (!shown.length || !agenda.length) {
      agendaList.innerHTML = '<div class="empty">' +
        (agenda.length ? "이 상태의 안건이 없어요." : "아직 올라온 안건이 없어요. 위에 첫 안건을 적어 보세요.") + "</div>";
      return;
    }

    agendaList.innerHTML = shown.map(function (a) {
      return '<div class="agenda-item' + (a.done ? " is-done" : "") + '" data-id="' + esc(a.id) + '">' +
        '<button class="check" type="button" aria-pressed="' + (a.done ? "true" : "false") +
        '" aria-label="' + (a.done ? "완료 취소" : "완료 처리") + ': ' + esc(a.title) + '">✓</button>' +
        '<div class="agenda-item__body">' +
        '<div class="agenda-item__title">' + esc(a.title) + "</div>" +
        '<div class="agenda-item__meta">' +
        (a.by ? "<span>" + esc(a.by) + "</span>" : "") +
        (a.note ? '<span class="pill">' + esc(a.note) + "</span>" : "") +
        (a.done ? '<span class="pill pill--green">완료</span>' : '<span class="pill pill--clay">진행 중</span>') +
        "</div></div>" +
        '<button class="icon-btn" type="button" data-del="' + esc(a.id) + '" aria-label="' + esc(a.title) + ' 삭제">🗑️</button>' +
        "</div>";
    }).join("");
  }

  if (agendaForm) {
    agendaForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var title = agendaInput.value.trim();
      if (!title) { agendaInput.focus(); return; }
      agenda.unshift({
        id: "a" + Date.now().toString(36),
        title: title,
        note: "",
        by: "👑 춘원님",
        done: false,
        created: new Date().toISOString().slice(0, 10)
      });
      agendaInput.value = "";
      saveAgenda();
      agendaFilter = "all";
      syncFilters();
      renderAgenda();
    });
  }

  if (agendaList) {
    agendaList.addEventListener("click", function (e) {
      var check = e.target.closest(".check");
      if (check) {
        var item = check.closest(".agenda-item");
        var id = item.dataset.id;
        agenda = agenda.map(function (a) { return a.id === id ? Object.assign({}, a, { done: !a.done }) : a; });
        saveAgenda();
        renderAgenda();
        return;
      }
      var del = e.target.closest("[data-del]");
      if (del) {
        var did = del.dataset.del;
        agenda = agenda.filter(function (a) { return a.id !== did; });
        saveAgenda();
        renderAgenda();
      }
    });
  }

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll("#agenda-filters .filter"));
  function syncFilters() {
    filterButtons.forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.filter === agendaFilter ? "true" : "false");
    });
  }
  filterButtons.forEach(function (b) {
    b.addEventListener("click", function () { agendaFilter = b.dataset.filter; syncFilters(); renderAgenda(); });
  });
  syncFilters();
  renderAgenda();

  /* ---------- tasks (작업실) ---------- */
  var TASK_GROUPS = [
    {
      id: "today", label: "오늘",
      items: [
        { id: "fuel", time: "18:00", title: "주유 알림", note: "주유소 들르기 전 알림", tag: "알림" },
        { id: "jungri", time: "18:10", title: "중리동 가기", note: "외출 동선 확인", tag: "이동" },
        { id: "bike", time: "22:00", title: "자전거 탈 준비", note: "복장·라이트 점검", tag: "준비" }
      ]
    },
    {
      id: "watch", label: "상시 감시",
      items: [
        { id: "baewoom", time: "5분 간격", title: "배움스쿨 감시", note: "새 공지·신청 열리면 바로 알림", tag: "자동" }
      ]
    },
    {
      id: "week", label: "이번 주",
      items: [
        { id: "lotto1252", time: "11/28 21:00", title: "로또 1252회 당첨 확인", note: "동행복권 결과 발표 후 확인", tag: "확인" },
        { id: "coupang", time: "화 16:10", title: "쿠팡체험단 확인", note: "선정 결과 확인", tag: "확인" }
      ]
    },
    {
      id: "later", label: "다음 주",
      items: [
        { id: "chuksaro", time: "12/2", title: "축사로 당첨 확인", note: "이벤트 결과 확인", tag: "확인" },
        { id: "quiz", time: "12/4", title: "지진안전 퀴즈 당첨 확인", note: "퀴즈 이벤트 결과 확인", tag: "확인" }
      ]
    }
  ];
  var ALL_TASKS = TASK_GROUPS.reduce(function (acc, g) { return acc.concat(g.items); }, []);
  var taskState = load("tasks", {});
  if (typeof taskState !== "object" || taskState === null) taskState = {};
  var taskGroupsEl = document.getElementById("task-groups");
  var taskCountEl = document.getElementById("task-count");
  var taskTodayEl = document.getElementById("task-today");
  var taskLeftEl = document.getElementById("task-left");
  var progressEl = document.getElementById("task-progress");
  var progressBar = document.getElementById("task-progress-bar");

  function renderTasks() {
    if (!taskGroupsEl) return;
    taskGroupsEl.innerHTML = TASK_GROUPS.map(function (g) {
      var items = g.items.map(function (t) {
        var done = !!taskState[t.id];
        return '<div class="task' + (done ? " is-done" : "") + '" data-task="' + t.id + '">' +
          '<button class="check" type="button" aria-pressed="' + (done ? "true" : "false") +
          '" aria-label="' + esc(t.title) + ' 체크">✓</button>' +
          '<span class="task__time">' + esc(t.time) + "<span>" + esc(t.tag) + "</span></span>" +
          '<span class="task__body"><span class="task__title">' + esc(t.title) + "</span>" +
          '<span class="task__note">' + esc(t.note) + "</span></span>" +
          "</div>";
      }).join("");
      return '<section class="task-group"><h3 class="task-group__head">' + esc(g.label) + "</h3>" +
        '<div class="task-list">' + items + "</div></section>";
    }).join("");

    var total = ALL_TASKS.length;
    var doneCount = ALL_TASKS.filter(function (t) { return taskState[t.id]; }).length;
    var todayDone = TASK_GROUPS[0].items.filter(function (t) { return taskState[t.id]; }).length;
    if (taskCountEl) taskCountEl.textContent = "완료 " + doneCount + " / " + total;
    if (taskTodayEl) taskTodayEl.textContent = String(todayDone);
    if (taskLeftEl) taskLeftEl.textContent = String(total - doneCount);
    var pct = total ? Math.round((doneCount / total) * 100) : 0;
    if (progressBar) progressBar.style.width = pct + "%";
    if (progressEl) progressEl.setAttribute("aria-valuenow", String(pct));
  }

  if (taskGroupsEl) {
    taskGroupsEl.addEventListener("click", function (e) {
      var btn = e.target.closest(".check");
      if (!btn) return;
      var row = btn.closest("[data-task]");
      if (!row) return;
      var id = row.dataset.task;
      taskState[id] = !taskState[id];
      save("tasks", taskState);
      renderTasks();
    });
  }
  renderTasks();

  /* ---------- memo ---------- */
  var memo = document.getElementById("memo");
  var memoState = document.getElementById("memo-state");
  var memoCount = document.getElementById("memo-count");
  var memoCopy = document.getElementById("memo-copy");
  var memoClear = document.getElementById("memo-clear");
  var saveTimer = null;

  function setMemoState(state, text) {
    if (!memoState) return;
    memoState.dataset.state = state;
    memoState.innerHTML = '<span class="dot" aria-hidden="true"></span>' + esc(text);
  }
  function updateCount() {
    if (memoCount && memo) memoCount.textContent = memo.value.length.toLocaleString("ko-KR") + "자";
  }

  if (memo) {
    var saved = load("memo", "");
    memo.value = typeof saved === "string" ? saved : "";
    updateCount();
    setMemoState(saved ? "saved" : "idle", saved ? "자동 저장됨" : "새 메모");

    memo.addEventListener("input", function () {
      updateCount();
      setMemoState("saving", "저장 중…");
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(function () {
        var ok = save("memo", memo.value);
        var d = new Date();
        var hh = String(d.getHours()).padStart(2, "0");
        var mm = String(d.getMinutes()).padStart(2, "0");
        setMemoState(ok ? "saved" : "idle", ok ? "자동 저장됨 · " + hh + ":" + mm : "저장 실패 (브라우저 저장소 차단)");
      }, 400);
    });
  }

  if (memoCopy) {
    memoCopy.addEventListener("click", function () {
      if (!memo) return;
      var done = function () {
        var old = memoCopy.textContent;
        memoCopy.textContent = "✓ 복사됨";
        window.setTimeout(function () { memoCopy.textContent = old; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(memo.value).then(done, function () {
          memo.select(); document.execCommand("copy"); done();
        });
      } else {
        memo.select(); document.execCommand("copy"); done();
      }
    });
  }

  if (memoClear) {
    memoClear.addEventListener("click", function () {
      if (!memo || !memo.value) return;
      if (!window.confirm("메모를 모두 지울까요? 되돌릴 수 없어요.")) return;
      memo.value = "";
      updateCount();
      save("memo", "");
      setMemoState("idle", "비움");
    });
  }
})();
