import { NextResponse } from 'next/server';
import { workspacePath } from '@/lib/workspace';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

interface Client {
  name: string;
  status: string;
  contacts: string[];
  lastInteraction: string;
  nextAction: string;
  notes: string;
}

const MOCK_CLIENTS: Client[] = [
  { name: 'Acme Corp', status: 'proposal', contacts: ['jane@acme.com', 'bob@acme.com'], lastInteraction: '2026-02-09', nextAction: 'Follow up on proposal — $15k/mo consulting', notes: 'Enterprise AI integration project. 6-month engagement. Decision expected by Feb 20.' },
  { name: 'Bright Labs', status: 'active', contacts: ['alex@brightlabs.io'], lastInteraction: '2026-02-13', nextAction: 'Send January invoice', notes: 'Ongoing monthly retainer. Building custom agent pipeline. Very responsive team.' },
  { name: 'Neon Startups', status: 'lead', contacts: ['founder@neonstartups.com'], lastInteraction: '2026-02-11', nextAction: 'Schedule discovery call', notes: 'Inbound from blog post. Interested in agent architecture consulting. Early stage startup.' },
  { name: 'CloudBase Inc', status: 'active', contacts: ['pm@cloudbase.dev', 'cto@cloudbase.dev'], lastInteraction: '2026-02-14', nextAction: 'Deliver Phase 2 milestone', notes: 'Infrastructure automation project. Phase 2 of 3. On track for March delivery.' },
  { name: 'RetroFit Games', status: 'closed', contacts: ['studio@retrofitgames.com'], lastInteraction: '2026-01-28', nextAction: 'None — project completed', notes: 'NPC dialogue system using local LLMs. Project delivered successfully. Good reference client.' },
];

function parseFrontmatter(content: string): { frontmatter: Record<string, string | string[]>; body: string } {
  const fm: Record<string, string | string[]> = {};
  let body = content;

  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (match) {
    const lines = match[1].split('\n');
    for (const line of lines) {
      const kv = line.match(/^(\w+):\s*(.+)/);
      if (kv) {
        const val = kv[2].trim();
        // Handle arrays like [a, b]
        if (val.startsWith('[') && val.endsWith(']')) {
          fm[kv[1]] = val.slice(1, -1).split(',').map(s => s.trim().replace(/^["']|["']$/g, ''));
        } else {
          fm[kv[1]] = val.replace(/^["']|["']$/g, '');
        }
      }
    }
    body = match[2];
  }

  return { frontmatter: fm, body };
}

export async function GET() {
  try {
    const clientsDir = workspacePath('clients');
    let clients: Client[] = [];

    try {
      const files = await fs.readdir(clientsDir);
      const mdFiles = files.filter(f => f.endsWith('.md'));

      for (const file of mdFiles) {
        const content = await fs.readFile(path.join(clientsDir, file), 'utf-8');
        const { frontmatter, body } = parseFrontmatter(content);
        clients.push({
          name: (frontmatter.name as string) || file.replace('.md', ''),
          status: (frontmatter.status as string) || 'unknown',
          contacts: Array.isArray(frontmatter.contacts) ? frontmatter.contacts : frontmatter.contacts ? [frontmatter.contacts as string] : [],
          lastInteraction: (frontmatter.lastInteraction as string) || '',
          nextAction: (frontmatter.nextAction as string) || '',
          notes: body.trim(),
        });
      }
    } catch {
      // Directory doesn't exist
    }

    if (clients.length === 0) clients = MOCK_CLIENTS;

    return NextResponse.json(clients);
  } catch (error) {
    console.error('clients error:', error);
    return NextResponse.json(MOCK_CLIENTS);
  }
}
