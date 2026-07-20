import type {
  AppData,
  Candidate,
  HomeContent,
  PageConfig,
  PageId,
  VotePageContent,
  VoteRecord,
} from '../types';

export interface VoteLogFilter {
  months?: string[];
  searchText?: string;
}

/**
 * Everything the UI needs from persistence, expressed as an interface.
 *
 * `LocalStorageRepository` is the only implementation today. Swapping in a
 * real backend later means writing a second implementation of this same
 * interface (e.g. `HttpRepository`) and changing one constructor call in
 * `DataContext` — no component code should need to change.
 *
 * All methods are async even though the current implementation is
 * synchronous, so call sites already handle the latency/error shape a real
 * network call would have.
 */
export interface DeskPetRepository {
  getAppData(): Promise<AppData>;

  updatePageConfig(pageId: PageId, updates: Partial<PageConfig>): Promise<void>;
  updatePageConfigs(updates: Partial<Record<PageId, Partial<PageConfig>>>): Promise<void>;

  updateHomeContent(updates: DeepPartial<HomeContent>): Promise<void>;
  updateVotePageContent(updates: Partial<VotePageContent>): Promise<void>;

  listCandidates(votingPeriod?: string): Promise<Candidate[]>;
  upsertCandidate(candidate: Candidate): Promise<void>;
  deleteCandidate(candidateId: string): Promise<void>;
  reorderCandidates(orderedIds: string[]): Promise<void>;

  updatePdfPage(
    pageId: 'referral' | 'offers' | 'tbd',
    data: { pdfDataUrl: string | null; fileName: string | null; uploadedAt: string | null },
  ): Promise<void>;

  getBrowserVoteId(): string;
  hasVotedThisMonth(votingMonth: string): Promise<boolean>;
  submitVote(vote: VoteRecord): Promise<void>;
  listVotes(filter?: VoteLogFilter): Promise<VoteRecord[]>;
  listVotingMonths(): Promise<string[]>;
  getResultsForMonth(votingMonth: string): Promise<Map<string, number>>;

  resetToSeed(): Promise<void>;
}

// Minimal DeepPartial helper (kept local — no need for a dependency).
export type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T;
