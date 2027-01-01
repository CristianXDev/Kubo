(() => {
  "use strict";

  const STORAGE_KEY = "kubo_dashboard_state_v1";
  const COL_ORDER = ["backlog", "progress", "review", "done"];
  const COL_LABELS = {
    backlog: "Por hacer",
    progress: "En curso",
    review: "Revisión",
    done: "Completado"
  };

  const TAG_PRESETS = [
    { label: "Producto", cls: "task-tag--purple" },
    { label: "UI/UX", cls: "task-tag--blue" },
    { label: "Urgente", cls: "task-tag--orange" },
    { label: "Backend", cls: "" },
    { label: "Listo", cls: "task-tag--lime" }
  ];

  const ASSIGNEES = {
    CX: { name: "Cristian", cls: "dash-avatar--dark" },
    SF: { name: "Sofía", cls: "dash-avatar--blue" },
    MT: { name: "Mateo", cls: "dash-avatar--orange" },
    AN: { name: "Ana", cls: "dash-avatar--emerald" },
    LC: { name: "Lucas", cls: "dash-avatar--purple" }
  };

  const BOARDS_META = {
    producto: {
      name: "Producto Web",
      eyebrow: "SPRINT 04 · ACTIVO",
      desc: "Organiza lanzamientos, arrastra tarjetas entre columnas y mantén al equipo alineado."
    },
    movil: {
      name: "App Móvil",
      eyebrow: "BETA 1.2 · iOS & ANDROID",
      desc: "Seguimiento de gestos táctiles, notificaciones push y rendimiento en dispositivos."
    },
    marketing: {
      name: "Marketing Q1",
      eyebrow: "CAMPAÑA · EN CURSO",
      desc: "Planificación de contenidos, lanzamiento en Product Hunt y correos de bienvenida."
    }
  };

  const createDefaultState = () => ({
    activeBoard: "producto",
    activeView: "overview",
    nextId: 20,
    tasksByBoard: {
      producto: [
        { id: 1, title: "Definir sistema de permisos por rol", tag: "Producto", col: "backlog", assignee: "AN", due: "10 Ene" },
        { id: 2, title: "Optimizar contraste en tarjetas móviles", tag: "UI/UX", col: "backlog", assignee: "SF", due: "12 Ene" },
        { id: 3, title: "Integrar webhooks para notificaciones", tag: "Backend", col: "progress", assignee: "MT", due: "08 Ene" },
        { id: 4, title: "Rediseñar modal de invitación rápida", tag: "UI/UX", col: "progress", assignee: "SF", due: "09 Ene" },
        { id: 5, title: "Revisar velocidad de carga en Vercel", tag: "Urgente", col: "review", assignee: "CX", due: "06 Ene" },
        { id: 6, title: "Publicar fondo animado en páginas auth", tag: "Listo", col: "done", assignee: "CX", due: "03 Ene" },
        { id: 7, title: "Actualizar iconos SVG del navbar", tag: "Listo", col: "done", assignee: "SF", due: "02 Ene" }
      ],
      movil: [
        { id: 8, title: "Ajustar swipe horizontal en columnas", tag: "UI/UX", col: "backlog", assignee: "SF", due: "15 Ene" },
        { id: 9, title: "Sincronización offline con IndexedDB", tag: "Backend", col: "progress", assignee: "MT", due: "11 Ene" },
        { id: 10, title: "Pruebas de notificaciones en iOS", tag: "Urgente", col: "review", assignee: "LC", due: "09 Ene" },
        { id: 11, title: "Splash screen minimalista de Kubo", tag: "Listo", col: "done", assignee: "SF", due: "04 Ene" }
      ],
      marketing: [
        { id: 12, title: "Redactar guía de inicio rápido", tag: "Producto", col: "backlog", assignee: "AN", due: "18 Ene" },
        { id: 13, title: "Grabar demo de 45s del tablero Kanban", tag: "UI/UX", col: "progress", assignee: "CX", due: "13 Ene" },
        { id: 14, title: "Configurar secuencia de bienvenida", tag: "Backend", col: "done", assignee: "MT", due: "05 Ene" }
      ]
    },
    automations: [
      {
        id: "auto-1",
        title: "Mover a Completado al marcar 'Listo'",
        desc: "Cuando una tarjeta cambia su etiqueta a Listo, pasa automáticamente a Completado.",
        enabled: true,
        color: "rgba(59, 91, 255, 0.12)",
        iconColor: "#3b5bff"
      },
      {
        id: "auto-2",
        title: "Notificar cambios en tarjetas Urgentes",
        desc: "Envía una alerta al equipo cuando una tarea Urgente entra en Revisión.",
        enabled: true,
        color: "rgba(255, 90, 54, 0.12)",
        iconColor: "#ff5a36"
      },
      {
        id: "auto-3",
        title: "Asignar responsable automáticamente",
        desc: "Las nuevas tarjetas en Backend se asignan a Mateo si no tienen responsable.",
        enabled: true,
        color: "rgba(22, 163, 74, 0.12)",
        iconColor: "#16a34a"
      },
      {
        id: "auto-4",
        title: "Archivar tarjetas completadas (+14 días)",
        desc: "Mantiene el tablero limpio moviendo tarjetas antiguas al historial.",
        enabled: false,
        color: "rgba(91, 77, 245, 0.12)",
        iconColor: "#5b4df5"
      }
    ],
    activity: [
      { user: "SF", text: "actualizó los iconos SVG del navbar", time: "Hace 12 min" },
      { user: "CX", text: "movió Revisar velocidad en Vercel a Revisión", time: "Hace 45 min" },
      { user: "MT", text: "completó Integrar webhooks en curso", time: "Hace 2 h" },
      { user: "AN", text: "creó Definir sistema de permisos por rol", time: "Ayer" }
    ]
  });

  const loadState = () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.tasksByBoard) return createDefaultState();
      return parsed;
    } catch {
      return createDefaultState();
    }
  };

  let state = loadState();
  let activeTagFilter = "all";
  let searchQuery = "";

  const saveState = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  };

  const logActivity = (user, text) => {
    state.activity.unshift({ user, text, time: "Ahora" });
    state.activity = state.activity.slice(0, 6);
  };

  const getTagClass = (label) => {
    const found = TAG_PRESETS.find((t) => t.label === label);
    return found ? found.cls : "";
  };

  const getBoardTasks = () => state.tasksByBoard[state.activeBoard] || [];

  // ---------- Sidebar Drawer (Mobile) ----------
  const sidebar = document.getElementById("dashSidebar");
  const backdrop = document.getElementById("dashBackdrop");
  const toggleBtn = document.getElementById("dashSidebarToggle");
  const closeBtn = document.getElementById("dashSidebarClose");

  const setSidebarOpen = (open) => {
    if (!sidebar || !backdrop) return;
    sidebar.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    backdrop.setAttribute("aria-hidden", String(!open));
  };

  if (toggleBtn) toggleBtn.addEventListener("click", () => setSidebarOpen(true));
  if (closeBtn) closeBtn.addEventListener("click", () => setSidebarOpen(false));
  if (backdrop) backdrop.addEventListener("click", () => setSidebarOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setSidebarOpen(false);
  });

  // ---------- Render KPIs & Header ----------
  const renderHeaderAndKPIs = () => {
    const meta = BOARDS_META[state.activeBoard] || BOARDS_META.producto;
    const tasks = getBoardTasks();
    const total = tasks.length;
    const progressCount = tasks.filter((t) => t.col === "progress" || t.col === "review").length;
    const doneCount = tasks.filter((t) => t.col === "done").length;
    const donePct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    const activeAutos = state.automations.filter((a) => a.enabled).length;

    const topbarBoardName = document.getElementById("topbarBoardName");
    const boardEyebrow = document.getElementById("boardEyebrow");
    const activeBoardTitle = document.getElementById("activeBoardTitle");
    const activeBoardDesc = document.getElementById("activeBoardDesc");

    if (topbarBoardName) topbarBoardName.textContent = meta.name;
    if (boardEyebrow) boardEyebrow.textContent = meta.eyebrow;
    if (activeBoardTitle) activeBoardTitle.textContent = meta.name;
    if (activeBoardDesc) activeBoardDesc.textContent = meta.desc;

    const kpiTotal = document.getElementById("kpiTotal");
    const kpiProgress = document.getElementById("kpiProgress");
    const kpiDonePct = document.getElementById("kpiDonePct");
    const kpiDoneBar = document.getElementById("kpiDoneBar");
    const kpiAutoCount = document.getElementById("kpiAutoCount");
    const sidebarTaskCount = document.getElementById("sidebarTaskCount");
    const sidebarAutoCount = document.getElementById("sidebarAutoCount");
    const autoStatusBadge = document.getElementById("autoStatusBadge");

    if (kpiTotal) kpiTotal.textContent = String(total);
    if (kpiProgress) kpiProgress.textContent = String(progressCount);
    if (kpiDonePct) kpiDonePct.textContent = `${donePct}%`;
    if (kpiDoneBar) kpiDoneBar.style.width = `${donePct}%`;
    if (kpiAutoCount) kpiAutoCount.textContent = String(activeAutos);
    if (sidebarTaskCount) sidebarTaskCount.textContent = String(total);
    if (sidebarAutoCount) sidebarAutoCount.textContent = String(activeAutos);
    if (autoStatusBadge) autoStatusBadge.textContent = `${activeAutos} activas`;
  };

  // ---------- Render Kanban Board ----------
  const moveTask = (taskId, targetCol) => {
    const tasks = getBoardTasks();
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.col === targetCol) return;
    task.col = targetCol;
    logActivity("CX", `movió "${task.title}" a ${COL_LABELS[targetCol]}`);
    saveState();
    renderAll();
  };

  const renderBoard = () => {
    const tasks = getBoardTasks();
    const q = searchQuery.trim().toLowerCase();

    COL_ORDER.forEach((colKey, colIndex) => {
      const listEl = document.querySelector(`[data-list="${colKey}"]`);
      const countEl = document.querySelector(`[data-count-for="${colKey}"]`);
      if (!listEl) return;

      const filtered = tasks.filter((t) => {
        if (t.col !== colKey) return false;
        if (activeTagFilter !== "all" && t.tag !== activeTagFilter) return false;
        if (q && !t.title.toLowerCase().includes(q) && !t.tag.toLowerCase().includes(q)) return false;
        return true;
      });

      if (countEl) countEl.textContent = String(filtered.length);
      listEl.innerHTML = "";

      if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "small text-muted fst-italic py-4 text-center";
        empty.textContent = "Sin tarjetas aquí";
        listEl.appendChild(empty);
        return;
      }

      filtered.forEach((task) => {
        const card = document.createElement("article");
        card.className = "dash-task";
        card.draggable = true;
        card.dataset.taskId = String(task.id);

        card.addEventListener("dragstart", (e) => {
          card.classList.add("is-dragging");
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", String(task.id));
        });

        card.addEventListener("dragend", () => {
          card.classList.remove("is-dragging");
          document.querySelectorAll(".dash-col.is-drag-over").forEach((col) => {
            col.classList.remove("is-drag-over");
          });
        });

        // Top Row: tag + delete
        const top = document.createElement("div");
        top.className = "d-flex align-items-center justify-content-between gap-2";

        const tagBtn = document.createElement("button");
        tagBtn.type = "button";
        tagBtn.className = `task-tag ${getTagClass(task.tag)}`.trim();
        tagBtn.title = "Clic para cambiar etiqueta";
        tagBtn.textContent = task.tag;
        tagBtn.addEventListener("click", () => {
          const idx = TAG_PRESETS.findIndex((p) => p.label === task.tag);
          const next = TAG_PRESETS[(idx + 1) % TAG_PRESETS.length];
          task.tag = next.label;

          // Automation: Move to Done when tagged 'Listo'
          const autoDone = state.automations.find((a) => a.id === "auto-1");
          if (autoDone && autoDone.enabled && task.tag === "Listo" && task.col !== "done") {
            task.col = "done";
            logActivity("⚡", `Regla automática movió "${task.title}" a Completado`);
          }
          saveState();
          renderAll();
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "task-icon-btn task-icon-btn--delete";
        delBtn.title = "Eliminar tarjeta";
        delBtn.setAttribute("aria-label", `Eliminar ${task.title}`);
        delBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`;
        delBtn.addEventListener("click", () => {
          state.tasksByBoard[state.activeBoard] = getBoardTasks().filter((t) => t.id !== task.id);
          logActivity("CX", `eliminó "${task.title}"`);
          saveState();
          renderAll();
        });

        top.appendChild(tagBtn);
        top.appendChild(delBtn);

        // Title
        const title = document.createElement("p");
        title.className = "dash-task__title";
        title.textContent = task.title;

        // Footer: Assignee + due date + quick move arrows
        const foot = document.createElement("div");
        foot.className = "dash-task__foot";

        const metaLeft = document.createElement("div");
        metaLeft.className = "d-inline-flex align-items-center gap-2";

        const user = ASSIGNEES[task.assignee] || ASSIGNEES.CX;
        const avatar = document.createElement("span");
        avatar.className = `dash-avatar dash-avatar--sm ${user.cls}`;
        avatar.title = user.name;
        avatar.textContent = task.assignee;

        const due = document.createElement("span");
        due.className = "dash-task__date";
        due.textContent = task.due || "Sin fecha";

        metaLeft.appendChild(avatar);
        metaLeft.appendChild(due);

        const moveBtns = document.createElement("div");
        moveBtns.className = "dash-task__move";

        if (colIndex > 0) {
          const prevBtn = document.createElement("button");
          prevBtn.type = "button";
          prevBtn.className = "task-icon-btn";
          prevBtn.title = `Mover a ${COL_LABELS[COL_ORDER[colIndex - 1]]}`;
          prevBtn.setAttribute("aria-label", `Mover a ${COL_LABELS[COL_ORDER[colIndex - 1]]}`);
          prevBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`;
          prevBtn.addEventListener("click", () => moveTask(task.id, COL_ORDER[colIndex - 1]));
          moveBtns.appendChild(prevBtn);
        }

        if (colIndex < COL_ORDER.length - 1) {
          const nextBtn = document.createElement("button");
          nextBtn.type = "button";
          nextBtn.className = "task-icon-btn";
          nextBtn.title = `Mover a ${COL_LABELS[COL_ORDER[colIndex + 1]]}`;
          nextBtn.setAttribute("aria-label", `Mover a ${COL_LABELS[COL_ORDER[colIndex + 1]]}`);
          nextBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;
          nextBtn.addEventListener("click", () => moveTask(task.id, COL_ORDER[colIndex + 1]));
          moveBtns.appendChild(nextBtn);
        }

        foot.appendChild(metaLeft);
        foot.appendChild(moveBtns);

        card.appendChild(top);
        card.appendChild(title);
        card.appendChild(foot);
        listEl.appendChild(card);
      });
    });
  };

  // Drag & Drop columns
  document.querySelectorAll(".dash-col[data-col]").forEach((colEl) => {
    colEl.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      colEl.classList.add("is-drag-over");
    });

    colEl.addEventListener("dragleave", () => {
      colEl.classList.remove("is-drag-over");
    });

    colEl.addEventListener("drop", (e) => {
      e.preventDefault();
      colEl.classList.remove("is-drag-over");
      const taskId = Number(e.dataTransfer.getData("text/plain"));
      if (taskId) moveTask(taskId, colEl.dataset.col);
    });
  });

  // ---------- Render Activity Feed ----------
  const renderActivity = () => {
    const feed = document.getElementById("activityFeed");
    if (!feed) return;
    feed.innerHTML = "";
    state.activity.forEach((item) => {
      const li = document.createElement("li");
      li.className = "dash-activity-item";
      const isAuto = item.user === "⚡";
      const userObj = ASSIGNEES[item.user] || ASSIGNEES.CX;

      const badge = document.createElement("span");
      badge.className = `dash-avatar dash-avatar--sm ${isAuto ? "dash-avatar--purple" : userObj.cls}`;
      badge.textContent = isAuto ? "⚡" : item.user;

      const body = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = isAuto ? "Kubo Bot" : userObj.name;
      body.appendChild(strong);
      body.appendChild(document.createTextNode(` ${item.text}`));

      const time = document.createElement("span");
      time.className = "dash-activity-time";
      time.textContent = item.time;
      body.appendChild(time);

      li.appendChild(badge);
      li.appendChild(body);
      feed.appendChild(li);
    });
  };

  // ---------- Render Automations ----------
  const renderAutomations = () => {
    const list = document.getElementById("automationList");
    if (!list) return;
    list.innerHTML = "";

    state.automations.forEach((rule) => {
      const row = document.createElement("div");
      row.className = `auto-rule-card ${rule.enabled ? "is-active" : ""}`.trim();

      const left = document.createElement("div");
      left.className = "d-flex align-items-center gap-3 min-w-0";

      const icon = document.createElement("span");
      icon.className = "auto-rule-icon";
      icon.style.background = rule.color;
      icon.style.color = rule.iconColor;
      icon.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>`;

      const textWrap = document.createElement("div");
      textWrap.className = "min-w-0";
      const title = document.createElement("div");
      title.className = "auto-rule-title";
      title.textContent = rule.title;
      const desc = document.createElement("div");
      desc.className = "auto-rule-desc";
      desc.textContent = rule.desc;
      textWrap.appendChild(title);
      textWrap.appendChild(desc);

      left.appendChild(icon);
      left.appendChild(textWrap);

      const label = document.createElement("label");
      label.className = "kubo-switch";
      label.title = rule.enabled ? "Desactivar regla" : "Activar regla";

      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = rule.enabled;
      input.addEventListener("change", () => {
        rule.enabled = input.checked;
        logActivity("⚡", `${rule.enabled ? "activó" : "pausó"} "${rule.title}"`);
        saveState();
        renderAll();
      });

      const track = document.createElement("span");
      track.className = "kubo-switch__track";

      label.appendChild(input);
      label.appendChild(track);

      row.appendChild(left);
      row.appendChild(label);
      list.appendChild(row);
    });
  };

  // ---------- View Switching ----------
  const applyView = (view) => {
    state.activeView = view;
    const secKpis = document.getElementById("sectionKpis");
    const secBoard = document.getElementById("sectionBoard");
    const secInsights = document.getElementById("sectionInsights");
    const secAuto = document.getElementById("sectionAutomations");
    const secTeam = document.getElementById("sectionTeam");

    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === view);
    });

    if (secKpis) secKpis.classList.toggle("d-none", view === "automations" || view === "team");
    if (secBoard) secBoard.classList.toggle("d-none", view === "automations" || view === "team");
    if (secInsights) secInsights.classList.toggle("d-none", view !== "overview");
    if (secAuto) secAuto.classList.toggle("d-none", view !== "automations");
    if (secTeam) secTeam.classList.toggle("d-none", view !== "team");

    saveState();
    setSidebarOpen(false);
  };

  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => applyView(btn.dataset.view));
  });

  // ---------- Board Switcher ----------
  document.querySelectorAll("[data-board]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeBoard = btn.dataset.board;
      document.querySelectorAll("[data-board]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.board === state.activeBoard);
      });
      if (state.activeView === "automations" || state.activeView === "team") {
        applyView("overview");
      }
      saveState();
      renderAll();
      setSidebarOpen(false);
    });
  });

  // ---------- Search & Tag Filters ----------
  const searchInput = document.getElementById("taskSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      renderBoard();
    });
  }

  document.querySelectorAll("#tagFilterPills .dash-filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      activeTagFilter = pill.dataset.tag;
      document.querySelectorAll("#tagFilterPills .dash-filter-pill").forEach((p) => {
        p.classList.toggle("is-active", p === pill);
      });
      renderBoard();
    });
  });

  // ---------- Quick Add per column ----------
  const modalEl = document.getElementById("newTaskModal");
  const modalColSelect = document.getElementById("modalTaskCol");
  const bsModal = modalEl && window.bootstrap ? new window.bootstrap.Modal(modalEl) : null;

  document.querySelectorAll("[data-quick-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (modalColSelect) modalColSelect.value = btn.dataset.quickAdd;
      if (bsModal) bsModal.show();
    });
  });

  // ---------- New Task Form ----------
  const newTaskForm = document.getElementById("newTaskForm");
  if (newTaskForm) {
    newTaskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const titleInput = document.getElementById("modalTaskTitle");
      const title = titleInput ? titleInput.value.trim() : "";
      if (!title) return;

      const col = document.getElementById("modalTaskCol").value;
      const tag = document.getElementById("modalTaskTag").value;
      let assignee = document.getElementById("modalTaskAssignee").value;
      const due = document.getElementById("modalTaskDue").value.trim() || "Sin fecha";

      // Automation: auto assign Backend tasks to Mateo
      const autoAssign = state.automations.find((a) => a.id === "auto-3");
      if (autoAssign && autoAssign.enabled && tag === "Backend") {
        assignee = "MT";
      }

      const task = {
        id: state.nextId++,
        title,
        tag,
        col,
        assignee,
        due
      };

      if (!state.tasksByBoard[state.activeBoard]) {
        state.tasksByBoard[state.activeBoard] = [];
      }
      state.tasksByBoard[state.activeBoard].unshift(task);
      logActivity(assignee, `creó "${title}" en ${COL_LABELS[col]}`);
      saveState();
      renderAll();

      newTaskForm.reset();
      const dueInput = document.getElementById("modalTaskDue");
      if (dueInput) dueInput.value = "14 Ene";
      if (bsModal) bsModal.hide();
    });
  }

  // ---------- Reset Demo ----------
  const resetBtn = document.getElementById("resetBoardBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state = createDefaultState();
      saveState();
      applyView("overview");
      renderAll();
    });
  }

  // ---------- Notifications ----------
  const notifBtn = document.getElementById("notifBtn");
  if (notifBtn) {
    notifBtn.addEventListener("click", () => {
      applyView("overview");
      const feed = document.getElementById("activityFeed");
      if (feed) feed.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  // ---------- Initial Render ----------
  const renderAll = () => {
    renderHeaderAndKPIs();
    renderBoard();
    renderActivity();
    renderAutomations();
  };

  document.querySelectorAll("[data-board]").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.board === state.activeBoard);
  });

  applyView(state.activeView || "overview");
  renderAll();
})();
