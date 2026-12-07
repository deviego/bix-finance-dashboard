'use client';

import { useState, type FormEvent } from 'react';
import styled from 'styled-components';
import { Button, Field, FieldLabel, TextInput } from './ui';

const Screen = styled.main`
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(320px, 1.05fr) minmax(320px, 0.95fr);
  background: #f6f6f8;
  color: #111111;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const Brand = styled.section`
  color: #111111;
  padding: 40px 48px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 32px;
  background:
    radial-gradient(circle at 14% 12%, rgba(184, 176, 255, 0.55), transparent 34%),
    radial-gradient(circle at 86% 88%, rgba(139, 124, 246, 0.26), transparent 38%),
    #f6f6f8;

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
  background: linear-gradient(160deg, #b8b0ff 0%, #8b7cf6 100%);
  color: #fff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 8px 16px -8px rgba(124, 110, 242, 0.8);
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0;
  text-transform: none;
`;

const Title = styled.h1`
  margin-top: 18px;
  font-size: clamp(42px, 5vw, 68px);
  max-width: 11ch;
  color: #111111;
`;

const Lead = styled.p`
  margin-top: 16px;
  max-width: 42ch;
  font-size: 18px;
  color: rgba(17, 17, 17, 0.62);
`;

const Stats = styled.dl`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin: 0;

  div {
    padding-top: 12px;
    border-top: 1px solid rgba(17, 17, 17, 0.1);
  }

  dt { color: rgba(17, 17, 17, 0.55); font-size: 12px; letter-spacing: 0.04em; text-transform: uppercase; }
  dd { margin: 6px 0 0; font-weight: 600; font-size: 22px; }

  @media (max-width: 900px) { margin-bottom: 12px; }
  @media (max-width: 560px) { grid-template-columns: 1fr; }
`;

const Panel = styled.section`
  display: grid;
  place-items: center;
  padding: 32px 20px;
  background:
    radial-gradient(circle at 72% 16%, rgba(184, 176, 255, 0.38), transparent 46%),
    #f6f6f8;
`;

const Card = styled.form`
  width: min(440px, 100%);
  background: #fff;
  color: var(--ink);
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 22px;
  box-shadow: var(--shadow);
  padding: 16px;

  h2 { font-size: 28px; font-weight: 600; letter-spacing: -0.03em; }

  @media (min-width: 640px) {
    border-radius: 30px;
    padding: 30px;
    h2 { font-size: 32px; }
  }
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
  background: #f6f6f8;
  border: 1px dashed rgba(0, 0, 0, 0.12);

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
