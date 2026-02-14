import { NextResponse } from 'next/server';
import { readWorkspaceFile } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

const MOCK_MARKDOWN = `# Priorities

## 🔴 Critical
- Ship mission control dashboard
- Follow up on Acme Corp proposal
- Fix Goodreads scraper

## 🟡 Important
- Write agent memory blog post
- Set up workspace backups
- Invoice Bright Labs for January

## 🟢 Nice to Have
- Update brand guidelines
- Optimize Ollama cold starts
- Explore Product Hunt launch timing
`;

interface Section {
  title: string;
  level: number;
  items: string[];
}

function parseSections(markdown: string): Section[] {
  const sections: Section[] = [];
  let current: Section | null = null;

  for (const line of markdown.split('\n')) {
    const headerMatch = line.match(/^(#{1,4})\s+(.+)/);
    if (headerMatch) {
      current = { title: headerMatch[2].trim(), level: headerMatch[1].length, items: [] };
      sections.push(current);
    } else if (current) {
      const itemMatch = line.match(/^[-*]\s+(.+)/);
      if (itemMatch) current.items.push(itemMatch[1].trim());
    }
  }

  return sections;
}

export async function GET() {
  try {
    const raw = await readWorkspaceFile('shared-context/priorities.md') ?? MOCK_MARKDOWN;
    const sections = parseSections(raw);
    return NextResponse.json({ raw, sections });
  } catch (error) {
    console.error('priorities error:', error);
    return NextResponse.json({ raw: MOCK_MARKDOWN, sections: parseSections(MOCK_MARKDOWN) });
  }
}
