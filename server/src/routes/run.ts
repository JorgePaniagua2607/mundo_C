import { Router, Request, Response } from 'express';
import {
  runInDockerSandbox,
  VirtualFileInput,
} from '../services/dockerRunner.js';

export const runRouter = Router();

const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9._-]+\.(c|h)$/;
const MAX_FILES = 16;
const MAX_FILE_SIZE_BYTES = 64 * 1024;

export function validateFilesPayload(
  files: unknown
): { ok: true; files: VirtualFileInput[] } | { ok: false; error: string } {
  if (!Array.isArray(files) || files.length === 0) {
    return {
      ok: false,
      error: 'Debes enviar una lista no vacía de archivos en "files".',
    };
  }

  if (files.length > MAX_FILES) {
    return {
      ok: false,
      error: `Demasiados archivos (máximo ${MAX_FILES}).`,
    };
  }

  const seenNames = new Set<string>();
  const sanitized: VirtualFileInput[] = [];
  let hasCFile = false;

  for (const item of files) {
    if (!item || typeof item !== 'object') {
      return { ok: false, error: 'Formato de archivo inválido.' };
    }

    const { name, content } = item as { name?: unknown; content?: unknown };

    if (typeof name !== 'string' || typeof content !== 'string') {
      return {
        ok: false,
        error: 'Cada archivo debe incluir "name" (string) y "content" (string).',
      };
    }

    if (
      name.includes('..') ||
      name.includes('/') ||
      name.includes('\\') ||
      !SAFE_FILENAME_REGEX.test(name)
    ) {
      return {
        ok: false,
        error: `Nombre de archivo no permitido: "${name}". Solo se aceptan nombres simples terminados en .c o .h.`,
      };
    }

    if (seenNames.has(name)) {
      return {
        ok: false,
        error: `Archivo duplicado: "${name}".`,
      };
    }

    if (Buffer.byteLength(content, 'utf8') > MAX_FILE_SIZE_BYTES) {
      return {
        ok: false,
        error: `El archivo "${name}" excede el límite de 64 KB.`,
      };
    }

    if (name.endsWith('.c')) {
      hasCFile = true;
    }

    seenNames.add(name);
    sanitized.push({ name, content });
  }

  if (!hasCFile) {
    return {
      ok: false,
      error: 'Se requiere al menos un archivo fuente .c para compilar.',
    };
  }

  return { ok: true, files: sanitized };
}

runRouter.post('/run', async (req: Request, res: Response) => {
  const validation = validateFilesPayload(req.body?.files);
  if (!validation.ok) {
    res.status(400).json({ error: validation.error });
    return;
  }

  try {
    const result = await runInDockerSandbox(validation.files);
    res.json(result);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Fallo interno ejecutando el contenedor de compilación.';
    res.status(500).json({
      error: `Error en el motor Docker Sandbox: ${message}`,
    });
  }
});
