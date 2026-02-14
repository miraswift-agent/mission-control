import { NextResponse } from 'next/server';
import { readWorkspaceJson } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

interface Revenue {
  monthlyRevenue: number;
  monthlyBurn: number;
  net: number;
  currency: string;
  asOf: string;
  breakdown: { source: string; amount: number }[];
}

const MOCK_REVENUE: Revenue = {
  monthlyRevenue: 12500,
  monthlyBurn: 4200,
  net: 8300,
  currency: 'USD',
  asOf: '2026-02-14',
  breakdown: [
    { source: 'Consulting', amount: 8500 },
    { source: 'Book Sales', amount: 2000 },
    { source: 'Products', amount: 2000 },
  ],
};

export async function GET() {
  try {
    const revenue = await readWorkspaceJson<Revenue>('state/revenue.json') ?? MOCK_REVENUE;
    return NextResponse.json(revenue);
  } catch (error) {
    console.error('revenue error:', error);
    return NextResponse.json(MOCK_REVENUE);
  }
}
