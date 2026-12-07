import React, { useEffect, useState } from 'react';
import { DiffEditor, Editor } from '@monaco-editor/react';
import {
  Download,
  Eye,
  FileCode,
  GitCompare,
  Sparkles,
  X,
} from 'lucide-react';
import { ChapterData, VirtualFile } from '../../types/course';
import './monacoSetup';

interface SolutionModalProps {
  isOpen: boolean;
  chapter: ChapterData;
  userFiles: VirtualFile[];
  onClose: () => void;
  onLoadSolutionIntoEditor: () => void;
}

export const SolutionModal: React.FC<SolutionModalProps> = ({
  isOpen,
  chapter,
  userFiles,
  onClose,
  onLoadSolutionIntoEditor,
}) => {
  const solutionFiles = chapter.practice.solutionFiles;
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [mode, setMode] = useState<'view' | 'diff'>('view');

  useEffect(() => {
    if (isOpen) {
      setSelectedFileIndex(0);
      setMode('view');
    }
  }, [isOpen, chapter.id]);

  if (!isOpen) return null;

  const activeSolutionFile =
    solutionFiles[selectedFileIndex] ?? solutionFiles[0];
  const matchingUserFile =
    userFiles.find((f) => f.name === activeSolutionFile.name) ??
    (solutionFiles.length === 1 ? userFiles[0] : undefined);

  const userContent =
    matchingUserFile?.content ??
    `// No tienes un archivo llamado "${activeSolutionFile.name}" en tu espacio de trabajo actual.\n`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-5xl h-[82vh] bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                Solución Oficial — {chapter.numberLabel}: {chapter.title}
              </h3>
              <p className="text-xs text-slate-400">
                Examina la solución verificada o compárala línea por línea con tu código
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View / Diff toggle */}
            <div className="inline-flex rounded-lg bg-slate-900 border border-slate-800 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setMode('view')}
                className={`px-3 py-1.5 rounded-md inline-flex items-center gap-1.5 font-medium transition-colors ${
                  mode === 'view'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Ver solución</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('diff')}
                className={`px-3 py-1.5 rounded-md inline-flex items-center gap-1.5 font-medium transition-colors ${
                  mode === 'diff'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GitCompare className="w-3.5 h-3.5" />
                <span>Comparar con mi código</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Multi-file Tabs */}
        <div className="px-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto pt-1.5">
            {solutionFiles.map((file, idx) => {
              const isSelected = idx === selectedFileIndex;
              return (
                <button
                  key={file.name}
                  type="button"
                  onClick={() => setSelectedFileIndex(idx)}
                  className={`px-3.5 py-2 rounded-t-lg text-xs font-mono inline-flex items-center gap-2 border-t border-x transition-colors ${
                    isSelected
                      ? 'bg-slate-950 border-slate-700 text-cyan-300 font-semibold'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5" />
                  <span>{file.name}</span>
                </button>
              );
            })}
          </div>

          {mode === 'diff' && (
            <div className="hidden sm:flex items-center gap-4 text-[11px] text-slate-400 font-mono">
              <span>Izquierda: Tu código</span>
              <span>Derecha: Solución oficial</span>
            </div>
          )}
        </div>

        {/* Editor / DiffEditor Body */}
        <div className="flex-1 min-h-0 bg-slate-950">
          {mode === 'view' ? (
            <Editor
              height="100%"
              language="c"
              theme="vs-dark"
              path={`file:///solution/${chapter.slug}/${activeSolutionFile.name}`}
              value={activeSolutionFile.content}
              options={{
                readOnly: true,
                minimap: { enabled: false },
                fontSize: 13,
                fontFamily: '"JetBrains Mono", "Fira Code", Consolas, monospace',
                scrollBeyondLastLine: false,
                padding: { top: 14 },
              }}
            />
          ) : (
            <DiffEditor
              height="100%"
              language="c"
              theme="vs-dark"
              original={userContent}
              modified={activeSolutionFile.content}
              options={{
                readOnly: true,
                renderSideBySide: true,
                minimap: { enabled: false },
                fontSize: 13,
                fontFamily: '"JetBrains Mono", "Fira Code", Consolas, monospace',
                scrollBeyondLastLine: false,
                padding: { top: 14 },
              }}
            />
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            Al cargar la solución se reemplazarán los archivos actuales del capítulo en el editor.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={onLoadSolutionIntoEditor}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors shadow-lg shadow-amber-500/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Cargar solución en el editor</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
