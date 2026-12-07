'use client';

import * as Tooltip from '@radix-ui/react-tooltip';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactElement } from 'react';
import styled from 'styled-components';
import { displayName, initials } from '@/lib/display';
import { CollapseIcon, HomeIcon, LogoutIcon } from './icons';

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  flex: 1;
  min-height: 0;
  padding: 24px 18px 20px;
  color: var(--sidebar-text);

  html[data-sidebar='collapsed'] aside & {
    align-items: center;
    padding: 16px 10px 16px;
  }
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;

  html[data-sidebar='collapsed'] aside & {
    flex-direction: column;
    justify-content: center;
  }
`;

const CollapseButton = styled.button`
  width: 36px;
  height: 36px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--sidebar-text);

  svg { transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1); }
  html[data-sidebar='collapsed'] aside & svg { transform: scaleX(-1); }

  &:hover { background: var(--hover); }

  @media (prefers-reduced-motion: reduce) {
    svg { transition: none; }
  }
`;

const Brand = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  min-width: 0;
  padding: 0 8px;

  html[data-sidebar='collapsed'] aside & {
    padding: 0;
    justify-content: center;
  }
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
  min-width: 0;
  line-height: 1.15;

  html[data-sidebar='collapsed'] aside & {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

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

  html[data-sidebar='collapsed'] aside & {
    justify-content: center;
    gap: 0;
    padding: 0;
  }
`;

const Label = styled.span`
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;

  html[data-sidebar='collapsed'] aside & {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
`;

const Tip = styled(Tooltip.Content)`
  z-index: 70;
  background: #1c1c22;
  color: #fff;
  border-radius: 10px;
  padding: 6px 10px;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 10px 24px -12px rgba(0, 0, 0, 0.45);
`;

const Spacer = styled.div` flex: 1; `;

const Account = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;

  html[data-sidebar='collapsed'] aside & { align-items: center; }
`;

const UserBlock = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px;
  border-radius: 14px;
  background: var(--user-bg);
  border: 1px solid var(--user-line);

  html[data-sidebar='collapsed'] aside & {
    justify-content: center;
    width: 44px;
    padding: 4px;
    gap: 0;
  }
`;

const Identity = styled.div`
  min-width: 0;

  html[data-sidebar='collapsed'] aside & {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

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

  html[data-sidebar='collapsed'] aside & {
    justify-content: center;
    width: 44px;
    padding: 0;
    gap: 0;
  }
`;

function RailTip({ label, open, children }: { label: string; open: boolean; children: ReactElement }) {
  if (!open) return children;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tip side="right" sideOffset={10}>
          {label}
        </Tip>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function SidebarPanel({
  username,
  onNavigate,
  collapsed = false,
  onToggle,
}: {
  username: string;
  onNavigate?: () => void;
  collapsed?: boolean;
  onToggle?: () => void;
}) {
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
      <TopRow>
        <Brand>
          <Mark>B</Mark>
          <BrandText>
            <strong>BIX Ledger</strong>
            <span>Tecnologia</span>
          </BrandText>
        </Brand>
        {onToggle ? (
          <CollapseButton
            type="button"
            aria-expanded={!collapsed}
            aria-controls="desktop-sidebar"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={onToggle}
          >
            <CollapseIcon />
          </CollapseButton>
        ) : null}
      </TopRow>
      <Nav aria-label="Dashboard">
        <RailTip label="Home" open={collapsed}>
          <NavLink
            href="/dashboard"
            $active={home}
            aria-current={home ? 'page' : undefined}
            aria-label="Home"
            onClick={onNavigate}
          >
            <HomeIcon />
            <Label>Home</Label>
          </NavLink>
        </RailTip>
      </Nav>
      <Spacer />
      <Account>
        <RailTip label={name} open={collapsed}>
          <UserBlock>
            <Avatar aria-hidden="true">{initials(name)}</Avatar>
            <Identity>
              <strong>{name}</strong>
              <span>{username}</span>
            </Identity>
          </UserBlock>
        </RailTip>
        <RailTip label={busy ? 'Signing out' : 'Logout'} open={collapsed}>
          <LogoutButton type="button" aria-label={busy ? 'Signing out' : 'Logout'} onClick={logout} disabled={busy}>
            <LogoutIcon />
            <Label>{busy ? 'Signing out…' : 'Logout'}</Label>
          </LogoutButton>
        </RailTip>
      </Account>
    </Panel>
  );
}
