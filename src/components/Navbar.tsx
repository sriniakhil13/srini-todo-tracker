import React, { useRef } from 'react';
import { 
  CheckCircle2, 
  Plus, 
  Download, 
  Upload, 
  Calendar,
  Sun,
  Moon,
  Cloud,
  CloudCheck,
  CloudOff
} from 'lucide-react';
import { exportTodosAsJSON } from '../utils/storage';
import { TodoItem } from '../types/todo';
import { SyncState } from '../utils/cloudSync';

interface NavbarProps {
  todos: TodoItem[];
  theme: 'dark' | 'light';
  syncState: SyncState;
  onToggleTheme: () => void;
  onOpenAddModal: () => void;
  onImportTodos: (imported: TodoItem[]) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  todos, 
  theme,
  syncState,
  onToggleTheme,
  onOpenAddModal, 
  onImportTodos 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }).format(new Date());

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          onImportTodos(parsed);
          alert(`Successfully imported ${parsed.length} tasks!`);
        } else {
          alert('Invalid file format: Expected an array of tasks.');
        }
      } catch (err) {
        alert('Failed to parse backup JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#060911]/70 backdrop-blur-2xl transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-600 to-indigo-600 text-white shadow-lg shadow-amber-500/20 ring-1 ring-white/30">
            <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-400"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-slate-600 dark:from-white dark:via-slate-100 dark:to-slate-300 bg-clip-text text-transparent">
                TaskPulse
              </span>
              <span className="hidden sm:inline-block px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-full">
                Precision Targets
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden xs:block font-medium">
              Daily • Weekly • Monthly • Milestones
            </p>
          </div>
        </div>

        {/* Date, Cloud Sync, Theme Toggle & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Cloud Sync Status Indicator */}
          {syncState === 'synced' && (
            <div 
              title="Synced with Netlify Cloud Storage (Blobs)"
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-xs font-semibold shadow-xs"
            >
              <CloudCheck className="w-3.5 h-3.5" />
              <span>Cloud Synced</span>
            </div>
          )}

          {syncState === 'syncing' && (
            <div 
              title="Saving to Netlify Cloud Storage..."
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-400 text-xs font-semibold shadow-xs animate-pulse"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>Syncing...</span>
            </div>
          )}

          {syncState === 'local_only' && (
            <div 
              title="Saved locally in your browser (Cloud sync active when hosted on Netlify)"
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 text-xs font-medium"
            >
              <CloudOff className="w-3.5 h-3.5" />
              <span>Local Storage</span>
            </div>
          )}

          {/* Current Date Badge */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-sm">
            <Calendar className="w-3.5 h-3.5 text-amber-500" />
            <span>{todayFormatted}</span>
          </div>

          {/* Theme Toggle (Dark / Light) */}
          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 sm:px-2.5 sm:py-2 rounded-xl bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-500/40 transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 rotate-0 hover:rotate-45" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600 transition-transform duration-300" />
            )}
            <span className="text-xs font-semibold hidden lg:inline">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>

          {/* Backup & Restore buttons */}
          <div className="flex items-center bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-white/[0.08] rounded-xl p-0.5 shadow-sm">
            <button
              onClick={() => exportTodosAsJSON(todos)}
              title="Backup your tasks (Download JSON)"
              className="p-1.5 sm:px-2.5 sm:py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              title="Restore from JSON backup"
              className="p-1.5 sm:px-2.5 sm:py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 font-medium"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Import</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />
          </div>

          {/* Primary Add Task Button (Luxury Gold Gradient) */}
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/25 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Task</span>
          </button>
        </div>
      </div>
    </header>
  );
};
