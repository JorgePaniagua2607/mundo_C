import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const requireFromClient = createRequire(
  path.join(rootDir, 'client', 'package.json')
);
const esbuild = requireFromClient('esbuild');

function normalizeOutput(text) {
  return text
    .replace(/\r\n/g, '\n')
    .trimEnd()
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n');
}

async function loadChapters() {
  const entry = path.join(rootDir, 'client/src/data/chapters/index.ts');
  const tmpBundleDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mundo-c-bundle-'));
  const outfile = path.join(tmpBundleDir, 'chapters.mjs');

  try {
    await esbuild.build({
      entryPoints: [entry],
      outfile,
      bundle: true,
      platform: 'node',
      format: 'esm',
      logLevel: 'silent',
    });

    const mod = await import(pathToFileURL(outfile).href);
    return mod.chapters;
  } finally {
    fs.rmSync(tmpBundleDir, { recursive: true, force: true });
  }
}

function verifyExplanations(chapter) {
  for (const file of chapter.solved.files) {
    const lines = file.content.split('\n');
    const explainedMap = new Map(
      file.explanations.map((exp) => [exp.lineNumber, exp])
    );

    lines.forEach((lineText, idx) => {
      const lineNum = idx + 1;
      if (lineText.trim().length > 0) {
        const exp = explainedMap.get(lineNum);
        if (!exp) {
          throw new Error(
            `[Cap ${chapter.id}] Falta explicación para ${file.name}:${lineNum} ("${lineText}")`
          );
        }
        if (exp.code !== lineText) {
          throw new Error(
            `[Cap ${chapter.id}] Desajuste en ${file.name}:${lineNum}: code="${exp.code}" vs real="${lineText}"`
          );
        }
      }
    });
  }
}

function compileAndRun(label, files) {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mundo-c-gcc-'));
  try {
    const cFiles = [];
    for (const file of files) {
      const filePath = path.join(workDir, file.name);
      fs.writeFileSync(filePath, file.content, 'utf8');
      if (file.name.endsWith('.c')) {
        cFiles.push(file.name);
      }
    }

    if (cFiles.length === 0) {
      throw new Error(`[${label}] No se encontraron archivos .c`);
    }

    const binPath = path.join(workDir, 'programa');
    execFileSync('gcc', ['-Wall', '-Wextra', '-Werror', ...cFiles, '-o', binPath], {
      cwd: workDir,
      stdio: 'pipe',
      timeout: 5000,
    });

    const stdout = execFileSync(binPath, [], {
      cwd: workDir,
      encoding: 'utf8',
      stdio: 'pipe',
      timeout: 3000,
    });

    return stdout;
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

async function main() {
  console.log('=== VERIFICACIÓN CLI DE CAPÍTULOS CON GCC (-Wall -Wextra -Werror) ===\n');
  const chapters = await loadChapters();

  if (!Array.isArray(chapters) || chapters.length !== 8) {
    throw new Error(`Se esperaban 8 capítulos, se encontraron ${chapters?.length}`);
  }

  let passed = 0;
  const total = 16;

  for (const chapter of chapters) {
    verifyExplanations(chapter);

    // 1. Ejercicio resuelto
    const solvedLabel = `Cap ${chapter.id} — Ejercicio resuelto (${chapter.solved.files.map((f) => f.name).join(', ')})`;
    const solvedOut = compileAndRun(solvedLabel, chapter.solved.files);
    const actualNorm = normalizeOutput(solvedOut);
    const expectedNorm = normalizeOutput(chapter.solved.expectedOutput);

    if (actualNorm !== expectedNorm) {
      throw new Error(
        `[${solvedLabel}] La salida no coincide con el PDF.\nEsperada:\n${expectedNorm}\n\nObtenida:\n${actualNorm}`
      );
    }
    passed++;
    console.log(`✅ [${passed}/${total}] ${solvedLabel} -> OK (stdout idéntico al PDF)`);

    // 2. Solución oficial de práctica
    const practiceLabel = `Cap ${chapter.id} — Solución práctica (${chapter.practice.solutionFiles.map((f) => f.name).join(', ')})`;
    const practiceOut = compileAndRun(practiceLabel, chapter.practice.solutionFiles);
    if (!practiceOut || practiceOut.trim().length === 0) {
      throw new Error(`[${practiceLabel}] Salida vacía`);
    }
    passed++;
    console.log(
      `✅ [${passed}/${total}] ${practiceLabel} -> OK (${practiceOut.trim().split('\n').length} líneas de salida)`
    );
  }

  console.log(`\n🎉 ÉXITO TOTAL: ${passed}/${total} programas C compilados con gcc -Wall -Wextra -Werror y ejecutados con código 0.`);
}

main().catch((err) => {
  console.error('\n❌ ERROR DE VERIFICACIÓN:', err.message || err);
  process.exit(1);
});
