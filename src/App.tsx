import { useEffect, useMemo, useState } from 'react';
import { AddCandidateView } from './components/AddCandidateView';
import { CastVoteView } from './components/CastVoteView';
import type { FeedbackMessage } from './components/FeedbackNotice';
import { RegisterVoterView } from './components/RegisterVoterView';
import { ResultsView } from './components/ResultsView';
import {
  castVote,
  createEmptyElectionState,
  createSampleElectionState,
  getLeaders,
  getTurnoutPercentage,
  loadElectionState,
  registerCandidate,
  registerVoter,
  saveElectionState,
  type ElectionState,
} from './lib/votingEngine';

type ActiveTab = 'register' | 'candidates' | 'vote' | 'results';

const NAV_ITEMS: ReadonlyArray<{ id: ActiveTab; label: string }> = [
  { id: 'register', label: 'Register to Vote' },
  { id: 'candidates', label: 'Add Candidate' },
  { id: 'vote', label: 'Vote' },
  { id: 'results', label: 'Results' },
];

export default function App() {
  const [state, setState] = useState<ElectionState>(() => loadElectionState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('register');
  const [feedbackByTab, setFeedbackByTab] = useState<Record<ActiveTab, FeedbackMessage | null>>({
    register: null,
    candidates: null,
    vote: null,
    results: null,
  });
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    saveElectionState(state);
  }, [state]);

  const leaders = useMemo(() => getLeaders(state), [state]);
  const turnout = useMemo(() => getTurnoutPercentage(state), [state]);

  const setTabFeedback = (tab: ActiveTab, feedback: FeedbackMessage | null) => {
    setFeedbackByTab((prev) => ({ ...prev, [tab]: feedback }));
  };

  const handleRegisterVoter = (id: string, name: string, age: string): boolean => {
    const result = registerVoter(state, id, name, age);
    setState(result.nextState);
    setTabFeedback('register', { ok: result.ok, text: result.message });
    return result.ok;
  };

  const handleAddCandidate = (id: string, name: string, party: string): boolean => {
    const result = registerCandidate(state, id, name, party);
    setState(result.nextState);
    setTabFeedback('candidates', { ok: result.ok, text: result.message });
    return result.ok;
  };

  const handleCastVote = (voterId: string, candidateId: string): boolean => {
    const result = castVote(state, voterId, candidateId);
    setState(result.nextState);
    setTabFeedback('vote', { ok: result.ok, text: result.message });
    return result.ok;
  };

  const handleLoadSample = () => {
    setState(createSampleElectionState());
    setConfirmingReset(false);
    setTabFeedback(activeTab, {
      ok: true,
      text: 'Success: Sample election loaded with 5 voters, 3 candidates, and 3 votes cast.',
    });
  };

  const handleResetElection = () => {
    setState(createEmptyElectionState());
    setConfirmingReset(false);
    setFeedbackByTab({
      register: { ok: true, text: 'Success: Election data cleared.' },
      candidates: null,
      vote: null,
      results: null,
    });
  };

  const isEmpty = state.voters.length === 0 && state.candidates.length === 0;

  return (
    <div className="flex min-h-screen flex-col bg-canvas-slate text-slate-900">
      <header className="bg-civic-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className="whitespace-nowrap shrink-0 text-left font-display text-lg font-bold tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:text-xl"
          >
            Online Voting System
          </button>

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                    isActive
                      ? 'border-white text-white'
                      : 'border-transparent text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'vote' ? 'results' : 'vote')}
              className="whitespace-nowrap shrink-0 rounded-md bg-ballot-blue px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-ballot-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-civic-navy"
            >
              {activeTab === 'vote' ? 'Show Results' : 'Cast Vote'}
            </button>
          </div>
        </div>

        <nav
          aria-label="Mobile sections"
          className="flex overflow-x-auto border-t border-white/10 px-4 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 border-b-2 px-3 py-3 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-white text-white'
                    : 'border-transparent text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <section aria-label="Election summary" className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-slate-200 sm:grid-cols-4 sm:divide-y-0 lg:px-0">
          <div className="px-4 py-4 sm:px-6 lg:px-8">
            <p className="text-xs font-medium text-slate-500">Registered Voters</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-civic-navy">
              {state.voters.length}
            </p>
          </div>
          <div className="px-4 py-4 sm:px-6 lg:px-8">
            <p className="text-xs font-medium text-slate-500">Candidates</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-civic-navy">
              {state.candidates.length}
            </p>
          </div>
          <div className="px-4 py-4 sm:px-6 lg:px-8">
            <p className="text-xs font-medium text-slate-500">Votes Cast</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-civic-navy">
              {state.totalVotes}
            </p>
          </div>
          <div className="px-4 py-4 sm:px-6 lg:px-8">
            <p className="text-xs font-medium text-slate-500">Turnout</p>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <p className="font-display text-2xl font-bold tabular-nums text-civic-navy">
                {turnout.toFixed(2)}%
              </p>
              <span className="hidden truncate text-xs text-slate-500 lg:inline">
                {leaders.length === 0
                  ? 'No winner yet'
                  : leaders.length === 1
                    ? `Leader: ${leaders[0].id}`
                    : `Tie (${leaders.length})`}
              </span>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-600">
            {activeTab === 'register' && 'Step 1 of 4 · Enroll eligible voters aged 18 or older.'}
            {activeTab === 'candidates' && 'Step 2 of 4 · Add nominees and their party affiliations.'}
            {activeTab === 'vote' && 'Step 3 of 4 · Record one vote per registered Voter ID.'}
            {activeTab === 'results' && 'Step 4 of 4 · Review standings, Swing report, or console output.'}
          </div>

          <div className="flex items-center gap-3">
            {isEmpty ? (
              <button
                type="button"
                onClick={handleLoadSample}
                className="whitespace-nowrap rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-civic-navy transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue"
              >
                Load Sample Election
              </button>
            ) : confirmingReset ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-600">Clear all records?</span>
                <button
                  type="button"
                  onClick={handleResetElection}
                  className="whitespace-nowrap rounded-md bg-red-700 px-3 py-1.5 font-semibold text-white transition-colors hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="whitespace-nowrap rounded-md border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="whitespace-nowrap text-xs font-medium text-slate-600 transition-colors hover:text-civic-navy hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue"
                >
                  Load Sample
                </button>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="whitespace-nowrap text-xs font-medium text-red-700 transition-colors hover:text-red-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  Reset Election
                </button>
              </>
            )}
          </div>
        </div>

        {activeTab === 'register' && (
          <RegisterVoterView
            voters={state.voters}
            feedback={feedbackByTab.register}
            onDismissFeedback={() => setTabFeedback('register', null)}
            onRegister={handleRegisterVoter}
            onLoadSample={handleLoadSample}
          />
        )}

        {activeTab === 'candidates' && (
          <AddCandidateView
            candidates={state.candidates}
            feedback={feedbackByTab.candidates}
            onDismissFeedback={() => setTabFeedback('candidates', null)}
            onAddCandidate={handleAddCandidate}
            onLoadSample={handleLoadSample}
          />
        )}

        {activeTab === 'vote' && (
          <CastVoteView
            voters={state.voters}
            candidates={state.candidates}
            feedback={feedbackByTab.vote}
            onDismissFeedback={() => setTabFeedback('vote', null)}
            onCastVote={handleCastVote}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'results' && (
          <ResultsView
            state={state}
            onLoadSample={handleLoadSample}
            onNavigateVote={() => setActiveTab('vote')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>Online Voting System · Data is stored locally in your browser.</p>
          <p>Minimum voter age: 18 · One vote per registered ID</p>
        </div>
      </footer>
    </div>
  );
}
