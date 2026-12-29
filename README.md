# TaskFlow — Make Every Day Count

**Synent Technologies Web Development Internship — Task 5**

TaskFlow is a calm, focused, frontend-only To-Do List and Productivity Management web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript**. It features a warm-neutral and forest-green design system, complete CRUD task management, multi-view navigation, live filtering and sorting, a full dark mode, and reliable browser `localStorage` persistence.

> **Note:** TaskFlow is strictly a frontend application with no backend server or external database. All tasks and workspace preferences are stored locally in your browser via `localStorage`.

---

## Features

### Core Task Management
- **Create Tasks** via the full Create/Edit modal or the inline **Quick Add** bar on the Overview screen.
- **Edit Tasks** in a pre-filled modal with instant validation and live description character counter.
- **Delete Tasks** with a custom confirmation dialog and a toast **Undo** action to restore an accidentally deleted task.
- **Complete / Reopen Tasks** using accessible circular checkboxes with instant visual feedback and live metric updates.
- **Unique IDs & Safe Schema** ensuring every task has a collision-free identifier and validated fields.

### Workspace Navigation & Views
- **Overview** — Editorial dashboard with four live summary cards (`Total Tasks`, `Pending Tasks`, `Completed Tasks`, `Completion Rate`), animated overall completion progress bar, inline quick-add bar, recent tasks, **Today's Focus**, and category distribution bars.
- **My Tasks** — Full task list across all categories and statuses.
- **Today** — Automatically separates **Overdue** incomplete tasks and tasks **Due Today**.
- **Upcoming** — Groups future-dated tasks into **Tomorrow**, **Next 7 Days**, and **Later**.
- **Completed** — Clean archive of finished tasks with a quick **Clear Completed** option.
- **Categories** — Dedicated sidebar views for **Work**, **Personal**, **Study**, and **Other** with live open-task count badges.
- **Settings** — Editable workspace/display name, Light (**Warm Ivory**) & Dark (**Deep Forest**) themes, Comfortable/Compact list density, JSON export, optional sample task loader, Clear Completed, Clear All, and full application reset.

### Search, Filters & Sorting
- Real-time search across task **title** and **description** (press `/` to focus quickly).
- Combined filtering by **status & priority** (`All`, `Pending`, `Completed`, `High`, `Medium`, `Low`) and **category**.
- Sorting by **Newest first**, **Oldest first**, **Due date**, and **Priority**.
- One-click **Clear filters** action whenever any filter, sort, or search term is active.

### UX, Accessibility & Responsive Design
- Warm-neutral & forest-green design system with `DM Sans`, `Manrope`, and `Playfair Display`.
- Complete light & dark themes persisted in `localStorage`.
- Live schedule status popover in the top bar (shows real overdue/due-today counts — no fake notifications).
- Keyboard shortcuts: `N` (new task), `/` (search), `Esc` (close active dialog/popover/drawer).
- Modal focus trapping, focus restoration, ARIA labels, `aria-live` toast notifications, and `prefers-reduced-motion` support.
- Responsive layouts tested across desktop, tablet, and mobile viewports with collapsible desktop sidebar and mobile slide-over drawer.

---

## Technology Stack

- **HTML5** — Semantic landmarks, accessible forms, and dialogs
- **CSS3** — Custom properties, CSS Grid & Flexbox, responsive breakpoints, light/dark themes, and subtle transitions
- **Vanilla JavaScript (ES6+)** — Modular IIFE architecture, event delegation, safe DOM rendering (no unsafe `innerHTML` for user input)
- **Browser `localStorage`** — Persistent client-side storage
- **Google Fonts** — `DM Sans`, `Manrope`, and `Playfair Display` (with clean system fallbacks)

No frameworks, no CSS libraries (no Tailwind/Bootstrap), no backend, and no external APIs.

---

## Project Structure

```text
synent-task5-todoapp-ranadeep/
├── index.html                        # Semantic HTML layout, views, modals & toast stack
├── style.css                         # Design system, light/dark themes & responsive CSS
├── script.js                         # Modular state, CRUD, filters & localStorage logic
├── README.md                         # Project documentation
└── assets/
    ├── icons/
    │   └── taskflow-logo.svg         # Brand logo mark & favicon
    └── images/
        └── empty-state-preview.svg   # Minimal vector artwork for empty states
```

---

## How to Run Locally

1. Open the `synent-task5-todoapp-ranadeep` folder in **Visual Studio Code**.
2. Install the **Live Server** extension by Ritwick Dey (if not already installed).
3. Right-click `index.html` and select **Open with Live Server** (or click **Go Live** in the bottom status bar).
4. Your browser will open `http://127.0.0.1:5500/index.html` (or an available port).

You can also open `index.html` directly in any modern browser, though Live Server is recommended for the smoothest development experience.

---

## How `localStorage` Works in TaskFlow

TaskFlow stores all workspace state under two namespaced keys:

| Key | Purpose |
| --- | --- |
| `taskflow_tasks_v1` | JSON array of all task objects |
| `taskflow_settings_v1` | User display name, workspace name, theme (`light`/`dark`), density (`comfortable`/`compact`), and sidebar collapse state |

### Task Object Schema
```json
{
  "id": "tf_a1b2c3d4e5f6",
  "title": "Finalize TaskFlow UI review notes",
  "description": "Check contrast, spacing alignment, and mobile drawer responsiveness.",
  "dueDate": "2026-12-29",
  "priority": "High",
  "category": "Study",
  "completed": false,
  "createdAt": "2026-12-29T07:08:13.000Z"
}
```

### Data Safety
- Empty storage initializes cleanly with zero hardcoded fake data (sample tasks are available strictly as an optional user-triggered action in **Settings** or on the empty dashboard).
- Corrupted/invalid JSON in `localStorage` is caught safely without crashing the UI.
- Duplicate IDs are detected and regenerated on load.
- Changes made in one browser tab synchronize automatically across other open tabs via the `storage` event.

---

## Application Screenshots

Add your captured screenshots to `assets/images/` and link them here before submitting:

- **Overview Dashboard (Light Mode):** `assets/images/screenshot-overview-light.png`
- **Overview Dashboard (Dark Mode):** `assets/images/screenshot-overview-dark.png`
- **My Tasks / Filtering View:** `assets/images/screenshot-tasks-view.png`
- **Create / Edit Task Modal:** `assets/images/screenshot-task-modal.png`
- **Mobile Responsive View (390px):** `assets/images/screenshot-mobile.png`

---

## Future Enhancements

- JSON **Import** companion to restore backups alongside the existing Export feature
- Recurring tasks (daily, weekly, monthly schedules)
- Drag-and-drop task reordering and Kanban board mode
- Subtasks / checklists inside each task
- Due-date calendar view
- Optional cloud sync if a backend is introduced later

---

## License & Author

Created by **Ranadeep** for the **Synent Technologies Web Development Internship — Task 5**.
