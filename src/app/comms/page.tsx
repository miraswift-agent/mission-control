'use client';

import { Suspense } from 'react';

import { TabBar } from '@/components/tab-bar';
import { useTab } from '@/hooks/use-tab';
import { CommsView } from '@/components/comms-view';
import { CRMView } from '@/components/crm-view';

const TABS = [
  { id: 'comms', label: 'Comms' },
  { id: 'crm', label: 'CRM' },
];

function CommsPageInner() {
  const { activeTab, setTab } = useTab('comms');

  return (
    <div className="p-6 h-full">
      <h1 className="text-2xl font-bold text-white/90 mb-4">Communications</h1>
      <TabBar tabs={TABS} activeTab={activeTab} onChange={setTab} />
      <div className="mt-6">
        {activeTab === 'comms' && <CommsView />}
        {activeTab === 'crm' && <CRMView />}
      </div>
    </div>
  );
}


export default function CommsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]"><div className="text-white/30 text-sm">Loading...</div></div>}>
      <CommsPageInner />
    </Suspense>
  );
}
