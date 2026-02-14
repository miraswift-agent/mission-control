'use client';

import { Suspense } from 'react';

import { Bot, Cpu } from 'lucide-react';
import { TabBar } from '@/components/tab-bar';
import { useTab } from '@/hooks/use-tab';
import { AgentsView } from '@/components/agents-view';
import { ModelsView } from '@/components/models-view';

const tabs = [
  { id: 'agents', label: 'Agents', icon: <Bot className="w-4 h-4" /> },
  { id: 'models', label: 'Models', icon: <Cpu className="w-4 h-4" /> },
];

function AgentsPageInner() {
  const { activeTab, setActiveTab } = useTab('agents');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white/90 mb-1">Agents</h1>
        <p className="text-sm text-white/40">Manage your AI agents and model inventory</p>
      </div>

      <TabBar tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'agents' && <AgentsView />}
      {activeTab === 'models' && <ModelsView />}
    </div>
  );
}


export default function AgentsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]"><div className="text-white/30 text-sm">Loading...</div></div>}>
      <AgentsPageInner />
    </Suspense>
  );
}
