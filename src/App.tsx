import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { StatsOverview } from './components/StatsOverview';
import { DueTodayBanner } from './components/DueTodayBanner';
import { FilterBar } from './components/FilterBar';
import { TodoCard } from './components/TodoCard';
import { AddTaskModal } from './components/AddTaskModal';
import { EditTaskModal } from './components/EditTaskModal';
import { HistoryModal } from './components/HistoryModal';
import { TodoItem, FilterState, ViewFilter } from './types/todo';
import { loadTodos, saveTodos, loadCategories, saveCategories } from './utils/storage';
import { getCurrentPeriodKey, getDueTodayInfo, getOverdueInfo } from './utils/dateUtils';
import { Plus, CheckSquare, Zap, Sparkles } from 'lucide-react';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<TodoItem[]>(() => loadTodos());
  const [categories, setCategories] = useState<string[]>(() => loadCategories());
  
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

  // Sync to localStorage
  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  useEffect(() => {
    saveCategories(categories);
  }, [categories]);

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
          // Record in history if recurring
          if (t.recurrence !== 'once') {
            const existingIdx = history.findIndex((h) => h.periodKey === t.currentPeriodKey);
            if (existingIdx >= 0) {
              history[existingIdx] = { periodKey: t.currentPeriodKey, completedAt: nowIso };
            } else {
              history.push({ periodKey: t.currentPeriodKey, completedAt: nowIso });
            }
          }
        } else {
          // Reverting completion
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
        // In due_today view: show pending due today, or if status is completed, show what was completed today
        if (filter.status === 'completed') {
          const completedToday = todo.isCompleted && todo.lastCompletedAt?.startsWith(todayKey);
          if (!completedToday) return false;
        } else if (filter.status === 'active') {
          if (!dueInfo.isDue) return false;
        } else {
          // 'all'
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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-blue-600/30">
      {/* Top Navbar */}
      <Navbar
        todos={todos}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onImportTodos={handleImportTodos}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Welcome & Context Banner */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Todo & Target Orbit
              </h1>
              {filter.view === 'due_today' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-slate-950">
                  <Zap className="w-3 h-3 fill-slate-950" />
                  Due Today Focus
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-400">
              Track daily habits, weekly targets, credit card spend milestones & recurring bills.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Showing:</span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-blue-400">
              {filteredTodos.length} {filteredTodos.length === 1 ? 'task' : 'tasks'}
            </span>
          </div>
        </div>

        {/* Due Today Spotlight Banner */}
        <DueTodayBanner
          dueTasks={dueTodayTasks}
          completedTodayCount={completedTodayCount}
          currentView={filter.view}
          onSelectDueTodayView={() => setFilter(f => ({ ...f, view: 'due_today', status: 'active' }))}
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
          <div className="rounded-3xl border border-dashed border-slate-800 p-8 sm:p-12 text-center bg-slate-900/30">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-900 border border-slate-800 text-slate-500 flex items-center justify-center mb-4">
              <CheckSquare className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-200">
              {filter.view === 'due_today' 
                ? 'All caught up for today!' 
                : filter.view === 'overdue'
                ? 'No overdue tasks!'
                : 'No tasks in this view'}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
              {filter.view === 'due_today'
                ? 'No pending items need action today. Switch tabs to see upcoming weekly, monthly, or all tasks.'
                : filter.view === 'overdue'
                ? 'Great job! You have no missed deadlines or overdue tasks.'
                : filter.status === 'completed'
                ? 'No completed tasks yet in this view. Finish a task and check the box!'
                : 'No tasks match your active filters. Click Add Task to create one!'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {filter.view === 'due_today' && (
                <button
                  onClick={() => setFilter(f => ({ ...f, view: 'all' }))}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm transition-all"
                >
                  View All Tasks
                </button>
              )}
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm shadow-md transition-all"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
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
          className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xl shadow-blue-500/40 active:scale-95 transition-all"
          aria-label="Add Task"
        >
          <Plus className="w-7 h-7 stroke-[2.5]" />
        </button>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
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
