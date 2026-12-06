export function displayName(username: string): string {
  if (username === 'diego.domingues') return 'Diego Domingues';
  const parts = username.split(/[.\s_-]+/).filter(Boolean);
  if (parts.length === 0) return 'Signed in';
  return parts.map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
}

export function initials(name: string): string {
  const letters = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase());
  return letters.join('') || 'B';
}
