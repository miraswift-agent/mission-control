'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, FileText, Braces, FileCode, File, FolderOpen } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

interface KnowledgeResult {
  path: string;
  snippet: string;
  lastModified: string;
  fileType: string;
}

const FILE_ICONS: Record<string, React.ElementType> = {
  md: FileText,
  markdown: FileText,
  json: Braces,
  ts: FileCode,
  tsx: FileCode,
  js: FileCode,
  jsx: FileCode,
  py: FileCode,
};

function getFileIcon(fileType: string) {
  return FILE_ICONS[fileType] || File;
}

function highlightTerm(text: string, term: string) {
  if (!term) return text;
  const parts = text.split(new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === term.toLowerCase() ? (
      <span key={i} className="text-yellow-400 font-bold">{part}</span>
    ) : (
      part
    )
  );
}

export function KnowledgeBase() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<KnowledgeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout>(undefined!);

  const search = useCallback((q: string) => {
    if (!q.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    setSearched(true);
    fetch(`/api/knowledge?q=${encodeURIComponent(q.trim())}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setResults(Array.isArray(data) ? data : []))
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 300);
    return () => clearTimeout(debounceRef.current);
  }, [query, search]);

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search across all workspace files…"
          className="w-full bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-full py-3.5 pl-14 pr-6 text-sm text-white/90 placeholder:text-white/30 focus:outline-none focus:border-white/[0.12] focus:bg-white/[0.05] transition-all"
        />
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {!loading && !searched && (
        <EmptyState icon={FolderOpen} message="Search across all workspace files" />
      )}

      {!loading && searched && results.length === 0 && (
        <EmptyState icon={Search} message={`No matches found for "${query}"`} />
      )}

      {!loading && results.length > 0 && (
        <>
          <p className="text-xs text-white/40">
            {results.length} result{results.length !== 1 ? 's' : ''} found
          </p>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            {results.map((result, i) => {
              const Icon = getFileIcon(result.fileType);
              return (
                <motion.div key={result.path} variants={fadeInUp}>
                  <GlassCard className="p-4 hover:bg-white/[0.06] transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/[0.06] flex items-center justify-center flex-shrink-0">
                        <Icon className="w-4 h-4 text-white/40" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-mono text-white/50 truncate">{result.path}</p>
                        <p className="text-sm text-white/70 mt-1 leading-relaxed line-clamp-2">
                          {highlightTerm(result.snippet, query)}
                        </p>
                        <p className="text-[10px] text-white/25 mt-2">
                          {formatDistanceToNow(new Date(result.lastModified), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </motion.div>
        </>
      )}
    </div>
  );
}
