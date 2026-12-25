import { useMemo, useState, type FormEvent } from 'react';
import { Check, Search } from 'lucide-react';
import { compareJavaStrings, MINIMUM_AGE, type VoterRecord } from '../lib/votingEngine';
import { FeedbackNotice, type FeedbackMessage } from './FeedbackNotice';

interface RegisterVoterViewProps {
  voters: VoterRecord[];
  feedback: FeedbackMessage | null;
  onDismissFeedback: () => void;
  onRegister: (id: string, name: string, age: string) => boolean;
  onLoadSample: () => void;
}

export function RegisterVoterView({
  voters,
  feedback,
  onDismissFeedback,
  onRegister,
  onLoadSample,
}: RegisterVoterViewProps) {
  const [voterId, setVoterId] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [search, setSearch] = useState('');

  const filteredVoters = useMemo(() => {
    const query = search.trim().toLowerCase();
    const sorted = [...voters].sort((a, b) => compareJavaStrings(a.id, b.id));
    if (!query) return sorted;
    return sorted.filter(
      (v) => v.id.toLowerCase().includes(query) || v.name.toLowerCase().includes(query),
    );
  }, [voters, search]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = onRegister(voterId, name, age);
    if (ok) {
      setVoterId('');
      setName('');
      setAge('');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <section className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
        <div className="mb-6 border-b border-slate-100 pb-4">
          <h2 className="text-xl font-semibold text-civic-navy">Register to Vote</h2>
          <p className="mt-1 text-sm text-slate-600">
            Assign a unique ID. Voters must be at least {MINIMUM_AGE} years old to be eligible.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="voter-id" className="block text-sm font-semibold text-civic-navy">
              Voter ID
            </label>
            <input
              id="voter-id"
              name="voterId"
              type="text"
              value={voterId}
              onChange={(e) => setVoterId(e.target.value)}
              placeholder="e.g. V101"
              autoComplete="off"
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm uppercase text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 focus:border-ballot-blue focus:outline-none focus:ring-2 focus:ring-ballot-blue/20"
            />
            <p className="mt-1 text-xs text-slate-500">Automatically saved in uppercase.</p>
          </div>

          <div>
            <label htmlFor="voter-name" className="block text-sm font-semibold text-civic-navy">
              Full Name
            </label>
            <input
              id="voter-name"
              name="voterName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Patel"
              autoComplete="off"
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-ballot-blue focus:outline-none focus:ring-2 focus:ring-ballot-blue/20"
            />
          </div>

          <div>
            <label htmlFor="voter-age" className="block text-sm font-semibold text-civic-navy">
              Age
            </label>
            <input
              id="voter-age"
              name="voterAge"
              type="text"
              inputMode="numeric"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="18 or older"
              autoComplete="off"
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-ballot-blue focus:outline-none focus:ring-2 focus:ring-ballot-blue/20"
            />
          </div>

          <FeedbackNotice feedback={feedback} onDismiss={onDismissFeedback} />

          <button
            type="submit"
            className="w-full rounded-md bg-ballot-blue px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-ballot-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue focus-visible:ring-offset-2"
          >
            Register Voter
          </button>
        </form>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white lg:col-span-7">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-civic-navy">Registered Voters</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {voters.length} {voters.length === 1 ? 'voter' : 'voters'} enrolled
            </p>
          </div>
          {voters.length > 0 && (
            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID or name"
                aria-label="Search registered voters"
                className="w-full rounded-md border border-slate-300 bg-white py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-ballot-blue focus:outline-none focus:ring-2 focus:ring-ballot-blue/20"
              />
            </div>
          )}
        </div>

        {voters.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">No voters registered yet</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              Use the form to enroll eligible voters individually, or load a sample election to test voting and results right away.
            </p>
            <button
              type="button"
              onClick={onLoadSample}
              className="mt-5 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-civic-navy transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ballot-blue"
            >
              Load Sample Election
            </button>
          </div>
        ) : filteredVoters.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            No voters match &ldquo;{search.trim()}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="px-6 py-3">Voter ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3 text-right">Age</th>
                  <th className="px-6 py-3 text-right">Ballot Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVoters.map((voter) => (
                  <tr key={voter.id} className="transition-colors hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-6 py-3 font-mono text-xs font-medium text-civic-navy">
                      {voter.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{voter.name}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-700">
                      {voter.age}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3 text-right text-xs font-medium">
                      {voter.voted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Voted
                        </span>
                      ) : (
                        <span className="text-slate-500">Not voted</span>
                      )}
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
