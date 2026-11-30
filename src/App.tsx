import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { StatsOverview } from './components/StatsOverview';
import { DueTodayBanner } from './components/DueTodayBanner';
import { FilterBar } from './components/FilterBar';
import { TodoCard } from './components/TodoCard';
import { AddTaskModal } from './components/AddTaskModal';
import { EditTaskModal } from './components/EditTaskModal';
import { HistoryModal } from './components/HistoryModal';
import { TodoItem, FilterState } from './types/todo';
import { loadTodos, saveTodos, loadCategories, saveCategories, normalizeRecurringTasks } from './utils/storage';
import { getCurrentPeriodKey, getDueTodayInfo, getOverdueInfo } from './utils/dateUtils';
import { fetchFromCloud, saveToCloud, SyncState } from './utils/cloudSync';
import { Plus, CheckSquare, Zap } from 'lucide-react';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<TodoItem[]>(() => loadTodos());
  const [categories, setCategories] = useState<string[]>(() => loadCategories());
  const [syncState, setSyncState] = useState<SyncState>('local_only');
  
  // Theme state (Dark / Light)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('taskpulse_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'dark'; // default to luxurious dark mode
  });

  // Apply theme class to document element
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    localStorage.setItem('taskpulse_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Initial cloud fetch from Netlify Blobs with automatic cycle rollover
  useEffect(() => {
    fetchFromCloud().then((cloudData) => {
      if (cloudData) {
        if (Array.isArray(cloudData.todos) && cloudData.todos.length > 0) {
          const normalized = normalizeRecurringTasks(cloudData.todos);
          setTodos(normalized);
          saveTodos(normalized);
          saveToCloud(normalized, cloudData.categories || categories, setSyncState);
        }
        if (Array.isArray(cloudData.categories) && cloudData.categories.length > 0) {
          setCategories(cloudData.categories);
        }
        setSyncState('synced');
      }
    });
  }, []);

  // Ensure tasks whose calendar period has rolled over (e.g. from Nov to Dec) automatically reset for the new cycle
  useEffect(() => {
    const normalized = normalizeRecurringTasks(todos);
    const hasChanges = normalized.some((t, i) => 
      t.isCompleted !== todos[i]?.isCompleted || 
      t.currentPeriodKey !== todos[i]?.currentPeriodKey
    );
    if (hasChanges) {
      setTodos(normalized);
      saveTodos(normalized);
      saveToCloud(normalized, categories, setSyncState);
    }
  }, [todos, categories]);

  // Default view: 'due_today' for immediate single-look efficiency!
  const [filter, setFilter] = useState<FilterState>({
    view: 'due_today',
    category: 'all',
    status: 'active', // default to active tasks for immediate action
    searchQuery: '',
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<TodoItem | null>(null);
  const [historyTodo, setHistoryTodo] = useState<TodoItem | null>(null);

  // Sync to local storage & Netlify Blobs cloud
  useEffect(() => {
    saveTodos(todos);
    saveCategories(categories);
    saveToCloud(todos, categories, setSyncState);
  }, [todos, categories]);

  const handleAddCategory = (newCat: string) => {
    if (!categories.includes(newCat)) {
      setCategories((prev) => [...prev, newCat]);
    }
  };

  // Tasks due today
  const dueTodayTasks = useMemo(() => {
    return todos.filter((t) => getDueTodayInfo(t).isDue);
  }, [todos]);

  // Tasks overdue
  const overdueTasks = useMemo(() => {
    return todos.filter((t) => getOverdueInfo(t).isOverdue);
  }, [todos]);

  // Monthly tasks count
  const monthlyTodosCount = useMemo(() => {
    return todos.filter((t) => t.recurrence === 'monthly').length;
  }, [todos]);

  const currentMonthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(new Date());

  // Completed today count
  const todayKey = getCurrentPeriodKey('daily');
  const completedTodayCount = useMemo(() => {
    return todos.filter((t) => {
      if (!t.isCompleted || !t.lastCompletedAt) return false;
      return t.lastCompletedAt.startsWith(todayKey);
    }).length;
  }, [todos, todayKey]);

  // Handle Complete Toggle
  const handleToggleComplete = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;

        const willBeCompleted = !t.isCompleted;
        const nowIso = new Date().toISOString();
        let history = [...(t.completionHistory || [])];

        if (willBeCompleted) {
          if (t.recurrence !== 'once') {
            const existingIdx = history.findIndex((h) => h.periodKey === t.currentPeriodKey);
            if (existingIdx >= 0) {
              history[existingIdx] = { periodKey: t.currentPeriodKey, completedAt: nowIso };
            } else {
              history.push({ periodKey: t.currentPeriodKey, completedAt: nowIso });
            }
          }
        } else {
          if (t.recurrence !== 'once') {
            history = history.filter((h) => h.periodKey !== t.currentPeriodKey);
          }
        }

        return {
          ...t,
          isCompleted: willBeCompleted,
          lastCompletedAt: willBeCompleted ? nowIso : undefined,
          completionHistory: history,
          updatedAt: nowIso,
        };
      })
    );
  };

  // Reset Cycle manually
  const handleResetCycle = (id: string) => {
    setTodos((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              isCompleted: false,
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );
  };

  // Add Task
  const handleAddTask = (
    newTaskData: Omit<TodoItem, 'id' | 'createdAt' | 'updatedAt' | 'isCompleted' | 'completionHistory'>
  ) => {
    const nowIso = new Date().toISOString();
    const newTask: TodoItem = {
      ...newTaskData,
      id: 'task-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      isCompleted: false,
      completionHistory: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setTodos((prev) => [newTask, ...prev]);
  };

  // Edit Task
  const handleEditTask = (updated: TodoItem) => {
    setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  // Delete Task
  const handleDeleteTask = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  // Import Todos
  const handleImportTodos = (imported: TodoItem[]) => {
    setTodos(imported);
  };

  // Counts for tabs
  const activeCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    todos.forEach((t) => {
      if (!t.isCompleted) {
        counts.all = (counts.all || 0) + 1;
        counts[t.recurrence] = (counts[t.recurrence] || 0) + 1;
      }
    });
    return counts;
  }, [todos]);

  // Filtered Todos
  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      // View Filter
      if (filter.view === 'due_today') {
        const dueInfo = getDueTodayInfo(todo);
        if (filter.status === 'completed') {
          const completedToday = todo.isCompleted && todo.lastCompletedAt?.startsWith(todayKey);
          if (!completedToday) return false;
        } else if (filter.status === 'active') {
          if (!dueInfo.isDue) return false;
        } else {
          const completedToday = todo.isCompleted && todo.lastCompletedAt?.startsWith(todayKey);
          if (!dueInfo.isDue && !completedToday) return false;
        }
      } else if (filter.view === 'overdue') {
        const overdueInfo = getOverdueInfo(todo);
        if (filter.status === 'completed') {
          return false;
        }
        if (!overdueInfo.isOverdue) return false;
      } else if (filter.view !== 'all') {
        if (todo.recurrence !== filter.view) {
          return false;
        }
      }

      // Category filter
      if (filter.category !== 'all' && todo.category !== filter.category) {
        return false;
      }

      // Status filter
      if (filter.status === 'active' && todo.isCompleted) {
        return false;
      }
      if (filter.status === 'completed' && !todo.isCompleted) {
        return false;
      }

      // Search Query
      if (filter.searchQuery.trim()) {
        const q = filter.searchQuery.toLowerCase();
        const matchesTitle = todo.title.toLowerCase().includes(q);
        const matchesDesc = todo.description?.toLowerCase().includes(q) ?? false;
        const matchesTarget = todo.targetValue?.toLowerCase().includes(q) ?? false;
        if (!matchesTitle && !matchesDesc && !matchesTarget) {
          return false;
        }
      }

      return true;
    });
  }, [todos, filter, todayKey]);

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'theme-bg-dark text-slate-100' : 'theme-bg-light text-slate-900'} flex flex-col transition-colors duration-300 selection:bg-amber-500/20 selection:text-amber-600 dark:selection:text-amber-300`}>
      {/* Top Navbar */}
      <Navbar
        todos={todos}
        theme={theme}
        syncState={syncState}
        onToggleTheme={toggleTheme}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onImportTodos={handleImportTodos}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Welcome & Context Banner */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Todo & Target Orbit
              </h1>
              {filter.view === 'due_today' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20">
                  <Zap className="w-3.5 h-3.5 fill-slate-950" />
                  Due Today
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
              Track daily habits, weekly targets, credit card spend milestones & recurring bills.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Showing:</span>
            <span className="text-xs font-bold px-3 py-1 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-white/[0.08] text-amber-600 dark:text-amber-400 shadow-sm">
              {filteredTodos.length} {filteredTodos.length === 1 ? 'task' : 'tasks'}
            </span>
          </div>
        </div>

        {/* Due Today Spotlight Banner */}
        <DueTodayBanner
          dueTasks={dueTodayTasks}
          completedTodayCount={completedTodayCount}
          monthlyTasksCount={monthlyTodosCount}
          currentView={filter.view}
          onSelectDueTodayView={() => setFilter(f => ({ ...f, view: 'due_today', status: 'active' }))}
          onSelectMonthlyView={() => setFilter(f => ({ ...f, view: 'monthly', status: 'all' }))}
        />

        {/* Crisp Metric Cards */}
        <StatsOverview 
          todos={todos} 
          completedTodayCount={completedTodayCount}
          onSelectDueTodayView={() => setFilter(f => ({ ...f, view: 'due_today', status: 'active' }))}
          onSelectOverdueView={() => setFilter(f => ({ ...f, view: 'overdue', status: 'active' }))}
          onSelectMonthlyView={() => setFilter(f => ({ ...f, view: 'monthly', status: 'all' }))}
        />

        {/* Filter Bar (Tabs with Due Today front & center, Category, Search) */}
        <FilterBar
          filter={filter}
          categories={categories}
          onChangeFilter={setFilter}
          activeCounts={activeCounts}
          dueTodayCount={dueTodayTasks.length}
          overdueCount={overdueTasks.length}
        />

        {/* Task Cards Section */}
        {filteredTodos.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 dark:border-white/[0.08] p-8 sm:p-14 text-center bg-white/50 dark:bg-slate-900/30 backdrop-blur-xl shadow-sm">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-white/[0.08] text-slate-400 dark:text-slate-500 flex items-center justify-center mb-4 shadow-sm">
              <CheckSquare className="w-7 h-7" />
            </div>
            <h3 className="font-heading text-xl font-bold text-slate-800 dark:text-slate-100">
              {filter.view === 'due_today' 
                ? 'All caught up for today!' 
                : filter.view === 'overdue'
                ? 'No overdue tasks!'
                : 'No tasks in this view'}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto font-medium">
              {filter.view === 'due_today'
                ? 'No pending items need action today. Switch tabs to see upcoming weekly, monthly, or all tasks.'
                : filter.view === 'overdue'
                ? 'Great job! You have no missed deadlines or overdue tasks.'
                : filter.status === 'completed'
                ? 'No completed tasks yet in this view. Finish a task and check the box!'
                : 'No tasks match your active filters. Click Add Task to create one!'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {filter.view === 'due_today' && monthlyTodosCount > 0 && (
                <button
                  onClick={() => setFilter(f => ({ ...f, view: 'monthly', status: 'all' }))}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-100 font-bold text-xs sm:text-sm shadow-sm transition-all"
                >
                  View {currentMonthName} Goals ({monthlyTodosCount})
                </button>
              )}
              {filter.view === 'due_today' && (
                <button
                  onClick={() => setFilter(f => ({ ...f, view: 'all', status: 'all' }))}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm transition-all shadow-sm"
                >
                  View All Tasks
                </button>
              )}
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-slate-950 font-bold text-xs sm:text-sm shadow-md shadow-amber-500/25 transition-all"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Create a Task</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:gap-4">
            {filteredTodos.map((todo) => (
              <TodoCard
                key={todo.id}
                todo={todo}
                onToggleComplete={handleToggleComplete}
                onEdit={(t) => setEditingTodo(t)}
                onDelete={handleDeleteTask}
                onViewHistory={(t) => setHistoryTodo(t)}
                onResetCycle={handleResetCycle}
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Action Button for Mobile */}
      <div className="fixed sm:hidden bottom-6 right-6 z-40">
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-slate-950 flex items-center justify-center shadow-2xl shadow-amber-500/40 active:scale-95 transition-all"
          aria-label="Add Task"
        >
          <Plus className="w-7 h-7 stroke-[3]" />
        </button>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 dark:border-white/[0.06] py-6 text-center text-xs text-slate-500 dark:text-slate-400 font-medium">
        <p>TaskPulse • Continuous habit & target tracking with cycle rollover</p>
      </footer>

      {/* Modals */}
      <AddTaskModal
        isOpen={isAddModalOpen}
        categories={categories}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddTask}
        onAddCategory={handleAddCategory}
      />

      <EditTaskModal
        isOpen={Boolean(editingTodo)}
        todo={editingTodo}
        categories={categories}
        onClose={() => setEditingTodo(null)}
        onSave={handleEditTask}
        onAddCategory={handleAddCategory}
      />

      <HistoryModal
        isOpen={Boolean(historyTodo)}
        todo={historyTodo}
        onClose={() => setHistoryTodo(null)}
      />
    </div>
  );
};

export default App;
