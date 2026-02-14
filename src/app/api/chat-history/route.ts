import { NextRequest, NextResponse } from 'next/server';
import { workspacePath } from '@/lib/workspace';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

interface Message {
  role: string;
  content: string;
  timestamp: string;
  channel?: string;
}

const MOCK_MESSAGES: Message[] = [
  { role: 'user', content: 'Hey Mira, what\'s the status on the dashboard?', timestamp: '2026-02-14T06:00:00Z', channel: 'telegram' },
  { role: 'assistant', content: 'The mission control dashboard is about 80% complete. API routes are done, working on the frontend components now.', timestamp: '2026-02-14T06:00:30Z', channel: 'telegram' },
  { role: 'user', content: 'Nice. Did you check the Ollama servers?', timestamp: '2026-02-14T05:45:00Z', channel: 'telegram' },
  { role: 'assistant', content: 'Both Ollama instances are up. Primary at 192.168.1.27 responding in ~200ms, backup at .57 also healthy.', timestamp: '2026-02-14T05:45:15Z', channel: 'telegram' },
  { role: 'user', content: 'What about the Goodreads scraper issue?', timestamp: '2026-02-14T05:30:00Z', channel: 'telegram' },
  { role: 'assistant', content: 'Still failing intermittently. Getting 429 rate limits. I think we need to add proxy rotation or slow down the check interval.', timestamp: '2026-02-14T05:30:20Z', channel: 'telegram' },
  { role: 'user', content: 'Can someone help me set up the dev environment?', timestamp: '2026-02-14T05:00:00Z', channel: 'discord' },
  { role: 'assistant', content: 'Sure! Clone the repo, run `pnpm install`, then `pnpm dev`. Make sure you have Node 20+ and set WORKSPACE_ROOT in .env.local.', timestamp: '2026-02-14T05:00:30Z', channel: 'discord' },
  { role: 'user', content: 'Schedule the newsletter for Thursday', timestamp: '2026-02-14T04:30:00Z', channel: 'telegram' },
  { role: 'assistant', content: 'Got it. I\'ll draft it Wednesday evening and queue it for Thursday 9am EST. Want the usual format?', timestamp: '2026-02-14T04:30:15Z', channel: 'telegram' },
  { role: 'user', content: 'Yeah, same format. Include the agent memory post.', timestamp: '2026-02-14T04:31:00Z', channel: 'telegram' },
  { role: 'assistant', content: 'Will do. I\'ll feature the agent memory patterns post as the main piece and add the usual project updates section.', timestamp: '2026-02-14T04:31:20Z', channel: 'telegram' },
  { role: 'user', content: 'How are the DeFi positions looking?', timestamp: '2026-02-14T03:00:00Z', channel: 'telegram' },
  { role: 'assistant', content: 'ETH/USDC pool is up 2.3% this week but drifted about 8% from target allocation. Might want to rebalance soon. IL is minimal at current price range.', timestamp: '2026-02-14T03:00:45Z', channel: 'telegram' },
  { role: 'user', content: 'What\'s the weather looking like today?', timestamp: '2026-02-14T05:05:00Z', channel: 'telegram' },
  { role: 'assistant', content: 'Valentine\'s Day forecast: Partly cloudy, high of 42°F. No precipitation expected. Good day to be indoors coding! 💕', timestamp: '2026-02-14T05:05:10Z', channel: 'telegram' },
  { role: 'user', content: 'Remind me to call the accountant Monday', timestamp: '2026-02-13T22:00:00Z', channel: 'telegram' },
  { role: 'assistant', content: 'Reminder set for Monday morning. I\'ll ping you at 9am. Is this about the Q4 tax prep?', timestamp: '2026-02-13T22:00:15Z', channel: 'telegram' },
  { role: 'user', content: 'Yes exactly. Q4 and the new LLC filing.', timestamp: '2026-02-13T22:01:00Z', channel: 'telegram' },
  { role: 'assistant', content: 'Noted. I\'ll include both items in the reminder so you have context when the call comes up.', timestamp: '2026-02-13T22:01:20Z', channel: 'telegram' },
  { role: 'user', content: 'What did that new Discord member ask about?', timestamp: '2026-02-13T20:00:00Z', channel: 'telegram' },
  { role: 'assistant', content: 'They were asking about self-hosting OpenClaw with local models. I pointed them to the docs and mentioned the Ollama integration works out of the box.', timestamp: '2026-02-13T20:00:30Z', channel: 'telegram' },
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const channel = searchParams.get('channel') || 'all';
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 200);
    const offset = parseInt(searchParams.get('offset') || '0');
    const search = searchParams.get('search')?.toLowerCase();

    // Try to read JSONL files from transcripts/
    let messages: Message[] = [];
    const transcriptsDir = workspacePath('transcripts');

    try {
      const files = await fs.readdir(transcriptsDir);
      const jsonlFiles = files.filter(f => f.endsWith('.jsonl')).sort().reverse();

      for (const file of jsonlFiles) {
        const content = await fs.readFile(path.join(transcriptsDir, file), 'utf-8');
        for (const line of content.split('\n')) {
          if (!line.trim()) continue;
          try {
            messages.push(JSON.parse(line));
          } catch { /* skip malformed lines */ }
        }
      }
    } catch {
      // No transcripts directory — use mock
    }

    if (messages.length === 0) messages = MOCK_MESSAGES;

    // Filter by channel
    let filtered = channel === 'all' ? messages : messages.filter(m => m.channel === channel);

    // Filter by search
    if (search) {
      filtered = filtered.filter(m => m.content.toLowerCase().includes(search));
    }

    // Sort by timestamp descending
    filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const total = filtered.length;
    const paged = filtered.slice(offset, offset + limit);

    return NextResponse.json({
      messages: paged,
      total,
      hasMore: offset + limit < total,
    });
  } catch (error) {
    console.error('chat-history error:', error);
    return NextResponse.json({ messages: MOCK_MESSAGES.slice(0, 20), total: MOCK_MESSAGES.length, hasMore: false });
  }
}
