/** @vitest-environment jsdom */
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoginForm } from './login-form';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('LoginForm', () => {
  it('paints a light page behind the sign-in card', () => {
    render(<LoginForm demoUsername="diego.domingues" demoPassword="Bix@2026" nextPath="/dashboard" />);
    expect(getComputedStyle(screen.getByRole('main')).backgroundColor).toBe('rgb(246, 246, 248)');
    expect(getComputedStyle(screen.getByRole('button', { name: 'Sign in' })).color).toBe('rgb(255, 255, 255)');
  });

  it('fills the demo account', async () => {
    const user = userEvent.setup();
    render(<LoginForm demoUsername="diego.domingues" demoPassword="Bix@2026" nextPath="/dashboard" />);

    await user.click(screen.getByRole('button', { name: /fill demo account/i }));

    expect(screen.getByLabelText('Username')).toHaveValue('diego.domingues');
    expect(screen.getByLabelText('Password')).toHaveValue('Bix@2026');
  });

  it('shows an error when the credentials are rejected', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: 'Invalid username or password.' }),
      }),
    );

    render(<LoginForm demoUsername="diego.domingues" demoPassword="Bix@2026" nextPath="/dashboard" />);
    await user.type(screen.getByLabelText('Username'), 'diego.domingues');
    await user.type(screen.getByLabelText('Password'), 'nope');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password.');
  });
});
