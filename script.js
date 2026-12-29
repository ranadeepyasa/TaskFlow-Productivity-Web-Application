/* ==========================================================================
   TASKFLOW — Application Logic (Vanilla JavaScript)
   Modular architecture, safe DOM rendering, and persistent localStorage.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Constants & Configuration
     ------------------------------------------------------------------------ */
  const STORAGE_KEYS = {
    TASKS: 'taskflow_tasks_v1',
    SETTINGS: 'taskflow_settings_v1'
  };

  const VALID_CATEGORIES = ['Work', 'Personal', 'Study', 'Other'];
  const VALID_PRIORITIES = ['Low', 'Medium', 'High'];
  const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 };

  const CATEGORY_COLORS = {
    Work: 'var(--cat-work)',
    Personal: 'var(--cat-personal)',
    Study: 'var(--cat-study)',
    Other: 'var(--cat-other)'
  };

  const DEFAULT_SETTINGS = {
    userName: 'Ranadeep',
    workspaceName: 'Personal Workspace',
    theme: 'light',
    density: 'comfortable',
    sidebarCollapsed: false
  };

  /* ------------------------------------------------------------------------
     Application State (Private Scope)
     ------------------------------------------------------------------------ */
  const state = {
    tasks: [],
    settings: { ...DEFAULT_SETTINGS },
    activeView: 'overview',
    searchQuery: '',
    statusFilter: 'all', // all | pending | completed | high | medium | low
    categoryFilter: 'all',
    sortBy: 'newest', // newest | oldest | dueDate | priority
    editingTaskId: null,
    lastFocusedElement: null,
    confirmCallback: null,
    modalMouseDownOnOverlay: false,
    confirmMouseDownOnOverlay: false,
    lastDeletedTask: null,
    lastDeletedIndex: -1
  };

  /* ------------------------------------------------------------------------
     DOM References Cache
     ------------------------------------------------------------------------ */
  const dom = {};

  function cacheDom() {
    dom.appShell = document.getElementById('app-shell');
    dom.sidebar = document.getElementById('sidebar');
    dom.sidebarBackdrop = document.getElementById('sidebar-backdrop');
    dom.mobileMenuBtn = document.getElementById('mobile-menu-btn');
    dom.sidebarCloseBtn = document.getElementById('sidebar-close-btn');
    dom.collapseSidebarBtn = document.getElementById('collapse-sidebar-btn');
    dom.brandLink = document.getElementById('brand-link');

    dom.profileAvatar = document.getElementById('profile-avatar');
    dom.profileName = document.getElementById('profile-name');
    dom.profileWorkspace = document.getElementById('profile-workspace');
    dom.heroUserName = document.getElementById('hero-user-name');

    dom.headerGreeting = document.getElementById('header-greeting');
    dom.headerDate = document.getElementById('header-date');
    dom.dashboardFullDate = document.getElementById('dashboard-full-date');

    dom.searchInput = document.getElementById('search-input');
    dom.searchClearBtn = document.getElementById('search-clear-btn');
    dom.searchBox = dom.searchInput.closest('.search-box');

    dom.themeToggleBtn = document.getElementById('theme-toggle-btn');
    dom.statusIndicatorBtn = document.getElementById('status-indicator-btn');
    dom.statusIndicatorDot = document.getElementById('status-indicator-dot');
    dom.statusPopover = document.getElementById('status-popover');
    dom.statusPopoverBody = document.getElementById('status-popover-body');
    dom.popoverGoToday = document.getElementById('popover-go-today');

    dom.headerAddBtn = document.getElementById('header-add-btn');
    dom.viewAddTaskBtn = document.getElementById('view-add-task-btn');
    dom.clearCompletedBtn = document.getElementById('clear-completed-btn');

    // View Sections
    dom.viewOverview = document.getElementById('view-overview');
    dom.viewTasks = document.getElementById('view-tasks');
    dom.viewSettings = document.getElementById('view-settings');

    // Overview Stats
    dom.statTotal = document.getElementById('stat-total');
    dom.statTotalNote = document.getElementById('stat-total-note');
    dom.statPending = document.getElementById('stat-pending');
    dom.statPendingNote = document.getElementById('stat-pending-note');
    dom.statCompleted = document.getElementById('stat-completed');
    dom.statCompletedNote = document.getElementById('stat-completed-note');
    dom.statRate = document.getElementById('stat-rate');
    dom.statRateRatio = document.getElementById('stat-rate-ratio');
    dom.overallProgressBar = document.getElementById('overall-progressbar');
    dom.overallProgressFill = document.getElementById('overall-progress-fill');

    // Quick Add
    dom.quickAddForm = document.getElementById('quick-add-form');
    dom.quickAddInput = document.getElementById('quick-add-input');
    dom.quickAddCategory = document.getElementById('quick-add-category');
    dom.quickAddPriority = document.getElementById('quick-add-priority');
    dom.quickAddExpand = document.getElementById('quick-add-expand');

    // Overview Panels
    dom.recentTasksContainer = document.getElementById('recent-tasks-container');
    dom.recentTasksSubtitle = document.getElementById('recent-tasks-subtitle');
    dom.todaysFocusContainer = document.getElementById('todays-focus-container');
    dom.todaysFocusSubtitle = document.getElementById('todays-focus-subtitle');
    dom.focusProgressWrap = document.getElementById('focus-progress-wrap');
    dom.focusProgressLabel = document.getElementById('focus-progress-label');
    dom.focusProgressPct = document.getElementById('focus-progress-pct');
    dom.todayProgressBar = document.getElementById('today-progressbar');
    dom.todayProgressFill = document.getElementById('today-progress-fill');
    dom.categorySnapshotContainer = document.getElementById('category-snapshot-container');
    dom.overviewViewAllBtn = document.getElementById('overview-view-all-btn');
    dom.overviewOpenTodayBtn = document.getElementById('overview-open-today-btn');

    // Task List View
    dom.tasksViewHeading = document.getElementById('tasks-view-heading');
    dom.tasksViewSubtitle = document.getElementById('tasks-view-subtitle');
    dom.statusFilterPills = document.getElementById('status-filter-pills');
    dom.categoryFilterWrap = document.getElementById('category-filter-wrap');
    dom.categoryFilterSelect = document.getElementById('category-filter-select');
    dom.sortSelect = document.getElementById('sort-select');
    dom.clearFiltersBtn = document.getElementById('clear-filters-btn');
    dom.resultsCountText = document.getElementById('results-count-text');
    dom.activeSearchNote = document.getElementById('active-search-note');
    dom.mainTasksContainer = document.getElementById('main-tasks-container');

    // Settings View
    dom.workspaceSettingsForm = document.getElementById('workspace-settings-form');
    dom.settingsUserName = document.getElementById('settings-user-name');
    dom.settingsWorkspaceName = document.getElementById('settings-workspace-name');
    dom.storageTaskCount = document.getElementById('storage-task-count');
    dom.storageBytesUsed = document.getElementById('storage-bytes-used');
    dom.loadSampleBtn = document.getElementById('load-sample-btn');
    dom.exportTasksBtn = document.getElementById('export-tasks-btn');
    dom.settingsClearCompletedBtn = document.getElementById('settings-clear-completed-btn');
    dom.clearAllTasksBtn = document.getElementById('clear-all-tasks-btn');
    dom.resetAppBtn = document.getElementById('reset-app-btn');

    // Task Modal
    dom.taskModalOverlay = document.getElementById('task-modal-overlay');
    dom.taskModal = document.getElementById('task-modal');
    dom.taskModalTitle = document.getElementById('task-modal-title');
    dom.taskModalSubtitle = document.getElementById('task-modal-subtitle');
    dom.taskModalClose = document.getElementById('task-modal-close');
    dom.taskModalCancel = document.getElementById('task-modal-cancel');
    dom.taskModalSubmit = document.getElementById('task-modal-submit');
    dom.taskForm = document.getElementById('task-form');
    dom.taskIdInput = document.getElementById('task-id-input');
    dom.taskTitleInput = document.getElementById('task-title-input');
    dom.taskTitleError = document.getElementById('task-title-error');
    dom.taskDescInput = document.getElementById('task-desc-input');
    dom.taskDescCounter = document.getElementById('task-desc-counter');
    dom.taskDueInput = document.getElementById('task-due-input');
    dom.taskCategoryInput = document.getElementById('task-category-input');

    // Confirmation Modal
    dom.confirmModalOverlay = document.getElementById('confirm-modal-overlay');
    dom.confirmModal = document.getElementById('confirm-modal');
    dom.confirmTitle = document.getElementById('confirm-modal-title');
    dom.confirmMessage = document.getElementById('confirm-modal-message');
    dom.confirmCancelBtn = document.getElementById('confirm-cancel-btn');
    dom.confirmActionBtn = document.getElementById('confirm-action-btn');

    // Toasts
    dom.toastContainer = document.getElementById('toast-container');
  }

  /* ------------------------------------------------------------------------
     Date & Formatting Utilities
     ------------------------------------------------------------------------ */
  function getLocalISODate(offsetDays) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    if (typeof offsetDays === 'number' && offsetDays !== 0) {
      d.setDate(d.getDate() + offsetDays);
    }
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function parseISODateLocal(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const d = new Date(year, month, day);
    if (d.getFullYear() !== year || d.getMonth() !== month || d.getDate() !== day) {
      return null;
    }
    return d;
  }

  function getDayDiffFromToday(dateStr) {
    const target = parseISODateLocal(dateStr);
    if (!target) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.round((target.getTime() - today.getTime()) / msPerDay);
  }

  function isTaskOverdue(task) {
    if (task.completed || !task.dueDate) return false;
    const diff = getDayDiffFromToday(task.dueDate);
    return diff !== null && diff < 0;
  }

  function isTaskDueToday(task) {
    if (!task.dueDate) return false;
    return getDayDiffFromToday(task.dueDate) === 0;
  }

  function isTaskUpcoming(task) {
    if (!task.dueDate) return false;
    const diff = getDayDiffFromToday(task.dueDate);
    return diff !== null && diff > 0;
  }

  function formatDueDate(dateStr, completed) {
    if (!dateStr) return { text: 'No due date', state: 'none' };
    const diff = getDayDiffFromToday(dateStr);
    const target = parseISODateLocal(dateStr);
    if (diff === null || !target) return { text: 'No due date', state: 'none' };

    if (diff === 0) {
      return { text: 'Today', state: completed ? 'normal' : 'today' };
    }
    if (diff === 1) {
      return { text: 'Tomorrow', state: 'normal' };
    }
    if (diff === -1) {
      return { text: completed ? 'Yesterday' : 'Overdue · Yesterday', state: completed ? 'normal' : 'overdue' };
    }

    const sameYear = target.getFullYear() === new Date().getFullYear();
    const formatted = target.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: sameYear ? undefined : 'numeric'
    });

    if (diff < -1) {
      return {
        text: completed ? formatted : `Overdue · ${formatted}`,
        state: completed ? 'normal' : 'overdue'
      };
    }

    return { text: formatted, state: 'normal' };
  }

  function updateDateAndGreeting() {
    const now = new Date();
    const hour = now.getHours();
    let greeting = 'Good evening';
    if (hour < 12) greeting = 'Good morning';
    else if (hour < 17) greeting = 'Good afternoon';

    dom.headerGreeting.textContent = greeting;
    dom.headerDate.textContent = now.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
    dom.dashboardFullDate.textContent = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  }

  /* ------------------------------------------------------------------------
     ID Generation & Safe SVG Element Helpers
     ------------------------------------------------------------------------ */
  function generateUniqueId() {
    const existingIds = new Set(state.tasks.map((t) => t.id));
    let candidate = '';
    do {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        candidate = 'tf_' + crypto.randomUUID().slice(0, 12);
      } else {
        candidate = 'tf_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
      }
    } while (existingIds.has(candidate));
    return candidate;
  }

  function createSvgIcon(paths, size, strokeWidth) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', String(size || 16));
    svg.setAttribute('height', String(size || 16));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', String(strokeWidth || 1.8));
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    paths.forEach((def) => {
      const el = document.createElementNS(svgNS, def.tag || 'path');
      Object.entries(def).forEach(([k, v]) => {
        if (k !== 'tag') el.setAttribute(k, v);
      });
      svg.appendChild(el);
    });
    return svg;
  }

  function el(tag, className, textContent) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (textContent !== undefined && textContent !== null) {
      node.textContent = String(textContent);
    }
    return node;
  }

  /* ------------------------------------------------------------------------
     Storage Persistence (Tasks & Settings)
     ------------------------------------------------------------------------ */
  function sanitizeTask(raw, seenIds) {
    if (!raw || typeof raw !== 'object') return null;
    const title = typeof raw.title === 'string' ? raw.title.trim() : '';
    if (!title) return null;

    let id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : '';
    if (!id || seenIds.has(id)) {
      id = 'tf_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
    }
    seenIds.add(id);

    const description = typeof raw.description === 'string' ? raw.description.trim().slice(0, 400) : '';
    const dueDate = parseISODateLocal(raw.dueDate) ? raw.dueDate.trim() : '';
    const priority = VALID_PRIORITIES.includes(raw.priority) ? raw.priority : 'Medium';
    const category = VALID_CATEGORIES.includes(raw.category) ? raw.category : 'Other';
    const completed = Boolean(raw.completed);
    const createdAt = typeof raw.createdAt === 'string' && !Number.isNaN(Date.parse(raw.createdAt))
      ? raw.createdAt
      : new Date().toISOString();

    return {
      id,
      title: title.slice(0, 120),
      description,
      dueDate,
      priority,
      category,
      completed,
      createdAt
    };
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
      if (!raw) {
        state.tasks = [];
        return;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        state.tasks = [];
        saveTasks();
        return;
      }
      const seenIds = new Set();
      const cleaned = [];
      parsed.forEach((item) => {
        const sanitized = sanitizeTask(item, seenIds);
        if (sanitized) cleaned.push(sanitized);
      });
      state.tasks = cleaned;
    } catch (err) {
      state.tasks = [];
      showToast('Saved tasks could not be parsed and were reset safely.', 'error');
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(state.tasks));
      return true;
    } catch (err) {
      showToast('Unable to save tasks to localStorage. Storage may be full.', 'error');
      return false;
    }
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!raw) {
        state.settings = { ...DEFAULT_SETTINGS };
        return;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        state.settings = { ...DEFAULT_SETTINGS };
        return;
      }
      state.settings = {
        userName: typeof parsed.userName === 'string' && parsed.userName.trim()
          ? parsed.userName.trim().slice(0, 40)
          : DEFAULT_SETTINGS.userName,
        workspaceName: typeof parsed.workspaceName === 'string' && parsed.workspaceName.trim()
          ? parsed.workspaceName.trim().slice(0, 48)
          : DEFAULT_SETTINGS.workspaceName,
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        density: parsed.density === 'compact' ? 'compact' : 'comfortable',
        sidebarCollapsed: Boolean(parsed.sidebarCollapsed)
      };
    } catch (err) {
      state.settings = { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
    } catch (err) {
      // Non-fatal
    }
  }

  function applySettings() {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
    if (state.settings.density === 'compact') {
      document.documentElement.setAttribute('data-density', 'compact');
    } else {
      document.documentElement.removeAttribute('data-density');
    }

    const name = state.settings.userName || DEFAULT_SETTINGS.userName;
    const workspace = state.settings.workspaceName || DEFAULT_SETTINGS.workspaceName;
    dom.profileName.textContent = name;
    dom.profileWorkspace.textContent = workspace;
    dom.profileAvatar.textContent = name.trim().charAt(0).toUpperCase() || 'R';
    dom.heroUserName.textContent = name;

    dom.settingsUserName.value = name;
    dom.settingsWorkspaceName.value = workspace;

    // Sidebar collapse state (desktop only visual effect via CSS)
    dom.appShell.classList.toggle('sidebar-collapsed', state.settings.sidebarCollapsed);
    dom.collapseSidebarBtn.setAttribute('aria-pressed', String(state.settings.sidebarCollapsed));

    // Sync theme radio cards
    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      const isActive = btn.getAttribute('data-theme-choice') === state.settings.theme;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', String(isActive));
    });

    // Sync density segmented control
    document.querySelectorAll('[data-density-choice]').forEach((btn) => {
      const isActive = btn.getAttribute('data-density-choice') === state.settings.density;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', String(isActive));
    });
  }

  /* ------------------------------------------------------------------------
     Core CRUD Operations
     ------------------------------------------------------------------------ */
  function createTask(payload) {
    const title = (payload.title || '').trim().slice(0, 120);
    if (!title) return null;

    const newTask = {
      id: generateUniqueId(),
      title,
      description: (payload.description || '').trim().slice(0, 400),
      dueDate: parseISODateLocal(payload.dueDate) ? payload.dueDate.trim() : '',
      priority: VALID_PRIORITIES.includes(payload.priority) ? payload.priority : 'Medium',
      category: VALID_CATEGORIES.includes(payload.category) ? payload.category : 'Work',
      completed: false,
      createdAt: new Date().toISOString()
    };

    state.tasks.unshift(newTask);
    saveTasks();
    refreshAllUI();
    showToast('Task added successfully.', 'success');
    return newTask;
  }

  function updateTask(taskId, updates) {
    const idx = state.tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) return null;

    const title = (updates.title || '').trim().slice(0, 120);
    if (!title) return null;

    const existing = state.tasks[idx];
    const updated = {
      ...existing,
      title,
      description: (updates.description || '').trim().slice(0, 400),
      dueDate: parseISODateLocal(updates.dueDate) ? updates.dueDate.trim() : '',
      priority: VALID_PRIORITIES.includes(updates.priority) ? updates.priority : existing.priority,
      category: VALID_CATEGORIES.includes(updates.category) ? updates.category : existing.category
    };

    state.tasks[idx] = updated;
    saveTasks();
    refreshAllUI();
    showToast('Task updated.', 'success');
    return updated;
  }

  function deleteTask(taskId) {
    const idx = state.tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) return false;

    const [removed] = state.tasks.splice(idx, 1);
    state.lastDeletedTask = removed;
    state.lastDeletedIndex = idx;

    saveTasks();
    refreshAllUI();
    showToast('Task deleted.', 'info', {
      label: 'Undo',
      onClick: () => {
        if (!state.lastDeletedTask) return;
        const alreadyExists = state.tasks.some((t) => t.id === state.lastDeletedTask.id);
        if (!alreadyExists) {
          const insertAt = Math.min(Math.max(0, state.lastDeletedIndex), state.tasks.length);
          state.tasks.splice(insertAt, 0, state.lastDeletedTask);
          saveTasks();
          refreshAllUI();
          showToast('Task restored.', 'success');
        }
        state.lastDeletedTask = null;
        state.lastDeletedIndex = -1;
      }
    });
    return true;
  }

  function toggleTaskCompletion(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    task.completed = !task.completed;
    saveTasks();
    refreshAllUI();

    showToast(
      task.completed ? 'Task marked as completed.' : 'Task moved back to pending.',
      task.completed ? 'success' : 'info'
    );
  }

  /* ------------------------------------------------------------------------
     Filtering, Searching & Sorting
     ------------------------------------------------------------------------ */
  function getTasksForActiveView(tasksList) {
    const view = state.activeView;
    if (view === 'today') {
      return tasksList.filter((t) => isTaskDueToday(t) || isTaskOverdue(t));
    }
    if (view === 'upcoming') {
      return tasksList.filter((t) => isTaskUpcoming(t));
    }
    if (view === 'completed') {
      return tasksList.filter((t) => t.completed);
    }
    if (view.startsWith('category:')) {
      const cat = view.split(':')[1];
      return tasksList.filter((t) => t.category === cat);
    }
    return tasksList.slice();
  }

  function searchTasks(tasksList, query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return tasksList;
    return tasksList.filter((task) => {
      const inTitle = task.title.toLowerCase().includes(q);
      const inDesc = task.description.toLowerCase().includes(q);
      return inTitle || inDesc;
    });
  }

  function filterTasks(tasksList) {
    let result = tasksList.slice();

    switch (state.statusFilter) {
      case 'pending':
        result = result.filter((t) => !t.completed);
        break;
      case 'completed':
        result = result.filter((t) => t.completed);
        break;
      case 'high':
        result = result.filter((t) => t.priority === 'High');
        break;
      case 'medium':
        result = result.filter((t) => t.priority === 'Medium');
        break;
      case 'low':
        result = result.filter((t) => t.priority === 'Low');
        break;
      default:
        break;
    }

    // Apply category dropdown when not already locked to a category sidebar view
    if (!state.activeView.startsWith('category:') && state.categoryFilter !== 'all') {
      result = result.filter((t) => t.category === state.categoryFilter);
    }

    return result;
  }

  function sortTasks(tasksList, sortBy) {
    const sorted = tasksList.slice();
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return Date.parse(a.createdAt) - Date.parse(b.createdAt);
        case 'dueDate': {
          const hasA = Boolean(a.dueDate);
          const hasB = Boolean(b.dueDate);
          if (hasA && hasB) {
            if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
            return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
          }
          if (hasA) return -1;
          if (hasB) return 1;
          return Date.parse(b.createdAt) - Date.parse(a.createdAt);
        }
        case 'priority': {
          const rankDiff = (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
          if (rankDiff !== 0) return rankDiff;
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          return Date.parse(b.createdAt) - Date.parse(a.createdAt);
        }
        case 'newest':
        default:
          return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      }
    });
    return sorted;
  }

  /* ------------------------------------------------------------------------
     Rendering — Navigation, Statistics, Popover & Storage Info
     ------------------------------------------------------------------------ */
  function renderNavigation() {
    const total = state.tasks.length;
    const todayAndOverduePending = state.tasks.filter(
      (t) => !t.completed && (isTaskDueToday(t) || isTaskOverdue(t))
    ).length;
    const overdueCount = state.tasks.filter((t) => isTaskOverdue(t)).length;
    const upcomingCount = state.tasks.filter((t) => !t.completed && isTaskUpcoming(t)).length;
    const completedCount = state.tasks.filter((t) => t.completed).length;

    const badgeCounts = {
      all: total,
      today: todayAndOverduePending,
      upcoming: upcomingCount,
      completed: completedCount
    };

    VALID_CATEGORIES.forEach((cat) => {
      badgeCounts[cat] = state.tasks.filter((t) => !t.completed && t.category === cat).length;
    });

    Object.entries(badgeCounts).forEach(([key, count]) => {
      const badge = document.querySelector(`[data-badge="${key}"]`);
      if (badge) {
        badge.textContent = String(count);
        if (key === 'today') {
          badge.classList.toggle('has-overdue', overdueCount > 0);
        }
      }
    });

    // Sync active state across sidebar items
    document.querySelectorAll('.sidebar .nav-item[data-view]').forEach((btn) => {
      const isActive = btn.getAttribute('data-view') === state.activeView;
      btn.classList.toggle('active', isActive);
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  function renderStatistics() {
    const total = state.tasks.length;
    const completed = state.tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const overdue = state.tasks.filter((t) => isTaskOverdue(t)).length;
    const dueTodayPending = state.tasks.filter((t) => !t.completed && isTaskDueToday(t)).length;
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

    const activeCategories = new Set(
      state.tasks.filter((t) => !t.completed).map((t) => t.category)
    ).size;

    dom.statTotal.textContent = String(total);
    dom.statTotalNote.textContent =
      total === 0
        ? 'No tasks added yet'
        : `${activeCategories} active ${activeCategories === 1 ? 'category' : 'categories'}`;

    dom.statPending.textContent = String(pending);
    dom.statPendingNote.classList.toggle('has-overdue', overdue > 0);
    if (overdue > 0) {
      dom.statPendingNote.textContent = `${overdue} overdue · needs attention`;
    } else if (dueTodayPending > 0) {
      dom.statPendingNote.textContent = `${dueTodayPending} due today`;
    } else if (pending === 0 && total > 0) {
      dom.statPendingNote.textContent = 'All caught up';
    } else {
      dom.statPendingNote.textContent = 'On schedule';
    }

    dom.statCompleted.textContent = String(completed);
    dom.statCompletedNote.textContent =
      completed === 0
        ? 'Finish your first task'
        : `${completed} of ${total} finished`;

    dom.statRate.textContent = `${rate}%`;
    dom.statRateRatio.textContent = `${completed} / ${total} done`;
    dom.overallProgressBar.setAttribute('aria-valuenow', String(rate));
    dom.overallProgressFill.style.width = `${rate}%`;

    // Update Notification-style live status indicator (no fake notifications)
    renderStatusPopover(overdue, dueTodayPending, pending);

    // Update Clear Completed visibility
    dom.clearCompletedBtn.hidden = completed === 0;
    dom.settingsClearCompletedBtn.disabled = completed === 0;
    dom.clearAllTasksBtn.disabled = total === 0;

    // Update Settings storage readout
    renderStorageSummary();
  }

  function renderStatusPopover(overdueCount, dueTodayCount, pendingCount) {
    dom.statusIndicatorDot.hidden = overdueCount === 0 && dueTodayCount === 0;
    dom.statusIndicatorDot.classList.toggle('is-today', overdueCount === 0 && dueTodayCount > 0);

    dom.statusPopoverBody.textContent = '';

    if (state.tasks.length === 0) {
      dom.statusPopoverBody.appendChild(
        el('p', 'popover-empty-note', 'No tasks scheduled yet. Add a task to track due dates and overdue reminders here.')
      );
      return;
    }

    const rows = [
      { label: 'Overdue tasks', value: overdueCount, cls: overdueCount > 0 ? 'is-overdue' : '' },
      { label: 'Due today', value: dueTodayCount, cls: '' },
      { label: 'Total pending', value: pendingCount, cls: '' }
    ];

    rows.forEach((r) => {
      const row = el('div', `popover-stat-row ${r.cls}`.trim());
      row.appendChild(el('span', '', r.label));
      row.appendChild(el('strong', '', String(r.value)));
      dom.statusPopoverBody.appendChild(row);
    });
  }

  function renderStorageSummary() {
    dom.storageTaskCount.textContent = String(state.tasks.length);
    let totalBytes = 0;
    try {
      const t = localStorage.getItem(STORAGE_KEYS.TASKS) || '';
      const s = localStorage.getItem(STORAGE_KEYS.SETTINGS) || '';
      totalBytes = new Blob([t, s]).size;
    } catch (e) {
      totalBytes = 0;
    }
    dom.storageBytesUsed.textContent =
      totalBytes < 1024 ? `${totalBytes} B` : `${(totalBytes / 1024).toFixed(1)} KB`;
  }

  /* ------------------------------------------------------------------------
     Rendering — Task Row & Empty State Builders (Safe DOM)
     ------------------------------------------------------------------------ */
  function buildTaskRow(task) {
    const overdue = isTaskOverdue(task);
    const row = el(
      'div',
      `task-row${task.completed ? ' is-completed' : ''}${overdue ? ' is-overdue' : ''}`
    );
    row.setAttribute('data-task-id', task.id);

    // Checkbox
    const checkLabel = el('label', 'task-checkbox');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('data-action', 'toggle');
    checkbox.setAttribute('aria-label', `Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`);

    const visual = el('span', 'checkbox-visual');
    visual.appendChild(createSvgIcon([{ d: 'm5 12 4.5 4.5L19 7' }], 12, 2.7));
    checkLabel.append(checkbox, visual);

    // Main content
    const main = el('div', 'task-main');
    const titleLine = el('div', 'task-title-line');
    titleLine.appendChild(el('span', 'task-title', task.title));
    main.appendChild(titleLine);

    if (task.description) {
      main.appendChild(el('p', 'task-description', task.description));
    }

    const meta = el('div', 'task-meta');

    // Category pill
    const catTag = el('span', 'meta-tag');
    catTag.appendChild(el('span', `category-dot cat-${task.category.toLowerCase()}`));
    catTag.appendChild(document.createTextNode(task.category));
    meta.appendChild(catTag);

    // Due date tag
    const dueInfo = formatDueDate(task.dueDate, task.completed);
    if (task.dueDate) {
      const dueTag = el(
        'span',
        `due-tag${dueInfo.state === 'today' ? ' is-today' : ''}${dueInfo.state === 'overdue' ? ' is-overdue' : ''}`
      );
      dueTag.appendChild(
        createSvgIcon(
          [
            { tag: 'rect', x: '3', y: '4', width: '18', height: '18', rx: '2' },
            { d: 'M16 2v4M8 2v4M3 10h18' }
          ],
          12,
          1.9
        )
      );
      dueTag.appendChild(document.createTextNode(dueInfo.text));
      meta.appendChild(dueTag);
    }

    // Priority pill
    const priorityKey = task.priority.toLowerCase();
    const prioBadge = el('span', `priority-badge priority-badge--${priorityKey}`);
    prioBadge.appendChild(el('span', `priority-dot ${priorityKey}`));
    prioBadge.appendChild(document.createTextNode(task.priority));
    meta.appendChild(prioBadge);

    main.appendChild(meta);

    // Actions
    const actions = el('div', 'task-actions');

    const editBtn = el('button', 'row-action-btn');
    editBtn.type = 'button';
    editBtn.setAttribute('data-action', 'edit');
    editBtn.setAttribute('aria-label', `Edit "${task.title}"`);
    editBtn.title = 'Edit task';
    editBtn.appendChild(
      createSvgIcon(
        [
          { d: 'M12 20h9' },
          { d: 'M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z' }
        ],
        15,
        1.8
      )
    );

    const deleteBtn = el('button', 'row-action-btn row-action-btn--delete');
    deleteBtn.type = 'button';
    deleteBtn.setAttribute('data-action', 'delete');
    deleteBtn.setAttribute('aria-label', `Delete "${task.title}"`);
    deleteBtn.title = 'Delete task';
    deleteBtn.appendChild(
      createSvgIcon(
        [
          { d: 'M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2' },
          { d: 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6' }
        ],
        15,
        1.8
      )
    );

    actions.append(editBtn, deleteBtn);
    row.append(checkLabel, main, actions);
    return row;
  }

  function buildEmptyState(options) {
    const {
      title,
      description,
      compact = false,
      bordered = false,
      showIllustration = true,
      primaryAction = null,
      secondaryAction = null
    } = options;

    const wrap = el(
      'div',
      `empty-state${compact ? ' empty-state-compact' : ''}${bordered ? ' empty-state--bordered' : ''}`
    );

    if (showIllustration) {
      const img = document.createElement('img');
      img.src = 'assets/images/empty-state-preview.svg';
      img.alt = '';
      img.className = 'empty-illustration';
      img.width = 120;
      img.height = 80;
      wrap.appendChild(img);
    }

    wrap.appendChild(el('h3', 'empty-title', title));
    wrap.appendChild(el('p', 'empty-desc', description));

    if (primaryAction || secondaryAction) {
      const actions = el('div', 'empty-actions');
      if (primaryAction) {
        const btn = el('button', 'btn btn-primary btn-sm', primaryAction.label);
        btn.type = 'button';
        btn.addEventListener('click', primaryAction.onClick);
        actions.appendChild(btn);
      }
      if (secondaryAction) {
        const btn = el('button', 'btn btn-secondary btn-sm', secondaryAction.label);
        btn.type = 'button';
        btn.addEventListener('click', secondaryAction.onClick);
        actions.appendChild(btn);
      }
      wrap.appendChild(actions);
    }

    return wrap;
  }

  /* ------------------------------------------------------------------------
     Rendering — Overview Dashboard
     ------------------------------------------------------------------------ */
  function renderDashboard() {
    renderStatistics();

    // Recent Tasks (respects search query if user types from Overview)
    const searched = searchTasks(state.tasks, state.searchQuery);
    const recent = sortTasks(searched, 'newest').slice(0, 6);

    dom.recentTasksContainer.textContent = '';
    if (state.searchQuery.trim()) {
      dom.recentTasksSubtitle.textContent = `Showing matches for "${state.searchQuery.trim()}"`;
    } else {
      dom.recentTasksSubtitle.textContent = 'Latest activity in your workspace';
    }

    if (state.tasks.length === 0) {
      dom.recentTasksContainer.appendChild(
        buildEmptyState({
          title: 'A quiet, clear workspace',
          description: 'Add your first task above or load a small sample set to explore how TaskFlow organizes your day.',
          compact: false,
          primaryAction: { label: 'Create First Task', onClick: () => openTaskModal('create') },
          secondaryAction: { label: 'Load Sample Tasks', onClick: loadSampleTasks }
        })
      );
    } else if (recent.length === 0) {
      dom.recentTasksContainer.appendChild(
        buildEmptyState({
          title: 'No matching tasks',
          description: 'No tasks match your current search term. Try a different keyword or clear the search.',
          compact: true,
          showIllustration: false,
          primaryAction: { label: 'Clear Search', onClick: clearSearch }
        })
      );
    } else {
      recent.forEach((task) => {
        dom.recentTasksContainer.appendChild(buildTaskRow(task));
      });
    }

    // Today's Focus Panel (Pending due today + overdue)
    const todayAll = state.tasks.filter((t) => isTaskDueToday(t));
    const todayDone = todayAll.filter((t) => t.completed).length;
    const focusTasks = sortTasks(
      state.tasks.filter((t) => !t.completed && (isTaskDueToday(t) || isTaskOverdue(t))),
      'priority'
    );

    if (todayAll.length > 0) {
      const pct = Math.round((todayDone / todayAll.length) * 100);
      dom.focusProgressWrap.hidden = false;
      dom.focusProgressLabel.textContent = `${todayDone} of ${todayAll.length} due today completed`;
      dom.focusProgressPct.textContent = `${pct}%`;
      dom.todayProgressBar.setAttribute('aria-valuenow', String(pct));
      dom.todayProgressFill.style.width = `${pct}%`;
    } else {
      dom.focusProgressWrap.hidden = true;
    }

    dom.todaysFocusSubtitle.textContent =
      focusTasks.length === 0
        ? 'Nothing overdue or pending today'
        : `${focusTasks.length} ${focusTasks.length === 1 ? 'task' : 'tasks'} requiring focus`;

    dom.todaysFocusContainer.textContent = '';
    if (focusTasks.length === 0) {
      dom.todaysFocusContainer.appendChild(
        buildEmptyState({
          title: 'Clear agenda today',
          description: 'No pending tasks are due today or overdue. Enjoy the calm or plan ahead.',
          compact: true,
          showIllustration: false,
          secondaryAction: { label: 'Schedule for Today', onClick: () => openTaskModal('create', { dueDate: getLocalISODate(0) }) }
        })
      );
    } else {
      focusTasks.slice(0, 5).forEach((task) => {
        const overdue = isTaskOverdue(task);
        const item = el('div', 'focus-item');
        item.setAttribute('data-task-id', task.id);

        const checkLabel = el('label', 'task-checkbox');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        checkbox.setAttribute('data-action', 'toggle');
        checkbox.setAttribute('aria-label', `Complete "${task.title}"`);
        const visual = el('span', 'checkbox-visual');
        visual.appendChild(createSvgIcon([{ d: 'm5 12 4.5 4.5L19 7' }], 12, 2.7));
        checkLabel.append(checkbox, visual);

        const body = el('div', 'focus-item-body');
        body.appendChild(el('div', 'focus-item-title', task.title));

        const meta = el('div', 'focus-item-meta');
        meta.appendChild(el('span', '', task.category));
        meta.appendChild(el('span', '', '·'));
        const dueLabel = el('span', overdue ? 'focus-item-overdue' : '', overdue ? 'Overdue' : 'Due today');
        meta.appendChild(dueLabel);
        meta.appendChild(el('span', '', '·'));
        meta.appendChild(el('span', '', `${task.priority} priority`));

        body.appendChild(meta);
        item.append(checkLabel, body);
        dom.todaysFocusContainer.appendChild(item);
      });
    }

    // Category Snapshot Bars
    dom.categorySnapshotContainer.textContent = '';
    const totalTasks = state.tasks.length;
    VALID_CATEGORIES.forEach((cat) => {
      const catTasks = state.tasks.filter((t) => t.category === cat);
      const pendingInCat = catTasks.filter((t) => !t.completed).length;
      const pct = totalTasks === 0 ? 0 : Math.round((catTasks.length / totalTasks) * 100);

      const row = el('button', 'cat-snap-row');
      row.type = 'button';
      row.addEventListener('click', () => updateActiveView(`category:${cat}`));

      const top = el('div', 'cat-snap-top');
      const name = el('span', 'cat-snap-name');
      name.appendChild(el('span', `category-dot cat-${cat.toLowerCase()}`));
      name.appendChild(document.createTextNode(cat));

      const countText =
        catTasks.length === 0 ? '0 tasks' : `${pendingInCat} open · ${catTasks.length} total`;
      top.append(name, el('span', 'cat-snap-count', countText));

      const track = el('div', 'cat-snap-track');
      const fill = el('div', 'cat-snap-fill');
      fill.style.width = `${pct}%`;
      fill.style.backgroundColor = CATEGORY_COLORS[cat];
      track.appendChild(fill);

      row.append(top, track);
      dom.categorySnapshotContainer.appendChild(row);
    });
  }

  /* ------------------------------------------------------------------------
     Rendering — Task List Views (My Tasks, Today, Upcoming, Completed, Cat)
     ------------------------------------------------------------------------ */
  function getViewMetadata(view) {
    switch (view) {
      case 'today':
        return {
          title: 'Today',
          subtitle: 'Focus on tasks due today and clear anything overdue.'
        };
      case 'upcoming':
        return {
          title: 'Upcoming',
          subtitle: 'Stay ahead with a clear view of future-dated commitments.'
        };
      case 'completed':
        return {
          title: 'Completed',
          subtitle: 'A calm record of everything you have finished.'
        };
      case 'category:Work':
        return {
          title: 'Work',
          subtitle: 'Projects, meetings, and professional deliverables.'
        };
      case 'category:Personal':
        return {
          title: 'Personal',
          subtitle: 'Errands, routines, health, and everyday life.'
        };
      case 'category:Study':
        return {
          title: 'Study',
          subtitle: 'Learning goals, coursework, internships, and reading.'
        };
      case 'category:Other':
        return {
          title: 'Other',
          subtitle: 'Miscellaneous notes, ideas, and side tasks.'
        };
      case 'all':
      default:
        return {
          title: 'My Tasks',
          subtitle: 'View, search, filter, and organize everything in one place.'
        };
    }
  }

  function renderTaskGroupCard(label, tasksList, options = {}) {
    const card = el('div', 'task-group-card');
    if (options.showHeader !== false) {
      const header = el('div', 'task-group-header');
      const title = el('h2', `task-group-title${options.isOverdue ? ' is-overdue' : ''}`, label);
      const count = el('span', 'task-group-count', String(tasksList.length));
      header.append(title, count);
      card.appendChild(header);
    }
    tasksList.forEach((task) => {
      card.appendChild(buildTaskRow(task));
    });
    return card;
  }

  function renderTasks() {
    const meta = getViewMetadata(state.activeView);
    dom.tasksViewHeading.textContent = meta.title;
    dom.tasksViewSubtitle.textContent = meta.subtitle;

    const isCategoryView = state.activeView.startsWith('category:');
    dom.categoryFilterWrap.hidden = isCategoryView;

    // Sync filter pills UI
    dom.statusFilterPills.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.classList.toggle('active', pill.getAttribute('data-filter') === state.statusFilter);
    });
    dom.categoryFilterSelect.value = state.categoryFilter;
    dom.sortSelect.value = state.sortBy;

    const hasActiveFilters =
      state.statusFilter !== 'all' ||
      (!isCategoryView && state.categoryFilter !== 'all') ||
      state.searchQuery.trim().length > 0 ||
      state.sortBy !== 'newest';
    dom.clearFiltersBtn.hidden = !hasActiveFilters;

    // Pipeline: View -> Search -> Filter -> Sort
    const inView = getTasksForActiveView(state.tasks);
    const searched = searchTasks(inView, state.searchQuery);
    const filtered = filterTasks(searched);
    const sorted = sortTasks(filtered, state.sortBy);

    // Results metadata line
    dom.resultsCountText.textContent =
      sorted.length === 1 ? 'Showing 1 task' : `Showing ${sorted.length} tasks`;

    if (state.searchQuery.trim()) {
      dom.activeSearchNote.hidden = false;
      dom.activeSearchNote.textContent = `Filtered by search: "${state.searchQuery.trim()}"`;
    } else {
      dom.activeSearchNote.hidden = true;
      dom.activeSearchNote.textContent = '';
    }

    // Clear container and render
    dom.mainTasksContainer.textContent = '';

    if (sorted.length === 0) {
      const hasCriteria =
        state.searchQuery.trim() ||
        state.statusFilter !== 'all' ||
        (!isCategoryView && state.categoryFilter !== 'all');

      if (hasCriteria) {
        dom.mainTasksContainer.appendChild(
          buildEmptyState({
            title: 'No tasks match these filters',
            description: 'Try adjusting your search query, status filter, or category selection.',
            bordered: true,
            showIllustration: false,
            primaryAction: { label: 'Clear Filters', onClick: clearFilters }
          })
        );
      } else {
        const emptyMessages = {
          today: {
            title: 'Your day is wide open',
            desc: 'Nothing is overdue or due today. Add a priority task to focus your day.'
          },
          upcoming: {
            title: 'No upcoming tasks scheduled',
            desc: 'Assign a future due date to any task and it will appear here automatically.'
          },
          completed: {
            title: 'No completed tasks yet',
            desc: 'Check off a task anywhere in TaskFlow to keep a record of your progress.'
          }
        };
        const msg = emptyMessages[state.activeView] || {
          title: `No tasks in ${meta.title} yet`,
          desc: 'Create a new task to get started organizing this view.'
        };
        const presetCategory = isCategoryView ? state.activeView.split(':')[1] : 'Work';
        const presetDate =
          state.activeView === 'today'
            ? getLocalISODate(0)
            : state.activeView === 'upcoming'
              ? getLocalISODate(1)
              : '';

        dom.mainTasksContainer.appendChild(
          buildEmptyState({
            title: msg.title,
            description: msg.desc,
            bordered: true,
            primaryAction:
              state.activeView === 'completed'
                ? null
                : {
                    label: 'Create Task',
                    onClick: () =>
                      openTaskModal('create', {
                        category: presetCategory,
                        dueDate: presetDate
                      })
                  }
          })
        );
      }
      return;
    }

    // Grouped rendering for Today view (Overdue vs Due Today)
    if (state.activeView === 'today') {
      const overdueTasks = sorted.filter((t) => isTaskOverdue(t));
      const dueTodayTasks = sorted.filter((t) => !isTaskOverdue(t));
      if (overdueTasks.length > 0) {
        dom.mainTasksContainer.appendChild(
          renderTaskGroupCard('Overdue', overdueTasks, { isOverdue: true })
        );
      }
      if (dueTodayTasks.length > 0) {
        dom.mainTasksContainer.appendChild(renderTaskGroupCard('Due Today', dueTodayTasks));
      }
      return;
    }

    // Grouped rendering for Upcoming view (Tomorrow, This Week, Later)
    if (state.activeView === 'upcoming') {
      const tomorrow = [];
      const thisWeek = [];
      const later = [];
      sorted.forEach((task) => {
        const diff = getDayDiffFromToday(task.dueDate);
        if (diff === 1) tomorrow.push(task);
        else if (diff !== null && diff <= 7) thisWeek.push(task);
        else later.push(task);
      });
      if (tomorrow.length > 0) {
        dom.mainTasksContainer.appendChild(renderTaskGroupCard('Tomorrow', tomorrow));
      }
      if (thisWeek.length > 0) {
        dom.mainTasksContainer.appendChild(renderTaskGroupCard('Next 7 Days', thisWeek));
      }
      if (later.length > 0) {
        dom.mainTasksContainer.appendChild(renderTaskGroupCard('Later', later));
      }
      return;
    }

    // Default single clean card surface
    dom.mainTasksContainer.appendChild(
      renderTaskGroupCard(meta.title, sorted, { showHeader: false })
    );
  }

  /* ------------------------------------------------------------------------
     View Switching & Complete UI Refresh
     ------------------------------------------------------------------------ */
  function updateActiveView(view) {
    state.activeView = view;
    closeMobileSidebar();
    closeStatusPopover();

    dom.viewOverview.hidden = view !== 'overview';
    dom.viewSettings.hidden = view !== 'settings';
    dom.viewTasks.hidden = view === 'overview' || view === 'settings';

    // Reset category dropdown when switching into a category view
    if (view.startsWith('category:')) {
      state.categoryFilter = 'all';
    }

    renderNavigation();
    refreshAllUI();

    // Update hash gracefully for clean bookmarking
    const hashValue = view === 'overview' ? '#overview' : `#${view}`;
    if (window.location.hash !== hashValue) {
      history.replaceState(null, '', hashValue);
    }

    // Return focus scroll smoothly to top
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function refreshAllUI() {
    renderNavigation();
    renderStatistics();
    if (state.activeView === 'overview') {
      renderDashboard();
    } else if (state.activeView !== 'settings') {
      renderTasks();
    }
  }

  function clearFilters() {
    state.statusFilter = 'all';
    state.categoryFilter = 'all';
    state.sortBy = 'newest';
    clearSearch(true);
    renderTasks();
  }

  function clearSearch(silent) {
    state.searchQuery = '';
    dom.searchInput.value = '';
    dom.searchClearBtn.hidden = true;
    dom.searchBox.classList.remove('has-value');
    if (!silent) refreshAllUI();
  }

  /* ------------------------------------------------------------------------
     Task Modal (Create & Edit)
     ------------------------------------------------------------------------ */
  function getFocusableElements(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
  }

  function openTaskModal(mode = 'create', data = {}) {
    closeStatusPopover();
    state.lastFocusedElement = document.activeElement;
    state.editingTaskId = mode === 'edit' ? data.id : null;

    dom.taskForm.reset();
    dom.taskTitleError.hidden = true;
    dom.taskTitleError.textContent = '';
    dom.taskTitleInput.classList.remove('is-invalid');

    if (mode === 'edit' && data.id) {
      dom.taskModalTitle.textContent = 'Edit Task';
      dom.taskModalSubtitle.textContent = 'Update task details, due date, or priority.';
      dom.taskModalSubmit.textContent = 'Save Changes';

      dom.taskIdInput.value = data.id;
      dom.taskTitleInput.value = data.title || '';
      dom.taskDescInput.value = data.description || '';
      dom.taskDueInput.value = data.dueDate || '';
      dom.taskCategoryInput.value = VALID_CATEGORIES.includes(data.category) ? data.category : 'Work';

      const prioRadio = dom.taskForm.querySelector(
        `input[name="task-priority"][value="${data.priority || 'Medium'}"]`
      );
      if (prioRadio) prioRadio.checked = true;
    } else {
      dom.taskModalTitle.textContent = 'Create New Task';
      dom.taskModalSubtitle.textContent = 'Capture what matters and give it a clear place in your day.';
      dom.taskModalSubmit.textContent = 'Create Task';

      dom.taskIdInput.value = '';
      dom.taskTitleInput.value = data.title || '';
      dom.taskDescInput.value = data.description || '';

      // Sensible default due date based on active view unless explicitly passed
      let defaultDate = '';
      if (data.dueDate !== undefined) {
        defaultDate = data.dueDate;
      } else if (state.activeView === 'today') {
        defaultDate = getLocalISODate(0);
      } else if (state.activeView === 'upcoming') {
        defaultDate = getLocalISODate(1);
      }
      dom.taskDueInput.value = defaultDate;

      // Sensible default category
      let defaultCategory = 'Work';
      if (data.category && VALID_CATEGORIES.includes(data.category)) {
        defaultCategory = data.category;
      } else if (state.activeView.startsWith('category:')) {
        defaultCategory = state.activeView.split(':')[1];
      }
      dom.taskCategoryInput.value = defaultCategory;

      const prio = VALID_PRIORITIES.includes(data.priority) ? data.priority : 'Medium';
      const prioRadio = dom.taskForm.querySelector(`input[name="task-priority"][value="${prio}"]`);
      if (prioRadio) prioRadio.checked = true;
    }

    updateDescCounter();
    dom.taskModalOverlay.hidden = false;
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      dom.taskTitleInput.focus();
    });
  }

  function closeTaskModal() {
    dom.taskModalOverlay.hidden = true;
    state.editingTaskId = null;
    document.body.style.overflow = '';
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
      state.lastFocusedElement = null;
    }
  }

  function updateDescCounter() {
    const len = dom.taskDescInput.value.length;
    dom.taskDescCounter.textContent = `${len} / 400`;
  }

  function isTaskModalDirty() {
    if (state.editingTaskId) {
      const existing = state.tasks.find((t) => t.id === state.editingTaskId);
      if (!existing) return false;
      const prio = (dom.taskForm.querySelector('input[name="task-priority"]:checked') || {}).value || 'Medium';
      return (
        dom.taskTitleInput.value.trim() !== existing.title ||
        dom.taskDescInput.value.trim() !== existing.description ||
        dom.taskDueInput.value !== existing.dueDate ||
        dom.taskCategoryInput.value !== existing.category ||
        prio !== existing.priority
      );
    }
    return dom.taskTitleInput.value.trim().length > 0 || dom.taskDescInput.value.trim().length > 0;
  }

  /* ------------------------------------------------------------------------
     Confirmation Dialog
     ------------------------------------------------------------------------ */
  function openConfirmDialog({ title, message, confirmLabel = 'Delete', onConfirm }) {
    state.lastFocusedElement = document.activeElement;
    state.confirmCallback = onConfirm;
    dom.confirmTitle.textContent = title;
    dom.confirmMessage.textContent = message;
    dom.confirmActionBtn.textContent = confirmLabel;
    dom.confirmModalOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      dom.confirmCancelBtn.focus();
    });
  }

  function closeConfirmDialog() {
    dom.confirmModalOverlay.hidden = true;
    state.confirmCallback = null;
    if (dom.taskModalOverlay.hidden) {
      document.body.style.overflow = '';
    }
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
      state.lastFocusedElement = null;
    }
  }

  /* ------------------------------------------------------------------------
     Toast Notifications
     ------------------------------------------------------------------------ */
  function showToast(message, type = 'success', action = null) {
    const toast = el('div', `toast toast--${type}`);
    toast.setAttribute('role', 'status');

    let iconPaths;
    if (type === 'error') {
      iconPaths = [
        { tag: 'circle', cx: '12', cy: '12', r: '9' },
        { d: 'M12 8v4M12 16h.01' }
      ];
    } else if (type === 'info') {
      iconPaths = [
        { tag: 'circle', cx: '12', cy: '12', r: '9' },
        { d: 'M12 16v-4M12 8h.01' }
      ];
    } else {
      iconPaths = [
        { tag: 'circle', cx: '12', cy: '12', r: '9' },
        { d: 'm8.5 12 2.5 2.5 4.5-5' }
      ];
    }

    const icon = createSvgIcon(iconPaths, 16, 2);
    icon.classList.add('toast-icon');
    toast.appendChild(icon);
    toast.appendChild(el('span', 'toast-message', message));

    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      toast.classList.add('toast--exit');
      setTimeout(() => toast.remove(), 200);
    };

    if (action && action.label && typeof action.onClick === 'function') {
      const actionBtn = el('button', 'toast-action', action.label);
      actionBtn.type = 'button';
      actionBtn.addEventListener('click', () => {
        action.onClick();
        dismiss();
      });
      toast.appendChild(actionBtn);
    }

    // Keep toast stack neat (max 3 visible)
    while (dom.toastContainer.children.length >= 3) {
      dom.toastContainer.firstElementChild.remove();
    }

    dom.toastContainer.appendChild(toast);
    setTimeout(dismiss, action ? 4800 : 3000);
  }

  /* ------------------------------------------------------------------------
     Sidebar Drawer & Status Popover
     ------------------------------------------------------------------------ */
  function openMobileSidebar() {
    dom.sidebar.classList.add('is-open');
    dom.sidebarBackdrop.hidden = false;
    dom.mobileMenuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileSidebar() {
    dom.sidebar.classList.remove('is-open');
    dom.sidebarBackdrop.hidden = true;
    dom.mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function toggleStatusPopover() {
    const isHidden = dom.statusPopover.hidden;
    dom.statusPopover.hidden = !isHidden;
    dom.statusIndicatorBtn.setAttribute('aria-expanded', String(isHidden));
  }

  function closeStatusPopover() {
    dom.statusPopover.hidden = true;
    dom.statusIndicatorBtn.setAttribute('aria-expanded', 'false');
  }

  /* ------------------------------------------------------------------------
     Settings Actions (Theme, Density, Samples, Export, Clear, Reset)
     ------------------------------------------------------------------------ */
  function setTheme(theme) {
    state.settings.theme = theme === 'dark' ? 'dark' : 'light';
    saveSettings();
    applySettings();
  }

  function loadSampleTasks() {
    const existingTitles = new Set(state.tasks.map((t) => t.title.toLowerCase()));
    const samples = [
      {
        title: 'Finalize TaskFlow UI review notes',
        description: 'Check contrast, spacing alignment, and mobile drawer responsiveness before submission.',
        dueDate: getLocalISODate(0),
        priority: 'High',
        category: 'Study',
        completed: false
      },
      {
        title: 'Prepare weekly team standup update',
        description: 'Summarize completed frontend milestones and flag blockers for Q1 planning.',
        dueDate: getLocalISODate(0),
        priority: 'Medium',
        category: 'Work',
        completed: false
      },
      {
        title: 'Submit internship repository link',
        description: 'Verify README screenshots, clean commit history, and Live Server instructions.',
        dueDate: getLocalISODate(-1),
        priority: 'High',
        category: 'Study',
        completed: false
      },
      {
        title: 'Evening 30-minute walk',
        description: 'Unplug from screens and reset energy after wrapping up coding work.',
        dueDate: getLocalISODate(1),
        priority: 'Low',
        category: 'Personal',
        completed: false
      },
      {
        title: 'Refactor CSS custom property tokens',
        description: 'Ensure dark mode colors preserve crisp legibility across modals and badges.',
        dueDate: getLocalISODate(3),
        priority: 'Medium',
        category: 'Work',
        completed: false
      },
      {
        title: 'Backup project notes to cloud drive',
        description: 'Archive exported JSON backup and design reference checklist.',
        dueDate: getLocalISODate(-2),
        priority: 'Low',
        category: 'Other',
        completed: true
      }
    ];

    let added = 0;
    const now = Date.now();
    samples.forEach((sample, idx) => {
      if (!existingTitles.has(sample.title.toLowerCase())) {
        state.tasks.push({
          id: generateUniqueId(),
          title: sample.title,
          description: sample.description,
          dueDate: sample.dueDate,
          priority: sample.priority,
          category: sample.category,
          completed: sample.completed,
          createdAt: new Date(now - idx * 60000).toISOString()
        });
        added += 1;
      }
    });

    if (added === 0) {
      showToast('Sample tasks are already in your workspace.', 'info');
      return;
    }

    saveTasks();
    refreshAllUI();
    showToast(`Loaded ${added} sample ${added === 1 ? 'task' : 'tasks'}.`, 'success');
  }

  function exportTasksJson() {
    if (state.tasks.length === 0) {
      showToast('There are no tasks to export yet.', 'info');
      return;
    }
    const payload = {
      application: 'TaskFlow',
      exportedAt: new Date().toISOString(),
      taskCount: state.tasks.length,
      tasks: state.tasks
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-backup-${getLocalISODate(0)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Tasks exported as JSON.', 'success');
  }

  function confirmClearCompleted() {
    const completedCount = state.tasks.filter((t) => t.completed).length;
    if (completedCount === 0) return;
    openConfirmDialog({
      title: 'Clear completed tasks?',
      message: `This will permanently remove ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'} from your workspace.`,
      confirmLabel: 'Clear Completed',
      onConfirm: () => {
        state.tasks = state.tasks.filter((t) => !t.completed);
        saveTasks();
        refreshAllUI();
        showToast(`Removed ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}.`, 'info');
      }
    });
  }

  function confirmClearAllTasks() {
    if (state.tasks.length === 0) return;
    openConfirmDialog({
      title: 'Delete all tasks?',
      message: `You are about to permanently remove all ${state.tasks.length} tasks. Your workspace settings will remain intact.`,
      confirmLabel: 'Delete All',
      onConfirm: () => {
        state.tasks = [];
        saveTasks();
        refreshAllUI();
        showToast('All tasks have been cleared.', 'info');
      }
    });
  }

  function confirmResetApplication() {
    openConfirmDialog({
      title: 'Reset TaskFlow?',
      message: 'This will remove all tasks, restore default profile settings, and reset the theme to Warm Ivory.',
      confirmLabel: 'Reset App',
      onConfirm: () => {
        try {
          localStorage.removeItem(STORAGE_KEYS.TASKS);
          localStorage.removeItem(STORAGE_KEYS.SETTINGS);
        } catch (err) {
          // Ignore
        }
        state.tasks = [];
        state.settings = { ...DEFAULT_SETTINGS };
        state.statusFilter = 'all';
        state.categoryFilter = 'all';
        state.sortBy = 'newest';
        clearSearch(true);
        applySettings();
        updateActiveView('overview');
        showToast('TaskFlow has been reset to defaults.', 'info');
      }
    });
  }

  /* ------------------------------------------------------------------------
     Event Binding (with Event Delegation)
     ------------------------------------------------------------------------ */
  function handleTaskListAction(event) {
    const toggleInput = event.target.closest('input[data-action="toggle"]');
    if (toggleInput) {
      const row = toggleInput.closest('[data-task-id]');
      if (row) {
        toggleTaskCompletion(row.getAttribute('data-task-id'));
      }
      return;
    }

    const actionBtn = event.target.closest('button[data-action]');
    if (!actionBtn) return;

    const row = actionBtn.closest('[data-task-id]');
    if (!row) return;
    const taskId = row.getAttribute('data-task-id');
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    const action = actionBtn.getAttribute('data-action');
    if (action === 'edit') {
      openTaskModal('edit', task);
    } else if (action === 'delete') {
      openConfirmDialog({
        title: 'Delete task?',
        message: `Are you sure you want to delete "${task.title}"? This removes it from local storage.`,
        confirmLabel: 'Delete',
        onConfirm: () => deleteTask(taskId)
      });
    }
  }

  function bindEvents() {
    // Sidebar navigation (event delegation)
    dom.sidebar.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-view]');
      if (navBtn) {
        updateActiveView(navBtn.getAttribute('data-view'));
      }
    });

    dom.brandLink.addEventListener('click', (e) => {
      e.preventDefault();
      updateActiveView('overview');
    });

    // Mobile drawer controls
    dom.mobileMenuBtn.addEventListener('click', openMobileSidebar);
    dom.sidebarCloseBtn.addEventListener('click', closeMobileSidebar);
    dom.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    // Desktop sidebar collapse toggle
    dom.collapseSidebarBtn.addEventListener('click', () => {
      state.settings.sidebarCollapsed = !state.settings.sidebarCollapsed;
      saveSettings();
      applySettings();
    });

    // Header actions
    dom.headerAddBtn.addEventListener('click', () => openTaskModal('create'));
    dom.viewAddTaskBtn.addEventListener('click', () => openTaskModal('create'));
    dom.clearCompletedBtn.addEventListener('click', confirmClearCompleted);

    dom.themeToggleBtn.addEventListener('click', () => {
      setTheme(state.settings.theme === 'dark' ? 'light' : 'dark');
    });

    // Status Popover
    dom.statusIndicatorBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleStatusPopover();
    });

    dom.popoverGoToday.addEventListener('click', () => {
      closeStatusPopover();
      updateActiveView('today');
    });

    document.addEventListener('click', (e) => {
      if (!dom.statusPopover.hidden && !e.target.closest('.status-menu-wrap')) {
        closeStatusPopover();
      }
    });

    // Overview links
    dom.overviewViewAllBtn.addEventListener('click', () => updateActiveView('all'));
    dom.overviewOpenTodayBtn.addEventListener('click', () => updateActiveView('today'));

    // Search input
    dom.searchInput.addEventListener('input', () => {
      state.searchQuery = dom.searchInput.value;
      const hasValue = state.searchQuery.length > 0;
      dom.searchClearBtn.hidden = !hasValue;
      dom.searchBox.classList.toggle('has-value', hasValue);
      if (state.activeView === 'settings') {
        updateActiveView('all');
        return;
      }
      refreshAllUI();
    });

    dom.searchClearBtn.addEventListener('click', () => {
      clearSearch(false);
      dom.searchInput.focus();
    });

    // Quick Add Form
    dom.quickAddForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = dom.quickAddInput.value.trim();
      if (!title) {
        dom.quickAddInput.focus();
        showToast('Enter a task title first.', 'error');
        return;
      }
      createTask({
        title,
        dueDate: getLocalISODate(0),
        category: dom.quickAddCategory.value,
        priority: dom.quickAddPriority.value
      });
      dom.quickAddInput.value = '';
    });

    dom.quickAddExpand.addEventListener('click', () => {
      openTaskModal('create', {
        title: dom.quickAddInput.value.trim(),
        dueDate: getLocalISODate(0),
        category: dom.quickAddCategory.value,
        priority: dom.quickAddPriority.value
      });
      dom.quickAddInput.value = '';
    });

    // Filter & Sort Toolbar
    dom.statusFilterPills.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill[data-filter]');
      if (!pill) return;
      state.statusFilter = pill.getAttribute('data-filter');
      renderTasks();
    });

    dom.categoryFilterSelect.addEventListener('change', () => {
      state.categoryFilter = dom.categoryFilterSelect.value;
      renderTasks();
    });

    dom.sortSelect.addEventListener('change', () => {
      state.sortBy = dom.sortSelect.value;
      renderTasks();
    });

    dom.clearFiltersBtn.addEventListener('click', clearFilters);

    // Event delegation for task rows across all task containers
    [dom.recentTasksContainer, dom.todaysFocusContainer, dom.mainTasksContainer].forEach((container) => {
      container.addEventListener('click', handleTaskListAction);
    });

    // Task Modal
    dom.taskModalClose.addEventListener('click', closeTaskModal);
    dom.taskModalCancel.addEventListener('click', closeTaskModal);

    dom.taskModalOverlay.addEventListener('mousedown', (e) => {
      state.modalMouseDownOnOverlay = e.target === dom.taskModalOverlay;
    });

    dom.taskModalOverlay.addEventListener('mouseup', (e) => {
      if (state.modalMouseDownOnOverlay && e.target === dom.taskModalOverlay) {
        // Safe outside click: only close when user hasn't typed unsaved changes
        if (!isTaskModalDirty()) {
          closeTaskModal();
        } else {
          showToast('Use Cancel or Close to discard unsaved changes.', 'info');
        }
      }
      state.modalMouseDownOnOverlay = false;
    });

    dom.taskTitleInput.addEventListener('input', () => {
      if (dom.taskTitleInput.value.trim()) {
        dom.taskTitleError.hidden = true;
        dom.taskTitleInput.classList.remove('is-invalid');
      }
    });

    dom.taskDescInput.addEventListener('input', updateDescCounter);

    // Quick due date chips inside modal
    dom.taskForm.querySelectorAll('[data-date-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const preset = chip.getAttribute('data-date-preset');
        if (preset === 'today') dom.taskDueInput.value = getLocalISODate(0);
        else if (preset === 'tomorrow') dom.taskDueInput.value = getLocalISODate(1);
        else if (preset === 'nextweek') dom.taskDueInput.value = getLocalISODate(7);
        else dom.taskDueInput.value = '';
      });
    });

    dom.taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = dom.taskTitleInput.value.trim();
      if (!title) {
        dom.taskTitleError.textContent = 'Please enter a task title.';
        dom.taskTitleError.hidden = false;
        dom.taskTitleInput.classList.add('is-invalid');
        dom.taskTitleInput.focus();
        return;
      }

      const checkedPriority = dom.taskForm.querySelector('input[name="task-priority"]:checked');
      const payload = {
        title,
        description: dom.taskDescInput.value.trim(),
        dueDate: dom.taskDueInput.value,
        category: dom.taskCategoryInput.value,
        priority: checkedPriority ? checkedPriority.value : 'Medium'
      };

      const editingId = state.editingTaskId;
      closeTaskModal();

      if (editingId) {
        updateTask(editingId, payload);
      } else {
        createTask(payload);
      }
    });

    // Confirmation Dialog
    dom.confirmCancelBtn.addEventListener('click', closeConfirmDialog);
    dom.confirmActionBtn.addEventListener('click', () => {
      const cb = state.confirmCallback;
      closeConfirmDialog();
      if (typeof cb === 'function') cb();
    });

    dom.confirmModalOverlay.addEventListener('mousedown', (e) => {
      state.confirmMouseDownOnOverlay = e.target === dom.confirmModalOverlay;
    });
    dom.confirmModalOverlay.addEventListener('mouseup', (e) => {
      if (state.confirmMouseDownOnOverlay && e.target === dom.confirmModalOverlay) {
        closeConfirmDialog();
      }
      state.confirmMouseDownOnOverlay = false;
    });

    // Settings Form & Controls
    dom.workspaceSettingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = dom.settingsUserName.value.trim();
      const workspace = dom.settingsWorkspaceName.value.trim();
      if (!name || !workspace) {
        showToast('Display name and workspace name cannot be empty.', 'error');
        return;
      }
      state.settings.userName = name.slice(0, 40);
      state.settings.workspaceName = workspace.slice(0, 48);
      saveSettings();
      applySettings();
      showToast('Workspace profile updated.', 'success');
    });

    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTheme(btn.getAttribute('data-theme-choice'));
        showToast(`Switched to ${state.settings.theme === 'dark' ? 'Dark' : 'Light'} theme.`, 'info');
      });
    });

    document.querySelectorAll('[data-density-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.density = btn.getAttribute('data-density-choice') === 'compact' ? 'compact' : 'comfortable';
        saveSettings();
        applySettings();
        showToast(`List density set to ${state.settings.density}.`, 'info');
      });
    });

    dom.loadSampleBtn.addEventListener('click', loadSampleTasks);
    dom.exportTasksBtn.addEventListener('click', exportTasksJson);
    dom.settingsClearCompletedBtn.addEventListener('click', confirmClearCompleted);
    dom.clearAllTasksBtn.addEventListener('click', confirmClearAllTasks);
    dom.resetAppBtn.addEventListener('click', confirmResetApplication);

    // Keyboard shortcuts & dialog focus trap
    document.addEventListener('keydown', (e) => {
      // Escape closes active overlays
      if (e.key === 'Escape') {
        if (!dom.confirmModalOverlay.hidden) {
          closeConfirmDialog();
          return;
        }
        if (!dom.taskModalOverlay.hidden) {
          closeTaskModal();
          return;
        }
        if (!dom.statusPopover.hidden) {
          closeStatusPopover();
          return;
        }
        if (dom.sidebar.classList.contains('is-open')) {
          closeMobileSidebar();
          return;
        }
      }

      // Focus trap inside active modal
      if (e.key === 'Tab') {
        const activeOverlay = !dom.confirmModalOverlay.hidden
          ? dom.confirmModal
          : !dom.taskModalOverlay.hidden
            ? dom.taskModal
            : null;
        if (activeOverlay) {
          const focusable = getFocusableElements(activeOverlay);
          if (focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }

      // Global shortcuts when not typing in an input or inside a modal
      const target = e.target;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      const modalOpen = !dom.taskModalOverlay.hidden || !dom.confirmModalOverlay.hidden;

      if (!isTyping && !modalOpen && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === '/') {
          e.preventDefault();
          dom.searchInput.focus();
        } else if (e.key.toLowerCase() === 'n') {
          e.preventDefault();
          openTaskModal('create');
        }
      }
    });

    // Sync cross-tab localStorage changes cleanly
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEYS.TASKS) {
        loadTasks();
        refreshAllUI();
      } else if (e.key === STORAGE_KEYS.SETTINGS) {
        loadSettings();
        applySettings();
      }
    });

    // Support direct URL hash navigation & browser back/forward
    window.addEventListener('hashchange', () => {
      const targetView = resolveInitialView();
      if (targetView !== state.activeView) {
        updateActiveView(targetView);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Initialization
     ------------------------------------------------------------------------ */
  function resolveInitialView() {
    const rawHash = (window.location.hash || '').replace(/^#/, '');
    const allowed = [
      'overview',
      'all',
      'today',
      'upcoming',
      'completed',
      'settings',
      'category:Work',
      'category:Personal',
      'category:Study',
      'category:Other'
    ];
    return allowed.includes(rawHash) ? rawHash : 'overview';
  }

  function initializeApp() {
    cacheDom();
    loadSettings();
    loadTasks();
    applySettings();
    updateDateAndGreeting();
    bindEvents();

    const initialView = resolveInitialView();
    updateActiveView(initialView);

    // Refresh date/greeting every minute in case tab stays open past midnight
    setInterval(updateDateAndGreeting, 60000);
  }

  document.addEventListener('DOMContentLoaded', initializeApp);
})();
