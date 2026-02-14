import { NextRequest, NextResponse } from 'next/server';
import { workspacePath } from '@/lib/workspace';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

interface SearchResult {
  filePath: string;
  snippet: string;
  lastModified: string;
}

const TEXT_EXTENSIONS = new Set(['.md', '.txt', '.json', '.yaml', '.yml', '.toml', '.ts', '.js', '.py', '.sh', '.csv', '.jsonl', '.env', '.cfg']);
const SKIP_DIRS = new Set(['node_modules', '.git', '.next', 'dist', '__pycache__', '.venv', 'venv']);

async function walkDir(dir: string, maxDepth = 5, depth = 0): Promise<string[]> {
  if (depth > maxDepth) return [];
  const results: string[] = [];
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results.push(...await walkDir(full, maxDepth, depth + 1));
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (TEXT_EXTENSIONS.has(ext)) results.push(full);
      }
    }
  } catch { /* permission denied, etc */ }
  return results;
}

function extractSnippet(content: string, query: string, contextChars = 120): string {
  const lower = content.toLowerCase();
  const idx = lower.indexOf(query.toLowerCase());
  if (idx === -1) return content.slice(0, contextChars * 2);
  const start = Math.max(0, idx - contextChars);
  const end = Math.min(content.length, idx + query.length + contextChars);
  let snippet = content.slice(start, end).replace(/\n/g, ' ');
  if (start > 0) snippet = '...' + snippet;
  if (end < content.length) snippet += '...';
  return snippet;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ error: 'Query parameter "q" required (min 2 chars)' }, { status: 400 });
    }

    const root = workspacePath();
    const files = await walkDir(root);
    const results: SearchResult[] = [];
    const queryLower = query.toLowerCase();

    for (const filePath of files) {
      if (results.length >= 20) break;
      try {
        const stat = await fs.stat(filePath);
        if (stat.size > 512 * 1024) continue; // skip files > 512KB
        const content = await fs.readFile(filePath, 'utf-8');
        if (content.toLowerCase().includes(queryLower)) {
          results.push({
            filePath: path.relative(root, filePath),
            snippet: extractSnippet(content, query),
            lastModified: stat.mtime.toISOString(),
          });
        }
      } catch { /* skip unreadable files */ }
    }

    return NextResponse.json({ query, results, total: results.length });
  } catch (error) {
    console.error('knowledge search error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
