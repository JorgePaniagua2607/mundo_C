import { RunCodeRequest, RunCodeResponse, VirtualFile } from '../types/course';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

export async function executeCWorkspace(
  files: VirtualFile[]
): Promise<RunCodeResponse> {
  const payload: RunCodeRequest = { files };

  const response = await fetch(`${API_BASE}/api/run`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let serverError = `Error HTTP ${response.status}`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body?.error) {
        serverError = body.error;
      }
    } catch {
      // Ignore JSON parse errors on error payloads
    }
    throw new Error(serverError);
  }

  return (await response.json()) as RunCodeResponse;
}
