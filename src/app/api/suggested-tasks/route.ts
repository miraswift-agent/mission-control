import { NextRequest, NextResponse } from 'next/server';
import { readWorkspaceJson, writeWorkspaceJson } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

interface Task {
  id: string;
  title: string;
  category: string;
  reasoning: string;
  nextAction: string;
  priority: 'high' | 'medium' | 'low';
  effort: 'small' | 'medium' | 'large';
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  createdAt: string;
}

const MOCK_TASKS: Task[] = [
  { id: 't1', title: 'Follow up with Acme Corp proposal', category: '💰 Revenue', reasoning: 'Proposal sent 5 days ago, no response yet. Revenue impact: $15k/mo.', nextAction: 'Send follow-up email with case study attached', priority: 'high', effort: 'small', status: 'pending', createdAt: '2026-02-14T04:00:00Z' },
  { id: 't2', title: 'Ship mission control v1 dashboard', category: '🛠️ Product', reasoning: 'Core features complete, need polish and deploy. Unlocks daily workflow visibility.', nextAction: 'Final QA pass then deploy to Vercel', priority: 'high', effort: 'medium', status: 'pending', createdAt: '2026-02-14T04:00:00Z' },
  { id: 't3', title: 'Write blog post on agent memory patterns', category: '📝 Content', reasoning: 'High-interest topic, good for SEO and community engagement.', nextAction: 'Outline 5 key patterns, draft intro paragraph', priority: 'medium', effort: 'medium', status: 'pending', createdAt: '2026-02-14T04:00:00Z' },
  { id: 't4', title: 'Respond to Discord community questions', category: '🤝 Community', reasoning: '3 unanswered questions from last 24h. Community health matters.', nextAction: 'Review and reply to top 3 threads', priority: 'medium', effort: 'small', status: 'pending', createdAt: '2026-02-14T04:00:00Z' },
  { id: 't5', title: 'Set up automated backup for workspace', category: '⚙️ Operations', reasoning: 'No backup strategy in place. Single point of failure risk.', nextAction: 'Create rsync cron job to NAS', priority: 'high', effort: 'small', status: 'pending', createdAt: '2026-02-14T04:00:00Z' },
  { id: 't6', title: 'Prepare invoice for Bright Labs', category: '🤝 Clients', reasoning: 'January work completed, invoice overdue by 3 days.', nextAction: 'Generate invoice from timesheet and send', priority: 'high', effort: 'small', status: 'pending', createdAt: '2026-02-14T04:00:00Z' },
  { id: 't7', title: 'Review DeFi position rebalancing', category: '📊 Trading', reasoning: 'ETH/USDC pool drifted 8% from target allocation.', nextAction: 'Check impermanent loss and rebalance if needed', priority: 'medium', effort: 'small', status: 'pending', createdAt: '2026-02-14T04:00:00Z' },
  { id: 't8', title: 'Update brand guidelines doc', category: '🎨 Brand', reasoning: 'Logo and color palette updated last week but docs are stale.', nextAction: 'Update Figma exports and brand PDF', priority: 'low', effort: 'medium', status: 'pending', createdAt: '2026-02-14T04:00:00Z' },
  { id: 't9', title: 'Optimize Ollama model loading times', category: '⚙️ Operations', reasoning: 'Cold starts taking 12s, affecting agent response times.', nextAction: 'Profile startup, consider keep-alive or preloading', priority: 'medium', effort: 'large', status: 'pending', createdAt: '2026-02-14T04:00:00Z' },
  { id: 't10', title: 'Launch Product Hunt listing', category: '💰 Revenue', reasoning: 'Product is stable enough for soft launch. Early feedback valuable.', nextAction: 'Finalize listing copy and schedule for Tuesday', priority: 'medium', effort: 'medium', status: 'pending', createdAt: '2026-02-14T04:00:00Z' },
];

const TASKS_PATH = 'state/suggested-tasks.json';

export async function GET() {
  try {
    const tasks = await readWorkspaceJson<Task[]>(TASKS_PATH) ?? MOCK_TASKS;
    return NextResponse.json(tasks);
  } catch (error) {
    console.error('suggested-tasks GET error:', error);
    return NextResponse.json(MOCK_TASKS);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, action } = body as { id: string; action: 'approve' | 'reject' };

    if (!id || !action || !['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid request. Need { id, action: "approve"|"reject" }' }, { status: 400 });
    }

    const tasks = await readWorkspaceJson<Task[]>(TASKS_PATH) ?? [...MOCK_TASKS];
    const task = tasks.find(t => t.id === id);

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    task.status = action === 'approve' ? 'approved' : 'rejected';
    await writeWorkspaceJson(TASKS_PATH, tasks);

    return NextResponse.json(task);
  } catch (error) {
    console.error('suggested-tasks POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
