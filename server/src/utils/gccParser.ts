export interface CompileDiagnostic {
  file: string;
  line: number;
  column: number;
  severity: 'error' | 'warning' | 'note';
  message: string;
}

const GCC_LINE_WITH_COL =
  /^(?:\/workspace\/|\.\/)?([a-zA-Z0-9._-]+\.(?:c|h)):(\d+):(\d+):\s*(fatal error|error|warning|note):\s*(.+)$/;

const GCC_LINE_NO_COL =
  /^(?:\/workspace\/|\.\/)?([a-zA-Z0-9._-]+\.(?:c|h)):(\d+):\s*(fatal error|error|warning|note):\s*(.+)$/;

export function parseGccStderr(stderr: string): CompileDiagnostic[] {
  if (!stderr) return [];

  const diagnostics: CompileDiagnostic[] = [];
  const lines = stderr.replace(/\r\n/g, '\n').split('\n');

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const matchWithCol = GCC_LINE_WITH_COL.exec(line);
    if (matchWithCol) {
      const [, file, lineStr, colStr, rawSeverity, message] = matchWithCol;
      diagnostics.push({
        file,
        line: Number.parseInt(lineStr, 10),
        column: Number.parseInt(colStr, 10),
        severity: mapSeverity(rawSeverity),
        message: message.trim(),
      });
      continue;
    }

    const matchNoCol = GCC_LINE_NO_COL.exec(line);
    if (matchNoCol) {
      const [, file, lineStr, rawSeverity, message] = matchNoCol;
      diagnostics.push({
        file,
        line: Number.parseInt(lineStr, 10),
        column: 1,
        severity: mapSeverity(rawSeverity),
        message: message.trim(),
      });
    }
  }

  return diagnostics;
}

function mapSeverity(raw: string): 'error' | 'warning' | 'note' {
  if (raw === 'error' || raw === 'fatal error') return 'error';
  if (raw === 'warning') return 'warning';
  return 'note';
}
