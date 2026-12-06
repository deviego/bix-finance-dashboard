/** Keeps the post-login redirect on this origin. */
export function safeNextPath(value: string | null | undefined): string {
  if (!value) return '/dashboard';
  if (!value.startsWith('/')) return '/dashboard';
  if (value.startsWith('//') || value.startsWith('/\\')) return '/dashboard';
  if (value.includes('://') || value.includes('\\')) return '/dashboard';
  return value;
}
