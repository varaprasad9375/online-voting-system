import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  formatConsoleReport,
  formatSwingReport,
  getLeaders,
  getRanking,
  getTurnoutPercentage,
  type ElectionState,
} from '../lib/votingEngine';

type OutputMode = 'standings' | 'swing' | 'console';

interface ResultsViewProps {
  state: ElectionState;
  onLoadSample: () => void;
  onNavigateVote: () => void;
}

export function ResultsView({ state, onLoadSample, onNavigateVote }: ResultsViewProps) {
  const [mode, setMode] = useState<OutputMode>('standings');
  const [copied, setCopied] = useState(false);

  const ranking = useMemo(() => getRanking(state), [state]);
  const leaders = useMemo(() => getLeaders(state), [state]);
  const turnout = useMemo(() => getTurnoutPercentage(state), [state]);
  const swingText = useMemo(() => formatSwingReport(state), [state]);
  const consoleText = useMemo(() => formatConsoleReport(state), [state]);

  const leaderIds = useMemo(() => new Set(leaders.map((l) => l.id)), [leaders]);
  const activeReportText = mode === 'console' ? consoleText : swingText;

  const [copyError, setCopyError] = useState(false);

  const handleCopy = async () => {
    setCopyError(false);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(activeReportText);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = activeReportText;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        textarea.remove();
        if (!ok) {
          setCopyError(true);
          return;
        }
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } catch {
        setCopyError(true);
      }
    }
  };

  const handleDownload = () => {
    const filename =
      mode === 'console' ? 'election-results-console.txt' : 'election-results-swing.txt';
    const blob = new Blob([activeReportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-500">Election Outcome</p>
            {leaders.length === 0 ? (
              <h2 className="mt-1 text-2xl font-bold text-civic-navy">
                No votes cast. No winner.
              </h2>
            ) : leaders.length === 1 ? (
              <h2 className="mt-1 text-2xl font-bold text-civic-navy">
                Winner: {leaders[0].name}
              </h2>
            ) : (
              <h2 className="mt-1 text-2xl font-bold text-amber-800">
                Tie between {leaders.length} candidates
              </h2>
            )}
            <p className="mt-1 text-sm text-slate-600 tabular-nums">
              {leaders.length === 1 ? (
                <>
                  {leaders[0].party}
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono text-xs">{leaders[0].id}</span>
                  <span aria-hidden="true"> · </span>
                  {leaders[0].voteCount} {leaders[0].voteCount === 1 ? 'vote' : 'votes'}
                </>
              ) : leaders.length > 1 ? (
                leaders.map((c) => `${c.name} (${c.id})`).join(' · ')
              ) : (
                <>
                  {state.voters.length} registered voters
                  <span aria-hidden="true"> · </span>
                  {state.totalVotes} total votes
                  <span aria-hidden="true"> · </span>
                  {turnout.toFixed(2)}% turnout
                </>
              )}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Results display format"
            className="inline-flex shrink-0 items-center rounded-md bg-slate-100 p-1"
          >
            {(
              [
                { id: 'standings', label: 'Standings' },
                { id: 'swing', label: 'Swing Report' },
                { id: 'console', label: 'Console Output' },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                role="tab"
                type="button"
                aria-selected={mode === option.id}
                onClick={() => {
                  setMode(option.id);
                  setCopied(false);
                  setCopyError(false);
                }}
                className={`whitespace-nowrap shrink-0 rounded px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue ${
                  mode === option.id
                    ? 'bg-white text-civic-navy shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {mode === 'standings' ? (
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h3 className="text-base font-semibold text-civic-navy">Ranked Standings</h3>
              <p className="text-xs text-slate-500">
                Ordered by highest votes first; equal votes are sorted ascending by candidate ID.
              </p>
            </div>
            <span className="hidden text-xs font-medium text-slate-500 tabular-nums sm:inline">
              Turnout: {turnout.toFixed(2)}%
            </span>
          </div>

          {ranking.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-900">No candidates registered</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                Register voters and candidates, then cast ballots to see ranked standings and winner calculation.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="rounded-md bg-ballot-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-ballot-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue"
                >
                  Load Sample Election
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="px-6 py-3">Rank</th>
                    <th className="px-4 py-3">Candidate ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Party</th>
                    <th className="min-w-[160px] px-4 py-3">Vote Share</th>
                    <th className="px-6 py-3 text-right">Votes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ranking.map((candidate, index) => {
                    const share =
                      state.totalVotes > 0 ? (candidate.voteCount * 100) / state.totalVotes : 0;
                    const isLeader = leaderIds.has(candidate.id);
                    return (
                      <tr key={candidate.id} className="transition-colors hover:bg-slate-50/80">
                        <td className="whitespace-nowrap px-6 py-3.5 font-mono text-xs tabular-nums text-slate-600">
                          {index + 1}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-civic-navy">
                          {candidate.id}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-900">
                          {candidate.name}
                          {isLeader && (
                            <span className="ml-2 text-xs font-medium text-ballot-blue">
                              {leaders.length === 1 ? 'Winner' : 'Tied'}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">{candidate.party}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="h-2 w-full max-w-[140px] overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full transition-all duration-200 ${
                                  isLeader
                                    ? leaders.length === 1
                                      ? 'bg-ballot-blue'
                                      : 'bg-amber-600'
                                    : 'bg-civic-navy/40'
                                }`}
                                style={{ width: `${share}%` }}
                              />
                            </div>
                            <span className="w-12 text-right font-mono text-xs tabular-nums text-slate-600">
                              {share.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-right font-mono text-sm font-semibold tabular-nums text-slate-900">
                          {candidate.voteCount}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {state.totalVotes === 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-3.5 text-sm text-slate-600">
                  <span>No votes have been cast yet.</span>
                  <button
                    type="button"
                    onClick={onNavigateVote}
                    className="font-semibold text-ballot-blue hover:text-ballot-blue-hover hover:underline"
                  >
                    Cast a vote
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
            <div>
              <h3 className="text-base font-semibold text-civic-navy">
                {mode === 'console'
                  ? 'Java Console Output (ElectionResult.display)'
                  : 'Java Swing Output (Main.report)'}
              </h3>
              <p className="text-xs text-slate-500">
                {mode === 'console'
                  ? 'Matches the numbered table, turnout percentage, and winner/tie formatting of the console version.'
                  : 'Matches the exact JTextArea summary produced by the Swing Results tab.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-civic-navy transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    Copied
                  </>
                ) : copyError ? (
                  'Select & copy manually'
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-civic-navy transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download .txt
              </button>
            </div>
          </div>
          <div className="p-6">
            <pre
              className={`overflow-x-auto rounded-md border p-4 font-mono text-xs leading-6 sm:text-sm ${
                mode === 'console'
                  ? 'border-slate-800 bg-slate-950 text-slate-100'
                  : 'border-slate-200 bg-slate-50 text-slate-900'
              }`}
            >
              {activeReportText}
            </pre>
          </div>
        </section>
      )}

      <section className="rounded-lg border border-slate-200 bg-white px-6 py-5">
        <h3 className="text-sm font-semibold text-civic-navy">Swing GUI vs. Console Output Notes</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2 pr-4">Aspect</th>
                <th className="px-4 py-2">Swing Version (Main.report)</th>
                <th className="py-2 pl-4">Console Version (ElectionResult.display)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">Ranking line</td>
                <td className="px-4 py-2.5 font-mono text-xs">ID | Name | Party | Votes: N</td>
                <td className="py-2.5 pl-4 font-mono text-xs">1. ID | Name | Party | Votes: N</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">Turnout line</td>
                <td className="px-4 py-2.5 text-slate-500">Omitted (counts only)</td>
                <td className="py-2.5 pl-4 text-slate-700">Included (%.2f%)</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">Winner label</td>
                <td className="px-4 py-2.5 font-mono text-xs">WINNER: Name (ID)</td>
                <td className="py-2.5 pl-4 font-mono text-xs">WINNER: Name (Party)</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">Empty ballot state</td>
                <td className="px-4 py-2.5">Prints totals and &ldquo;No votes cast. No winner.&rdquo;</td>
                <td className="py-2.5 pl-4">Prints &ldquo;No candidates registered.&rdquo; and returns early</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
