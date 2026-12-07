import React from 'react';
import { BookOpen, FileCode2, Terminal } from 'lucide-react';
import { ChapterTab } from '../../types/course';
import { useCourseStore } from '../../store/useCourseStore';

const TABS: { id: ChapterTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'theory', label: 'Teoría', icon: BookOpen },
  { id: 'solved', label: 'Ejercicio resuelto', icon: FileCode2 },
  { id: 'practice', label: 'Práctica', icon: Terminal },
];

export const ChapterTabs: React.FC = () => {
  const activeTab = useCourseStore((s) => s.activeTab);
  const setActiveTab = useCourseStore((s) => s.setActiveTab);

  return (
    <div className="px-6 bg-slate-900/60 border-b border-slate-800 flex items-center gap-1 shrink-0">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`relative px-4 py-3 text-sm font-medium inline-flex items-center gap-2 transition-colors ${
              isActive
                ? 'text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{tab.label}</span>
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 rounded-t-full" />
            )}
          </button>
        );
      })}
    </div>
  );
};
