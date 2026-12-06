'use client';

import * as Dialog from '@radix-ui/react-dialog';
import * as Tooltip from '@radix-ui/react-tooltip';
import { useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { MenuIcon } from './icons';
import { SidebarPanel } from './sidebar';

const Frame = styled.div`
  min-height: 100vh;
  display: flex;
  background: var(--paper);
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

  @media (max-width: 960px) { display: none; }
`;

const Main = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

const TopBar = styled.header`
  display: none;

  @media (max-width: 960px) {
    display: flex;
    align-items: center;
    gap: 12px;
    position: sticky;
    top: 0;
    z-index: 20;
    height: 60px;
    padding: 0 16px;
    background: rgba(244, 240, 231, 0.92);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--line);
  }
`;

const MenuButton = styled.button`
  width: 42px;
  height: 42px;
  border-radius: 12px;
  border: 1px solid var(--line-strong);
  background: var(--card);
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const TopTitle = styled.span`
  font-family: var(--serif);
  font-size: 20px;
`;

const Content = styled.div`
  padding: 28px 32px 48px;

  @media (max-width: 960px) {
    padding: 20px 16px 32px;
  }
`;

const Overlay = styled(Dialog.Overlay)`
  position: fixed;
  inset: 0;
  background: rgba(18, 32, 51, 0.46);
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

  &:hover { background: rgba(255, 255, 255, 0.08); }
`;

export function DashboardShell({ username, children }: { username: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <Tooltip.Provider delayDuration={200}>
      <Frame>
        <a className="sr-only" href="#content">Skip to content</a>
        <DesktopSidebar>
          <SidebarPanel username={username} />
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
            <MenuButton type="button" aria-label="Open menu" onClick={() => setOpen(true)}>
              <MenuIcon />
            </MenuButton>
            <TopTitle>BIX Ledger</TopTitle>
          </TopBar>
          <Content id="content">{children}</Content>
        </Main>
      </Frame>
    </Tooltip.Provider>
  );
}
