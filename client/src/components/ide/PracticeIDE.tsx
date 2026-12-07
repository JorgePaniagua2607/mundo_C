import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import {
  Panel,
  PanelGroup,
  PanelResizeHandle,
} from 'react-resizable-panels';
import {
  CheckCircle2,
  Circle,
  Eye,
  ListChecks,
  Loader2,
  Lock,
  Play,
  XCircle,
} from 'lucide-react';
import type * as MonacoType from 'monaco-editor';
import { ChapterData, CompileDiagnostic } from '../../types/course';
import { useCourseStore } from '../../store/useCourseStore';
import { TheoryBlocksRenderer } from '../theory/TheoryView';
import { InlineRichText } from '../theory/InlineRichText';
import { FileExplorer } from './FileExplorer';
import { EditorTabs } from './EditorTabs';
import { TerminalPanel } from './TerminalPanel';
import { SolutionModal } from './SolutionModal';
import { executeCWorkspace } from '../../services/compilerApi';
import {
  evaluateLiveChecklist,
  validateChapterPractice,
} from '../../services/validator';
import { monaco } from './monacoSetup';

interface PracticeIDEProps {
  chapter: ChapterData;
}

export const PracticeIDE: React.FC<PracticeIDEProps> = ({ chapter }) => {
  const chState = useCourseStore((s) => s.chapterStates[chapter.id]);
  const isRunning = useCourseStore((s) => s.isRunning);
  const activeBottomTab = useCourseStore((s) => s.activeBottomTab);
  const solutionModalOpen = useCourseStore((s) => s.solutionModalOpen);
  const lastRun = useCourseStore((s) => s.lastRunByChapter[chapter.id] ?? null);
  const lastValidation = useCourseStore(
    (s) => s.lastValidationByChapter[chapter.id] ?? null
  );
  const jumpRequest = useCourseStore((s) => s.jumpRequest);

  const updateFileContent = useCourseStore((s) => s.updateFileContent);
  const createFile = useCourseStore((s) => s.createFile);
  const renameFile = useCourseStore((s) => s.renameFile);
  const deleteFile = useCourseStore((s) => s.deleteFile);
  const resetWorkspace = useCourseStore((s) => s.resetWorkspace);
  const setActiveFile = useCourseStore((s) => s.setActiveFile);
  const closeEditorTab = useCourseStore((s) => s.closeEditorTab);
  const setIsRunning = useCourseStore((s) => s.setIsRunning);
  const setActiveBottomTab = useCourseStore((s) => s.setActiveBottomTab);
  const setSolutionModalOpen = useCourseStore((s) => s.setSolutionModalOpen);
  const requestJumpToLocation = useCourseStore((s) => s.requestJumpToLocation);
  const recordExecutionOutcome = useCourseStore((s) => s.recordExecutionOutcome);
  const recordNetworkErrorAttempt = useCourseStore(
    (s) => s.recordNetworkErrorAttempt
  );
  const loadOfficialSolution = useCourseStore((s) => s.loadOfficialSolution);

  const editorRef = useRef<MonacoType.editor.IStandaloneCodeEditor | null>(null);

  const files = chState?.files ?? chapter.practice.starterFiles;
  const openTabs =
    chState?.openTabs ?? chapter.practice.starterFiles.map((f) => f.name);
  const activeFileName = chState?.activeFile ?? files[0]?.name ?? 'main.c';
  const activeFileObj =
    files.find((f) => f.name === activeFileName) ?? files[0];
  const failedAttempts = chState?.failedAttempts ?? 0;
  const canShowSolution = failedAttempts >= 3;

  const modelUriForFile = useCallback(
    (fileName: string) =>
      monaco.Uri.parse(`file:///workspace/${chapter.slug}/${fileName}`),
    [chapter.slug]
  );

  // Sync virtual workspace models into Monaco so multi-file navigation & markers always resolve
  useEffect(() => {
    for (const file of files) {
      const uri = modelUriForFile(file.name);
      const existing = monaco.editor.getModel(uri);
      if (!existing) {
        monaco.editor.createModel(file.content, 'c', uri);
      } else if (
        file.name !== activeFileName &&
        existing.getValue() !== file.content
      ) {
        existing.setValue(file.content);
      }
    }
  }, [files, activeFileName, modelUriForFile]);

  // Map gcc stderr diagnostics onto Monaco inline error markers (`setModelMarkers`)
  useEffect(() => {
    const diagnostics = lastRun?.diagnostics ?? [];

    for (const file of files) {
      const uri = modelUriForFile(file.name);
      const model = monaco.editor.getModel(uri);
      if (!model) continue;

      const fileDiags = diagnostics.filter((d) => d.file === file.name);
      const markers: MonacoType.editor.IMarkerData[] = fileDiags.map((d) => {
        const safeLine = Math.min(
          Math.max(1, d.line),
          Math.max(1, model.getLineCount())
        );
        const maxCol = model.getLineMaxColumn(safeLine);
        const startCol = Math.min(Math.max(1, d.column), maxCol);
        return {
          severity:
            d.severity === 'error'
              ? monaco.MarkerSeverity.Error
              : d.severity === 'warning'
              ? monaco.MarkerSeverity.Warning
              : monaco.MarkerSeverity.Info,
          message: d.message,
          startLineNumber: safeLine,
          startColumn: startCol,
          endLineNumber: safeLine,
          endColumn: maxCol,
        };
      });

      monaco.editor.setModelMarkers(model, 'gcc', markers);
    }
  }, [lastRun, files, modelUriForFile]);

  // Handle clickable Problem navigation requests
  useEffect(() => {
    if (!jumpRequest || !editorRef.current) return;
    if (jumpRequest.file !== activeFileName) return;

    const editor = editorRef.current;
    editor.revealLineInCenter(jumpRequest.line);
    editor.setPosition({
      lineNumber: jumpRequest.line,
      column: Math.max(1, jumpRequest.column),
    });
    editor.focus();
  }, [jumpRequest, activeFileName]);

  const handleRunWorkspace = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    try {
      const currentFiles =
        useCourseStore.getState().chapterStates[chapter.id]?.files ?? files;
      const runResult = await executeCWorkspace(currentFiles);
      const validation = validateChapterPractice(
        chapter.id,
        currentFiles,
        runResult
      );
      recordExecutionOutcome(chapter.id, runResult, validation);
    } catch (err) {
      const msg =
        err instanceof Error
          ? `No se pudo conectar con el servidor de compilación: ${err.message}`
          : 'Error inesperado al ejecutar el código.';
      recordNetworkErrorAttempt(chapter.id, msg);
    } finally {
      setIsRunning(false);
    }
  }, [
    isRunning,
    setIsRunning,
    chapter.id,
    files,
    recordExecutionOutcome,
    recordNetworkErrorAttempt,
  ]);

  const handleEditorMount: OnMount = (editor) => {
    editorRef.current = editor;
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      void handleRunWorkspace();
    });
  };

  const diagnosticCountsByFile = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of lastRun?.diagnostics ?? []) {
      if (d.severity === 'error' || d.severity === 'warning') {
        counts[d.file] = (counts[d.file] ?? 0) + 1;
      }
    }
    return counts;
  }, [lastRun]);

  const liveChecklist = useMemo(
    () => evaluateLiveChecklist(chapter.id, files, lastRun),
    [chapter.id, files, lastRun]
  );

  const handleDiagnosticClick = (diag: CompileDiagnostic) => {
    requestJumpToLocation(diag.file, diag.line, diag.column);
  };

  return (
    <div className="h-full w-full overflow-hidden flex flex-col bg-slate-950">
      <PanelGroup direction="horizontal" className="flex-1 min-h-0">
        {/* Left resizable panel: Practice Instructions + Real-time Checklist */}
        <Panel defaultSize={32} minSize={22} maxSize={50}>
          <div className="h-full flex flex-col bg-slate-900/50 border-r border-slate-800 overflow-y-auto">
            <div className="p-5 space-y-5">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
                  Consigna de Práctica — {chapter.numberLabel}
                </span>
                <p className="mt-2 text-sm font-medium text-slate-100 leading-relaxed">
                  <InlineRichText text={chapter.practice.prompt} />
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
                <TheoryBlocksRenderer
                  blocks={chapter.practice.instructions}
                  compact
                />
              </div>

              {/* Real-time requirements checklist */}
              <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
                    <ListChecks className="w-4 h-4 text-cyan-400" />
                    <span>Checklist de requisitos</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {
                      chapter.practice.requirements.filter(
                        (r) => liveChecklist[r.id] === 'passed'
                      ).length
                    }
                    /{chapter.practice.requirements.length}
                  </span>
                </div>

                <ul className="space-y-2">
                  {chapter.practice.requirements.map((req) => {
                    const status = liveChecklist[req.id] ?? 'pending';
                    return (
                      <li
                        key={req.id}
                        className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs leading-relaxed transition-colors ${
                          status === 'passed'
                            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
                            : status === 'failed'
                            ? 'bg-rose-500/10 border-rose-500/25 text-rose-200'
                            : 'bg-slate-950/60 border-slate-800/80 text-slate-300'
                        }`}
                      >
                        {status === 'passed' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : status === 'failed' ? (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                        )}
                        <span>{req.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </Panel>

        <PanelResizeHandle className="w-1 bg-slate-900 hover:bg-cyan-500/60 transition-colors cursor-col-resize" />

        {/* Right main IDE area */}
        <Panel defaultSize={68} minSize={45}>
          <div className="h-full flex flex-col min-w-0">
            {/* IDE Top Action Toolbar */}
            <div className="h-11 px-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono truncate">
                <span className="text-slate-500">workspace/</span>
                <span className="text-cyan-300 font-semibold">
                  {activeFileObj?.name}
                </span>
                <span className="hidden md:inline text-[11px] text-slate-500">
                  ({files.filter((f) => f.name.endsWith('.c')).length} .c,{' '}
                  {files.filter((f) => f.name.endsWith('.h')).length} .h)
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* 3 failed attempts rule button */}
                <button
                  type="button"
                  disabled={!canShowSolution}
                  onClick={() => setSolutionModalOpen(true)}
                  title={
                    canShowSolution
                      ? 'Ver o comparar con la solución oficial'
                      : 'Se desbloquea tras 3 intentos fallidos con código diferente'
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    canShowSolution
                      ? 'bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200'
                      : 'bg-slate-800/70 border border-slate-700/60 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {canShowSolution ? (
                    <>
                      <Eye className="w-3.5 h-3.5 text-amber-400" />
                      <span>Mostrar resultado</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Mostrar resultado ({failedAttempts}/3 fallos)</span>
                    </>
                  )}
                </button>

                {/* Run button */}
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => void handleRunWorkspace()}
                  title="Compilar y ejecutar (Ctrl+Enter)"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-xs transition-colors shadow-md shadow-emerald-500/20"
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Ejecutando...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Ejecutar</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Vertical split: Upper (FileExplorer + Monaco Editor) | Lower (TerminalPanel) */}
            <PanelGroup direction="vertical" className="flex-1 min-h-0">
              <Panel defaultSize={66} minSize={30}>
                <PanelGroup direction="horizontal" className="h-full">
                  {/* Virtual File Explorer */}
                  <Panel defaultSize={22} minSize={15} maxSize={38}>
                    <FileExplorer
                      files={files}
                      activeFile={activeFileName}
                      onSelectFile={(name) => setActiveFile(chapter.id, name)}
                      onCreateFile={(name) => createFile(chapter.id, name)}
                      onRenameFile={(oldName, newName) =>
                        renameFile(chapter.id, oldName, newName)
                      }
                      onDeleteFile={(name) => deleteFile(chapter.id, name)}
                      onResetWorkspace={() => resetWorkspace(chapter.id)}
                    />
                  </Panel>

                  <PanelResizeHandle className="w-1 bg-slate-900 hover:bg-cyan-500/60 transition-colors cursor-col-resize" />

                  {/* Editor Tabs + Monaco Multi-model Editor */}
                  <Panel defaultSize={78} minSize={50}>
                    <div className="h-full flex flex-col bg-slate-950 min-w-0">
                      <EditorTabs
                        openTabs={openTabs}
                        activeFile={activeFileName}
                        diagnosticCountsByFile={diagnosticCountsByFile}
                        onSelectTab={(name) => setActiveFile(chapter.id, name)}
                        onCloseTab={(name) => closeEditorTab(chapter.id, name)}
                      />

                      <div className="flex-1 min-h-0">
                        {activeFileObj && (
                          <Editor
                            height="100%"
                            language="c"
                            theme="vs-dark"
                            path={`file:///workspace/${chapter.slug}/${activeFileObj.name}`}
                            value={activeFileObj.content}
                            onChange={(val) =>
                              updateFileContent(
                                chapter.id,
                                activeFileObj.name,
                                val ?? ''
                              )
                            }
                            onMount={handleEditorMount}
                            options={{
                              minimap: { enabled: false },
                              fontSize: 13.5,
                              fontFamily:
                                '"JetBrains Mono", "Fira Code", Consolas, monospace',
                              automaticLayout: true,
                              scrollBeyondLastLine: false,
                              tabSize: 4,
                              insertSpaces: true,
                              padding: { top: 12 },
                              renderLineHighlight: 'all',
                            }}
                          />
                        )}
                      </div>
                    </div>
                  </Panel>
                </PanelGroup>
              </Panel>

              <PanelResizeHandle className="h-1 bg-slate-900 hover:bg-cyan-500/60 transition-colors cursor-row-resize" />

              {/* Integrated Terminal / Problems / Validation Panel */}
              <Panel defaultSize={34} minSize={18}>
                <TerminalPanel
                  activeTab={activeBottomTab}
                  onSelectTab={setActiveBottomTab}
                  isRunning={isRunning}
                  lastRun={lastRun}
                  lastValidation={lastValidation}
                  onClickDiagnostic={handleDiagnosticClick}
                />
              </Panel>
            </PanelGroup>
          </div>
        </Panel>
      </PanelGroup>

      {/* Official Solution & Diff Modal */}
      <SolutionModal
        isOpen={solutionModalOpen}
        chapter={chapter}
        userFiles={files}
        onClose={() => setSolutionModalOpen(false)}
        onLoadSolutionIntoEditor={() => loadOfficialSolution(chapter.id)}
      />
    </div>
  );
};
