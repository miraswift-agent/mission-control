import { NextRequest, NextResponse } from 'next/server';
import { readWorkspaceJson, writeWorkspaceJson } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

interface QueuedMessage {
  message: string;
  timestamp: string;
  status: 'queued';
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message } = body as { message: string };

    if (!message || typeof message !== 'string' || !message.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const timestamp = new Date().toISOString();
    const entry: QueuedMessage = { message: message.trim(), timestamp, status: 'queued' };

    const queue = await readWorkspaceJson<QueuedMessage[]>('state/chat-queue.json') ?? [];
    queue.push(entry);
    await writeWorkspaceJson('state/chat-queue.json', queue);

    return NextResponse.json({ queued: true, timestamp });
  } catch (error) {
    console.error('chat-send error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
