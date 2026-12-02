import type { SVGProps } from 'react';

const paths = {
  account: ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', 'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z'],
  dashboard: ['M3 3h7v9H3z', 'M14 3h7v5h-7z', 'M14 12h7v9h-7z', 'M3 16h7v5H3z'],
  trendDown: ['M3 3v18h18', 'm7 7 4 4 4-4 6 7', 'M16 17h5v-5'],
  trendFlat: ['M3 3v18h18', 'M6 12h14', 'm16 8 4 4-4 4'],
  trend: ['M3 3v18h18', 'm7 15 4-4 4 4 6-7', 'M16 8h5v5'],
  sprout: ['M7 20h10', 'M12 20v-9', 'M12 14c-1-5-4-7-9-7 0 5 3 8 9 8', 'M12 12c0-5 3-8 9-8 0 5-3 8-9 8'],
  database: ['M4 6v12a8 3 0 0 0 16 0V6', 'M4 12a8 3 0 0 0 16 0', 'M4 6a8 3 0 1 0 16 0A8 3 0 1 0 4 6'],
  arrow: ['M4 12h15', 'm12 5 7 7-7 7'],
  down: ['M12 5v14', 'm6 13 6 6 6-6'],
  chevron: ['m9 18 6-6-6-6'],
  field: ['M4 8 12 4l8 4-8 4-8-4Z', 'm4 12 8 4 8-4', 'm4 16 8 4 8-4'],
  shield: ['M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Z', 'm9 12 2 2 4-4'],
  search: ['M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z', 'm16 16 5 5'],
  info: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z', 'M12 11v5', 'M12 7h.01'],
  pin: ['M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z', 'M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z'],
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg
      {...props}
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name].map((path) => <path key={path} d={path} />)}
    </svg>
  );
}

