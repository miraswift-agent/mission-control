import { NextRequest, NextResponse } from 'next/server';
import { readWorkspaceJson } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

interface Product {
  name: string;
  slug: string;
  status: string;
  description: string;
  health: string;
  metrics: Record<string, number | string>;
  brand: string;
  community: string;
  legal: string;
  website: string;
}

const MOCK_PRODUCTS: Record<string, Product> = {
  openclaw: {
    name: 'OpenClaw',
    slug: 'openclaw',
    status: 'active',
    description: 'AI agent orchestration platform with local-first architecture',
    health: 'healthy',
    metrics: { users: 342, stars: 1200, weeklyActive: 89 },
    brand: 'Developer-focused, open source ethos',
    community: 'Discord (450 members), GitHub Discussions',
    legal: 'MIT License',
    website: 'https://openclaw.dev',
  },
  'mission-control': {
    name: 'Mission Control',
    slug: 'mission-control',
    status: 'development',
    description: 'Personal dashboard for agent ecosystem monitoring and management',
    health: 'building',
    metrics: { completion: '80%', apiRoutes: 17, components: 12 },
    brand: 'Internal tool, minimal UI',
    community: 'N/A — personal tool',
    legal: 'Private',
    website: 'http://localhost:3000',
  },
  'agent-cookbook': {
    name: 'Agent Cookbook',
    slug: 'agent-cookbook',
    status: 'active',
    description: 'Collection of patterns and recipes for building AI agents',
    health: 'healthy',
    metrics: { recipes: 24, readers: 5600, weeklyPageviews: 1800 },
    brand: 'Educational, practical, opinionated',
    community: 'Blog subscribers (1.2k), Twitter followers',
    legal: 'CC BY-SA 4.0',
    website: 'https://agentcookbook.dev',
  },
  'llm-bench': {
    name: 'LLM Bench',
    slug: 'llm-bench',
    status: 'paused',
    description: 'Local LLM benchmarking tool for real-world agent tasks',
    health: 'stale',
    metrics: { modelstested: 18, lastRun: '2026-01-28' },
    brand: 'Technical, data-driven',
    community: 'GitHub only',
    legal: 'Apache 2.0',
    website: 'https://github.com/user/llm-bench',
  },
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // Try workspace file first
    const product = await readWorkspaceJson<Product>(`memory/ecosystem/${slug}.json`);
    if (product) return NextResponse.json(product);

    // Fall back to mock
    const mock = MOCK_PRODUCTS[slug];
    if (mock) return NextResponse.json(mock);

    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  } catch (error) {
    console.error('ecosystem error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
