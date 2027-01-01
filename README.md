# Kubo

Plataforma web de gestión de proyectos y tableros Kanban tipo Trello, con landing page interactiva, flujo completo de autenticación y panel de control responsive para organizar tareas, automatizaciones y equipo desde el navegador.

![Vista previa de Kubo](https://github.com/user-attachments/assets/118a49ef-da2b-42b7-83ad-e6b7c0b203a3)

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/es/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)](https://developer.mozilla.org/es/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/es/docs/Web/JavaScript)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.3-7952B3?style=flat-square&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![Boxicons](https://img.shields.io/badge/Boxicons-2.1.4-3B5BFF?style=flat-square)](https://boxicons.com/)
[![License](https://img.shields.io/badge/License-MIT-111827?style=flat-square)](LICENSE)

---

## ¿Qué hace?

Kubo separa la presentación del producto del espacio de trabajo interactivo:

- **Landing page (`index.html`)**: Hero estilo lienzo de diseño con fondo de cuadrícula de puntos, tarjetas flotantes con parallax suave, titular con rotación automática suavizada y animación del marco de selección.
- **Tablero Kanban demo**: Prueba arrastrar tarjetas entre *Por hacer*, *En progreso* y *Hecho*, editar títulos en línea, cambiar etiquetas y añadir nuevas tareas directamente desde la landing.
- **Flujo de autenticación**: Pantallas enlazadas para iniciar sesión (`login.html`), crear cuenta (`register.html`), recuperar contraseña (`forgot.html`) y restablecer contraseña (`new-password.html`), con fondo animado sutil.
- **Panel de control responsive (`dashboard.html`)**: Sidebar desplegable con grupos colapsables (`Espacio`, `Proyectos`, `Equipo`), gestión de múltiples tableros, creación de proyectos, sección de *Proyectos terminados*, tablero Kanban de 4 columnas con drag-and-drop y flechas rápidas para móvil, buscador con atajo `/`, filtros por etiqueta, métricas KPI, gráfico semanal, actividad reciente, alertas en popover flotante, reglas de automatización con interruptores reales e invitación de miembros.
- **Persistencia local**: Los cambios en tableros, tareas, proyectos terminados, automatizaciones y actividad se guardan automáticamente en `localStorage` (con botón para restaurar el estado de demostración).

## Requisitos y stack

| Capa | Herramienta | Uso práctico |
| :--- | :--- | :--- |
| Estructura | HTML5 semántico | Landing, páginas de autenticación y dashboard responsive |
| Estilos | CSS3 + Bootstrap 5.3.3 | Sistema de diseño propio (`styles.css`, `dashboard.css`), grid responsive, modales y animaciones |
| Interactividad | JavaScript Vanilla (ES6+) | Kanban con drag-and-drop, rotación suave del hero, filtros, búsqueda en vivo y gestión de proyectos |
| Iconografía | Boxicons 2.1.4 + SVG inline | Iconos consistentes en navbar, columnas Kanban, sidebar y alertas |
| Tipografía | Google Fonts (`Inter` y `JetBrains Mono`) | Jerarquía visual limpia para interfaz, títulos y etiquetas técnicas |
| Persistencia | Web Storage API (`localStorage`) | Guardado automático del estado del panel en el navegador |

## Instalación local

Al ser un proyecto frontend estático, no requiere backend ni paso de compilación:

```bash
git clone https://github.com/CristianXDev/Kubo.git
cd Kubo
```

Puedes abrir `index.html` directamente en tu navegador o levantar un servidor local estático:

```bash
python3 -m http.server 8080
```

Luego visita `http://localhost:8080` en tu navegador.

> También puedes usar la extensión **Live Server** de VS Code o desplegar directamente en **Vercel** / **GitHub Pages**.

## Rutas principales

| Ruta / Archivo | Descripción |
| :--- | :--- |
| `index.html` | Landing page principal con hero animado, Kanban demo, proceso, capacidades y footer |
| `login.html` | Inicio de sesión con formulario y botones OAuth (redirige al panel) |
| `register.html` | Registro de nueva cuenta con validación de contraseña (redirige al panel) |
| `forgot.html` | Solicitud de recuperación de contraseña |
| `new-password.html` | Restablecimiento de nueva contraseña |
| `dashboard.html` | Panel de control interactivo con tableros, proyectos, automatizaciones, equipo e invitación |

## Estructura destacada

```text
Kubo/
├── assets/
│   ├── css/
│   │   ├── styles.css        # Estilos globales, landing page, navbar y páginas auth
│   │   └── dashboard.css     # Estilos del panel responsive, sidebar, popover y modales
│   ├── js/
│   │   ├── main.js           # Lógica de la landing (hero animado, parallax, Kanban demo)
│   │   └── dashboard.js      # Lógica del panel (proyectos, Kanban, alertas, localStorage)
│   └── img/                  # Recursos gráficos minimalistas (cap-*.jpg y card-*.jpg)
├── index.html                # Landing page principal
├── dashboard.html            # Panel de control responsive
├── login.html                # Inicio de sesión
├── register.html             # Registro de usuario
├── forgot.html               # Recuperación de contraseña
├── new-password.html         # Nueva contraseña
└── README.md                 # Documentación del proyecto
```

## Licencia

Distribuido bajo la licencia [MIT](LICENSE).
