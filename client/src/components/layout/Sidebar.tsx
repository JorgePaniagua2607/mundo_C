import React from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  TerminalSquare,
} from 'lucide-react';
import { chapters } from '../../data/chapters';
import { useCourseStore } from '../../store/useCourseStore';

export const Sidebar: React.FC = () => {
  const currentChapterId = useCourseStore((s) => s.currentChapterId);
  const sidebarCollapsed = useCourseStore((s) => s.sidebarCollapsed);
  const chapterStates = useCourseStore((s) => s.chapterStates);
  const selectChapter = useCourseStore((s) => s.selectChapter);
  const toggleSidebar = useCourseStore((s) => s.toggleSidebar);

  const completedCount = chapters.filter(
    (ch) => chapterStates[ch.id]?.practiceCompleted
  ).length;

  return (
    <aside
      className={`${
        sidebarCollapsed ? 'w-16' : 'w-72'
      } shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col transition-all duration-200 select-none`}
    >
      {/* Brand header */}
      <div className="h-14 px-3 border-b border-slate-800 flex items-center justify-between gap-2">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <TerminalSquare className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="truncate">
              <h1 className="text-sm font-bold text-slate-100 truncate">
                El mundo según C
              </h1>
              <p className="text-[11px] text-slate-400">
                {completedCount}/8 prácticas completadas
              </p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors mx-auto sm:mx-0"
          title={sidebarCollapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Progress bar */}
      {!sidebarCollapsed && (
        <div className="px-4 py-3 border-b border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span>Progreso del curso</span>
            <span className="font-mono text-cyan-400">
              {Math.round((completedCount / 8) * 100)}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${(completedCount / 8) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Chapter list */}
      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
        {chapters.map((chapter) => {
          const isActive = chapter.id === currentChapterId;
          const st = chapterStates[chapter.id];
          const isCompleted = Boolean(st?.practiceCompleted);
          const isStarted = Boolean(
            st?.theoryVisited || st?.solvedVisited || (st?.failedAttempts ?? 0) > 0
          );

          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => selectChapter(chapter.id)}
              title={`${chapter.numberLabel}: ${chapter.title}`}
              className={`w-full text-left rounded-xl transition-all flex items-center gap-3 ${
                sidebarCollapsed ? 'justify-center p-2.5' : 'px-3 py-2.5'
              } ${
                isActive
                  ? 'bg-cyan-500/15 border border-cyan-500/40 text-cyan-200 shadow-sm'
                  : 'border border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-slate-100'
              }`}
            >
              <div className="relative shrink-0">
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : isActive ? (
                  <Code2 className="w-5 h-5 text-cyan-400" />
                ) : (
                  <Circle
                    className={`w-5 h-5 ${
                      isStarted ? 'text-cyan-500/70' : 'text-slate-600'
                    }`}
                  />
                )}
              </div>

              {!sidebarCollapsed && (
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400/90">
                      {chapter.numberLabel}
                    </span>
                    {isCompleted && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-medium">
                        Superado
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium leading-snug truncate mt-0.5">
                    {chapter.title}
                  </p>
                </div>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};
