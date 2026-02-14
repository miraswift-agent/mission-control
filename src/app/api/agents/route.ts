import { NextResponse } from 'next/server';
import { readWorkspaceJson } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

interface Agent {
  id: string;
  name: string;
  role: string;
  model: string;
  level: string;
  status: string;
  workspace: string;
}

const MOCK_AGENTS: Agent[] = [
  { id: 'mira', name: 'Mira', role: 'Technical Co-pilot', model: 'claude-sonnet-4-5', level: 'L3', status: 'active', workspace: '~/.openclaw/workspace' },
  { id: 'scout', name: 'Scout', role: 'Research Agent', model: 'qwen2.5:14b', level: 'L2', status: 'idle', workspace: '~/.openclaw/agents/scout' },
];

export async function GET() {
  try {
    const agents = await readWorkspaceJson<Agent[]>('agents/registry.json') ?? MOCK_AGENTS;
    return NextResponse.json(agents);
  } catch (error) {
    console.error('agents error:', error);
    return NextResponse.json(MOCK_AGENTS);
  }
}
