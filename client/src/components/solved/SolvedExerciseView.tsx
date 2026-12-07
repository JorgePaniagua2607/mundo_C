import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  FileCode2,
  FolderOpen,
  Terminal,
} from 'lucide-react';
import { ChapterData } from '../../types/course';
import { LineByLineInspector } from './LineByLineInspector';
import { useCourseStore } from '../../store/useCourseStore';

interface SolvedExerciseViewProps {
  chapter: ChapterData;
}

export const SolvedExerciseView: React.FC<SolvedExerciseViewProps> = ({
  chapter,
}) => {
  const setActiveTab = useCourseStore((s) => s.setActiveTab);
  const files = chapter.solved.files;

  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [selectedStepIndex, setSelectedStepIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const lineRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  // Reset file and line selection when chapter changes
  useEffect(() => {
    setSelectedFileIndex(0);
    setSelectedStepIndex(0);
  }, [chapter.id]);

  const activeFile = files[selectedFileIndex] ?? files[0];
  const explanations = activeFile.explanations;
  const currentExplanation = explanations[selectedStepIndex] ?? explanations[0];
  const activeLineNumber = currentExplanation?.lineNumber ?? 1;

  const explanationIndexByLine = useMemo(() => {
    const map = new Map<number, number>();
    explanations.forEach((exp, idx) => {
      map.set(exp.lineNumber, idx);
    });
    return map;
  }, [explanations]);

  // Smoothly scroll highlighted line into view
  useEffect(() => {
    const el = lineRefs.current[activeLineNumber];
    if (el) {
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activeLineNumber, selectedFileIndex]);

  // Keyboard navigation (ArrowUp / ArrowDown)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedStepIndex((prev) =>
          Math.min(explanations.length - 1, prev + 1)
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedStepIndex((prev) => Math.max(0, prev - 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [explanations.length]);

  const handleSelectFile = (idx: number) => {
    setSelectedFileIndex(idx);
    setSelectedStepIndex(0);
  };

  const handleLineClick = (lineNumber: number) => {
    const directIdx = explanationIndexByLine.get(lineNumber);
    if (directIdx !== undefined) {
      setSelectedStepIndex(directIdx);
      return;
    }
    // If user clicks an empty separator line, snap to the closest explained line
    let closestIdx = 0;
    let minDistance = Infinity;
    explanations.forEach((exp, idx) => {
      const dist = Math.abs(exp.lineNumber - lineNumber);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });
    setSelectedStepIndex(closestIdx);
  };

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const codeLines = activeFile.content.split('\n');

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 py-5">
      <div className="max-w-7xl mx-auto space-y-5">
        {chapter.solved.introNote && (
          <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-200 text-sm">
            <FolderOpen className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{chapter.solved.introNote}</span>
          </div>
        )}

        {/* Split view: Left numbered code viewer | Right line-by-line inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Code viewer */}
          <div className="lg:col-span-7 flex flex-col rounded-2xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-xl">
            {/* File tabs + copy button */}
            <div className="px-3 pt-2 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1 overflow-x-auto">
                {files.map((file, idx) => {
                  const isSelected = idx === selectedFileIndex;
                  return (
                    <button
                      key={file.name}
                      type="button"
                      onClick={() => handleSelectFile(idx)}
                      className={`px-3.5 py-2 rounded-t-lg text-xs font-mono inline-flex items-center gap-2 border-t border-x transition-colors ${
                        isSelected
                          ? 'bg-slate-900 border-slate-700 text-cyan-300 font-semibold'
                          : 'bg-slate-950/40 border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <FileCode2 className="w-3.5 h-3.5" />
                      <span>{file.name}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCopyFile}
                className="mb-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar {activeFile.name}</span>
                  </>
                )}
              </button>
            </div>

            {activeFile.label && (
              <div className="px-4 py-1.5 bg-slate-900/95 border-b border-slate-800/80 text-xs text-slate-400 font-medium">
                {activeFile.label}
              </div>
            )}

            {/* Numbered interactive code lines */}
            <div className="flex-1 overflow-auto py-3 font-mono text-sm max-h-[470px]">
              {codeLines.map((lineText, idx) => {
                const lineNum = idx + 1;
                const isSelected = lineNum === activeLineNumber;
                const isExplained = explanationIndexByLine.has(lineNum);

                return (
                  <button
                    key={lineNum}
                    ref={(el) => {
                      lineRefs.current[lineNum] = el;
                    }}
                    type="button"
                    onClick={() => handleLineClick(lineNum)}
                    className={`w-full text-left flex items-stretch px-3 py-1 transition-colors border-l-2 ${
                      isSelected
                        ? 'bg-cyan-500/15 border-cyan-400 text-slate-50'
                        : isExplained
                        ? 'border-transparent hover:bg-slate-800/60 text-slate-200'
                        : 'border-transparent text-slate-600 hover:bg-slate-800/30'
                    }`}
                  >
                    <span
                      className={`w-9 shrink-0 select-none text-right pr-3 text-xs leading-6 ${
                        isSelected
                          ? 'text-cyan-300 font-bold'
                          : 'text-slate-500'
                      }`}
                    >
                      {lineNum}
                    </span>
                    <span className="whitespace-pre leading-6">
                      {lineText || ' '}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right line-by-line inspector */}
          <div className="lg:col-span-5 min-h-[420px]">
            <LineByLineInspector
              fileName={activeFile.name}
              currentExplanation={currentExplanation}
              currentIndex={selectedStepIndex}
              totalExplanations={explanations.length}
              onPrev={() => setSelectedStepIndex((i) => Math.max(0, i - 1))}
              onNext={() =>
                setSelectedStepIndex((i) =>
                  Math.min(explanations.length - 1, i + 1)
                )
              }
            />
          </div>
        </div>

        {/* Bottom Expected Output Panel */}
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-lg">
          <div className="px-4 py-2.5 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Terminal className="w-4 h-4" />
              <span>Salida esperada</span>
            </div>
            {chapter.solved.outputHeader && (
              <span className="text-xs font-mono text-slate-500">
                {chapter.solved.outputHeader}
              </span>
            )}
          </div>
          <pre className="p-4 font-mono text-sm text-emerald-200 bg-slate-950/60 overflow-x-auto leading-relaxed">
            <code>{chapter.solved.expectedOutput}</code>
          </pre>
        </div>

        {/* CTA to Practice */}
        <div className="flex justify-end pb-4">
          <button
            type="button"
            onClick={() => setActiveTab('practice')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors shadow-lg shadow-emerald-500/20"
          >
            <span>Practicar en el IDE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
