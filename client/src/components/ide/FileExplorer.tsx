import React, { useState } from 'react';
import {
  Check,
  FileCode,
  FilePlus2,
  Pencil,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { VirtualFile } from '../../types/course';

interface FileExplorerProps {
  files: VirtualFile[];
  activeFile: string;
  onSelectFile: (fileName: string) => void;
  onCreateFile: (fileName: string) => { ok: boolean; error?: string };
  onRenameFile: (
    oldName: string,
    newName: string
  ) => { ok: boolean; error?: string };
  onDeleteFile: (fileName: string) => { ok: boolean; error?: string };
  onResetWorkspace: () => void;
}

export const FileExplorer: React.FC<FileExplorerProps> = ({
  files,
  activeFile,
  onSelectFile,
  onCreateFile,
  onRenameFile,
  onDeleteFile,
  onResetWorkspace,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [renamingFile, setRenamingFile] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onCreateFile(newFileName);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Nombre de archivo inválido');
      return;
    }
    setErrorMsg(null);
    setNewFileName('');
    setIsCreating(false);
  };

  const startRename = (name: string) => {
    setErrorMsg(null);
    setRenamingFile(name);
    setRenameValue(name);
  };

  const handleRenameSubmit = (e: React.FormEvent, oldName: string) => {
    e.preventDefault();
    const res = onRenameFile(oldName, renameValue);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'No se pudo renombrar');
      return;
    }
    setErrorMsg(null);
    setRenamingFile(null);
  };

  const handleDelete = (name: string) => {
    const res = onDeleteFile(name);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'No se pudo eliminar');
      return;
    }
    setErrorMsg(null);
  };

  return (
    <div className="h-full bg-slate-900/95 border-r border-slate-800 flex flex-col select-none">
      {/* Explorer header */}
      <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between gap-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Archivos
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setIsCreating(true);
              setNewFileName('');
            }}
            className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-cyan-300 transition-colors"
            title="Nuevo archivo (.c o .h)"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset((v) => !v)}
            className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-amber-300 transition-colors"
            title="Restablecer plantilla inicial"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Inline reset confirmation */}
      {confirmReset && (
        <div className="p-2.5 bg-amber-500/10 border-b border-amber-500/30 text-xs text-amber-200 space-y-2">
          <p>¿Restablecer archivos a la plantilla inicial?</p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onResetWorkspace();
                setConfirmReset(false);
                setErrorMsg(null);
              }}
              className="px-2 py-1 rounded bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400"
            >
              Restablecer
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-2 py-1 rounded bg-slate-800 text-slate-300 hover:bg-slate-700"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Error feedback */}
      {errorMsg && (
        <div className="px-2.5 py-2 bg-rose-500/15 border-b border-rose-500/30 text-[11px] text-rose-200 flex items-start justify-between gap-1.5">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-rose-300 hover:text-white shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Create file input */}
      {isCreating && (
        <form
          onSubmit={handleCreateSubmit}
          className="p-2 border-b border-slate-800 bg-slate-950/60 space-y-1.5"
        >
          <input
            type="text"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            placeholder="ej. modulo.h"
            autoFocus
            className="w-full px-2 py-1 rounded bg-slate-900 border border-cyan-500/50 text-xs font-mono text-slate-100 focus:outline-none"
          />
          <div className="flex items-center justify-end gap-1">
            <button
              type="submit"
              className="p-1 rounded bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30"
              title="Crear"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setErrorMsg(null);
              }}
              className="p-1 rounded bg-slate-800 text-slate-400 hover:text-slate-200"
              title="Cancelar"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      )}

      {/* File list */}
      <div className="flex-1 overflow-y-auto py-1.5 px-1.5 space-y-0.5">
        {files.map((file) => {
          const isActive = file.name === activeFile;
          const isHeader = file.name.endsWith('.h');

          if (renamingFile === file.name) {
            return (
              <form
                key={file.name}
                onSubmit={(e) => handleRenameSubmit(e, file.name)}
                className="flex items-center gap-1 px-1.5 py-1 rounded bg-slate-800"
              >
                <input
                  type="text"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  autoFocus
                  className="min-w-0 flex-1 px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/50 text-xs font-mono text-slate-100 focus:outline-none"
                />
                <button
                  type="submit"
                  className="p-0.5 text-emerald-400 hover:text-emerald-300"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setRenamingFile(null)}
                  className="p-0.5 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            );
          }

          return (
            <div
              key={file.name}
              onClick={() => onSelectFile(file.name)}
              className={`group flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg cursor-pointer text-xs font-mono transition-colors ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/30'
                  : 'text-slate-300 hover:bg-slate-800/70 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <FileCode
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isHeader ? 'text-purple-400' : 'text-cyan-400'
                  }`}
                />
                <span className="truncate">{file.name}</span>
              </div>

              <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startRename(file.name);
                  }}
                  className="p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-slate-100"
                  title="Renombrar archivo"
                >
                  <Pencil className="w-3 h-3" />
                </button>
                {files.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(file.name);
                    }}
                    className="p-1 rounded hover:bg-rose-500/20 text-slate-400 hover:text-rose-300"
                    title="Eliminar archivo"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
