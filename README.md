# Kubo

Landing page responsive para **Kubo**, una plataforma de gestión de proyectos y tableros Kanban tipo Trello.

<img width="1349" height="767" alt="Screenshot_1" src="https://github.com/user-attachments/assets/118a49ef-da2b-42b7-83ad-e6b7c0b203a3" />


## Características

- **Hero estilo lienzo de diseño:** Fondo de cuadrícula de puntos, tarjetas flotantes con efecto de profundidad y parallax suave, y selector de variantes interactivo en el titular.
- **Tablero Kanban interactivo:** Prueba mover tarjetas entre *Por hacer*, *En progreso* y *Hecho*, o añade nuevas tarjetas directamente desde la landing.
- **Sección de proceso oscura:** Cuatro fases clicables con borde de selección activo e indicador *Estás aquí*.
- **Footer de invitación:** Modal interactivo para compartir/invitar por correo electrónico (agrega colaboradores en tiempo real a la lista), botón para copiar enlace y modal para agendar una demo.
- **100% responsive:** Construida con **HTML5**, **CSS3**, **JavaScript** y **Bootstrap 5**.

## Estructura del proyecto

```text
Kubo/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── styles.css
    ├── js/
    │   └── main.js
    └── img/
        ├── card-collab.jpg
        ├── card-desktop.jpg
        ├── card-mobile.jpg
        ├── card-speed.jpg
        └── card-workflow.jpg
```

## Cómo verla en local

Abre `index.html` directamente en tu navegador o levanta un servidor estático:

```bash
python3 -m http.server 8080
```

Luego visita `http://localhost:8080`.
