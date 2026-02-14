import { NextResponse } from 'next/server';
import { readWorkspaceJson } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

interface CronJob {
  name: string;
  schedule: string;
  lastRun: string;
  lastStatus: string;
  consecutiveErrors: number;
  enabled: boolean;
}

const MOCK_CRONS: CronJob[] = [
  { name: 'Morning Weather', schedule: '0 5 * * *', lastRun: '2026-02-14T05:00:00Z', lastStatus: 'success', consecutiveErrors: 0, enabled: true },
  { name: 'Evening Weather', schedule: '0 17 * * *', lastRun: '2026-02-13T17:00:00Z', lastStatus: 'success', consecutiveErrors: 0, enabled: true },
  { name: 'NOAA Alerts', schedule: '*/30 * * * *', lastRun: '2026-02-14T05:30:00Z', lastStatus: 'success', consecutiveErrors: 0, enabled: true },
  { name: 'Amazon Check', schedule: 'heartbeat', lastRun: '2026-02-14T06:00:00Z', lastStatus: 'success', consecutiveErrors: 0, enabled: true },
  { name: 'Goodreads Check', schedule: 'heartbeat', lastRun: '2026-02-14T06:00:00Z', lastStatus: 'error', consecutiveErrors: 2, enabled: true },
];

export async function GET() {
  try {
    const crons = await readWorkspaceJson<CronJob[]>('state/crons.json') ?? MOCK_CRONS;
    return NextResponse.json(crons);
  } catch (error) {
    console.error('cron-health error:', error);
    return NextResponse.json(MOCK_CRONS);
  }
}
