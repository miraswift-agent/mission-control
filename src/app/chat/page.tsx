'use client';

import { Suspense } from 'react';

import { MessageSquare, Terminal } from 'lucide-react';
import { TabBar } from '@/components/tab-bar';
import { useTab } from '@/hooks/use-tab';
import { ChatView } from '@/components/chat-view';
import { CommandView } from '@/components/command-view';

const tabs = [
  { id: 'chat', label: 'Chat', icon: <MessageSquare className="w-4 h-4" /> },
  { id: 'command', label: 'Command', icon: <Terminal className="w-4 h-4" /> },
];

function ChatPageInner() {
  const { activeTab, setActiveTab } = useTab('chat');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white/90 mb-1">Chat</h1>
        <p className="text-sm text-white/40">Communicate with your agents and run commands</p>
      </div>

      <TabBar tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'chat' && <ChatView />}
      {activeTab === 'command' && <CommandView />}
    </div>
  );
}


export default function ChatPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]"><div className="text-white/30 text-sm">Loading...</div></div>}>
      <ChatPageInner />
    </Suspense>
  );
}
