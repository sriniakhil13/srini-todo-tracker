import React, { useRef } from 'react';
import { 
  CheckCircle2, 
  Plus, 
  Download, 
  Upload, 
  Calendar,
  Sparkles
} from 'lucide-react';
import { exportTodosAsJSON } from '../utils/storage';
import { TodoItem } from '../types/todo';

interface NavbarProps {
  todos: TodoItem[];
  onOpenAddModal: () => void;
  onImportTodos: (imported: TodoItem[]) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  todos, 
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
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-lg shadow-blue-500/25 ring-1 ring-white/20">
            <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                TaskPulse
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full">
                Recurring & Targets
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden xs:block">
              Daily • Weekly • Monthly • Targets
            </p>
          </div>
        </div>

        {/* Date & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Current Date Badge */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs font-medium text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
            <span>{todayFormatted}</span>
          </div>

          {/* Backup & Restore buttons */}
          <div className="flex items-center bg-slate-900/80 border border-slate-800 rounded-lg p-0.5">
            <button
              onClick={() => exportTodosAsJSON(todos)}
              title="Backup your tasks (Download JSON)"
              className="p-1.5 sm:px-2.5 sm:py-1.5 text-xs text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 rounded-md transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              title="Restore from JSON backup"
              className="p-1.5 sm:px-2.5 sm:py-1.5 text-xs text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 rounded-md transition-colors flex items-center gap-1.5"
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

          {/* Primary Add Task Button */}
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs sm:text-sm shadow-md shadow-blue-600/30 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Task</span>
          </button>
        </div>
      </div>
    </header>
  );
};
