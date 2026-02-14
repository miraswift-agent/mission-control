import { NextRequest, NextResponse } from 'next/server';
import { execSync } from 'child_process';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

interface Commit {
  hash: string;
  message: string;
  author: string;
  date: string;
}

interface RepoDetail {
  name: string;
  commits: Commit[];
  fileTree: string[];
  branches: string[];
}

const MOCK_DETAIL: RepoDetail = {
  name: 'mock-repo',
  commits: [
    { hash: 'abc1234', message: 'feat: add new feature', author: 'dev', date: '2026-02-14T06:00:00Z' },
    { hash: 'def5678', message: 'fix: resolve edge case', author: 'dev', date: '2026-02-13T18:00:00Z' },
    { hash: 'ghi9012', message: 'docs: update README', author: 'dev', date: '2026-02-13T12:00:00Z' },
    { hash: 'jkl3456', message: 'refactor: clean up utils', author: 'dev', date: '2026-02-12T15:00:00Z' },
    { hash: 'mno7890', message: 'initial commit', author: 'dev', date: '2026-02-10T09:00:00Z' },
  ],
  fileTree: ['README.md', 'package.json', 'src/', 'tsconfig.json', '.gitignore', 'node_modules/'],
  branches: ['main', 'develop', 'feature/dashboard'],
};

function gitCmd(cwd: string, cmd: string): string {
  try {
    return execSync(`git ${cmd}`, { cwd, encoding: 'utf-8', timeout: 5000 }).trim();
  } catch {
    return '';
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const repoName = searchParams.get('repo');

    if (!repoName) {
      return NextResponse.json({ error: 'Query param "repo" is required' }, { status: 400 });
    }

    const projectsDir = path.join(process.env.HOME || '/root', 'Desktop', 'Projects');
    const repoDir = path.join(projectsDir, repoName);

    try {
      await fs.access(path.join(repoDir, '.git'));
    } catch {
      return NextResponse.json({ ...MOCK_DETAIL, name: repoName });
    }

    // Recent commits
    const logOutput = gitCmd(repoDir, 'log -10 --format=%H|||%s|||%an|||%aI');
    const commits: Commit[] = logOutput
      ? logOutput.split('\n').map(line => {
          const [hash, message, author, date] = line.split('|||');
          return { hash: hash?.slice(0, 7) || '', message: message || '', author: author || '', date: date || '' };
        })
      : MOCK_DETAIL.commits;

    // File tree (top level)
    let fileTree: string[] = [];
    try {
      const entries = await fs.readdir(repoDir, { withFileTypes: true });
      fileTree = entries
        .filter(e => !e.name.startsWith('.') || e.name === '.gitignore' || e.name === '.env.example')
        .map(e => e.name + (e.isDirectory() ? '/' : ''))
        .sort();
    } catch {
      fileTree = MOCK_DETAIL.fileTree;
    }

    // Branches
    const branchOutput = gitCmd(repoDir, 'branch --format=%(refname:short)');
    const branches = branchOutput ? branchOutput.split('\n').filter(Boolean) : MOCK_DETAIL.branches;

    return NextResponse.json({ name: repoName, commits, fileTree, branches });
  } catch (error) {
    console.error('repos detail error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
