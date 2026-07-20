/**
 * Core data models for the Desk Pet application.
 *
 * These mirror the "Suggested Data Models" in the project brief:
 * Page Configuration, Content Section, Voting Candidate, Vote Record.
 */

/** Stable, non-editable identifiers. Routes and logic key off these,
 * never off the editable display name. */
export type PageId =
  | 'home'
  | 'vote'
  | 'referral'
  | 'offers'
  | 'tbd'
  | 'settings';

export type PageType = 'home' | 'vote' | 'pdf' | 'settings';

/** Page Configuration */
export interface PageConfig {
  id: PageId;
  /** Stable route — never changes even if menuLabel is edited. */
  route: string;
  menuLabel: string;
  defaultMenuLabel: string;
  visible: boolean;
  sortOrder: number;
  pageType: PageType;
}

/** Generic Content Section — used for the pieces of Home that admins can
 * hide/show/edit independently. */
export type ContentType = 'heading' | 'richtext' | 'image' | 'cta';

export interface ContentSection {
  id: string;
  pageId: PageId;
  contentType: ContentType;
  /** Text value, HTML value, or a data-URL/reference depending on contentType. */
  value: string;
  visible: boolean;
  updatedAt: string;
}

export interface HomeContent {
  heading: { text: string; visible: boolean; updatedAt: string };
  richText: { html: string; visible: boolean; updatedAt: string };
  featuredImage: {
    src: string | null;
    alt: string;
    visible: boolean;
    updatedAt: string;
  };
  voteCta: {
    /** Full sentence template; must contain the literal word "here" which
     * is rendered as a link to the Vote page. */
    text: string;
    linkPageId: PageId;
    visible: boolean;
    updatedAt: string;
  };
}

/** Voting Candidate */
export interface Candidate {
  id: string;
  /** e.g. "2026-07" — the month this candidate is running in. */
  votingPeriod: string;
  displayOrder: number;
  name: string;
  description: string;
  imageSrc: string | null;
  imageAlt: string;
  visible: boolean;
}

export interface VotePageContent {
  heading: string;
  introHtml: string;
  voteButtonText: string;
}

/** Vote Record */
export interface VoteRecord {
  id: string;
  candidateId: string;
  /** Candidate name exactly as it existed at time of vote — historical snapshot. */
  candidateNameSnapshot: string;
  voterName: string;
  voterLocation: string;
  /** ISO-8601 UTC instant. Display layer formats this in America/New_York. */
  submittedAt: string;
  /** "YYYY-MM" — the voting/candidate period this vote belongs to. */
  votingMonth: string;
  /** Prototype-only client identifier, standing in for a future server-side
   * duplicate-vote check (e.g. account or session based). */
  browserVoteId: string;
}

/** A PDF-backed page (Referral Program, Exciting Offers, TBD). */
export interface PdfPageData {
  pdfDataUrl: string | null;
  fileName: string | null;
  uploadedAt: string | null;
}

/** The full application configuration document, as persisted. */
export interface AppData {
  pages: Record<PageId, PageConfig>;
  home: HomeContent;
  votePage: VotePageContent;
  candidates: Candidate[];
  pdfPages: Record<'referral' | 'offers' | 'tbd', PdfPageData>;
  votes: VoteRecord[];
  /** Bumped whenever seed data shape changes, to support future migrations. */
  schemaVersion: number;
}

export interface ValidationErrors {
  [field: string]: string | undefined;
}
