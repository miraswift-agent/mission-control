import { NextResponse } from 'next/server';
import { execSync } from 'child_process';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

interface Repo {
  name: string;
  branch: string;
  lastCommitMessage: string;
  lastCommitDate: string;
  dirtyFiles: number;
}

const MOCK_REPOS: Repo[] = [
  { name: 'openclaw', branch: 'main', lastCommitMessage: 'feat: add canvas control tool', lastCommitDate: '2026-02-14T04:30:00Z', dirtyFiles: 2 },
  { name: 'mission-control', branch: 'main', lastCommitMessage: 'wip: api routes for dashboard', lastCommitDate: '2026-02-14T06:00:00Z', dirtyFiles: 5 },
  { name: 'agent-cookbook', branch: 'main', lastCommitMessage: 'docs: add memory patterns chapter', lastCommitDate: '2026-02-13T18:00:00Z', dirtyFiles: 0 },
  { name: 'llm-bench', branch: 'develop', lastCommitMessage: 'fix: token counting for qwen models', lastCommitDate: '2026-01-28T14:00:00Z', dirtyFiles: 0 },
];

function gitCmd(cwd: string, cmd: string): string {
  try {
    return execSync(`git ${cmd}`, { cwd, encoding: 'utf-8', timeout: 5000 }).trim();
  } catch {
    return '';
  }
}

export async function GET() {
  try {
    const projectsDir = path.join(process.env.HOME || '/root', 'Desktop', 'Projects');
    const repos: Repo[] = [];

    try {
      const entries = await fs.readdir(projectsDir, { withFileTypes: true });

      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        const dir = path.join(projectsDir, entry.name);

        try {
          await fs.access(path.join(dir, '.git'));
        } catch {
          continue; // not a git repo
        }

        const branch = gitCmd(dir, 'rev-parse --abbrev-ref HEAD') || 'unknown';
        const logLine = gitCmd(dir, 'log -1 --format=%s|||%aI');
        const [lastCommitMessage, lastCommitDate] = logLine.split('|||');
        const statusOutput = gitCmd(dir, 'status --porcelain');
        const dirtyFiles = statusOutput ? statusOutput.split('\n').filter(l => l.trim()).length : 0;

        repos.push({
          name: entry.name,
          branch,
          lastCommitMessage: lastCommitMessage || 'No commits',
          lastCommitDate: lastCommitDate || new Date().toISOString(),
          dirtyFiles,
        });
      }
    } catch {
      // Projects directory doesn't exist
    }

    return NextResponse.json(repos.length > 0 ? repos : MOCK_REPOS);
  } catch (error) {
    console.error('repos error:', error);
    return NextResponse.json(MOCK_REPOS);
  }
}
