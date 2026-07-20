import type { AppData, PageConfig } from '../types';
import { PAGE_DEFINITIONS, ALL_PAGE_IDS } from './pageDefinitions';
import { SEED_IMAGES } from './placeholderArt';
import { currentVotingMonthKey, nowIso } from '../utils/dateTime';

export const SCHEMA_VERSION = 1;

function buildPageConfigs(): Record<string, PageConfig> {
  const configs: Partial<Record<string, PageConfig>> = {};
  for (const id of ALL_PAGE_IDS) {
    const def = PAGE_DEFINITIONS[id];
    configs[id] = {
      id: def.id,
      route: def.route,
      menuLabel: def.defaultMenuLabel,
      defaultMenuLabel: def.defaultMenuLabel,
      visible: id !== 'tbd' && id !== 'settings', // TBD hidden by default; Settings only shows in Admin Mode
      sortOrder: def.sortOrder,
      pageType: def.pageType,
    };
  }
  return configs as Record<string, PageConfig>;
}

export function buildSeedData(): AppData {
  const votingMonth = currentVotingMonthKey();
  const timestamp = nowIso();

  return {
    schemaVersion: SCHEMA_VERSION,
    pages: buildPageConfigs() as AppData['pages'],
    home: {
      heading: {
        text: 'Desk Pet of the Month',
        visible: true,
        updatedAt: timestamp,
      },
      richText: {
        html:
          '<p>Meet <b>Sir Reginald Pawsworth III</b>, our reigning Desk Pet of the Month! ' +
          'Reginald keeps morale high with strategic naps on the warmest keyboard and the occasional ' +
          'unsolicited opinion on your calendar invites.</p>' +
          '<p>Say hello next time you\u2019re near the third floor break room \u2014 treats are always welcome.</p>',
        visible: true,
        updatedAt: timestamp,
      },
      featuredImage: {
        src: SEED_IMAGES.home,
        alt: 'Illustration of Sir Reginald Pawsworth III, a blue-toned desk pet cat',
        visible: true,
        updatedAt: timestamp,
      },
      voteCta: {
        text: 'Vote for next month\u2019s desk pet here.',
        linkPageId: 'vote',
        visible: true,
        updatedAt: timestamp,
      },
    },
    votePage: {
      heading: 'Vote for next month\u2019s desk pet',
      introHtml:
        '<p>Cast your vote for next month\u2019s featured desk pet. Voting closes at the end of the month ' +
        'and results update in real time below.</p>',
      voteButtonText: 'Vote for this pet',
    },
    candidates: [
      {
        id: 'candidate_1',
        votingPeriod: votingMonth,
        displayOrder: 1,
        name: 'Sir Reginald Pawsworth III',
        description:
          'A distinguished tabby with a passion for warm keyboards, mid-meeting commentary, and box-based real estate.',
        imageSrc: SEED_IMAGES.candidateCat,
        imageAlt: 'Illustration of Sir Reginald Pawsworth III, a blue-toned desk pet cat',
        visible: true,
      },
      {
        id: 'candidate_2',
        votingPeriod: votingMonth,
        displayOrder: 2,
        name: 'Blip the Deskbot',
        description:
          'A cheerful desktop robot who tracks sprint velocity, refills the office snack tin, and beeps encouragingly during standups.',
        imageSrc: SEED_IMAGES.candidateRobot,
        imageAlt: 'Illustration of Blip, a small blue robot desk pet',
        visible: true,
      },
      {
        id: 'candidate_3',
        votingPeriod: votingMonth,
        displayOrder: 3,
        name: 'Bramble the Bonsai Sprite',
        description:
          'A tiny plant spirit who insists on natural light, gently judges your posture, and thrives on Friday afternoon watering rituals.',
        imageSrc: SEED_IMAGES.candidatePlant,
        imageAlt: 'Illustration of Bramble, a small blue plant-spirit desk pet',
        visible: true,
      },
    ],
    pdfPages: {
      referral: { pdfDataUrl: null, fileName: null, uploadedAt: null },
      offers: { pdfDataUrl: null, fileName: null, uploadedAt: null },
      tbd: { pdfDataUrl: null, fileName: null, uploadedAt: null },
    },
    votes: [],
  };
}
