'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { User, Mail, Phone, ArrowRight, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

type CRMStatus = 'prospect' | 'contacted' | 'meeting' | 'proposal' | 'active';

interface Client {
  id: string;
  name: string;
  company?: string;
  role?: string;
  email?: string;
  phone?: string;
  status: CRMStatus;
  lastInteraction?: string;
  nextAction?: string;
}

const COLUMNS: { key: CRMStatus; label: string; color: string }[] = [
  { key: 'prospect', label: 'Prospect', color: 'border-l-slate-400' },
  { key: 'contacted', label: 'Contacted', color: 'border-l-blue-400' },
  { key: 'meeting', label: 'Meeting', color: 'border-l-amber-400' },
  { key: 'proposal', label: 'Proposal', color: 'border-l-purple-400' },
  { key: 'active', label: 'Active', color: 'border-l-emerald-400' },
];

export function CRMView() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/clients')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setClients(Array.isArray(data) ? data : []))
      .catch(() => setClients([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {COLUMNS.map((c) => (
          <div key={c.key} className="space-y-3">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 h-full">
      {COLUMNS.map((col) => {
        const colClients = clients.filter((c) => c.status === col.key);
        return (
          <div key={col.key} className="flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-3 px-1">
              <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider">
                {col.label}
              </h3>
              <span className="text-xs bg-white/[0.08] text-white/50 px-2 py-0.5 rounded-full">
                {colClients.length}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <AnimatePresence>
                {colClients.length === 0 ? (
                  <motion.div key="empty" {...fadeInUp}>
                    <EmptyState icon={User} message={`No ${col.label.toLowerCase()} clients`} />
                  </motion.div>
                ) : (
                  colClients.map((client, i) => (
                    <motion.div
                      key={client.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: i * 0.05, type: 'spring', stiffness: 300, damping: 25 }}
                    >
                      <div
                        className={cn(
                          'bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-4 border-l-2 hover:bg-white/[0.06] transition-colors',
                          col.color
                        )}
                      >
                        <h4 className="text-sm font-bold text-white/90">{client.name}</h4>
                        {(client.company || client.role) && (
                          <p className="text-[11px] text-white/40 mt-0.5">
                            {[client.role, client.company].filter(Boolean).join(' @ ')}
                          </p>
                        )}
                        <div className="mt-3 space-y-1">
                          {client.email && (
                            <div className="flex items-center gap-1.5">
                              <Mail className="w-3 h-3 text-white/25" />
                              <span className="text-[10px] text-white/35 truncate">{client.email}</span>
                            </div>
                          )}
                          {client.phone && (
                            <div className="flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-white/25" />
                              <span className="text-[10px] text-white/35">{client.phone}</span>
                            </div>
                          )}
                        </div>
                        {client.lastInteraction && (
                          <div className="flex items-center gap-1.5 mt-3">
                            <Calendar className="w-3 h-3 text-white/20" />
                            <span className="text-[10px] text-white/30">
                              {formatDistanceToNow(new Date(client.lastInteraction), { addSuffix: true })}
                            </span>
                          </div>
                        )}
                        {client.nextAction && (
                          <div className="mt-2 flex items-center gap-1.5">
                            <ArrowRight className="w-3 h-3 text-amber-400/60" />
                            <span className="text-[10px] text-amber-400/80 font-medium">
                              {client.nextAction}
                            </span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        );
      })}
    </div>
  );
}
