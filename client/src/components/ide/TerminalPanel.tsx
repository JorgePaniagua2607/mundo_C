import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import {
  CompileDiagnostic,
  RunCodeResponse,
  ValidationResult,
} from '../../types/course';
import { BottomPanelTab } from '../../store/useCourseStore';

interface TerminalPanelProps {
  activeTab: BottomPanelTab;
  onSelectTab: (tab: BottomPanelTab) => void;
  isRunning: boolean;
  lastRun: RunCodeResponse | null;
  lastValidation: ValidationResult | null;
  onClickDiagnostic: (diag: CompileDiagnostic) => void;
}

export const TerminalPanel: React.FC<TerminalPanelProps> = ({
  activeTab,
  onSelectTab,
  isRunning,
  lastRun,
  lastValidation,
  onClickDiagnostic,
}) => {
  const diagnostics = lastRun?.diagnostics ?? [];
  const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
  const warningCount = diagnostics.filter(
    (d) => d.severity === 'warning'
  ).length;

  return (
    <div className="h-full bg-slate-950 border-t border-slate-800 flex flex-col">
      {/* Panel header tabs */}
      <div className="h-9 px-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0 select-none">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onSelectTab('terminal')}
            className={`px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 rounded-md transition-colors ${
              activeTab === 'terminal'
                ? 'bg-slate-800 text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Terminal</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('problems')}
            className={`px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 rounded-md transition-colors ${
              activeTab === 'problems'
                ? 'bg-slate-800 text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Problemas</span>
            {(errorCount > 0 || warningCount > 0) && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  errorCount > 0
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {errorCount + warningCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('validation')}
            className={`px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 rounded-md transition-colors ${
              activeTab === 'validation'
                ? 'bg-slate-800 text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Validación</span>
            {lastValidation && (
              <span
                className={`w-2 h-2 rounded-full ${
                  lastValidation.passed ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
            )}
          </button>
        </div>

        {lastRun && !isRunning && (
          <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <Clock className="w-3 h-3" />
            <span>{lastRun.executionTimeMs} ms</span>
            {lastRun.timedOut ? (
              <span className="text-amber-400">TIMEOUT (3s)</span>
            ) : lastRun.compileSuccess ? (
              <span
                className={
                  lastRun.exitCode === 0 ? 'text-emerald-400' : 'text-rose-400'
                }
              >
                exit {lastRun.exitCode}
              </span>
            ) : (
              <span className="text-rose-400">fallo compilación</span>
            )}
          </div>
        )}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-3.5 font-mono text-xs">
        {isRunning && (
          <div className="flex items-center gap-2.5 text-cyan-300 animate-pulse">
            <div className="w-2 h-2 rounded-full bg-cyan-400" />
            <span>Compilando y ejecutando en contenedor aislado gcc...</span>
          </div>
        )}

        {!isRunning && activeTab === 'terminal' && (
          <>
            {!lastRun ? (
              <div className="text-slate-500">
                Presiona <span className="text-emerald-400 font-semibold">Ejecutar</span> para compilar todos los archivos <code className="text-slate-300">.c</code> junto con tus cabeceras <code className="text-slate-300">.h</code>.
              </div>
            ) : (
              <div className="space-y-3">
                {lastRun.timedOut && (
                  <div className="p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-200">
                    ⏱ Ejecución detenida automáticamente tras 3 segundos (posible ciclo infinito en bucle while o for).
                  </div>
                )}

                {lastRun.stdout && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">
                      stdout
                    </div>
                    <pre className="whitespace-pre-wrap text-slate-100 leading-relaxed bg-slate-900/70 p-3 rounded-lg border border-slate-800">
                      {lastRun.stdout}
                    </pre>
                  </div>
                )}

                {lastRun.stderr && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-rose-400 mb-1">
                      stderr (gcc)
                    </div>
                    <pre className="whitespace-pre-wrap text-rose-300 leading-relaxed bg-rose-950/20 p-3 rounded-lg border border-rose-500/25">
                      {lastRun.stderr}
                    </pre>
                  </div>
                )}

                {!lastRun.stdout && !lastRun.stderr && !lastRun.timedOut && (
                  <div className="text-slate-400">
                    El programa terminó con código {lastRun.exitCode} sin imprimir texto en pantalla (stdout vacío).
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {!isRunning && activeTab === 'problems' && (
          <>
            {diagnostics.length === 0 ? (
              <div className="text-slate-500 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>No se detectaron errores ni advertencias de compilación.</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                {diagnostics.map((diag, idx) => {
                  const isErr = diag.severity === 'error';
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onClickDiagnostic(diag)}
                      className="w-full text-left p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-800 flex items-start gap-2.5 transition-colors"
                    >
                      {isErr ? (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-slate-100 break-words">
                          {diag.message}
                        </div>
                        <div className="text-[11px] text-cyan-400 mt-0.5">
                          {diag.file}:{diag.line}:{diag.column} — haz clic para ir a la línea
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        {!isRunning && activeTab === 'validation' && (
          <>
            {!lastValidation ? (
              <div className="text-slate-500">
                Ejecuta tu código para validar todos los requisitos de la práctica.
              </div>
            ) : (
              <div className="space-y-2.5 font-sans">
                <div
                  className={`p-3 rounded-xl border flex items-center gap-2.5 text-sm font-medium ${
                    lastValidation.passed
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
                      : 'bg-amber-500/15 border-amber-500/30 text-amber-200'
                  }`}
                >
                  {lastValidation.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  )}
                  <span>{lastValidation.summary}</span>
                </div>

                <div className="space-y-1.5">
                  {lastValidation.rules.map((rule) => (
                    <div
                      key={rule.requirementId}
                      className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex items-start gap-2.5 text-xs"
                    >
                      {rule.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-medium text-slate-200">
                          {rule.label}
                        </div>
                        <div className="text-slate-400 mt-0.5">{rule.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
