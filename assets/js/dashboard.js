(() => {
  "use strict";

  const STORAGE_KEY = "kubo_dashboard_state_v2";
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

  const createDefaultState = () => ({
    activeBoard: "producto",
    activeView: "overview",
    nextId: 30,
    unreadAlerts: true,
    boards: [
      {
        id: "producto",
        name: "Producto Web",
        color: "blue",
        eyebrow: "SPRINT 04 · ACTIVO",
        desc: "Organiza lanzamientos, arrastra tarjetas entre columnas y mantén al equipo alineado."
      },
      {
        id: "movil",
        name: "App Móvil",
        color: "orange",
        eyebrow: "BETA 1.2 · iOS & ANDROID",
        desc: "Seguimiento de gestos táctiles, notificaciones push y rendimiento en dispositivos."
      },
      {
        id: "marketing",
        name: "Marketing Q1",
        color: "emerald",
        eyebrow: "CAMPAÑA · EN CURSO",
        desc: "Planificación de contenidos, lanzamiento en Product Hunt y correos de bienvenida."
      }
    ],
    completedProjects: [
      {
        id: "done-landing",
        name: "Landing Kubo v1",
        color: "emerald",
        desc: "Hero animado, tablero Kanban interactivo y páginas de autenticación.",
        finishedAt: "28 Dic 2026",
        tasksCount: 14
      },
      {
        id: "done-brand",
        name: "Identidad Visual",
        color: "purple",
        desc: "Paleta de colores, logotipo tesseract y sistema de iconos.",
        finishedAt: "18 Dic 2026",
        tasksCount: 9
      }
    ],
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
      if (!parsed || !Array.isArray(parsed.boards) || !parsed.tasksByBoard) {
        return createDefaultState();
      }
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
      // Ignore storage errors
    }
  };

  const logActivity = (user, text) => {
    state.activity.unshift({ user, text, time: "Ahora" });
    state.activity = state.activity.slice(0, 6);
    state.unreadAlerts = true;
  };

  const getTagClass = (label) => {
    const found = TAG_PRESETS.find((t) => t.label === label);
    return found ? found.cls : "";
  };

  const getActiveBoardMeta = () => {
    return state.boards.find((b) => b.id === state.activeBoard) || state.boards[0] || {
      id: "default",
      name: "Sin proyecto",
      color: "blue",
      eyebrow: "VACÍO",
      desc: "Crea un nuevo proyecto para empezar a organizar tus tarjetas."
    };
  };

  const getBoardTasks = () => state.tasksByBoard[state.activeBoard] || [];

  // ---------- Collapsible Sidebar Dropdown Groups ----------
  document.querySelectorAll(".dash-nav-group__toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.closest(".dash-nav-group");
      if (!group) return;
      const collapsed = group.classList.toggle("is-collapsed");
      btn.setAttribute("aria-expanded", String(!collapsed));
    });
  });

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

  // ---------- Floating Notifications Popover ----------
  const notifBtn = document.getElementById("notifBtn");
  const notifPopover = document.getElementById("notifPopover");
  const notifDot = document.getElementById("notifDot");
  const notifClearBtn = document.getElementById("notifClearBtn");

  const setNotifOpen = (open) => {
    if (!notifPopover || !notifBtn) return;
    notifPopover.classList.toggle("is-open", open);
    notifBtn.setAttribute("aria-expanded", String(open));
  };

  if (notifBtn && notifPopover) {
    notifBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !notifPopover.classList.contains("is-open");
      setNotifOpen(willOpen);
      if (willOpen) {
        state.unreadAlerts = false;
        saveState();
        if (notifDot) notifDot.classList.add("d-none");
      }
    });

    notifPopover.addEventListener("click", (e) => e.stopPropagation());
    document.addEventListener("click", () => setNotifOpen(false));
  }

  if (notifClearBtn) {
    notifClearBtn.addEventListener("click", () => {
      state.unreadAlerts = false;
      saveState();
      if (notifDot) notifDot.classList.add("d-none");
      setNotifOpen(false);
    });
  }

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setSidebarOpen(false);
      setNotifOpen(false);
    }
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      const searchEl = document.getElementById("taskSearchInput");
      if (searchEl) {
        e.preventDefault();
        searchEl.focus();
      }
    }
  });

  // ---------- Render Sidebar Board Switcher ----------
  const renderBoardSwitcher = () => {
    const list = document.getElementById("boardSwitcherList");
    if (!list) return;
    list.innerHTML = "";

    state.boards.forEach((b) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `dash-nav-btn ${b.id === state.activeBoard ? "is-active" : ""}`.trim();
      btn.dataset.board = b.id;
      btn.innerHTML = `<span class="dash-nav-btn__left"><span class="dash-board-dot dash-board-dot--${b.color || "blue"}" aria-hidden="true"></span><span class="text-truncate"></span></span>`;
      btn.querySelector(".text-truncate").textContent = b.name;
      btn.addEventListener("click", () => {
        state.activeBoard = b.id;
        if (["automations", "team", "completed", "invite", "profile"].includes(state.activeView)) {
          applyView("overview");
        }
        saveState();
        renderAll();
        setSidebarOpen(false);
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
  };

  // ---------- Render KPIs & Header ----------
  const renderHeaderAndKPIs = () => {
    const meta = getActiveBoardMeta();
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
    const sidebarCompletedCount = document.getElementById("sidebarCompletedCount");
    const autoStatusBadge = document.getElementById("autoStatusBadge");

    if (kpiTotal) kpiTotal.textContent = String(total);
    if (kpiProgress) kpiProgress.textContent = String(progressCount);
    if (kpiDonePct) kpiDonePct.textContent = `${donePct}%`;
    if (kpiDoneBar) kpiDoneBar.style.width = `${donePct}%`;
    if (kpiAutoCount) kpiAutoCount.textContent = String(activeAutos);
    if (sidebarTaskCount) sidebarTaskCount.textContent = String(total);
    if (sidebarAutoCount) sidebarAutoCount.textContent = String(activeAutos);
    if (sidebarCompletedCount) sidebarCompletedCount.textContent = String(state.completedProjects.length);
    if (autoStatusBadge) autoStatusBadge.textContent = `${activeAutos} activas`;

    if (notifDot) notifDot.classList.toggle("d-none", !state.unreadAlerts);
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

        const top = document.createElement("div");
        top.className = "d-flex align-items-center justify-content-between gap-2";

        const tagBtn = document.createElement("button");
        tagBtn.type = "button";
        tagBtn.className = `task-tag ${getTagClass(task.tag)}`.trim();
        tagBtn.title = "Clic para cambiar etiqueta";
        tagBtn.innerHTML = `<i class="bx bx-tag-alt"></i><span></span>`;
        tagBtn.querySelector("span").textContent = task.tag;
        tagBtn.addEventListener("click", () => {
          const idx = TAG_PRESETS.findIndex((p) => p.label === task.tag);
          const next = TAG_PRESETS[(idx + 1) % TAG_PRESETS.length];
          task.tag = next.label;

          const autoDone = state.automations.find((a) => a.id === "auto-1");
          if (autoDone && autoDone.enabled && task.tag === "Listo" && task.col !== "done") {
            task.col = "done";
            logActivity("BOT", `movió "${task.title}" a Completado`);
          }
          saveState();
          renderAll();
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "task-icon-btn task-icon-btn--delete";
        delBtn.title = "Eliminar tarjeta";
        delBtn.setAttribute("aria-label", `Eliminar ${task.title}`);
        delBtn.innerHTML = `<i class="bx bx-trash"></i>`;
        delBtn.addEventListener("click", () => {
          state.tasksByBoard[state.activeBoard] = getBoardTasks().filter((t) => t.id !== task.id);
          logActivity("CX", `eliminó "${task.title}"`);
          saveState();
          renderAll();
        });

        top.appendChild(tagBtn);
        top.appendChild(delBtn);

        const title = document.createElement("p");
        title.className = "dash-task__title";
        title.textContent = task.title;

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
        due.innerHTML = `<i class="bx bx-calendar"></i>`;
        due.appendChild(document.createTextNode(task.due || "Sin fecha"));

        metaLeft.appendChild(avatar);
        metaLeft.appendChild(due);

        const moveBtns = document.createElement("div");
        moveBtns.className = "dash-task__move";

        if (colIndex > 0) {
          const prevBtn = document.createElement("button");
          prevBtn.type = "button";
          prevBtn.className = "task-icon-btn";
          prevBtn.title = `Mover a ${COL_LABELS[COL_ORDER[colIndex - 1]]}`;
          prevBtn.innerHTML = `<i class="bx bx-chevron-left"></i>`;
          prevBtn.addEventListener("click", () => moveTask(task.id, COL_ORDER[colIndex - 1]));
          moveBtns.appendChild(prevBtn);
        }

        if (colIndex < COL_ORDER.length - 1) {
          const nextBtn = document.createElement("button");
          nextBtn.type = "button";
          nextBtn.className = "task-icon-btn";
          nextBtn.title = `Mover a ${COL_LABELS[COL_ORDER[colIndex + 1]]}`;
          nextBtn.innerHTML = `<i class="bx bx-chevron-right"></i>`;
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
    colEl.addEventListener("dragleave", () => colEl.classList.remove("is-drag-over"));
    colEl.addEventListener("drop", (e) => {
      e.preventDefault();
      colEl.classList.remove("is-drag-over");
      const taskId = Number(e.dataTransfer.getData("text/plain"));
      if (taskId) moveTask(taskId, colEl.dataset.col);
    });
  });

  // ---------- Render Activity Feed & Floating Alerts Popover ----------
  const createActivityIcon = (userCode) => {
    const isBot = userCode === "BOT";
    const userObj = ASSIGNEES[userCode] || ASSIGNEES.CX;
    const badge = document.createElement("span");
    badge.className = `dash-avatar dash-avatar--sm ${isBot ? "dash-avatar--purple" : userObj.cls}`;
    if (isBot) {
      badge.innerHTML = `<i class="bx bx-bolt-circle" style="font-size: 0.9rem;"></i>`;
    } else {
      badge.textContent = userCode;
    }
    return { badge, label: isBot ? "Kubo Bot" : userObj.name };
  };

  const renderActivity = () => {
    const feed = document.getElementById("activityFeed");
    const notifList = document.getElementById("notifList");

    if (feed) {
      feed.innerHTML = "";
      state.activity.forEach((item) => {
        const li = document.createElement("li");
        li.className = "dash-activity-item";
        const { badge, label } = createActivityIcon(item.user);
        const body = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = label;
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
    }

    if (notifList) {
      notifList.innerHTML = "";
      state.activity.forEach((item) => {
        const li = document.createElement("li");
        li.className = "dash-notif-item";
        const { badge, label } = createActivityIcon(item.user);
        const body = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = label;
        body.appendChild(strong);
        body.appendChild(document.createTextNode(` ${item.text}`));
        const time = document.createElement("span");
        time.className = "dash-activity-time";
        time.textContent = item.time;
        body.appendChild(time);
        li.appendChild(badge);
        li.appendChild(body);
        notifList.appendChild(li);
      });
    }
  };

  // ---------- Render Completed Projects ----------
  const renderCompletedProjects = () => {
    const grid = document.getElementById("completedProjectsGrid");
    if (!grid) return;
    grid.innerHTML = "";

    if (state.completedProjects.length === 0) {
      grid.innerHTML = `<div class="col-12"><div class="small text-muted fst-italic py-4 text-center">Aún no hay proyectos terminados.</div></div>`;
      return;
    }

    state.completedProjects.forEach((proj) => {
      const col = document.createElement("div");
      col.className = "col-12 col-md-6 col-xl-4";
      const card = document.createElement("div");
      card.className = "project-card h-100";

      const head = document.createElement("div");
      head.className = "d-flex align-items-center justify-content-between gap-2 mb-2";
      head.innerHTML = `<span class="d-inline-flex align-items-center gap-2"><span class="dash-board-dot dash-board-dot--${proj.color || "emerald"}"></span><strong class="small"></strong></span><span class="task-tag task-tag--lime"><i class="bx bx-check-circle"></i> Terminado</span>`;
      head.querySelector("strong").textContent = proj.name;

      const desc = document.createElement("p");
      desc.className = "small text-muted mb-3 flex-grow-1";
      desc.textContent = proj.desc || "Proyecto completado y archivado.";

      const foot = document.createElement("div");
      foot.className = "d-flex align-items-center justify-content-between pt-2 border-top";

      const meta = document.createElement("span");
      meta.className = "dash-task__date";
      meta.innerHTML = `<i class="bx bx-calendar-check"></i> ${proj.finishedAt} · ${proj.tasksCount} tar.`;

      const restoreBtn = document.createElement("button");
      restoreBtn.type = "button";
      restoreBtn.className = "btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1";
      restoreBtn.style.fontSize = "0.7rem";
      restoreBtn.innerHTML = `<i class="bx bx-revision"></i> Reactivar`;
      restoreBtn.addEventListener("click", () => {
        state.completedProjects = state.completedProjects.filter((p) => p.id !== proj.id);
        state.boards.push({
          id: proj.id,
          name: proj.name,
          color: proj.color || "blue",
          eyebrow: "REACTIVADO · ACTIVO",
          desc: proj.desc || "Proyecto reactivado desde terminados."
        });
        if (!state.tasksByBoard[proj.id]) state.tasksByBoard[proj.id] = [];
        state.activeBoard = proj.id;
        logActivity("CX", `reactivó el proyecto "${proj.name}"`);
        saveState();
        applyView("overview");
        renderAll();
      });

      foot.appendChild(meta);
      foot.appendChild(restoreBtn);
      card.appendChild(head);
      card.appendChild(desc);
      card.appendChild(foot);
      col.appendChild(card);
      grid.appendChild(col);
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
      icon.innerHTML = `<i class="bx bx-bolt-circle"></i>`;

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
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = rule.enabled;
      input.addEventListener("change", () => {
        rule.enabled = input.checked;
        row.classList.toggle("is-active", rule.enabled);
        logActivity("BOT", `${rule.enabled ? "activó" : "pausó"} "${rule.title}"`);
        saveState();
        renderHeaderAndKPIs();
        renderActivity();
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
    const secCompleted = document.getElementById("sectionCompleted");
    const secAuto = document.getElementById("sectionAutomations");
    const secTeam = document.getElementById("sectionTeam");
    const secInvite = document.getElementById("sectionInvite");
    const secProfile = document.getElementById("sectionProfile");
    const completeBtn = document.getElementById("completeProjectBtn");
    const shareBtn = document.getElementById("shareProjectBtn");

    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === view);
    });

    const isProjectView = view === "overview" || view === "board";
    if (secKpis) secKpis.classList.toggle("d-none", !isProjectView);
    if (secBoard) secBoard.classList.toggle("d-none", !isProjectView);
    if (secInsights) secInsights.classList.toggle("d-none", view !== "overview");
    if (secCompleted) secCompleted.classList.toggle("d-none", view !== "completed");
    if (secAuto) secAuto.classList.toggle("d-none", view !== "automations");
    if (secTeam) secTeam.classList.toggle("d-none", view !== "team");
    if (secInvite) secInvite.classList.toggle("d-none", view !== "invite");
    if (secProfile) secProfile.classList.toggle("d-none", view !== "profile");
    if (completeBtn) completeBtn.classList.toggle("d-none", !isProjectView);
    if (shareBtn) shareBtn.classList.toggle("d-none", !isProjectView);

    saveState();
    setSidebarOpen(false);
  };

  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => applyView(btn.dataset.view));
  });

  const goToInviteBtn = document.getElementById("goToInviteBtn");
  if (goToInviteBtn) {
    goToInviteBtn.addEventListener("click", () => applyView("invite"));
  }

  // ---------- Share Project ----------
  const shareProjectBtn = document.getElementById("shareProjectBtn");
  if (shareProjectBtn) {
    shareProjectBtn.addEventListener("click", () => {
      const url = `${window.location.origin}${window.location.pathname}?board=${encodeURIComponent(state.activeBoard || "")}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      const label = shareProjectBtn.querySelector("span");
      if (label) {
        const prev = label.textContent;
        label.textContent = "Copiado";
        setTimeout(() => {
          label.textContent = prev;
        }, 1600);
      }
    });
  }

  // ---------- Mark Project as Completed ----------
  const completeProjectBtn = document.getElementById("completeProjectBtn");
  if (completeProjectBtn) {
    completeProjectBtn.addEventListener("click", () => {
      if (state.boards.length <= 1) return;
      const current = getActiveBoardMeta();
      const tasksCount = getBoardTasks().length;
      state.completedProjects.unshift({
        id: current.id,
        name: current.name,
        color: current.color,
        desc: current.desc,
        finishedAt: "Hoy",
        tasksCount
      });
      state.boards = state.boards.filter((b) => b.id !== current.id);
      state.activeBoard = state.boards[0].id;
      logActivity("CX", `marcó "${current.name}" como proyecto terminado`);
      saveState();
      applyView("completed");
      renderAll();
    });
  }

  // ---------- New Project Form ----------
  const newProjModalEl = document.getElementById("newProjectModal");
  const bsNewProjModal = newProjModalEl && window.bootstrap ? new window.bootstrap.Modal(newProjModalEl) : null;
  const newProjectForm = document.getElementById("newProjectForm");
  if (newProjectForm) {
    newProjectForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("newProjName").value.trim();
      if (!name) return;
      const desc = document.getElementById("newProjDesc").value.trim() || "Nuevo tablero de trabajo en Kubo.";
      const color = document.getElementById("newProjColor").value || "blue";
      const id = `proj-${Date.now()}`;

      state.boards.push({
        id,
        name,
        color,
        eyebrow: "PROYECTO · NUEVO",
        desc
      });
      state.tasksByBoard[id] = [];
      state.activeBoard = id;
      logActivity("CX", `creó el proyecto "${name}"`);
      saveState();
      applyView("overview");
      renderAll();

      newProjectForm.reset();
      if (bsNewProjModal) bsNewProjModal.hide();
    });
  }

  // ---------- Invite Member Form ----------
  const inviteForm = document.getElementById("inviteMemberForm");
  const inviteFeedback = document.getElementById("inviteFeedback");
  const showInviteMsg = (msg) => {
    if (!inviteFeedback) return;
    inviteFeedback.textContent = msg;
    inviteFeedback.classList.remove("d-none");
  };

  if (inviteForm) {
    inviteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("inviteEmail").value.trim();
      const role = document.getElementById("inviteRole").value;
      if (!email) return;
      logActivity("CX", `invitó a ${email} como ${role}`);
      saveState();
      renderActivity();
      showInviteMsg(`Invitación enviada a ${email} con rol ${role}.`);
      inviteForm.reset();
    });
  }

  const copyInviteBtn = document.getElementById("copyInviteLinkBtn");
  if (copyInviteBtn) {
    copyInviteBtn.addEventListener("click", () => {
      const link = `${window.location.origin}/register.html?invite=kubo`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).catch(() => {});
      }
      showInviteMsg("Enlace de invitación copiado al portapapeles.");
    });
  }

  // ---------- Modal Tag Chips ----------
  const modalTagInput = document.getElementById("modalTaskTag");
  document.querySelectorAll("#modalTagChips .modal-tag-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll("#modalTagChips .modal-tag-chip").forEach((c) => c.classList.remove("is-selected"));
      chip.classList.add("is-selected");
      if (modalTagInput) modalTagInput.value = chip.dataset.modalTag;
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
      const tag = modalTagInput ? modalTagInput.value : "Producto";
      let assignee = document.getElementById("modalTaskAssignee").value;
      const due = document.getElementById("modalTaskDue").value.trim() || "Sin fecha";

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

      if (!state.tasksByBoard[state.activeBoard]) state.tasksByBoard[state.activeBoard] = [];
      state.tasksByBoard[state.activeBoard].unshift(task);
      logActivity(assignee, `creó "${title}" en ${COL_LABELS[col]}`);
      saveState();
      renderAll();

      newTaskForm.reset();
      if (modalTagInput) modalTagInput.value = "Producto";
      document.querySelectorAll("#modalTagChips .modal-tag-chip").forEach((c) => {
        c.classList.toggle("is-selected", c.dataset.modalTag === "Producto");
      });
      const dueInput = document.getElementById("modalTaskDue");
      if (dueInput) dueInput.value = "14 Ene";
      if (bsModal) bsModal.hide();
    });
  }

  // ---------- Profile Configuration ----------
  const defaultProfile = {
    name: "Cristian",
    initials: "CX",
    email: "cristian@kubo.app",
    role: "Admin · Product Owner",
    bio: ""
  };

  const renderProfile = () => {
    const profile = state.profile || defaultProfile;
    const sidebarAvatar = document.getElementById("sidebarUserAvatar");
    const sidebarName = document.getElementById("sidebarUserName");
    const sidebarEmail = document.getElementById("sidebarUserEmail");
    const previewAvatar = document.getElementById("profileAvatarPreview");
    const previewName = document.getElementById("profilePreviewName");
    const previewRole = document.getElementById("profilePreviewRole");

    if (sidebarAvatar) sidebarAvatar.textContent = profile.initials || "CX";
    if (sidebarName) sidebarName.textContent = profile.name || "Cristian";
    if (sidebarEmail) sidebarEmail.textContent = profile.email || "cristian@kubo.app";
    if (previewAvatar) previewAvatar.textContent = profile.initials || "CX";
    if (previewName) previewName.textContent = profile.name || "Cristian";
    if (previewRole) previewRole.textContent = profile.role || "Miembro";

    const nameInput = document.getElementById("profileName");
    const initialsInput = document.getElementById("profileInitials");
    const emailInput = document.getElementById("profileEmail");
    const roleInput = document.getElementById("profileRole");
    const bioInput = document.getElementById("profileBio");

    if (nameInput && document.activeElement !== nameInput) nameInput.value = profile.name || "";
    if (initialsInput && document.activeElement !== initialsInput) initialsInput.value = profile.initials || "";
    if (emailInput && document.activeElement !== emailInput) emailInput.value = profile.email || "";
    if (roleInput && document.activeElement !== roleInput) roleInput.value = profile.role || "";
    if (bioInput && document.activeElement !== bioInput) bioInput.value = profile.bio || "";
  };

  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("profileName")?.value.trim() || "Cristian";
      const initials = (document.getElementById("profileInitials")?.value.trim() || name.slice(0, 2)).toUpperCase().slice(0, 2);
      const email = document.getElementById("profileEmail")?.value.trim() || "cristian@kubo.app";
      const role = document.getElementById("profileRole")?.value.trim() || "Admin · Product Owner";
      const bio = document.getElementById("profileBio")?.value.trim() || "";

      state.profile = { name, initials, email, role, bio };
      saveState();
      renderProfile();

      const feedback = document.getElementById("profileFeedback");
      if (feedback) {
        feedback.textContent = "Perfil actualizado correctamente.";
        feedback.className = "auth-feedback auth-feedback--success";
      }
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

  // ---------- Initial Render ----------
  const renderAll = () => {
    renderBoardSwitcher();
    renderHeaderAndKPIs();
    renderBoard();
    renderActivity();
    renderCompletedProjects();
    renderAutomations();
    renderProfile();
  };

  applyView(state.activeView || "overview");
  renderAll();
})();
