import type {
  AppData,
  Candidate,
  HomeContent,
  PageConfig,
  PageId,
  VotePageContent,
  VoteRecord,
} from '../types';
import type { DeepPartial, DeskPetRepository, VoteLogFilter } from './repository';
import { APP_DATA_KEY, BROWSER_ID_KEY } from './storageKeys';
import { buildSeedData } from './seedData';
import { generateId } from '../utils/ids';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function deepMergeUnknown(base: unknown, patch: unknown): unknown {
  if (!isPlainObject(base) || !isPlainObject(patch)) {
    return patch ?? base;
  }
  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(patch)) {
    const patchValue = patch[key];
    const baseValue = base[key];
    if (isPlainObject(patchValue) && isPlainObject(baseValue)) {
      result[key] = deepMergeUnknown(baseValue, patchValue);
    } else if (patchValue !== undefined) {
      result[key] = patchValue;
    }
  }
  return result;
}

function deepMerge<T>(base: T, patch: DeepPartial<T>): T {
  return deepMergeUnknown(base, patch) as T;
}

/**
 * Reads/writes a single JSON document in localStorage. This mimics a
 * document-store API surface on purpose: every public method returns a
 * Promise, and reads/writes go through `load`/`persist` exclusively, so a
 * future `HttpRepository` can implement the same `DeskPetRepository`
 * interface by swapping these two functions for `fetch` calls.
 */
export class LocalStorageRepository implements DeskPetRepository {
  private load(): AppData {
    const raw = window.localStorage.getItem(APP_DATA_KEY);
    if (!raw) {
      const seeded = buildSeedData();
      this.persist(seeded);
      return seeded;
    }
    try {
      return JSON.parse(raw) as AppData;
    } catch {
      const seeded = buildSeedData();
      this.persist(seeded);
      return seeded;
    }
  }

  private persist(data: AppData): void {
    window.localStorage.setItem(APP_DATA_KEY, JSON.stringify(data));
  }

  async getAppData(): Promise<AppData> {
    return this.load();
  }

  async updatePageConfig(pageId: PageId, updates: Partial<PageConfig>): Promise<void> {
    const data = this.load();
    // Guard: Home can never be hidden, regardless of what caller passes.
    const safeUpdates = pageId === 'home' ? { ...updates, visible: true } : updates;
    data.pages[pageId] = { ...data.pages[pageId], ...safeUpdates };
    this.persist(data);
  }

  async updatePageConfigs(
    updates: Partial<Record<PageId, Partial<PageConfig>>>,
  ): Promise<void> {
    const data = this.load();
    for (const [pageId, patch] of Object.entries(updates) as [
      PageId,
      Partial<PageConfig>,
    ][]) {
      const safePatch = pageId === 'home' ? { ...patch, visible: true } : patch;
      data.pages[pageId] = { ...data.pages[pageId], ...safePatch };
    }
    this.persist(data);
  }

  async updateHomeContent(updates: DeepPartial<HomeContent>): Promise<void> {
    const data = this.load();
    data.home = deepMerge(data.home, updates);
    this.persist(data);
  }

  async updateVotePageContent(updates: Partial<VotePageContent>): Promise<void> {
    const data = this.load();
    data.votePage = { ...data.votePage, ...updates };
    this.persist(data);
  }

  async listCandidates(votingPeriod?: string): Promise<Candidate[]> {
    const data = this.load();
    const filtered = votingPeriod
      ? data.candidates.filter((c) => c.votingPeriod === votingPeriod)
      : data.candidates;
    return [...filtered].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async upsertCandidate(candidate: Candidate): Promise<void> {
    const data = this.load();
    const idx = data.candidates.findIndex((c) => c.id === candidate.id);
    if (idx === -1) {
      data.candidates.push(candidate);
    } else {
      data.candidates[idx] = candidate;
    }
    this.persist(data);
  }

  async deleteCandidate(candidateId: string): Promise<void> {
    const data = this.load();
    data.candidates = data.candidates.filter((c) => c.id !== candidateId);
    this.persist(data);
  }

  async reorderCandidates(orderedIds: string[]): Promise<void> {
    const data = this.load();
    orderedIds.forEach((id, index) => {
      const candidate = data.candidates.find((c) => c.id === id);
      if (candidate) candidate.displayOrder = index + 1;
    });
    this.persist(data);
  }

  async updatePdfPage(
    pageId: 'referral' | 'offers' | 'tbd',
    pdfData: { pdfDataUrl: string | null; fileName: string | null; uploadedAt: string | null },
  ): Promise<void> {
    const data = this.load();
    data.pdfPages[pageId] = pdfData;
    this.persist(data);
  }

  getBrowserVoteId(): string {
    let id = window.localStorage.getItem(BROWSER_ID_KEY);
    if (!id) {
      id = generateId('browser');
      window.localStorage.setItem(BROWSER_ID_KEY, id);
    }
    return id;
  }

  async hasVotedThisMonth(votingMonth: string): Promise<boolean> {
    const data = this.load();
    const browserId = this.getBrowserVoteId();
    return data.votes.some(
      (v) => v.votingMonth === votingMonth && v.browserVoteId === browserId,
    );
  }

  async submitVote(vote: VoteRecord): Promise<void> {
    const data = this.load();
    data.votes.push(vote);
    this.persist(data);
  }

  async listVotes(filter: VoteLogFilter = {}): Promise<VoteRecord[]> {
    const data = this.load();
    let results = [...data.votes];

    if (filter.months && filter.months.length > 0) {
      const monthSet = new Set(filter.months);
      results = results.filter((v) => monthSet.has(v.votingMonth));
    }

    if (filter.searchText && filter.searchText.trim().length > 0) {
      const needle = filter.searchText.trim().toLowerCase();
      results = results.filter((v) =>
        [v.candidateNameSnapshot, v.voterName, v.voterLocation]
          .join(' ')
          .toLowerCase()
          .includes(needle),
      );
    }

    results.sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
    );
    return results;
  }

  async listVotingMonths(): Promise<string[]> {
    const data = this.load();
    const months = new Set(data.votes.map((v) => v.votingMonth));
    return [...months].sort((a, b) => (a < b ? 1 : -1));
  }

  async getResultsForMonth(votingMonth: string): Promise<Map<string, number>> {
    const data = this.load();
    const counts = new Map<string, number>();
    for (const vote of data.votes) {
      if (vote.votingMonth !== votingMonth) continue;
      counts.set(vote.candidateId, (counts.get(vote.candidateId) ?? 0) + 1);
    }
    return counts;
  }

  async resetToSeed(): Promise<void> {
    const seeded = buildSeedData();
    this.persist(seeded);
  }
}

export const repository: DeskPetRepository = new LocalStorageRepository();
