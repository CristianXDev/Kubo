(() => {
  "use strict";

  // ---------- Header scroll elevation ----------
  const header = document.querySelector(".kubo-header");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 18);
  };
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  // ---------- Floating Mobile Navigation Drawer (scroll stays enabled!) ----------
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNavFloat = document.getElementById("mobileNavFloat");
  const mobileNavEsc = document.getElementById("mobileNavEsc");
  const mobileNavLinks = document.querySelectorAll(".mobile-nav-item, .mobile-nav-cta");

  const setMobileMenuOpen = (open) => {
    if (!mobileMenuBtn || !mobileNavFloat) return;
    mobileMenuBtn.classList.toggle("is-open", open);
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    mobileMenuBtn.setAttribute("aria-label", open ? "Cerrar menú de navegación" : "Abrir menú de navegación");
    mobileNavFloat.classList.toggle("is-open", open);
    mobileNavFloat.setAttribute("aria-hidden", String(!open));
  };

  if (mobileMenuBtn && mobileNavFloat) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = mobileNavFloat.classList.contains("is-open");
      setMobileMenuOpen(!isOpen);
    });
  }

  if (mobileNavEsc) {
    mobileNavEsc.addEventListener("click", () => setMobileMenuOpen(false));
  }

  mobileNavLinks.forEach((link) => {
    link.addEventListener("click", () => setMobileMenuOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobileNavFloat && mobileNavFloat.classList.contains("is-open")) {
      setMobileMenuOpen(false);
    }
  });

  // ---------- Hero Variant Switcher (Auto-rotating + clickable) ----------
  const variants = [
    "avanzan solos.",
    "se entregan hoy.",
    "unen al equipo."
  ];
  let variantIdx = 0;
  let autoRotateTimer = null;
  const variantBtn = document.getElementById("variantToggleBtn");
  const variantText = document.getElementById("heroVariantText");
  const variantCounter = document.getElementById("variantCounter");
  const variantBox = document.getElementById("heroVariantBox");

  const cycleVariant = () => {
    if (!variantText || !variantCounter) return;
    variantIdx = (variantIdx + 1) % variants.length;

    const prevWidth = variantBox ? variantBox.getBoundingClientRect().width : null;
    if (variantBox && prevWidth) {
      variantBox.style.width = `${prevWidth}px`;
    }

    variantText.classList.add("is-switching");
    window.setTimeout(() => {
      variantText.textContent = variants[variantIdx];
      variantCounter.textContent = `${variantIdx + 1} / ${variants.length}`;

      if (variantBox) {
        variantBox.style.width = "auto";
        const nextWidth = variantBox.getBoundingClientRect().width;
        if (prevWidth) {
          variantBox.style.width = `${prevWidth}px`;
          void variantBox.offsetWidth;
          variantBox.style.width = `${nextWidth}px`;
          window.setTimeout(() => {
            variantBox.style.width = "";
          }, 480);
        }
      }

      window.requestAnimationFrame(() => {
        variantText.classList.remove("is-switching");
      });
    }, 300);
  };

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const startAutoRotate = () => {
    if (!variantText) return;
    stopAutoRotate();
    autoRotateTimer = window.setInterval(cycleVariant, 2800);
  };

  const stopAutoRotate = () => {
    if (autoRotateTimer) {
      window.clearInterval(autoRotateTimer);
      autoRotateTimer = null;
    }
  };

  startAutoRotate();

  if (variantBtn) {
    variantBtn.addEventListener("click", () => {
      cycleVariant();
      startAutoRotate();
    });
  }

  if (variantBox) {
    variantBox.addEventListener("mouseenter", stopAutoRotate);
    variantBox.addEventListener("mouseleave", startAutoRotate);
  }

  // ---------- Subtle mouse parallax for floating cards ----------
  const floatCards = document.querySelectorAll(".float-card[data-depth]");
  if (!prefersReduced && floatCards.length > 0 && window.innerWidth >= 992) {
    document.addEventListener("mousemove", (e) => {
      const cx = e.clientX / window.innerWidth - 0.5;
      const cy = e.clientY / window.innerHeight - 0.5;
      floatCards.forEach((card) => {
        const depth = parseFloat(card.dataset.depth || "0.03");
        const tx = -cx * depth * 520;
        const ty = -cy * depth * 320;
        card.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
      });
    }, { passive: true });
  }

  // ---------- Interactive Kanban Board (Limit + Full Inline Management) ----------
  const MAX_TASKS = 9;
  const colOrder = ["backlog", "progress", "done"];
  const tagPresets = [
    { label: "Producto", cls: "task-tag--purple" },
    { label: "UI/UX", cls: "task-tag--blue" },
    { label: "Urgente", cls: "task-tag--orange" },
    { label: "Backend", cls: "" },
    { label: "Listo", cls: "task-tag--lime" }
  ];

  let tasks = [
    { id: 1, title: "Definir arquitectura del tablero", tag: "Producto", tagClass: "task-tag--purple", col: "backlog" },
    { id: 2, title: "Importar tareas desde Trello", tag: "Urgente", tagClass: "task-tag--orange", col: "backlog" },
    { id: 3, title: "Diseñar vista de sprints móvil", tag: "UI/UX", tagClass: "task-tag--blue", col: "progress" },
    { id: 4, title: "Activar notificaciones en vivo", tag: "Backend", tagClass: "", col: "progress" },
    { id: 5, title: "Publicar landing en GitHub Pages", tag: "Listo", tagClass: "task-tag--lime", col: "done" }
  ];
  let nextTaskId = 6;
  let editingTaskId = null;

  const capacityBadge = document.getElementById("boardCapacityBadge");
  const capacityText = document.getElementById("boardCapacityText");
  const limitMsg = document.getElementById("boardLimitMsg");
  const addTaskBtn = document.getElementById("addTaskBtn");
  const newTaskInput = document.getElementById("newTaskInput");

  const updateCapacityUI = () => {
    const isFull = tasks.length >= MAX_TASKS;
    if (capacityText) capacityText.textContent = `${tasks.length} / ${MAX_TASKS} tarjetas`;
    if (capacityBadge) capacityBadge.classList.toggle("is-full", isFull);
    if (limitMsg) limitMsg.classList.toggle("d-none", !isFull);
    if (addTaskBtn) addTaskBtn.disabled = isFull;
    if (newTaskInput) newTaskInput.disabled = isFull;
  };

  const renderBoard = () => {
    updateCapacityUI();

    colOrder.forEach((colKey) => {
      const listEl = document.querySelector(`[data-list="${colKey}"]`);
      const countEl = document.querySelector(`[data-count-for="${colKey}"]`);
      if (!listEl) return;

      const colTasks = tasks.filter((t) => t.col === colKey);
      if (countEl) countEl.textContent = String(colTasks.length);

      listEl.innerHTML = "";
      if (colTasks.length === 0) {
        const empty = document.createElement("div");
        empty.className = "small text-muted fst-italic py-4 text-center";
        empty.textContent = "Sin tarjetas en esta columna";
        listEl.appendChild(empty);
        return;
      }

      colTasks.forEach((task) => {
        const card = document.createElement("div");
        card.className = "task-card";
        card.draggable = editingTaskId !== task.id;
        card.dataset.taskId = String(task.id);

        card.addEventListener("dragstart", (e) => {
          card.classList.add("is-dragging");
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", String(task.id));
        });

        card.addEventListener("dragend", () => {
          card.classList.remove("is-dragging");
          document.querySelectorAll(".kanban-col.is-drag-over").forEach((col) => {
            col.classList.remove("is-drag-over");
          });
        });

        // Header row: clickable tag + inline edit / delete buttons
        const topRow = document.createElement("div");
        topRow.className = "d-flex align-items-center justify-content-between gap-2";

        const tagBtn = document.createElement("button");
        tagBtn.type = "button";
        tagBtn.className = `task-tag ${task.tagClass}`.trim();
        tagBtn.title = "Clic para cambiar etiqueta";
        tagBtn.innerHTML = `<i class="bx bx-tag-alt"></i><span></span>`;
        tagBtn.querySelector("span").textContent = task.tag;
        tagBtn.addEventListener("click", () => {
          const curIdx = tagPresets.findIndex((p) => p.label === task.tag);
          const next = tagPresets[(curIdx + 1) % tagPresets.length];
          task.tag = next.label;
          task.tagClass = next.cls;
          renderBoard();
        });

        const toolBtns = document.createElement("div");
        toolBtns.className = "d-inline-flex align-items-center gap-1";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "task-icon-btn";
        editBtn.title = "Editar título";
        editBtn.setAttribute("aria-label", `Editar ${task.title}`);
        editBtn.innerHTML = `<i class="bx bx-edit-alt"></i>`;
        editBtn.addEventListener("click", () => {
          editingTaskId = editingTaskId === task.id ? null : task.id;
          renderBoard();
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "task-icon-btn task-icon-btn--delete";
        delBtn.title = "Eliminar tarjeta";
        delBtn.setAttribute("aria-label", `Eliminar ${task.title}`);
        delBtn.innerHTML = `<i class="bx bx-trash"></i>`;
        delBtn.addEventListener("click", () => {
          tasks = tasks.filter((t) => t.id !== task.id);
          if (editingTaskId === task.id) editingTaskId = null;
          renderBoard();
        });

        toolBtns.appendChild(editBtn);
        toolBtns.appendChild(delBtn);
        topRow.appendChild(tagBtn);
        topRow.appendChild(toolBtns);
        card.appendChild(topRow);

        // Title or inline edit input
        if (editingTaskId === task.id) {
          const editInput = document.createElement("input");
          editInput.type = "text";
          editInput.className = "task-edit-input";
          editInput.value = task.title;
          editInput.maxLength = 48;

          const commitEdit = () => {
            const val = editInput.value.trim();
            if (val) task.title = val;
            editingTaskId = null;
            renderBoard();
          };

          editInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commitEdit();
            } else if (e.key === "Escape") {
              editingTaskId = null;
              renderBoard();
            }
          });
          editInput.addEventListener("blur", commitEdit);
          card.appendChild(editInput);
          window.setTimeout(() => {
            editInput.focus();
            editInput.select();
          }, 0);
        } else {
          const title = document.createElement("div");
          title.className = "task-title";
          title.textContent = task.title;
          card.appendChild(title);
        }

        // Move controls
        const actions = document.createElement("div");
        actions.className = "d-flex justify-content-between align-items-center gap-2";

        const colIdx = colOrder.indexOf(colKey);

        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "task-move-btn";
        prevBtn.innerHTML = `<i class="bx bx-left-arrow-alt"></i>`;
        prevBtn.setAttribute("aria-label", `Mover ${task.title} a la columna anterior`);
        prevBtn.disabled = colIdx === 0;
        prevBtn.style.opacity = colIdx === 0 ? "0.35" : "1";
        prevBtn.addEventListener("click", () => {
          if (colIdx > 0) {
            task.col = colOrder[colIdx - 1];
            renderBoard();
          }
        });

        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "task-move-btn";
        nextBtn.innerHTML = `<span>Mover</span><i class="bx bx-right-arrow-alt"></i>`;
        nextBtn.setAttribute("aria-label", `Mover ${task.title} a la siguiente columna`);
        nextBtn.disabled = colIdx === colOrder.length - 1;
        nextBtn.style.opacity = colIdx === colOrder.length - 1 ? "0.35" : "1";
        nextBtn.addEventListener("click", () => {
          if (colIdx < colOrder.length - 1) {
            task.col = colOrder[colIdx + 1];
            if (task.col === "done") {
              task.tag = "Listo";
              task.tagClass = "task-tag--lime";
            }
            renderBoard();
          }
        });

        actions.appendChild(prevBtn);
        actions.appendChild(nextBtn);
        card.appendChild(actions);
        listEl.appendChild(card);
      });
    });
  };

  renderBoard();

  const addTaskForm = document.getElementById("addTaskForm");
  if (addTaskForm && newTaskInput) {
    addTaskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (tasks.length >= MAX_TASKS) {
        updateCapacityUI();
        return;
      }
      const value = newTaskInput.value.trim();
      if (!value) return;
      tasks.unshift({
        id: nextTaskId++,
        title: value,
        tag: "Nueva",
        tagClass: "task-tag--blue",
        col: "backlog"
      });
      newTaskInput.value = "";
      renderBoard();
    });
  }

  // ---------- Drag & Drop between Kanban columns ----------
  document.querySelectorAll(".kanban-col[data-col]").forEach((colEl) => {
    colEl.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      colEl.classList.add("is-drag-over");
    });

    colEl.addEventListener("dragleave", (e) => {
      if (!colEl.contains(e.relatedTarget)) {
        colEl.classList.remove("is-drag-over");
      }
    });

    colEl.addEventListener("drop", (e) => {
      e.preventDefault();
      colEl.classList.remove("is-drag-over");
      const taskId = Number(e.dataTransfer.getData("text/plain"));
      const targetCol = colEl.dataset.col;
      const task = tasks.find((t) => t.id === taskId);
      if (task && targetCol && task.col !== targetCol) {
        task.col = targetCol;
        if (targetCol === "done") {
          task.tag = "Listo";
          task.tagClass = "task-tag--lime";
        }
        renderBoard();
      }
    });
  });

  // ---------- Interactive Process Cards ----------
  const processCards = document.querySelectorAll(".process-card");
  const setActiveStep = (targetCard) => {
    processCards.forEach((card) => {
      const isActive = card === targetCard;
      card.classList.toggle("is-active", isActive);
      card.setAttribute("aria-pressed", String(isActive));
    });
  };

  processCards.forEach((card) => {
    card.addEventListener("click", () => setActiveStep(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setActiveStep(card);
      }
    });
  });

  // ---------- Copy Link Button in Footer Share Card ----------
  const copyLinkBtn = document.getElementById("copyLinkBtn");
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        // Fallback silently
      }
      const label = copyLinkBtn.querySelector("span");
      if (!label) return;
      const prev = label.textContent;
      label.textContent = "¡Copiado!";
      window.setTimeout(() => {
        label.textContent = prev;
      }, 2000);
    });
  }

  // ---------- Invite Form ----------
  const inviteForm = document.getElementById("inviteForm");
  const inviteEmail = document.getElementById("inviteEmail");
  const inviteFeedback = document.getElementById("inviteFeedback");
  const accessList = document.getElementById("accessList");

  const showInviteFeedback = (msg, isError = false) => {
    if (!inviteFeedback) return;
    inviteFeedback.textContent = msg;
    inviteFeedback.classList.remove("d-none");
    inviteFeedback.classList.toggle("is-error", isError);
  };

  if (inviteForm && inviteEmail && accessList) {
    inviteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = inviteEmail.value.trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showInviteFeedback("Introduce un correo electrónico válido.", true);
        return;
      }

      const initial = email.charAt(0).toUpperCase();
      const namePart = email.split("@")[0].replace(/[._-]+/g, " ");
      const displayName = namePart.charAt(0).toUpperCase() + namePart.slice(1);

      const row = document.createElement("div");
      row.className = "access-row d-flex align-items-center justify-content-between gap-2";

      const left = document.createElement("div");
      left.className = "d-flex align-items-center gap-3 flex-grow-1 min-w-0 overflow-hidden";

      const avatar = document.createElement("span");
      avatar.className = "avatar-circle avatar-circle--blue";
      avatar.textContent = initial;

      const info = document.createElement("div");
      info.className = "min-w-0 overflow-hidden";

      const nameEl = document.createElement("div");
      nameEl.className = "access-name";
      nameEl.textContent = displayName;

      const emailEl = document.createElement("div");
      emailEl.className = "access-email text-truncate";
      emailEl.textContent = email;

      info.appendChild(nameEl);
      info.appendChild(emailEl);
      left.appendChild(avatar);
      left.appendChild(info);

      const status = document.createElement("span");
      status.className = "access-status access-status--lime flex-shrink-0";
      status.textContent = "invitación enviada";

      row.appendChild(left);
      row.appendChild(status);
      accessList.appendChild(row);

      inviteEmail.value = "";
      showInviteFeedback(`¡Invitación enviada a ${email}!`);
    });
  }

  // ---------- Demo Modal Form ----------
  const demoForm = document.getElementById("demoForm");
  const demoSuccess = document.getElementById("demoSuccess");
  if (demoForm && demoSuccess) {
    demoForm.addEventListener("submit", (e) => {
      e.preventDefault();
      demoSuccess.classList.remove("d-none");
      demoForm.reset();
    });
  }
})();
