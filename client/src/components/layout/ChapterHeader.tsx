import React from 'react';
import { CheckCircle2, Cpu } from 'lucide-react';
import { ChapterData } from '../../types/course';
import { useCourseStore } from '../../store/useCourseStore';

interface ChapterHeaderProps {
  chapter: ChapterData;
}

export const ChapterHeader: React.FC<ChapterHeaderProps> = ({ chapter }) => {
  const chState = useCourseStore((s) => s.chapterStates[chapter.id]);
  const isCompleted = Boolean(chState?.practiceCompleted);

  return (
    <header className="px-6 py-3.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-semibold shrink-0">
          {chapter.numberLabel}
        </span>
        <h2 className="text-base sm:text-lg font-bold text-slate-100 truncate">
          {chapter.title}
        </h2>
      </div>

      <div className="flex items-center gap-2.5 text-xs">
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/70 text-slate-300 font-mono">
          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          <span>Sandbox GCC</span>
        </div>
        {isCompleted && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Práctica completada</span>
          </div>
        )}
      </div>
    </header>
  );
};
