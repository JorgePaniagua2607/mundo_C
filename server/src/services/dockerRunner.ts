import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { CompileDiagnostic, parseGccStderr } from '../utils/gccParser.js';

export interface VirtualFileInput {
  name: string;
  content: string;
}

export interface DockerRunResult {
  compileSuccess: boolean;
  exitCode: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  diagnostics: CompileDiagnostic[];
  executionTimeMs: number;
}

const SANDBOX_IMAGE = process.env.SANDBOX_IMAGE || 'mundo-c-sandbox';
const MAX_OUTPUT_BYTES = 64 * 1024; // 64 KB output cap against stdout flood
const HOST_WATCHDOG_MS = 6500; // Hard host fallback above container 3s timeout

const COMPILE_FAILED_MARKER_RE = /\n?__MUNDO_C_COMPILE_FAILED__:(\d+)\n?/g;
const TIMEOUT_MARKER_RE = /\n?__MUNDO_C_TIMEOUT__\n?/g;

export async function runInDockerSandbox(
  files: VirtualFileInput[]
): Promise<DockerRunResult> {
  const startTime = Date.now();
  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'mundo-c-sandbox-'));
  await fs.chmod(workDir, 0o755);

  const containerName = `mundo-c-job-${crypto.randomUUID()}`;

  try {
    const cFiles: string[] = [];
    for (const file of files) {
      const targetPath = path.join(workDir, file.name);
      await fs.writeFile(targetPath, file.content, {
        encoding: 'utf8',
        mode: 0o644,
      });
      if (file.name.endsWith('.c')) {
        cFiles.push(file.name);
      }
    }

    const dockerArgs = [
      'run',
      '--rm',
      '--name',
      containerName,
      '--network',
      'none',
      '--memory',
      '128m',
      '--memory-swap',
      '128m',
      '--cpus',
      '0.5',
      '--pids-limit',
      '32',
      '--read-only',
      '--tmpfs',
      '/tmp:rw,exec,nosuid,nodev,size=32m,mode=1777',
      '--user',
      '10001:10001',
      '--cap-drop',
      'ALL',
      '--security-opt',
      'no-new-privileges',
      '-v',
      `${workDir}:/workspace:ro`,
      '-w',
      '/workspace',
      SANDBOX_IMAGE,
      ...cFiles,
    ];

    const execRes = await spawnWithWatchdog(
      'docker',
      dockerArgs,
      containerName,
      HOST_WATCHDOG_MS
    );

    const executionTimeMs = Date.now() - startTime;

    let rawStderr = execRes.stderr;
    let compileFailed = false;
    let timedOut = execRes.hostTimedOut;

    if (COMPILE_FAILED_MARKER_RE.test(rawStderr)) {
      compileFailed = true;
      rawStderr = rawStderr.replace(COMPILE_FAILED_MARKER_RE, '');
    }

    if (TIMEOUT_MARKER_RE.test(rawStderr)) {
      timedOut = true;
      rawStderr = rawStderr.replace(TIMEOUT_MARKER_RE, '');
    }

    const cleanStderr = rawStderr.trimEnd();
    const diagnostics = parseGccStderr(cleanStderr);
    const hasGccErrors = diagnostics.some((d) => d.severity === 'error');
    const compileSuccess = !compileFailed && !hasGccErrors;

    return {
      compileSuccess,
      exitCode: timedOut ? null : execRes.exitCode,
      stdout: execRes.stdout,
      stderr: cleanStderr,
      timedOut,
      diagnostics,
      executionTimeMs,
    };
  } finally {
    await fs.rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}

function spawnWithWatchdog(
  cmd: string,
  args: string[],
  containerName: string,
  timeoutMs: number
): Promise<{
  exitCode: number | null;
  stdout: string;
  stderr: string;
  hostTimedOut: boolean;
}> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let stdoutBytes = 0;
    let stderrBytes = 0;
    let hostTimedOut = false;

    const timer = setTimeout(() => {
      hostTimedOut = true;
      spawn('docker', ['rm', '-f', containerName], { stdio: 'ignore' });
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      if (stdoutBytes < MAX_OUTPUT_BYTES) {
        const slice = chunk.subarray(0, MAX_OUTPUT_BYTES - stdoutBytes);
        stdoutChunks.push(slice);
        stdoutBytes += slice.length;
      }
    });

    child.stderr.on('data', (chunk: Buffer) => {
      if (stderrBytes < MAX_OUTPUT_BYTES) {
        const slice = chunk.subarray(0, MAX_OUTPUT_BYTES - stderrBytes);
        stderrChunks.push(slice);
        stderrBytes += slice.length;
      }
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({
        exitCode: code,
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: Buffer.concat(stderrChunks).toString('utf8'),
        hostTimedOut,
      });
    });
  });
}
