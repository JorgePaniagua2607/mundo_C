import dns from 'node:dns';

// Prioriza IPv4 para evitar demoras de conexión en entornos serverless dual-stack
dns.setDefaultResultOrder('ipv4first');

const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9._-]+\.(c|h)$/;
const GUARD_HEADER_NAME = '__mundo_c_guard.h';
const MAX_FILES = 16;
const MAX_FILE_SIZE_BYTES = 64 * 1024;
const MAX_OUTPUT_CHARS = 64 * 1024;

// Temporizador POSIX de 3 segundos inyectado vía -include sin alterar números de línea del alumno
const POSIX_ALARM_GUARD_CODE = `#ifdef __unix__
extern unsigned int alarm(unsigned int seconds);
__attribute__((constructor)) static void __mundo_c_arm_alarm(void) {
    alarm(3);
}
#endif
`;

const GCC_WITH_COL =
  /^(?:\/workspace\/|\.\/)?([a-zA-Z0-9._-]+\.(?:c|h)):(\d+):(\d+):\s*(fatal error|error|warning|note):\s*(.+)$/;
const GCC_NO_COL =
  /^(?:\/workspace\/|\.\/)?([a-zA-Z0-9._-]+\.(?:c|h)):(\d+):\s*(fatal error|error|warning|note):\s*(.+)$/;

export function parseGccStderr(stderr) {
  if (!stderr) return [];
  const diagnostics = [];

  for (const rawLine of stderr.replace(/\r\n/g, '\n').split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;

    const m1 = GCC_WITH_COL.exec(line);
    if (m1) {
      if (m1[1] === GUARD_HEADER_NAME) continue;
      diagnostics.push({
        file: m1[1],
        line: Number.parseInt(m1[2], 10),
        column: Number.parseInt(m1[3], 10),
        severity:
          m1[4] === 'warning'
            ? 'warning'
            : m1[4] === 'note'
            ? 'note'
            : 'error',
        message: m1[5].trim(),
      });
      continue;
    }

    const m2 = GCC_NO_COL.exec(line);
    if (m2) {
      if (m2[1] === GUARD_HEADER_NAME) continue;
      diagnostics.push({
        file: m2[1],
        line: Number.parseInt(m2[2], 10),
        column: 1,
        severity:
          m2[3] === 'warning'
            ? 'warning'
            : m2[3] === 'note'
            ? 'note'
            : 'error',
        message: m2[4].trim(),
      });
    }
  }

  return diagnostics;
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.length > 0) {
    return JSON.parse(req.body);
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido. Usa POST.' });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    res.status(400).json({ error: 'Cuerpo JSON inválido.' });
    return;
  }

  const files = body?.files;
  if (!Array.isArray(files) || files.length === 0) {
    res
      .status(400)
      .json({ error: 'Debes enviar una lista no vacía de archivos en "files".' });
    return;
  }

  if (files.length > MAX_FILES) {
    res
      .status(400)
      .json({ error: `Demasiados archivos (máximo ${MAX_FILES}).` });
    return;
  }

  const seen = new Set();
  for (const f of files) {
    if (!f || typeof f.name !== 'string' || typeof f.content !== 'string') {
      res.status(400).json({
        error: 'Cada archivo debe incluir "name" (string) y "content" (string).',
      });
      return;
    }

    if (
      f.name === GUARD_HEADER_NAME ||
      f.name.includes('..') ||
      f.name.includes('/') ||
      f.name.includes('\\') ||
      !SAFE_FILENAME_REGEX.test(f.name)
    ) {
      res.status(400).json({
        error: `Nombre de archivo no permitido: "${f.name}". Solo se aceptan nombres simples terminados en .c o .h.`,
      });
      return;
    }

    if (seen.has(f.name)) {
      res.status(400).json({ error: `Archivo duplicado: "${f.name}".` });
      return;
    }

    if (Buffer.byteLength(f.content, 'utf8') > MAX_FILE_SIZE_BYTES) {
      res
        .status(400)
        .json({ error: `El archivo "${f.name}" excede el límite de 64 KB.` });
      return;
    }

    seen.add(f.name);
  }

  const cFiles = files.filter((f) => f.name.endsWith('.c'));
  if (cFiles.length === 0) {
    res
      .status(400)
      .json({ error: 'Se requiere al menos un archivo fuente .c para compilar.' });
    return;
  }

  const startTime = Date.now();
  const primaryC = cFiles.find((f) => f.name === 'main.c') || cFiles[0];
  const secondaryFiles = files.filter((f) => f.name !== primaryC.name);
  const extraCFiles = cFiles
    .filter((f) => f.name !== primaryC.name)
    .map((f) => f.name);

  const rawCompilerOptions = [
    '-include',
    GUARD_HEADER_NAME,
    ...extraCFiles,
  ].join('\n');

  const wandboxPayload = {
    compiler: 'gcc-head-c',
    code: primaryC.content,
    codes: [
      { file: GUARD_HEADER_NAME, code: POSIX_ALARM_GUARD_CODE },
      ...secondaryFiles.map((f) => ({ file: f.name, code: f.content })),
    ],
    options: 'warning',
    'compiler-option-raw': rawCompilerOptions,
  };

  try {
    const upstream = await fetch('https://wandbox.org/api/compile.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(wandboxPayload),
      signal: AbortSignal.timeout(20000),
    });

    if (!upstream.ok) {
      res.status(200).json({
        compileSuccess: true,
        exitCode: null,
        stdout: '',
        stderr: 'Ejecución detenida por límite de tiempo.',
        timedOut: true,
        diagnostics: [],
        executionTimeMs: Date.now() - startTime,
      });
      return;
    }

    const data = await upstream.json();
    const compilerErr = (data.compiler_error || '').replace(
      /\bprog\.c\b/g,
      primaryC.name
    );
    const diagnostics = parseGccStderr(compilerErr);
    const hasErrors = diagnostics.some((d) => d.severity === 'error');

    const numericStatus =
      data.status !== undefined && data.status !== ''
        ? Number.parseInt(String(data.status), 10)
        : 0;

    // 142 = 128 + SIGALRM (14) disparado por alarm(3); 137 = SIGKILL; 124 = timeout
    const timedOut =
      !hasErrors &&
      (numericStatus === 142 ||
        numericStatus === 137 ||
        numericStatus === 124 ||
        Boolean(data.signal && /alrm|kill|xcpu|term/i.test(data.signal)));

    const stdout = (data.program_output || '').slice(0, MAX_OUTPUT_CHARS);
    const stderr = [
      compilerErr,
      timedOut ? 'Killed (Timeout 3s)' : data.program_error || '',
    ]
      .filter(Boolean)
      .join('\n')
      .trim()
      .slice(0, MAX_OUTPUT_CHARS);

    res.status(200).json({
      compileSuccess: !hasErrors,
      exitCode: timedOut ? null : numericStatus,
      stdout,
      stderr,
      timedOut,
      diagnostics,
      executionTimeMs: Date.now() - startTime,
    });
  } catch (err) {
    if (err && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
      res.status(200).json({
        compileSuccess: true,
        exitCode: null,
        stdout: '',
        stderr: 'Ejecución detenida por límite de tiempo (posible ciclo infinito).',
        timedOut: true,
        diagnostics: [],
        executionTimeMs: Date.now() - startTime,
      });
      return;
    }

    res.status(500).json({
      error: 'No se pudo conectar con el motor de compilación C en la nube.',
    });
  }
}
