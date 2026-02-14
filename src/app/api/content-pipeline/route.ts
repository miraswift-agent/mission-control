import { NextResponse } from 'next/server';
import { readWorkspaceFile } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

interface ContentItem {
  title: string;
  status: string;
  platform?: string;
  createdAt?: string;
}

const MOCK_ITEMS: ContentItem[] = [
  { title: 'Building AI Agent Workflows', status: 'published', platform: 'Blog', createdAt: '2026-02-10' },
  { title: 'OpenClaw Architecture Deep Dive', status: 'review', platform: 'Blog', createdAt: '2026-02-12' },
  { title: 'Weekly Newsletter #14', status: 'draft', platform: 'Substack', createdAt: '2026-02-13' },
  { title: 'Local LLM Comparison Guide', status: 'draft', platform: 'Blog', createdAt: '2026-02-14' },
  { title: 'Product Hunt Launch Copy', status: 'approved', platform: 'Product Hunt', createdAt: '2026-02-11' },
  { title: 'Twitter Thread: Agent Memory', status: 'published', platform: 'Twitter', createdAt: '2026-02-09' },
];

function parseQueue(markdown: string): ContentItem[] {
  const items: ContentItem[] = [];
  const regex = /^-\s*\[(draft|review|approved|published)\]\s*(.+)$/gim;
  let match;
  while ((match = regex.exec(markdown)) !== null) {
    const status = match[1].toLowerCase();
    let title = match[2].trim();
    let platform: string | undefined;
    // Check for platform in parentheses at end
    const platMatch = title.match(/\(([^)]+)\)\s*$/);
    if (platMatch) {
      platform = platMatch[1];
      title = title.replace(platMatch[0], '').trim();
    }
    items.push({ title, status, platform });
  }
  return items;
}

export async function GET() {
  try {
    const raw = await readWorkspaceFile('content/queue.md');
    const items = raw ? parseQueue(raw) : MOCK_ITEMS;
    if (raw && items.length === 0) items.push(...MOCK_ITEMS);

    const counts = { draft: 0, review: 0, approved: 0, published: 0 };
    for (const item of items) {
      if (item.status in counts) counts[item.status as keyof typeof counts]++;
    }

    return NextResponse.json({ items, counts });
  } catch (error) {
    console.error('content-pipeline error:', error);
    const counts = { draft: 2, review: 1, approved: 1, published: 2 };
    return NextResponse.json({ items: MOCK_ITEMS, counts });
  }
}
