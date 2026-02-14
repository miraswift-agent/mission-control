import { NextResponse } from 'next/server';
import { readWorkspaceFile } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

interface Observation {
  timestamp?: string;
  text: string;
  category?: string;
}

const MOCK_OBSERVATIONS: Observation[] = [
  { timestamp: '2026-02-14T05:30:00Z', text: 'Ollama response times improved after switching to qwen2.5:14b for research tasks', category: 'performance' },
  { timestamp: '2026-02-14T04:00:00Z', text: 'Discord community growing — 12 new members this week', category: 'community' },
  { timestamp: '2026-02-13T22:00:00Z', text: 'Goodreads scraper failing intermittently, may need proxy rotation', category: 'operations' },
  { timestamp: '2026-02-13T18:00:00Z', text: 'Client Bright Labs very responsive — potential upsell opportunity', category: 'clients' },
  { timestamp: '2026-02-13T14:00:00Z', text: 'Blog post on agent memory got 2.4k views in first day', category: 'content' },
];

function parseObservations(markdown: string): Observation[] {
  const observations: Observation[] = [];
  const lines = markdown.split('\n').filter(l => l.trim());

  for (const line of lines) {
    if (line.startsWith('#')) continue; // skip headers

    let text = line.replace(/^[-*]\s*/, '').trim();
    if (!text) continue;

    let timestamp: string | undefined;
    let category: string | undefined;

    // Extract timestamp like [2026-02-14T05:00:00Z] or [2026-02-14 05:00]
    const tsMatch = text.match(/^\[([^\]]+)\]\s*/);
    if (tsMatch) {
      timestamp = tsMatch[1];
      text = text.slice(tsMatch[0].length);
    }

    // Extract category like {operations} or [operations] at end
    const catMatch = text.match(/\{([^}]+)\}\s*$/);
    if (catMatch) {
      category = catMatch[1];
      text = text.slice(0, -catMatch[0].length).trim();
    }

    if (text) {
      observations.push({ timestamp, text, category });
    }
  }

  return observations;
}

export async function GET() {
  try {
    const raw = await readWorkspaceFile('state/observations.md');
    const observations = raw ? parseObservations(raw) : MOCK_OBSERVATIONS;
    if (raw && observations.length === 0) return NextResponse.json({ observations: MOCK_OBSERVATIONS });
    return NextResponse.json({ observations });
  } catch (error) {
    console.error('observations error:', error);
    return NextResponse.json({ observations: MOCK_OBSERVATIONS });
  }
}
