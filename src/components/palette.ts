export const INDUSTRY_COLORS = [
  '#7c6ef2',
  '#228e52',
  '#e11d48',
  '#0f766e',
  '#d97706',
  '#2563eb',
  '#db2777',
  '#4f46e5',
  '#65a30d',
  '#b45309',
];

export function industryColor(industry: string, industries: string[]): string {
  const index = industries.indexOf(industry);
  return INDUSTRY_COLORS[(index < 0 ? 0 : index) % INDUSTRY_COLORS.length];
}
