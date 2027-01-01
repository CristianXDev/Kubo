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

  // ---------- Hero Variant Switcher (Figma selection box) ----------
  const variants = [
    "avanzan solos.",
    "se entregan hoy.",
    "unen al equipo."
  ];
  let variantIdx = 0;
  const variantBtn = document.getElementById("variantToggleBtn");
  const variantText = document.getElementById("heroVariantText");
  const variantCounter = document.getElementById("variantCounter");

  const cycleVariant = () => {
    if (!variantText || !variantCounter) return;
    variantIdx = (variantIdx + 1) % variants.length;
    variantText.classList.add("is-switching");
    window.setTimeout(() => {
      variantText.textContent = variants[variantIdx];
      variantCounter.textContent = `${variantIdx + 1} / ${variants.length}`;
      variantText.classList.remove("is-switching");
    }, 180);
  };

  if (variantBtn) {
    variantBtn.addEventListener("click", cycleVariant);
  }

  // ---------- Subtle mouse parallax for floating cards ----------
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const floatCards = document.querySelectorAll(".float-card[data-depth]");
  if (!prefersReduced && floatCards.length > 0 && window.innerWidth >= 992) {
    document.addEventListener("mousemove", (e) => {
      const cx = e.clientX / window.innerWidth - 0.5;
      const cy = e.clientY / window.innerHeight - 0.5;
      floatCards.forEach((card) => {
        const depth = parseFloat(card.dataset.depth || "0.03");
        const tx = -cx * depth * 680;
        const ty = -cy * depth * 420;
        card.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
      });
    }, { passive: true });
  }

  // ---------- Interactive Mini-Kanban Board ----------
  const colOrder = ["backlog", "progress", "done"];
  let tasks = [
    { id: 1, title: "Definir arquitectura del tablero", tag: "Producto", tagClass: "task-tag--blue", col: "backlog" },
    { id: 2, title: "Importar tareas desde Trello", tag: "Migración", tagClass: "task-tag--orange", col: "backlog" },
    { id: 3, title: "Diseñar vista de sprints móvil", tag: "UI/UX", tagClass: "task-tag--blue", col: "progress" },
    { id: 4, title: "Activar notificaciones en vivo", tag: "Backend", tagClass: "", col: "progress" },
    { id: 5, title: "Publicar landing en GitHub Pages", tag: "Listo", tagClass: "task-tag--lime", col: "done" }
  ];
  let nextTaskId = 6;

  const renderBoard = () => {
    colOrder.forEach((colKey) => {
      const listEl = document.querySelector(`[data-list="${colKey}"]`);
      const countEl = document.querySelector(`[data-count-for="${colKey}"]`);
      if (!listEl) return;

      const colTasks = tasks.filter((t) => t.col === colKey);
      if (countEl) countEl.textContent = String(colTasks.length);

      listEl.innerHTML = "";
      if (colTasks.length === 0) {
        const empty = document.createElement("div");
        empty.className = "small text-muted fst-italic py-3 text-center";
        empty.textContent = "Sin tarjetas aquí";
        listEl.appendChild(empty);
        return;
      }

      colTasks.forEach((task) => {
        const card = document.createElement("div");
        card.className = "task-card";

        const tag = document.createElement("span");
        tag.className = `task-tag ${task.tagClass}`.trim();
        tag.textContent = task.tag;

        const title = document.createElement("div");
        title.className = "task-title";
        title.textContent = task.title;

        const actions = document.createElement("div");
        actions.className = "d-flex justify-content-between align-items-center gap-2";

        const colIdx = colOrder.indexOf(colKey);

        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "task-move-btn";
        prevBtn.textContent = "←";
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
        nextBtn.textContent = "Mover →";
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
        card.appendChild(tag);
        card.appendChild(title);
        card.appendChild(actions);
        listEl.appendChild(card);
      });
    });
  };

  renderBoard();

  const addTaskForm = document.getElementById("addTaskForm");
  const newTaskInput = document.getElementById("newTaskInput");
  if (addTaskForm && newTaskInput) {
    addTaskForm.addEventListener("submit", (e) => {
      e.preventDefault();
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

  // ---------- Interactive Process Cards (move "Estás aquí" selection) ----------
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
        // Fallback silently for restricted contexts
      }
      const prev = copyLinkBtn.textContent;
      copyLinkBtn.textContent = "¡Enlace copiado!";
      window.setTimeout(() => {
        copyLinkBtn.textContent = prev;
      }, 2000);
    });
  }

  // ---------- Invite Form (adds collaborator to access list) ----------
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
