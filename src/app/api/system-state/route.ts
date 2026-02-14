import { NextResponse } from 'next/server';
import { readWorkspaceJson } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

interface Server {
  name: string;
  url: string;
  port: number;
  status: string;
  lastCheck: string;
}

interface BranchCheck {
  repo: string;
  branch: string;
  behind: number;
  ahead: number;
  lastCheck: string;
}

const MOCK_SERVERS: Server[] = [
  { name: 'Ollama Primary', url: '192.168.1.27', port: 11434, status: 'up', lastCheck: '2026-02-14T05:00:00Z' },
  { name: 'Ollama Backup', url: '192.168.1.57', port: 11434, status: 'up', lastCheck: '2026-02-14T05:00:00Z' },
  { name: 'Convex', url: 'cloud', port: 443, status: 'up', lastCheck: '2026-02-14T05:00:00Z' },
  { name: 'OpenClaw Gateway', url: 'localhost', port: 3100, status: 'up', lastCheck: '2026-02-14T05:00:00Z' },
];

const MOCK_BRANCHES: BranchCheck[] = [
  { repo: 'openclaw', branch: 'main', behind: 0, ahead: 2, lastCheck: '2026-02-14T05:00:00Z' },
  { repo: 'mission-control', branch: 'main', behind: 0, ahead: 0, lastCheck: '2026-02-14T05:00:00Z' },
];

export async function GET() {
  try {
    const servers = await readWorkspaceJson<Server[]>('state/servers.json') ?? MOCK_SERVERS;
    const branches = await readWorkspaceJson<BranchCheck[]>('state/branch-check.json') ?? MOCK_BRANCHES;
    return NextResponse.json({ servers, branches });
  } catch (error) {
    console.error('system-state error:', error);
    return NextResponse.json({ servers: MOCK_SERVERS, branches: MOCK_BRANCHES });
  }
}
