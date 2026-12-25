import { useMemo, useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { compareJavaStrings, type CandidateRecord } from '../lib/votingEngine';
import { FeedbackNotice, type FeedbackMessage } from './FeedbackNotice';

interface AddCandidateViewProps {
  candidates: CandidateRecord[];
  feedback: FeedbackMessage | null;
  onDismissFeedback: () => void;
  onAddCandidate: (id: string, name: string, party: string) => boolean;
  onLoadSample: () => void;
}

export function AddCandidateView({
  candidates,
  feedback,
  onDismissFeedback,
  onAddCandidate,
  onLoadSample,
}: AddCandidateViewProps) {
  const [candidateId, setCandidateId] = useState('');
  const [name, setName] = useState('');
  const [party, setParty] = useState('');
  const [search, setSearch] = useState('');

  const filteredCandidates = useMemo(() => {
    const query = search.trim().toLowerCase();
    const sorted = [...candidates].sort((a, b) => compareJavaStrings(a.id, b.id));
    if (!query) return sorted;
    return sorted.filter(
      (c) =>
        c.id.toLowerCase().includes(query) ||
        c.name.toLowerCase().includes(query) ||
        c.party.toLowerCase().includes(query),
    );
  }, [candidates, search]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = onAddCandidate(candidateId, name, party);
    if (ok) {
      setCandidateId('');
      setName('');
      setParty('');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <section className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
        <div className="mb-6 border-b border-slate-100 pb-4">
          <h2 className="text-xl font-semibold text-civic-navy">Add Candidate</h2>
          <p className="mt-1 text-sm text-slate-600">
            Register a ballot nominee with a unique candidate ID, full name, and party affiliation.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="candidate-id" className="block text-sm font-semibold text-civic-navy">
              Candidate ID
            </label>
            <input
              id="candidate-id"
              name="candidateId"
              type="text"
              value={candidateId}
              onChange={(e) => setCandidateId(e.target.value)}
              placeholder="e.g. C01"
              autoComplete="off"
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm uppercase text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 focus:border-ballot-blue focus:outline-none focus:ring-2 focus:ring-ballot-blue/20"
            />
            <p className="mt-1 text-xs text-slate-500">Automatically saved in uppercase.</p>
          </div>

          <div>
            <label htmlFor="candidate-name" className="block text-sm font-semibold text-civic-navy">
              Candidate Name
            </label>
            <input
              id="candidate-name"
              name="candidateName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ananya Rao"
              autoComplete="off"
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-ballot-blue focus:outline-none focus:ring-2 focus:ring-ballot-blue/20"
            />
          </div>

          <div>
            <label htmlFor="candidate-party" className="block text-sm font-semibold text-civic-navy">
              Party
            </label>
            <input
              id="candidate-party"
              name="candidateParty"
              type="text"
              value={party}
              onChange={(e) => setParty(e.target.value)}
              placeholder="e.g. Civic Progress Party"
              autoComplete="off"
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-ballot-blue focus:outline-none focus:ring-2 focus:ring-ballot-blue/20"
            />
          </div>

          <FeedbackNotice feedback={feedback} onDismiss={onDismissFeedback} />

          <button
            type="submit"
            className="w-full rounded-md bg-ballot-blue px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-ballot-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue focus-visible:ring-offset-2"
          >
            Add Candidate
          </button>
        </form>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white lg:col-span-7">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-civic-navy">Ballot Candidates</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {candidates.length} {candidates.length === 1 ? 'candidate' : 'candidates'} registered
            </p>
          </div>
          {candidates.length > 0 && (
            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, name, party"
                aria-label="Search registered candidates"
                className="w-full rounded-md border border-slate-300 bg-white py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-ballot-blue focus:outline-none focus:ring-2 focus:ring-ballot-blue/20"
              />
            </div>
          )}
        </div>

        {candidates.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">No candidates registered yet</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              Add candidates on the left to build the ballot, or load a sample election with voters and candidates.
            </p>
            <button
              type="button"
              onClick={onLoadSample}
              className="mt-5 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-civic-navy transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue"
            >
              Load Sample Election
            </button>
          </div>
        ) : filteredCandidates.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            No candidates match &ldquo;{search.trim()}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="px-6 py-3">Candidate ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Party</th>
                  <th className="px-6 py-3 text-right">Votes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCandidates.map((candidate) => (
                  <tr key={candidate.id} className="transition-colors hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-6 py-3 font-mono text-xs font-medium text-civic-navy">
                      {candidate.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{candidate.name}</td>
                    <td className="px-4 py-3 text-slate-600">{candidate.party}</td>
                    <td className="whitespace-nowrap px-6 py-3 text-right font-mono text-sm tabular-nums text-slate-900">
                      {candidate.voteCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
