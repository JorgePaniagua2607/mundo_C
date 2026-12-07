import { create } from 'zustand';
import { createJSONStorage, persist, StateStorage } from 'zustand/middleware';
import {
  ChapterTab,
  RunCodeResponse,
  ValidationResult,
  VirtualFile,
} from '../types/course';
import { chapters, getChapterById } from '../data/chapters';

export interface ChapterWorkspaceState {
  theoryVisited: boolean;
  solvedVisited: boolean;
  practiceCompleted: boolean;
  files: VirtualFile[];
  openTabs: string[];
  activeFile: string;
  failedAttempts: number;
  lastFailedHash: string | null;
}

export type BottomPanelTab = 'terminal' | 'problems' | 'validation';

export interface JumpLocationRequest {
  file: string;
  line: number;
  column: number;
  nonce: number;
}

const VALID_FILENAME_REGEX = /^[a-zA-Z0-9._-]+\.(c|h)$/;

export function computeFilesHash(files: VirtualFile[]): string {
  const normalized = [...files]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((f) => `${f.name}:::${f.content.replace(/\r\n/g, '\n').trim()}`)
    .join('|||');

  // FNV-1a 32-bit deterministic hash
  let hash = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16);
}

function createInitialChapterState(chapterId: number): ChapterWorkspaceState {
  const chapter = getChapterById(chapterId);
  const starterFiles = chapter.practice.starterFiles.map((f) => ({ ...f }));
  const openTabs = starterFiles.map((f) => f.name);
  const defaultActive =
    starterFiles.find((f) => f.name.endsWith('.c'))?.name ??
    starterFiles[0]?.name ??
    'main.c';

  return {
    theoryVisited: chapterId === 1,
    solvedVisited: false,
    practiceCompleted: false,
    files: starterFiles,
    openTabs,
    activeFile: defaultActive,
    failedAttempts: 0,
    lastFailedHash: null,
  };
}

function buildAllInitialChapterStates(): Record<number, ChapterWorkspaceState> {
  const map: Record<number, ChapterWorkspaceState> = {};
  for (const ch of chapters) {
    map[ch.id] = createInitialChapterState(ch.id);
  }
  return map;
}

interface CourseStoreState {
  currentChapterId: number;
  activeTab: ChapterTab;
  sidebarCollapsed: boolean;
  chapterStates: Record<number, ChapterWorkspaceState>;

  // Ephemeral UI & execution state
  isRunning: boolean;
  activeBottomTab: BottomPanelTab;
  solutionModalOpen: boolean;
  lastRunByChapter: Record<number, RunCodeResponse | null>;
  lastValidationByChapter: Record<number, ValidationResult | null>;
  jumpRequest: JumpLocationRequest | null;

  // Navigation actions
  selectChapter: (chapterId: number) => void;
  setActiveTab: (tab: ChapterTab) => void;
  toggleSidebar: () => void;

  // Virtual file explorer & editor tab actions
  updateFileContent: (chapterId: number, fileName: string, content: string) => void;
  createFile: (chapterId: number, rawName: string) => { ok: boolean; error?: string };
  renameFile: (
    chapterId: number,
    oldName: string,
    rawNewName: string
  ) => { ok: boolean; error?: string };
  deleteFile: (chapterId: number, fileName: string) => { ok: boolean; error?: string };
  resetWorkspace: (chapterId: number) => void;
  setActiveFile: (chapterId: number, fileName: string) => void;
  closeEditorTab: (chapterId: number, fileName: string) => void;

  // Execution, validation & solution actions
  setIsRunning: (running: boolean) => void;
  setActiveBottomTab: (tab: BottomPanelTab) => void;
  setSolutionModalOpen: (open: boolean) => void;
  requestJumpToLocation: (file: string, line: number, column?: number) => void;
  recordExecutionOutcome: (
    chapterId: number,
    runResult: RunCodeResponse,
    validation: ValidationResult
  ) => void;
  recordNetworkErrorAttempt: (chapterId: number, errorMessage: string) => void;
  loadOfficialSolution: (chapterId: number) => void;
}

export const useCourseStore = create<CourseStoreState>()(
  persist(
    (set, get) => ({
      currentChapterId: 1,
      activeTab: 'theory',
      sidebarCollapsed: false,
      chapterStates: buildAllInitialChapterStates(),

      isRunning: false,
      activeBottomTab: 'terminal',
      solutionModalOpen: false,
      lastRunByChapter: {},
      lastValidationByChapter: {},
      jumpRequest: null,

      selectChapter: (chapterId) => {
        const activeTab = get().activeTab;
        set((state) => {
          const existing =
            state.chapterStates[chapterId] ?? createInitialChapterState(chapterId);
          return {
            currentChapterId: chapterId,
            solutionModalOpen: false,
            chapterStates: {
              ...state.chapterStates,
              [chapterId]: {
                ...existing,
                theoryVisited:
                  existing.theoryVisited || activeTab === 'theory',
                solvedVisited:
                  existing.solvedVisited || activeTab === 'solved',
              },
            },
          };
        });
      },

      setActiveTab: (tab) => {
        const chapterId = get().currentChapterId;
        set((state) => {
          const existing =
            state.chapterStates[chapterId] ?? createInitialChapterState(chapterId);
          return {
            activeTab: tab,
            chapterStates: {
              ...state.chapterStates,
              [chapterId]: {
                ...existing,
                theoryVisited: existing.theoryVisited || tab === 'theory',
                solvedVisited: existing.solvedVisited || tab === 'solved',
              },
            },
          };
        });
      },

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      updateFileContent: (chapterId, fileName, content) =>
        set((state) => {
          const chState =
            state.chapterStates[chapterId] ?? createInitialChapterState(chapterId);
          return {
            chapterStates: {
              ...state.chapterStates,
              [chapterId]: {
                ...chState,
                files: chState.files.map((f) =>
                  f.name === fileName ? { ...f, content } : f
                ),
              },
            },
          };
        }),

      createFile: (chapterId, rawName) => {
        const name = rawName.trim();
        if (!VALID_FILENAME_REGEX.test(name) || name.includes('..')) {
          return {
            ok: false,
            error: 'Usa un nombre válido terminado en .c o .h (ej. modulo.h o main.c).',
          };
        }

        const chState =
          get().chapterStates[chapterId] ?? createInitialChapterState(chapterId);
        if (chState.files.some((f) => f.name === name)) {
          return {
            ok: false,
            error: `El archivo "${name}" ya existe en este capítulo.`,
          };
        }

        const initialContent = name.endsWith('.h')
          ? `// Archivo de cabecera: ${name}\n#include <stdio.h>\n\n`
          : `#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}\n`;

        set((state) => ({
          chapterStates: {
            ...state.chapterStates,
            [chapterId]: {
              ...chState,
              files: [...chState.files, { name, content: initialContent }],
              openTabs: chState.openTabs.includes(name)
                ? chState.openTabs
                : [...chState.openTabs, name],
              activeFile: name,
            },
          },
        }));

        return { ok: true };
      },

      renameFile: (chapterId, oldName, rawNewName) => {
        const newName = rawNewName.trim();
        if (newName === oldName) return { ok: true };
        if (!VALID_FILENAME_REGEX.test(newName) || newName.includes('..')) {
          return {
            ok: false,
            error: 'Usa un nombre válido terminado en .c o .h (sin espacios ni rutas).',
          };
        }

        const chState =
          get().chapterStates[chapterId] ?? createInitialChapterState(chapterId);
        if (chState.files.some((f) => f.name === newName)) {
          return {
            ok: false,
            error: `Ya existe un archivo llamado "${newName}".`,
          };
        }

        set((state) => ({
          chapterStates: {
            ...state.chapterStates,
            [chapterId]: {
              ...chState,
              files: chState.files.map((f) =>
                f.name === oldName ? { ...f, name: newName } : f
              ),
              openTabs: chState.openTabs.map((t) =>
                t === oldName ? newName : t
              ),
              activeFile:
                chState.activeFile === oldName ? newName : chState.activeFile,
            },
          },
        }));

        return { ok: true };
      },

      deleteFile: (chapterId, fileName) => {
        const chState =
          get().chapterStates[chapterId] ?? createInitialChapterState(chapterId);
        if (chState.files.length <= 1) {
          return {
            ok: false,
            error: 'Debe existir al menos un archivo en el espacio de trabajo.',
          };
        }

        const remainingFiles = chState.files.filter((f) => f.name !== fileName);
        const remainingTabs = chState.openTabs.filter((t) => t !== fileName);
        const nextTabs =
          remainingTabs.length > 0 ? remainingTabs : [remainingFiles[0].name];
        const nextActive =
          chState.activeFile === fileName
            ? nextTabs[nextTabs.length - 1]
            : chState.activeFile;

        set((state) => ({
          chapterStates: {
            ...state.chapterStates,
            [chapterId]: {
              ...chState,
              files: remainingFiles,
              openTabs: nextTabs,
              activeFile: nextActive,
            },
          },
        }));

        return { ok: true };
      },

      resetWorkspace: (chapterId) => {
        const chapter = getChapterById(chapterId);
        const starterFiles = chapter.practice.starterFiles.map((f) => ({ ...f }));
        const openTabs = starterFiles.map((f) => f.name);
        const activeFile =
          starterFiles.find((f) => f.name.endsWith('.c'))?.name ??
          starterFiles[0]?.name ??
          'main.c';

        set((state) => {
          const chState =
            state.chapterStates[chapterId] ?? createInitialChapterState(chapterId);
          return {
            chapterStates: {
              ...state.chapterStates,
              [chapterId]: {
                ...chState,
                files: starterFiles,
                openTabs,
                activeFile,
              },
            },
            lastRunByChapter: {
              ...state.lastRunByChapter,
              [chapterId]: null,
            },
            lastValidationByChapter: {
              ...state.lastValidationByChapter,
              [chapterId]: null,
            },
          };
        });
      },

      setActiveFile: (chapterId, fileName) =>
        set((state) => {
          const chState =
            state.chapterStates[chapterId] ?? createInitialChapterState(chapterId);
          const openTabs = chState.openTabs.includes(fileName)
            ? chState.openTabs
            : [...chState.openTabs, fileName];
          return {
            chapterStates: {
              ...state.chapterStates,
              [chapterId]: {
                ...chState,
                openTabs,
                activeFile: fileName,
              },
            },
          };
        }),

      closeEditorTab: (chapterId, fileName) =>
        set((state) => {
          const chState =
            state.chapterStates[chapterId] ?? createInitialChapterState(chapterId);
          if (chState.openTabs.length <= 1) {
            return state;
          }
          const idx = chState.openTabs.indexOf(fileName);
          const nextTabs = chState.openTabs.filter((t) => t !== fileName);
          const nextActive =
            chState.activeFile === fileName
              ? nextTabs[Math.max(0, idx - 1)]
              : chState.activeFile;
          return {
            chapterStates: {
              ...state.chapterStates,
              [chapterId]: {
                ...chState,
                openTabs: nextTabs,
                activeFile: nextActive,
              },
            },
          };
        }),

      setIsRunning: (running) => set({ isRunning: running }),

      setActiveBottomTab: (tab) => set({ activeBottomTab: tab }),

      setSolutionModalOpen: (open) => set({ solutionModalOpen: open }),

      requestJumpToLocation: (file, line, column = 1) =>
        set((state) => {
          const chapterId = state.currentChapterId;
          const chState =
            state.chapterStates[chapterId] ?? createInitialChapterState(chapterId);
          const targetExists = chState.files.some((f) => f.name === file);
          const targetFile = targetExists ? file : chState.activeFile;
          const openTabs = chState.openTabs.includes(targetFile)
            ? chState.openTabs
            : [...chState.openTabs, targetFile];

          return {
            chapterStates: {
              ...state.chapterStates,
              [chapterId]: {
                ...chState,
                openTabs,
                activeFile: targetFile,
              },
            },
            jumpRequest: {
              file: targetFile,
              line,
              column,
              nonce: Date.now() + Math.random(),
            },
          };
        }),

      recordExecutionOutcome: (chapterId, runResult, validation) =>
        set((state) => {
          const chState =
            state.chapterStates[chapterId] ?? createInitialChapterState(chapterId);
          const currentHash = computeFilesHash(chState.files);

          const overallSuccess =
            runResult.compileSuccess &&
            !runResult.timedOut &&
            runResult.exitCode === 0 &&
            validation.passed;

          let nextFailedAttempts = chState.failedAttempts;
          let nextLastFailedHash = chState.lastFailedHash;
          let nextPracticeCompleted = chState.practiceCompleted;

          if (overallSuccess) {
            nextPracticeCompleted = true;
          } else if (currentHash !== chState.lastFailedHash) {
            nextFailedAttempts = chState.failedAttempts + 1;
            nextLastFailedHash = currentHash;
          }

          let nextBottomTab: BottomPanelTab = 'terminal';
          if (!runResult.compileSuccess && runResult.diagnostics.length > 0) {
            nextBottomTab = 'problems';
          } else if (
            runResult.compileSuccess &&
            !runResult.timedOut &&
            runResult.exitCode === 0 &&
            !validation.passed
          ) {
            nextBottomTab = 'validation';
          }

          return {
            activeBottomTab: nextBottomTab,
            lastRunByChapter: {
              ...state.lastRunByChapter,
              [chapterId]: runResult,
            },
            lastValidationByChapter: {
              ...state.lastValidationByChapter,
              [chapterId]: validation,
            },
            chapterStates: {
              ...state.chapterStates,
              [chapterId]: {
                ...chState,
                failedAttempts: nextFailedAttempts,
                lastFailedHash: nextLastFailedHash,
                practiceCompleted: nextPracticeCompleted,
              },
            },
          };
        }),

      recordNetworkErrorAttempt: (chapterId, errorMessage) =>
        set((state) => ({
          activeBottomTab: 'terminal',
          lastRunByChapter: {
            ...state.lastRunByChapter,
            [chapterId]: {
              compileSuccess: false,
              exitCode: null,
              stdout: '',
              stderr: errorMessage,
              timedOut: false,
              diagnostics: [],
              executionTimeMs: 0,
            },
          },
        })),

      loadOfficialSolution: (chapterId) => {
        const chapter = getChapterById(chapterId);
        const solutionFiles = chapter.practice.solutionFiles.map((f) => ({
          ...f,
        }));
        const openTabs = solutionFiles.map((f) => f.name);
        const activeFile =
          solutionFiles.find((f) => f.name.endsWith('.c'))?.name ??
          solutionFiles[0]?.name ??
          'main.c';

        set((state) => {
          const chState =
            state.chapterStates[chapterId] ?? createInitialChapterState(chapterId);
          return {
            solutionModalOpen: false,
            lastRunByChapter: {
              ...state.lastRunByChapter,
              [chapterId]: null,
            },
            lastValidationByChapter: {
              ...state.lastValidationByChapter,
              [chapterId]: null,
            },
            chapterStates: {
              ...state.chapterStates,
              [chapterId]: {
                ...chState,
                files: solutionFiles,
                openTabs,
                activeFile,
              },
            },
          };
        });
      },
    }),
    {
      name: 'mundo-segun-c-storage-v1',
      storage: createJSONStorage((): StateStorage => {
        if (typeof window !== 'undefined' && window.localStorage) {
          return window.localStorage;
        }
        const mem = new Map<string, string>();
        return {
          getItem: (k) => mem.get(k) ?? null,
          setItem: (k, v) => {
            mem.set(k, v);
          },
          removeItem: (k) => {
            mem.delete(k);
          },
        };
      }),
      partialize: (state) => ({
        currentChapterId: state.currentChapterId,
        activeTab: state.activeTab,
        sidebarCollapsed: state.sidebarCollapsed,
        chapterStates: state.chapterStates,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<CourseStoreState> | undefined;
        if (!persisted) return currentState;
        const mergedChapterStates = {
          ...currentState.chapterStates,
          ...(persisted.chapterStates ?? {}),
        };
        return {
          ...currentState,
          ...persisted,
          chapterStates: mergedChapterStates,
        };
      },
    }
  )
);
