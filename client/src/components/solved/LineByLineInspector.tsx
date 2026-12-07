import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { LineExplanation } from '../../types/course';

interface LineByLineInspectorProps {
  fileName: string;
  currentExplanation: LineExplanation | undefined;
  currentIndex: number;
  totalExplanations: number;
  onPrev: () => void;
  onNext: () => void;
}

export const LineByLineInspector: React.FC<LineByLineInspectorProps> = ({
  fileName,
  currentExplanation,
  currentIndex,
  totalExplanations,
  onPrev,
  onNext,
}) => {
  if (!currentExplanation) {
    return (
      <div className="h-full flex items-center justify-center p-6 text-slate-400 text-sm">
        Selecciona una línea de código para inspeccionar su explicación.
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      {/* Header & step controls */}
      <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-semibold">
            {fileName}:{currentExplanation.lineNumber}
          </span>
          <span className="text-xs text-slate-400 truncate">
            Paso {currentIndex + 1} de {totalExplanations}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrev}
            disabled={currentIndex <= 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors"
            title="Línea anterior (Flecha arriba)"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Anterior</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={currentIndex >= totalExplanations - 1}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:hover:bg-cyan-500 text-xs font-semibold text-slate-950 transition-colors"
            title="Siguiente línea (Flecha abajo)"
          >
            <span>Siguiente</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Selected line code display */}
      <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800/80">
        <div className="text-[11px] uppercase tracking-wider text-slate-500 mb-1 font-medium">
          Instrucción seleccionada (Línea {currentExplanation.lineNumber})
        </div>
        <pre className="text-sm font-mono text-cyan-300 overflow-x-auto whitespace-pre-wrap break-all">
          <code>{currentExplanation.code.trim()}</code>
        </pre>
      </div>

      {/* Detailed breakdown cards */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300 mb-1">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Concepto de la teoría</span>
          </div>
          <p className="text-sm font-medium text-slate-100 leading-relaxed">
            {currentExplanation.concept}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>¿Qué hace esta línea?</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">
            {currentExplanation.explanation}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-1">
            <Cpu className="w-3.5 h-3.5" />
            <span>Efecto en el programa</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">
            {currentExplanation.effect}
          </p>
        </div>
      </div>

      {/* Footer keyboard hint */}
      <div className="px-4 py-2 bg-slate-900/90 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
        <span>Haz clic en cualquier línea del código</span>
        <span className="font-mono text-slate-500">Teclas ↑ / ↓</span>
      </div>
    </div>
  );
};
