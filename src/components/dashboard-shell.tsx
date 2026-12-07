'use client';

import * as Dialog from '@radix-ui/react-dialog';
import * as Tooltip from '@radix-ui/react-tooltip';
import { useLayoutEffect, useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { applySidebarCollapsed, persistSidebarCollapsed, readSidebarCollapsed } from '@/lib/sidebar-state';
import { MenuIcon } from './icons';
import { SidebarPanel } from './sidebar';
import { ThemeRoot } from './theme-root';
import { ThemeToggle } from './theme-toggle';

const Frame = styled.div`
  min-height: 100vh;
  display: flex;
  background: var(--canvas);
`;

const DesktopSidebar = styled.aside`
  width: 252px;
  flex: none;
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--sidebar);
  border-right: 1px solid var(--sidebar-line);
  transition: width 240ms cubic-bezier(0.16, 1, 0.3, 1);

  html[data-sidebar='collapsed'] & { width: 76px; }

  @media (prefers-reduced-motion: reduce) { transition: none; }
  @media (max-width: 960px) { display: none; }
`;

const Main = styled.div`
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

const TopBar = styled.header`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  z-index: 20;

  @media (max-width: 960px) {
    position: sticky;
    top: 0;
    height: 60px;
    padding: 0 16px;
    justify-content: flex-start;
    background: var(--topbar);
    color: var(--canvas-text);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--topbar-line);
  }

  @media (min-width: 961px) {
    position: absolute;
    top: 36px;
    right: 24px;
  }
`;

const MobileCluster = styled.div`
  display: none;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;

  @media (max-width: 960px) { display: flex; }
`;

const MenuButton = styled.button`
  width: 42px;
  height: 42px;
  border-radius: 12px;
  border: 1px solid var(--line-strong);
  background: #fff;
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const TopTitle = styled.span`
  font-family: var(--serif);
  font-size: 20px;
`;

const Content = styled.div`
  padding: 40px 24px 56px;

  @media (max-width: 639px) {
    padding: 24px 12px 40px;
  }
`;

const Overlay = styled(Dialog.Overlay)`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  z-index: 40;
`;

const Drawer = styled(Dialog.Content)`
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: min(300px, 88vw);
  background: var(--sidebar);
  z-index: 41;
  display: flex;
  flex-direction: column;
  box-shadow: 16px 0 40px rgba(0, 0, 0, 0.2);
  outline: none;
  padding-bottom: env(safe-area-inset-bottom);
`;

const CloseRow = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: 12px 12px 0;
`;

const CloseButton = styled.button`
  height: 36px;
  padding: 0 12px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--sidebar-text);

  &:hover { background: var(--hover); }
`;

export function DashboardShell({ username, children }: { username: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useLayoutEffect(() => {
    const stored = readSidebarCollapsed();
    applySidebarCollapsed(stored);
    setCollapsed(stored);
  }, []);

  function toggleSidebar() {
    const next = !collapsed;
    persistSidebarCollapsed(next);
    setCollapsed(next);
  }

  return (
    <ThemeRoot>
      <Tooltip.Provider delayDuration={200}>
        <Frame>
          <a className="sr-only" href="#content">Skip to content</a>
          <DesktopSidebar id="desktop-sidebar">
            <SidebarPanel username={username} collapsed={collapsed} onToggle={toggleSidebar} />
          </DesktopSidebar>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Portal>
              <Overlay />
              <Drawer aria-describedby={undefined}>
                <CloseRow>
                  <Dialog.Close asChild>
                    <CloseButton type="button">Close</CloseButton>
                  </Dialog.Close>
                </CloseRow>
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <Dialog.Description className="sr-only">Dashboard navigation</Dialog.Description>
                <SidebarPanel username={username} onNavigate={() => setOpen(false)} />
              </Drawer>
            </Dialog.Portal>
          </Dialog.Root>
          <Main>
            <TopBar>
              <MobileCluster>
                <MenuButton type="button" aria-label="Open menu" onClick={() => setOpen(true)}>
                  <MenuIcon />
                </MenuButton>
                <TopTitle>BIX Ledger</TopTitle>
              </MobileCluster>
              <ThemeToggle />
            </TopBar>
            <Content id="content">{children}</Content>
          </Main>
        </Frame>
      </Tooltip.Provider>
    </ThemeRoot>
  );
}
