'use client';

import { Check, CheckCircle2, Copy, Cpu, Shield, Terminal } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type PreviewLang = 'cpp' | 'python' | 'typescript';

interface SnippetMeta {
  label: string;
  file: string;
  code: string;
  runtime: string;
  memory: string;
}

const SNIPPETS: Record<PreviewLang, SnippetMeta> = {
  cpp: {
    label: 'C++20',
    file: 'solution.cpp',
    runtime: '18 ms',
    memory: '14.2 MB',
    code: `long long countSubarrays(const vector<int>& nums, int k) {
  unordered_map<int, long long> freq{{0, 1}};
  long long total = 0, prefix = 0;

  for (int x : nums) {
    prefix = ((prefix + x) % k + k) % k;
    total += freq[prefix];
    ++freq[prefix];
  }
  return total;
}`,
  },
  python: {
    label: 'Python 3.12',
    file: 'solution.py',
    runtime: '54 ms',
    memory: '19.6 MB',
    code: `def count_subarrays(nums: list[int], k: int) -> int:
    freq: dict[int, int] = {0: 1}
    prefix = total = 0

    for x in nums:
        prefix = (prefix + x) % k
        total += freq.get(prefix, 0)
        freq[prefix] = freq.get(prefix, 0) + 1

    return total`,
  },
  typescript: {
    label: 'TypeScript',
    file: 'solution.ts',
    runtime: '39 ms',
    memory: '44.1 MB',
    code: `export function countSubarrays(nums: number[], k: number): number {
  const freq = new Map<number, number>([[0, 1]]);
  let prefix = 0;
  let total = 0;

  for (const x of nums) {
    prefix = ((prefix + x) % k + k) % k;
    total += freq.get(prefix) ?? 0;
    freq.set(prefix, (freq.get(prefix) ?? 0) + 1);
  }
  return total;
}`,
  },
};

const KEYWORDS = new Set([
  'long',
  'const',
  'int',
  'for',
  'return',
  'def',
  'in',
  'export',
  'function',
  'let',
  'new',
  'of',
  'number',
]);

const TYPES = new Set([
  'vector',
  'unordered_map',
  'list',
  'dict',
  'Map',
]);

/** Safe React token highlighter — never uses dangerouslySetInnerHTML */
function highlightLine(line: string, lineIdx: number): ReactNode[] {
  const tokens = line.split(/(\s+|[()[\]{}<>,:;+\-*=%?!&]+|\b\d+\b)/g);
  return tokens.map((tok, i) => {
    const key = `${lineIdx}-${i}`;
    if (KEYWORDS.has(tok)) {
      return (
        <span key={key} className="text-[#c084fc]">
          {tok}
        </span>
      );
    }
    if (TYPES.has(tok)) {
      return (
        <span key={key} className="text-[#06f7ff]">
          {tok}
        </span>
      );
    }
    if (/^\d+$/.test(tok)) {
      return (
        <span key={key} className="text-[#f472b6]">
          {tok}
        </span>
      );
    }
    if (tok === 'countSubarrays' || tok === 'count_subarrays' || tok === 'get' || tok === 'set') {
      return (
        <span key={key} className="text-[#60a5fa]">
          {tok}
        </span>
      );
    }
    return <span key={key}>{tok}</span>;
  });
}

export function CodePreview() {
  const [lang, setLang] = useState<PreviewLang>('cpp');
  const [copied, setCopied] = useState(false);
  const current = SNIPPETS[lang];
  const lines = current.code.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="glass-holo relative overflow-hidden border-white/[0.14] p-0 shadow-[0_24px_64px_rgba(0,0,0,0.6),0_0_40px_-12px_rgba(168,85,247,0.45)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px neon-border-line" />

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#060917]/90 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/85" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/85" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/85" />
          <span className="ml-2 flex items-center gap-1.5 font-mono text-xs text-slate-300">
            <Terminal className="h-3.5 w-3.5 text-accent-cyan" aria-hidden="true" />
            {current.file}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-white/[0.09] bg-[#03040a]/80 p-0.5">
            {(Object.keys(SNIPPETS) as PreviewLang[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setLang(key)}
                className={cn(
                  'rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition',
                  lang === key
                    ? 'bg-gradient-brand text-white shadow-glow-purple'
                    : 'text-slate-400 hover:text-white',
                )}
              >
                {SNIPPETS[key].label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label="Copy code snippet"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-accent-cyan/45 hover:text-white"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-[#040611]/95 py-5 pr-5 font-mono text-[12.5px] leading-relaxed text-slate-200 sm:text-[13px]">
        {lines.map((line, idx) => (
          <div key={idx} className="flex hover:bg-white/[0.03]">
            <span
              aria-hidden="true"
              className="w-11 shrink-0 select-none pr-4 text-right text-slate-600"
            >
              {idx + 1}
            </span>
            <pre className="m-0 whitespace-pre">{line ? highlightLine(line, idx) : ' '}</pre>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#060a1a]/95 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            STATIC PREVIEW · ACCEPTED
          </Badge>
          <span className="font-mono text-[11px] text-cyan-200">{current.runtime}</span>
          <span className="font-mono text-[11px] text-slate-400">· {current.memory}</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Shield className="h-3 w-3 text-accent-cyan" aria-hidden="true" />
            Sandbox UI (Planned)
          </span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <Cpu className="h-3 w-3 text-accent-violet" aria-hidden="true" />
            No live judge yet
          </span>
        </div>
      </div>
    </div>
  );
}
