import React from 'react';
import { FileCode, X } from 'lucide-react';

interface EditorTabsProps {
  openTabs: string[];
  activeFile: string;
  diagnosticCountsByFile: Record<string, number>;
  onSelectTab: (fileName: string) => void;
  onCloseTab: (fileName: string) => void;
}

export const EditorTabs: React.FC<EditorTabsProps> = ({
  openTabs,
  activeFile,
  diagnosticCountsByFile,
  onSelectTab,
  onCloseTab,
}) => {
  return (
    <div className="h-9 bg-slate-950 border-b border-slate-800 flex items-center overflow-x-auto select-none shrink-0">
      {openTabs.map((fileName) => {
        const isActive = fileName === activeFile;
        const isHeader = fileName.endsWith('.h');
        const errCount = diagnosticCountsByFile[fileName] ?? 0;

        return (
          <div
            key={fileName}
            onClick={() => onSelectTab(fileName)}
            className={`group h-full px-3 inline-flex items-center gap-2 border-r border-slate-800 cursor-pointer text-xs font-mono transition-colors shrink-0 ${
              isActive
                ? 'bg-slate-900 text-cyan-200 border-t-2 border-t-cyan-400'
                : 'bg-slate-950 text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border-t-2 border-t-transparent'
            }`}
          >
            <FileCode
              className={`w-3.5 h-3.5 ${
                isHeader ? 'text-purple-400' : 'text-cyan-400'
              }`}
            />
            <span className={errCount > 0 ? 'text-rose-300' : ''}>
              {fileName}
            </span>
            {errCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-semibold">
                {errCount}
              </span>
            )}
            {openTabs.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(fileName);
                }}
                className="p-0.5 rounded opacity-60 group-hover:opacity-100 hover:bg-slate-800 text-slate-400 hover:text-white"
                title="Cerrar pestaña"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
