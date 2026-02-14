import path from 'path';
import { readFile, writeFile, mkdir } from 'fs/promises';

const WORKSPACE_ROOT =
  process.env.WORKSPACE_ROOT ||
  path.join(process.env.HOME || '/root', '.openclaw', 'workspace');

export function workspacePath(...segments: string[]): string {
  return path.join(WORKSPACE_ROOT, ...segments);
}

export async function readWorkspaceFile(filePath: string): Promise<string | null> {
  try {
    const fullPath = filePath.startsWith('/') ? filePath : workspacePath(filePath);
    return await readFile(fullPath, 'utf-8');
  } catch {
    return null;
  }
}

export async function readWorkspaceJson<T>(filePath: string): Promise<T | null> {
  try {
    const content = await readWorkspaceFile(filePath);
    if (!content) return null;
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

export async function writeWorkspaceJson(filePath: string, data: unknown): Promise<void> {
  const fullPath = filePath.startsWith('/') ? filePath : workspacePath(filePath);
  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, JSON.stringify(data, null, 2), 'utf-8');
}
