import { NextRequest, NextResponse } from 'next/server';
import { readWorkspaceFile, readWorkspaceJson, workspacePath } from '@/lib/workspace';
import fs from 'fs/promises';
import path from 'path';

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

const MOCK_AGENTS: Record<string, Agent> = {
  mira: { id: 'mira', name: 'Mira', role: 'Technical Co-pilot', model: 'claude-sonnet-4-5', level: 'L3', status: 'active', workspace: '~/.openclaw/workspace' },
  scout: { id: 'scout', name: 'Scout', role: 'Research Agent', model: 'qwen2.5:14b', level: 'L2', status: 'idle', workspace: '~/.openclaw/agents/scout' },
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Find agent in registry
    const registry = await readWorkspaceJson<Agent[]>('agents/registry.json');
    const agent = registry?.find(a => a.id === id) ?? MOCK_AGENTS[id] ?? null;

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    // Resolve workspace path
    const agentWs = agent.workspace.replace('~', process.env.HOME || '/root');

    // Read SOUL.md and RULES.md
    let soul: string | null = null;
    let rules: string | null = null;
    try {
      soul = await fs.readFile(path.join(agentWs, 'SOUL.md'), 'utf-8');
    } catch { /* missing */ }
    try {
      rules = await fs.readFile(path.join(agentWs, 'RULES.md'), 'utf-8');
    } catch { /* missing */ }

    // Read recent outputs
    const recentOutputs: { filename: string; content: string }[] = [];
    const outputsDir = workspacePath('shared-context', 'agent-outputs', id);
    try {
      const files = await fs.readdir(outputsDir);
      const mdFiles = files.filter(f => f.endsWith('.md')).sort().slice(-10);
      for (const file of mdFiles) {
        const content = await fs.readFile(path.join(outputsDir, file), 'utf-8');
        recentOutputs.push({ filename: file, content });
      }
    } catch { /* missing dir */ }

    return NextResponse.json({ agent, soul, rules, recentOutputs });
  } catch (error) {
    console.error('agent detail error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
