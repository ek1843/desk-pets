/** Generates a friendly, on-brand SVG placeholder as a data URI, so the
 * seeded demo works with zero network dependency. Real deployments will
 * replace these with uploaded photos via Admin Mode. */
function svgDataUri(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function petSvg(bg: string, accent: string, variant: 'cat' | 'robot' | 'plant'): string {
  const common = `<rect width="640" height="480" rx="28" fill="${bg}"/>`;
  let creature = '';
  if (variant === 'cat') {
    creature = `
      <g transform="translate(320,260)">
        <ellipse cx="0" cy="70" rx="140" ry="100" fill="${accent}"/>
        <circle cx="0" cy="-40" r="110" fill="${accent}"/>
        <polygon points="-95,-95 -40,-140 -30,-70" fill="${accent}"/>
        <polygon points="95,-95 40,-140 30,-70" fill="${accent}"/>
        <polygon points="-95,-95 -55,-118 -55,-78" fill="#ffffff" opacity="0.5"/>
        <polygon points="95,-95 55,-118 55,-78" fill="#ffffff" opacity="0.5"/>
        <circle cx="-38" cy="-45" r="12" fill="#0e2447"/>
        <circle cx="38" cy="-45" r="12" fill="#0e2447"/>
        <path d="M -14 5 Q 0 18 14 5" stroke="#0e2447" stroke-width="6" fill="none" stroke-linecap="round"/>
        <ellipse cx="0" cy="-8" rx="8" ry="6" fill="#0e2447"/>
      </g>`;
  } else if (variant === 'robot') {
    creature = `
      <g transform="translate(320,250)">
        <rect x="-110" y="-90" width="220" height="180" rx="34" fill="${accent}"/>
        <circle cx="-48" cy="-10" r="22" fill="#ffffff"/>
        <circle cx="48" cy="-10" r="22" fill="#ffffff"/>
        <circle cx="-48" cy="-10" r="9" fill="#0e2447"/>
        <circle cx="48" cy="-10" r="9" fill="#0e2447"/>
        <rect x="-40" y="45" width="80" height="14" rx="7" fill="#ffffff"/>
        <rect x="-16" y="-150" width="32" height="50" rx="10" fill="${accent}"/>
        <circle cx="0" cy="-160" r="16" fill="#ffffff"/>
        <rect x="-150" y="-40" width="34" height="100" rx="16" fill="${accent}"/>
        <rect x="116" y="-40" width="34" height="100" rx="16" fill="${accent}"/>
      </g>`;
  } else {
    creature = `
      <g transform="translate(320,260)">
        <rect x="-70" y="40" width="140" height="90" rx="18" fill="${accent}"/>
        <path d="M0 40 C -10 -30 -70 -40 -90 -100 C -30 -90 -10 -50 0 20 C 10 -50 30 -90 90 -100 C 70 -40 10 -30 0 40 Z" fill="${accent}"/>
        <circle cx="-40" cy="-70" r="10" fill="#ffffff"/>
        <circle cx="30" cy="-95" r="8" fill="#ffffff"/>
        <circle cx="0" cy="-40" r="9" fill="#ffffff"/>
      </g>`;
  }
  return svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">${common}${creature}</svg>`,
  );
}

export const SEED_IMAGES = {
  home: petSvg('#dcebfb', '#1e4d8f', 'cat'),
  candidateCat: petSvg('#eaf1fc', '#2563b3', 'cat'),
  candidateRobot: petSvg('#eaf1fc', '#14315f', 'robot'),
  candidatePlant: petSvg('#eaf1fc', '#1c3f76', 'plant'),
};
