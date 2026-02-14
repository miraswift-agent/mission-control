'use client';

import { Suspense } from 'react';

import { motion } from 'framer-motion';
import { fadeInUp } from '@/lib/motion';
import { TabBar } from '@/components/tab-bar';
import { useTab } from '@/hooks/use-tab';
import { OpsView } from '@/components/ops-view';
import { SuggestedTasksView } from '@/components/suggested-tasks-view';
import { CalendarView } from '@/components/calendar-view';

const tabs = [
  { id: 'operations', label: 'Operations' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'calendar', label: 'Calendar' },
];

function OpsPageInner() {
  const { activeTab, setActiveTab } = useTab('operations');

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-bold text-white/90 tracking-tight">Operations</h1>
        <p className="text-sm text-white/40 mt-1">System operations, tasks & scheduling</p>
      </motion.div>

      <motion.div variants={fadeInUp} initial="initial" animate="animate" className="mb-6">
        <TabBar tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
      </motion.div>

      <div className="mt-5">
        {activeTab === 'operations' && <OpsView />}
        {activeTab === 'tasks' && <SuggestedTasksView />}
        {activeTab === 'calendar' && <CalendarView />}
      </div>
    </div>
  );
}


export default function OpsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]"><div className="text-white/30 text-sm">Loading...</div></div>}>
      <OpsPageInner />
    </Suspense>
  );
}
