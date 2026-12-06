'use client';

import { useState, type FormEvent } from 'react';
import styled from 'styled-components';
import { Button, Field, FieldLabel, TextInput } from './ui';

const Screen = styled.main`
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(320px, 1.05fr) minmax(320px, 0.95fr);

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const Brand = styled.section`
  color: #f4f0e7;
  padding: 40px 48px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 32px;
  background:
    radial-gradient(circle at 12% 16%, rgba(232, 196, 140, 0.2), transparent 28%),
    radial-gradient(circle at 88% 84%, rgba(125, 206, 198, 0.18), transparent 32%),
    #122033;

  @media (max-width: 900px) { padding: 28px 20px 8px; }
`;

const BrandTop = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-size: 13px;
`;

const Mark = styled.span`
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: #1d334c;
  font-family: var(--serif);
  font-size: 22px;
  letter-spacing: 0;
  text-transform: none;
`;

const Title = styled.h1`
  margin-top: 18px;
  font-size: clamp(42px, 5vw, 68px);
  max-width: 11ch;
  color: #f7f4ee;
`;

const Lead = styled.p`
  margin-top: 16px;
  max-width: 42ch;
  font-size: 18px;
  color: #d9e0e8;
`;

const Stats = styled.dl`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin: 0;

  div {
    padding-top: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.14);
  }

  dt { color: #a9b4c2; font-size: 12px; letter-spacing: 0.04em; text-transform: uppercase; }
  dd { margin: 6px 0 0; font-family: var(--serif); font-size: 22px; }

  @media (max-width: 900px) { margin-bottom: 12px; }
  @media (max-width: 560px) { grid-template-columns: 1fr; }
`;

const Panel = styled.section`
  display: grid;
  place-items: center;
  padding: 32px 20px;
`;

const Card = styled.form`
  width: min(440px, 100%);
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 24px;
  box-shadow: var(--shadow);
  padding: 28px;

  h2 { font-size: 36px; }
`;

const Intro = styled.p`
  margin: 8px 0 20px;
  color: var(--muted);
`;

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const ErrorText = styled.p`
  margin: 0;
  color: var(--expense);
  font-size: 14px;
`;

const Demo = styled.aside`
  margin-top: 18px;
  padding: 14px;
  border-radius: 16px;
  background: var(--paper);
  border: 1px dashed var(--line-strong);

  p { color: var(--muted); font-size: 13px; margin-bottom: 10px; }
`;

const Creds = styled.div`
  display: grid;
  gap: 6px;
  margin-bottom: 12px;

  div { display: flex; justify-content: space-between; gap: 12px; font-size: 14px; }
  span { color: var(--muted); }
  code { font-family: var(--mono); font-size: 13px; }
`;

const Foot = styled.p`
  margin-top: 14px;
  color: var(--muted);
  font-size: 13px;
`;

export function LoginForm({
  demoUsername,
  demoPassword,
  nextPath,
}: {
  demoUsername: string;
  demoPassword: string;
  nextPath: string;
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        const message =
          body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
            ? body.error
            : 'Sign-in failed. Try again.';
        setError(message);
        setSubmitting(false);
        return;
      }
      window.location.assign(nextPath);
    } catch {
      setError('Could not reach the server. Try again.');
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <Brand>
        <div>
          <BrandTop>
            <Mark>B</Mark>
            BIX Tecnologia
          </BrandTop>
          <Title>The ledger, without the noise.</Title>
          <Lead>
            Review income, expenses, pending transactions and the running balance. Filters redraw every card,
            chart and row together.
          </Lead>
        </div>
        <Stats>
          <div>
            <dt>Transactions</dt>
            <dd>50,000</dd>
          </div>
          <div>
            <dt>Window</dt>
            <dd>2021–2023</dd>
          </div>
          <div>
            <dt>Industries</dt>
            <dd>10</dd>
          </div>
        </Stats>
      </Brand>
      <Panel>
        <Card onSubmit={onSubmit}>
          <h2>Sign in</h2>
          <Intro>Use the demo account to open the dashboard.</Intro>
          <Stack>
            <Field>
              <FieldLabel>Username</FieldLabel>
              <TextInput
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
                aria-invalid={error ? true : undefined}
              />
            </Field>
            <Field>
              <FieldLabel>Password</FieldLabel>
              <TextInput
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                aria-invalid={error ? true : undefined}
              />
            </Field>
            {error ? <ErrorText role="alert">{error}</ErrorText> : null}
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </Stack>
          <Demo>
            <p>Demo account for this challenge</p>
            <Creds>
              <div>
                <span>Username</span>
                <code>{demoUsername}</code>
              </div>
              <div>
                <span>Password</span>
                <code>{demoPassword}</code>
              </div>
            </Creds>
            <Button
              type="button"
              $variant="ghost"
              onClick={() => {
                setUsername(demoUsername);
                setPassword(demoPassword);
                setError('');
              }}
            >
              Fill demo account
            </Button>
          </Demo>
          <Foot>The session cookie lasts 7 days and stays httpOnly.</Foot>
        </Card>
      </Panel>
    </Screen>
  );
}
