export const MINIMUM_AGE = 18;
export const STORAGE_KEY = 'online_voting_system_state_v1';

export interface VoterRecord {
  id: string;
  name: string;
  age: number;
  voted: boolean;
}

export interface CandidateRecord {
  id: string;
  name: string;
  party: string;
  voteCount: number;
}

export interface ElectionState {
  voters: VoterRecord[];
  candidates: CandidateRecord[];
  totalVotes: number;
}

export interface OperationResult {
  ok: boolean;
  message: string;
  nextState: ElectionState;
}

export function normalizeKey(value: string): string {
  return value.trim().toUpperCase();
}

export function createEmptyElectionState(): ElectionState {
  return {
    voters: [],
    candidates: [],
    totalVotes: 0,
  };
}

export function createSampleElectionState(): ElectionState {
  return {
    voters: [
      { id: 'V101', name: 'Aarav Patel', age: 29, voted: true },
      { id: 'V102', name: 'Meera Nair', age: 34, voted: true },
      { id: 'V103', name: 'Rohan Verma', age: 22, voted: true },
      { id: 'V104', name: 'Priya Menon', age: 41, voted: false },
      { id: 'V105', name: 'Kabir Sharma', age: 19, voted: false },
    ],
    candidates: [
      { id: 'C01', name: 'Ananya Rao', party: 'Civic Progress Party', voteCount: 2 },
      { id: 'C02', name: 'Vikram Desai', party: 'Independent Alliance', voteCount: 1 },
      { id: 'C03', name: 'Neha Kulkarni', party: 'Green Future Forum', voteCount: 0 },
    ],
    totalVotes: 3,
  };
}

function isValidVoterRecord(value: unknown): value is VoterRecord {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    v.id.trim().length > 0 &&
    typeof v.name === 'string' &&
    v.name.trim().length > 0 &&
    typeof v.age === 'number' &&
    Number.isInteger(v.age) &&
    typeof v.voted === 'boolean'
  );
}

function isValidCandidateRecord(value: unknown): value is CandidateRecord {
  if (!value || typeof value !== 'object') return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.id === 'string' &&
    c.id.trim().length > 0 &&
    typeof c.name === 'string' &&
    c.name.trim().length > 0 &&
    typeof c.party === 'string' &&
    c.party.trim().length > 0 &&
    typeof c.voteCount === 'number' &&
    Number.isInteger(c.voteCount) &&
    c.voteCount >= 0
  );
}

export function loadElectionState(): ElectionState {
  if (typeof window === 'undefined') return createEmptyElectionState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyElectionState();
    const parsed = JSON.parse(raw) as Partial<ElectionState>;
    if (!Array.isArray(parsed.voters) || !Array.isArray(parsed.candidates)) {
      return createEmptyElectionState();
    }

    const voters = parsed.voters.filter(isValidVoterRecord).map((v) => ({
      id: normalizeKey(v.id),
      name: v.name.trim(),
      age: v.age,
      voted: v.voted,
    }));

    const candidates = parsed.candidates.filter(isValidCandidateRecord).map((c) => ({
      id: normalizeKey(c.id),
      name: c.name.trim(),
      party: c.party.trim(),
      voteCount: c.voteCount,
    }));

    const computedVotes = candidates.reduce((sum, c) => sum + c.voteCount, 0);
    const totalVotes =
      typeof parsed.totalVotes === 'number' &&
      Number.isInteger(parsed.totalVotes) &&
      parsed.totalVotes >= 0 &&
      parsed.totalVotes === computedVotes
        ? parsed.totalVotes
        : computedVotes;

    return { voters, candidates, totalVotes };
  } catch {
    return createEmptyElectionState();
  }
}

export function saveElectionState(state: ElectionState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode failures.
  }
}

export function registerVoter(
  state: ElectionState,
  rawId: string,
  rawName: string,
  rawAge: string,
): OperationResult {
  const id = normalizeKey(rawId);
  const name = rawName.trim();
  const ageText = rawAge.trim();

  if (!id || !name) {
    return {
      ok: false,
      message: 'Rejected: ID and name cannot be empty.',
      nextState: state,
    };
  }

  if (!/^[+-]?\d+$/.test(ageText)) {
    return {
      ok: false,
      message: 'Rejected: Age must be a whole number.',
      nextState: state,
    };
  }

  const parsedBigInt = BigInt(ageText);
  if (parsedBigInt < BigInt(-2147483648) || parsedBigInt > BigInt(2147483647)) {
    return {
      ok: false,
      message: 'Rejected: Age must be a whole number.',
      nextState: state,
    };
  }

  const age = Number(parsedBigInt);

  if (state.voters.some((v) => v.id === id)) {
    return {
      ok: false,
      message: `Rejected: Voter ID ${id} already exists.`,
      nextState: state,
    };
  }

  if (age < MINIMUM_AGE) {
    return {
      ok: false,
      message: 'Rejected: Voter must be at least 18 years old.',
      nextState: state,
    };
  }

  const nextState: ElectionState = {
    ...state,
    voters: [...state.voters, { id, name, age, voted: false }],
  };

  return {
    ok: true,
    message: `Success: Voter ${name} registered.`,
    nextState,
  };
}

export function registerCandidate(
  state: ElectionState,
  rawId: string,
  rawName: string,
  rawParty: string,
): OperationResult {
  const id = normalizeKey(rawId);
  const name = rawName.trim();
  const party = rawParty.trim();

  if (!id || !name || !party) {
    return {
      ok: false,
      message: 'Rejected: Fields cannot be empty.',
      nextState: state,
    };
  }

  if (state.candidates.some((c) => c.id === id)) {
    return {
      ok: false,
      message: `Rejected: Candidate ID ${id} already exists.`,
      nextState: state,
    };
  }

  const nextState: ElectionState = {
    ...state,
    candidates: [...state.candidates, { id, name, party, voteCount: 0 }],
  };

  return {
    ok: true,
    message: `Success: Candidate ${name} registered.`,
    nextState,
  };
}

export function castVote(
  state: ElectionState,
  rawVoterId: string,
  rawCandidateId: string,
): OperationResult {
  const voterId = normalizeKey(rawVoterId);
  const candidateId = normalizeKey(rawCandidateId);

  const voter = state.voters.find((v) => v.id === voterId);
  if (!voter) {
    return {
      ok: false,
      message: 'Rejected: Voter is not registered.',
      nextState: state,
    };
  }

  if (voter.age < MINIMUM_AGE) {
    return {
      ok: false,
      message: 'Rejected: Voter is not eligible.',
      nextState: state,
    };
  }

  const candidate = state.candidates.find((c) => c.id === candidateId);
  if (!candidate) {
    return {
      ok: false,
      message: 'Rejected: Invalid candidate ID.',
      nextState: state,
    };
  }

  if (voter.voted) {
    return {
      ok: false,
      message: 'Rejected: This voter has already voted.',
      nextState: state,
    };
  }

  const nextState: ElectionState = {
    voters: state.voters.map((v) => (v.id === voterId ? { ...v, voted: true } : v)),
    candidates: state.candidates.map((c) =>
      c.id === candidateId ? { ...c, voteCount: c.voteCount + 1 } : c,
    ),
    totalVotes: state.totalVotes + 1,
  };

  return {
    ok: true,
    message: 'Success: Vote recorded.',
    nextState,
  };
}

/** Matches Java String::compareTo lexicographical code-unit ordering. */
export function compareJavaStrings(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/** Highest votes first; equal votes are ordered ascending by candidate ID. */
export function getRanking(state: ElectionState): CandidateRecord[] {
  return [...state.candidates].sort((a, b) => {
    if (b.voteCount !== a.voteCount) {
      return b.voteCount - a.voteCount;
    }
    return compareJavaStrings(a.id, b.id);
  });
}

/** Empty if no votes; one entry for a winner; several entries for a tie. */
export function getLeaders(state: ElectionState): CandidateRecord[] {
  if (state.totalVotes === 0) return [];
  const ranking = getRanking(state);
  if (ranking.length === 0) return [];
  const highest = ranking[0].voteCount;
  return ranking.filter((c) => c.voteCount === highest);
}

export function getTurnoutPercentage(state: ElectionState): number {
  if (state.voters.length === 0) return 0;
  return (state.totalVotes * 100) / state.voters.length;
}

/** Exact output parity with Main.report() in the Java Swing implementation. */
export function formatSwingReport(state: ElectionState): string {
  const ranking = getRanking(state);
  const lines: string[] = [];

  for (const c of ranking) {
    lines.push(`${c.id} | ${c.name} | ${c.party} | Votes: ${c.voteCount}`);
  }

  lines.push('');
  lines.push(`Registered voters: ${state.voters.length}`);
  lines.push(`Total votes: ${state.totalVotes}`);

  const leaders = getLeaders(state);
  if (leaders.length === 0) {
    lines.push('No votes cast. No winner.');
  } else {
    const prefix = leaders.length === 1 ? 'WINNER: ' : 'TIE: ';
    const entries = leaders.map((c) => `${c.name} (${c.id}) `).join('');
    lines.push(`${prefix}${entries}`);
  }

  return lines.join('\n');
}

/** Exact output parity with ElectionResult.display() in the Java Console implementation. */
export function formatConsoleReport(state: ElectionState): string {
  const ranking = getRanking(state);
  if (ranking.length === 0) {
    return 'No candidates registered.';
  }

  const lines: string[] = [];
  lines.push('----- ELECTION RESULTS -----');
  ranking.forEach((c, index) => {
    lines.push(`${index + 1}. ${c.id} | ${c.name} | ${c.party} | Votes: ${c.voteCount}`);
  });

  const turnout = getTurnoutPercentage(state).toFixed(2);
  lines.push(`Registered voters: ${state.voters.length}`);
  lines.push(`Total votes cast : ${state.totalVotes}`);
  lines.push(`Turnout          : ${turnout}%`);

  const leaders = getLeaders(state);
  if (leaders.length === 0) {
    lines.push('No votes cast. No winner.');
  } else if (leaders.length === 1) {
    lines.push(`WINNER: ${leaders[0].name} (${leaders[0].party})`);
  } else {
    lines.push('TIE between:');
    for (const c of leaders) {
      lines.push(` - ${c.name} (${c.id})`);
    }
  }

  return lines.join('\n');
}
