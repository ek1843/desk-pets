import type { PageConfig, PageId } from '../types';

/**
 * Stable route + type definitions, keyed by the internal PageId.
 * Admins may rename `menuLabel` in Settings, but `route`, `id`, and
 * `pageType` never change — this is what keeps links/bookmarks stable
 * even after a rename.
 */
export const PAGE_DEFINITIONS: Record<
  PageId,
  Pick<PageConfig, 'id' | 'route' | 'defaultMenuLabel' | 'pageType' | 'sortOrder'>
> = {
  home: {
    id: 'home',
    route: '/',
    defaultMenuLabel: 'Home',
    pageType: 'home',
    sortOrder: 0,
  },
  vote: {
    id: 'vote',
    route: '/vote',
    defaultMenuLabel: 'Vote',
    pageType: 'vote',
    sortOrder: 1,
  },
  referral: {
    id: 'referral',
    route: '/referral-program',
    defaultMenuLabel: 'Referral Program',
    pageType: 'pdf',
    sortOrder: 2,
  },
  offers: {
    id: 'offers',
    route: '/exciting-offers',
    defaultMenuLabel: 'Exciting Offers',
    pageType: 'pdf',
    sortOrder: 3,
  },
  tbd: {
    id: 'tbd',
    route: '/tbd',
    defaultMenuLabel: 'TBD',
    pageType: 'pdf',
    sortOrder: 4,
  },
  settings: {
    id: 'settings',
    route: '/settings',
    defaultMenuLabel: 'Settings',
    pageType: 'settings',
    sortOrder: 5,
  },
};

export const ALL_PAGE_IDS: PageId[] = [
  'home',
  'vote',
  'referral',
  'offers',
  'tbd',
  'settings',
];
