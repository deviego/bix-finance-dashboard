export const INDUSTRY_COLORS = [
  '#0e6e68',
  '#1f4e89',
  '#c2513a',
  '#3e7a4f',
  '#b5812f',
  '#6d4c86',
  '#2f738a',
  '#8d4e32',
  '#4d6a4a',
  '#a33d55',
];

export function industryColor(industry: string, industries: string[]): string {
  const index = industries.indexOf(industry);
  return INDUSTRY_COLORS[(index < 0 ? 0 : index) % INDUSTRY_COLORS.length];
}
