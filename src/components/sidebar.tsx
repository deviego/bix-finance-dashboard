'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import styled from 'styled-components';
import { displayName, initials } from '@/lib/display';
import { HomeIcon, LogoutIcon } from './icons';

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  flex: 1;
  min-height: 0;
  padding: 24px 18px 20px;
  color: var(--sidebar-text);
`;

const Brand = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 0 8px;
`;

const Mark = styled.span`
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: linear-gradient(160deg, #b8b0ff 0%, #8b7cf6 100%);
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 8px 16px -8px rgba(124, 110, 242, 0.8);
`;

const BrandText = styled.div`
  display: flex;
  flex-direction: column;
  line-height: 1.15;

  strong {
    font-size: 16px;
    font-weight: 600;
  }

  span {
    color: var(--sidebar-muted);
    font-size: 12px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
`;

const Nav = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const NavLink = styled(Link)<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 12px;
  color: ${({ $active }) => ($active ? '#2e2770' : 'var(--sidebar-text)')};
  background: ${({ $active }) => ($active ? 'var(--teal-soft)' : 'transparent')};
  box-shadow: ${({ $active }) => ($active ? 'inset 3px 0 0 var(--teal)' : 'none')};
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  transition: background 160ms ease;

  &:hover { background: ${({ $active }) => ($active ? '#e4dffc' : 'rgba(17, 17, 17, 0.04)')}; }
`;

const Spacer = styled.div` flex: 1; `;

const UserBlock = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px;
  border-radius: 14px;
  background: var(--paper);
  border: 1px solid var(--line);

  strong, span { display: block; }
  strong { font-size: 14px; }
  span { color: var(--sidebar-muted); font-size: 12px; }
`;

const Avatar = styled.span`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: linear-gradient(160deg, #b8b0ff 0%, #8b7cf6 100%);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  flex: none;
`;

const LogoutButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--sidebar-text);

  &:hover:not(:disabled) { background: rgba(17, 17, 17, 0.04); }
  &:disabled { opacity: 0.6; }
`;

export function SidebarPanel({ username, onNavigate }: { username: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  const name = displayName(username);
  const home = pathname === '/dashboard';

  async function logout() {
    setBusy(true);
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) {
        setBusy(false);
        return;
      }
      window.location.href = '/login';
    } catch {
      setBusy(false);
    }
  }

  return (
    <Panel>
      <Brand>
        <Mark>B</Mark>
        <BrandText>
          <strong>BIX Ledger</strong>
          <span>Tecnologia</span>
        </BrandText>
      </Brand>
      <Nav aria-label="Dashboard">
        <NavLink href="/dashboard" $active={home} aria-current={home ? 'page' : undefined} onClick={onNavigate}>
          <HomeIcon />
          Home
        </NavLink>
      </Nav>
      <Spacer />
      <UserBlock>
        <Avatar aria-hidden="true">{initials(name)}</Avatar>
        <div>
          <strong>{name}</strong>
          <span>{username}</span>
        </div>
      </UserBlock>
      <LogoutButton type="button" onClick={logout} disabled={busy}>
        <LogoutIcon />
        {busy ? 'Signing out…' : 'Logout'}
      </LogoutButton>
    </Panel>
  );
}
