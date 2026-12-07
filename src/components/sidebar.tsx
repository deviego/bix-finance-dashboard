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
  color: ${({ $active }) => ($active ? 'var(--nav-active-text)' : 'var(--sidebar-text)')};
  background: ${({ $active }) => ($active ? 'var(--nav-active-bg)' : 'transparent')};
  box-shadow: ${({ $active }) => ($active ? 'inset 3px 0 0 var(--nav-active-bar)' : 'none')};
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  transition: background 160ms ease;

  &:hover { background: ${({ $active }) => ($active ? 'var(--nav-active-hover)' : 'var(--hover)')}; }
`;

const Spacer = styled.div` flex: 1; `;

const Account = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const UserBlock = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px;
  border-radius: 14px;
  background: var(--user-bg);
  border: 1px solid var(--user-line);
`;

const Identity = styled.div`
  min-width: 0;

  strong {
    display: block;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.25;
  }

  span {
    display: block;
    margin-top: 1px;
    color: var(--sidebar-muted);
    font-size: 12px;
    line-height: 1.3;
  }
`;

const Avatar = styled.span`
  display: flex;
  width: 36px;
  height: 36px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #4c3ec4;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.02em;
`;

const LogoutButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  height: 44px;
  padding: 0 10px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--sidebar-text);
  font-weight: 500;

  &:hover:not(:disabled) { background: var(--hover); }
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
      <Account>
        <UserBlock>
          <Avatar aria-hidden="true">{initials(name)}</Avatar>
          <Identity>
            <strong>{name}</strong>
            <span>{username}</span>
          </Identity>
        </UserBlock>
        <LogoutButton type="button" onClick={logout} disabled={busy}>
          <LogoutIcon />
          {busy ? 'Signing out…' : 'Logout'}
        </LogoutButton>
      </Account>
    </Panel>
  );
}
