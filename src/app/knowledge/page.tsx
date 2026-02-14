'use client';

import { Suspense } from 'react';

import { TabBar } from '@/components/tab-bar';
import { useTab } from '@/hooks/use-tab';
import { KnowledgeBase } from '@/components/knowledge-base';
import { EcosystemView } from '@/components/ecosystem-view';

const TABS = [
  { id: 'knowledge', label: 'Knowledge' },
  { id: 'ecosystem', label: 'Ecosystem' },
];

function KnowledgePageInner() {
  const { activeTab, setTab } = useTab('knowledge');

  return (
    <div className="p-6 h-full">
      <h1 className="text-2xl font-bold text-white/90 mb-4">Knowledge Base</h1>
      <TabBar tabs={TABS} activeTab={activeTab} onChange={setTab} />
      <div className="mt-6">
        {activeTab === 'knowledge' && <KnowledgeBase />}
        {activeTab === 'ecosystem' && <EcosystemView />}
      </div>
    </div>
  );
}


export default function KnowledgePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]"><div className="text-white/30 text-sm">Loading...</div></div>}>
      <KnowledgePageInner />
    </Suspense>
  );
}
