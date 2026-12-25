import { useMemo, useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import {
  compareJavaStrings,
  MINIMUM_AGE,
  normalizeKey,
  type CandidateRecord,
  type VoterRecord,
} from '../lib/votingEngine';
import { FeedbackNotice, type FeedbackMessage } from './FeedbackNotice';

interface CastVoteViewProps {
  voters: VoterRecord[];
  candidates: CandidateRecord[];
  feedback: FeedbackMessage | null;
  onDismissFeedback: () => void;
  onCastVote: (voterId: string, candidateId: string) => boolean;
  onNavigate: (tab: 'register' | 'candidates') => void;
}

export function CastVoteView({
  voters,
  candidates,
  feedback,
  onDismissFeedback,
  onCastVote,
  onNavigate,
}: CastVoteViewProps) {
  const [voterId, setVoterId] = useState('');
  const [candidateId, setCandidateId] = useState('');

  const normalizedVoterId = normalizeKey(voterId);
  const normalizedCandidateId = normalizeKey(candidateId);

  const matchedVoter = useMemo(
    () => (normalizedVoterId ? voters.find((v) => v.id === normalizedVoterId) : undefined),
    [voters, normalizedVoterId],
  );

  const matchedCandidate = useMemo(
    () =>
      normalizedCandidateId
        ? candidates.find((c) => c.id === normalizedCandidateId)
        : undefined,
    [candidates, normalizedCandidateId],
  );

  const sortedCandidates = useMemo(
    () => [...candidates].sort((a, b) => compareJavaStrings(a.id, b.id)),
    [candidates],
  );

  const pendingVoters = useMemo(
    () =>
      [...voters]
        .filter((v) => !v.voted && v.age >= MINIMUM_AGE)
        .sort((a, b) => compareJavaStrings(a.id, b.id)),
    [voters],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = onCastVote(voterId, candidateId);
    if (ok) {
      setVoterId('');
      setCandidateId('');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <section className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
        <div className="mb-6 border-b border-slate-100 pb-4">
          <h2 className="text-xl font-semibold text-civic-navy">Cast Vote</h2>
          <p className="mt-1 text-sm text-slate-600">
            Enter your registered Voter ID and chosen Candidate ID. Each eligible voter may cast one ballot.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="ballot-voter-id" className="block text-sm font-semibold text-civic-navy">
              Your Voter ID
            </label>
            <input
              id="ballot-voter-id"
              name="ballotVoterId"
              type="text"
              value={voterId}
              onChange={(e) => setVoterId(e.target.value)}
              placeholder="e.g. V104"
              autoComplete="off"
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm uppercase text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 focus:border-ballot-blue focus:outline-none focus:ring-2 focus:ring-ballot-blue/20"
            />
            {normalizedVoterId && (
              <p
                className={`mt-1 text-xs ${
                  !matchedVoter || matchedVoter.age < MINIMUM_AGE
                    ? 'text-red-700'
                    : matchedVoter.voted
                      ? 'text-amber-800'
                      : 'text-emerald-700'
                }`}
              >
                {!matchedVoter
                  ? 'Not found in registered voters.'
                  : matchedVoter.age < MINIMUM_AGE
                    ? `${matchedVoter.name} is not eligible (must be at least ${MINIMUM_AGE}).`
                    : matchedVoter.voted
                      ? `${matchedVoter.name} has already cast a ballot.`
                      : `Verified: ${matchedVoter.name} (Age ${matchedVoter.age}) · Ready to vote`}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="ballot-candidate-id"
              className="block text-sm font-semibold text-civic-navy"
            >
              Candidate ID
            </label>
            <input
              id="ballot-candidate-id"
              name="ballotCandidateId"
              type="text"
              value={candidateId}
              onChange={(e) => setCandidateId(e.target.value)}
              placeholder="e.g. C01"
              autoComplete="off"
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm uppercase text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 focus:border-ballot-blue focus:outline-none focus:ring-2 focus:ring-ballot-blue/20"
            />
            {normalizedCandidateId && (
              <p className={`mt-1 text-xs ${matchedCandidate ? 'text-slate-600' : 'text-red-700'}`}>
                {matchedCandidate
                  ? `Selected: ${matchedCandidate.name} · ${matchedCandidate.party}`
                  : 'No candidate matches this ID.'}
              </p>
            )}
          </div>

          <FeedbackNotice feedback={feedback} onDismiss={onDismissFeedback} />

          <button
            type="submit"
            className="w-full rounded-md bg-ballot-blue px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-ballot-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue focus-visible:ring-offset-2"
          >
            Cast Vote
          </button>
        </form>
      </section>

      <div className="space-y-6 lg:col-span-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-civic-navy">Select Candidate from Ballot</h2>
              <p className="text-xs text-slate-500">Click any row to fill its Candidate ID.</p>
            </div>
          </div>

          {sortedCandidates.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-medium text-slate-900">No candidates on the ballot</p>
              <p className="mt-1 text-sm text-slate-500">Register at least one candidate before casting votes.</p>
              <button
                type="button"
                onClick={() => onNavigate('candidates')}
                className="mt-4 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-civic-navy transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue"
              >
                Go to Add Candidate
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {sortedCandidates.map((candidate) => {
                const isSelected = normalizedCandidateId === candidate.id;
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => setCandidateId(candidate.id)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-center justify-between gap-4 px-6 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ballot-blue ${
                      isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold text-civic-navy">
                          {candidate.id}
                        </span>
                        <span className="truncate text-sm font-medium text-slate-900">
                          {candidate.name}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">{candidate.party}</p>
                    </div>
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-ballot-blue bg-ballot-blue text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-civic-navy">Pending Voters</h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {pendingVoters.length} of {voters.length} registered voters have not voted yet.
              </p>
            </div>
          </div>

          {voters.length === 0 ? (
            <div className="px-6 py-8 text-center">
              <p className="text-sm text-slate-500">No voters registered yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="mt-3 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-civic-navy transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue"
              >
                Go to Register to Vote
              </button>
            </div>
          ) : pendingVoters.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-slate-600">
              All registered voters have already cast their ballot.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingVoters.map((voter) => {
                const isSelected = normalizedVoterId === voter.id;
                return (
                  <button
                    key={voter.id}
                    type="button"
                    onClick={() => setVoterId(voter.id)}
                    className={`flex w-full items-center justify-between gap-4 px-6 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ballot-blue ${
                      isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs font-medium text-civic-navy">
                        {voter.id}
                      </span>
                      <span className="truncate text-slate-900">{voter.name}</span>
                    </span>
                    <span className="whitespace-nowrap text-xs text-slate-500 tabular-nums">
                      Age {voter.age}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
