'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import {
  GitBranch, GitCommit, ChevronDown, FolderTree, AlertCircle,
  ExternalLink, FileCode, Folder, File,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

interface Repo {
  name: string;
  branch: string;
  lastCommitMessage: string;
  lastCommitDate: string;
  dirtyFiles: number;
  languages: Record<string, number>;
  status?: string;
}

interface RepoDetail {
  commits: { hash: string; message: string; date: string; author: string }[];
  files: string[];
  branches: string[];
}

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f7df1e',
  Python: '#3572A5',
  Rust: '#dea584',
  Go: '#00ADD8',
  CSS: '#563d7c',
  HTML: '#e34c26',
  JSON: '#292929',
  Markdown: '#083fa1',
  Shell: '#89e051',
};

function LanguageBar({ languages }: { languages: Record<string, number> }) {
  const total = Object.values(languages).reduce((a, b) => a + b, 0);
  if (total === 0) return null;

  return (
    <div className="flex h-1.5 rounded-full overflow-hidden bg-white/[0.04]">
      {Object.entries(languages).map(([lang, val]) => (
        <div
          key={lang}
          style={{
            width: `${(val / total) * 100}%`,
            backgroundColor: LANG_COLORS[lang] || '#666',
          }}
          title={`${lang}: ${((val / total) * 100).toFixed(1)}%`}
        />
      ))}
    </div>
  );
}

function FileTree({ files }: { files: string[] }) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const tree: Record<string, string[]> = {};
  files.forEach((f) => {
    const parts = f.split('/');
    const dir = parts.length > 1 ? parts.slice(0, -1).join('/') : '.';
    (tree[dir] ||= []).push(parts[parts.length - 1]);
  });

  return (
    <div className="space-y-1">
      {Object.entries(tree).map(([dir, dirFiles]) => (
        <div key={dir}>
          <button
            onClick={() => {
              const next = new Set(expanded);
              next.has(dir) ? next.delete(dir) : next.add(dir);
              setExpanded(next);
            }}
            className="flex items-center gap-2 text-xs text-white/50 hover:text-white/70 py-0.5 w-full"
          >
            <ChevronDown className={cn('w-3 h-3 transition-transform', !expanded.has(dir) && '-rotate-90')} />
            <Folder className="w-3 h-3" />
            <span className="font-mono">{dir}</span>
          </button>
          <AnimatePresence>
            {expanded.has(dir) && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="ml-6 overflow-hidden"
              >
                {dirFiles.map((f) => (
                  <div key={f} className="flex items-center gap-2 text-[11px] text-white/35 py-0.5">
                    <File className="w-3 h-3" />
                    <span className="font-mono">{f}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

function RepoCard({ repo }: { repo: Repo }) {
  const [expanded, setExpanded] = useState(false);
  const [detail, setDetail] = useState<RepoDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const toggleExpand = () => {
    if (!expanded && !detail) {
      setDetailLoading(true);
      fetch(`/api/repos/detail?repo=${encodeURIComponent(repo.name)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then(setDetail)
        .catch(() => setDetail(null))
        .finally(() => setDetailLoading(false));
    }
    setExpanded(!expanded);
  };

  return (
    <GlassCard className="overflow-hidden hover:bg-white/[0.05] transition-all">
      <button onClick={toggleExpand} className="w-full p-5 text-left">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-base font-bold text-white/90">{repo.name}</h3>
          <div className="flex items-center gap-2">
            {repo.dirtyFiles > 0 && (
              <span className="flex items-center gap-1 text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30">
                <AlertCircle className="w-3 h-3" />
                {repo.dirtyFiles} uncommitted
              </span>
            )}
            <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown className="w-4 h-4 text-white/30" />
            </motion.div>
          </div>
        </div>
        <div className="flex items-center gap-3 mb-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono bg-white/[0.06] text-white/50 px-2.5 py-1 rounded-lg">
            <GitBranch className="w-3 h-3" />
            {repo.branch}
          </span>
          {repo.status && (
            <span className="text-[10px] text-white/30">{repo.status}</span>
          )}
        </div>
        <p className="text-xs text-white/40 truncate mb-2">
          <GitCommit className="w-3 h-3 inline mr-1.5 text-white/25" />
          {repo.lastCommitMessage}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-white/25">
            {formatDistanceToNow(new Date(repo.lastCommitDate), { addSuffix: true })}
          </span>
          {repo.languages && Object.keys(repo.languages).length > 0 && (
            <div className="flex items-center gap-2">
              {Object.entries(repo.languages).slice(0, 3).map(([lang]) => (
                <span key={lang} className="flex items-center gap-1 text-[10px] text-white/30">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: LANG_COLORS[lang] || '#666' }} />
                  {lang}
                </span>
              ))}
            </div>
          )}
        </div>
        {repo.languages && Object.keys(repo.languages).length > 0 && (
          <div className="mt-3">
            <LanguageBar languages={repo.languages} />
          </div>
        )}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-t border-white/[0.04]"
          >
            <div className="p-5 space-y-5">
              {detailLoading && (
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-8 w-full rounded-lg" />
                  ))}
                </div>
              )}

              {detail && (
                <>
                  {detail.commits?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-3">Recent Commits</h4>
                      <div className="space-y-2">
                        {detail.commits.slice(0, 8).map((c, i) => (
                          <motion.div
                            key={c.hash}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.03 }}
                            className="flex items-start gap-3 py-1.5"
                          >
                            <span className="text-[10px] font-mono text-white/30 flex-shrink-0 mt-0.5">
                              {c.hash.slice(0, 7)}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-white/60 truncate">{c.message}</p>
                              <p className="text-[10px] text-white/25">
                                {c.author} · {formatDistanceToNow(new Date(c.date), { addSuffix: true })}
                              </p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {detail.branches?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-3">Branches</h4>
                      <div className="flex flex-wrap gap-2">
                        {detail.branches.map((b) => (
                          <span
                            key={b}
                            className={cn(
                              'text-[11px] font-mono px-2.5 py-1 rounded-lg',
                              b === repo.branch
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-white/[0.05] text-white/40'
                            )}
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {detail.files?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-3">File Tree</h4>
                      <FileTree files={detail.files} />
                    </div>
                  )}
                </>
              )}

              {!detailLoading && !detail && (
                <p className="text-xs text-white/30 text-center py-4">Failed to load repository details</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}

export function CodePipeline() {
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/repos')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setRepos(Array.isArray(data) ? data : []))
      .catch(() => setRepos([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-48 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (repos.length === 0) {
    return <EmptyState icon={GitBranch} message="No repositories found" />;
  }

  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 gap-4"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      {repos.map((repo) => (
        <motion.div key={repo.name} variants={fadeInUp}>
          <RepoCard repo={repo} />
        </motion.div>
      ))}
    </motion.div>
  );
}
