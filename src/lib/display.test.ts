import { describe, expect, it } from 'vitest';
import { displayName, initials } from './display';

describe('displayName', () => {
  it('names the demo user and title-cases other usernames', () => {
    expect(displayName('diego.domingues')).toBe('Diego Domingues');
    expect(displayName('ada.lovelace')).toBe('Ada Lovelace');
    expect(initials('Diego Domingues')).toBe('DD');
  });
});
