'use client';

import styled from 'styled-components';

export const Button = styled.button<{ $variant?: 'primary' | 'ghost' }>`
  height: 44px;
  border-radius: 12px;
  border: 1px solid ${({ $variant }) => ($variant === 'ghost' ? 'var(--line-strong)' : 'transparent')};
  background: ${({ $variant }) => ($variant === 'ghost' ? 'transparent' : 'var(--teal)')};
  color: ${({ $variant }) => ($variant === 'ghost' ? 'var(--ink)' : '#f7fffd')};
  padding: 0 16px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background 160ms ease, transform 160ms ease, border-color 160ms ease;

  &:hover:not(:disabled) {
    background: ${({ $variant }) => ($variant === 'ghost' ? 'var(--paper-deep)' : 'var(--teal-deep)')};
  }

  &:active:not(:disabled) { transform: translateY(1px); }
  &:disabled { opacity: 0.55; }
`;

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
`;

export const FieldLabel = styled.span`
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted);
`;

export const TextInput = styled.input`
  height: 44px;
  width: 100%;
  border-radius: 12px;
  border: 1px solid var(--line-strong);
  background: var(--card);
  padding: 0 12px;
  color: var(--ink);
  color-scheme: light;

  &:hover { border-color: #c9bba4; }
  &:focus {
    outline: none;
    border-color: var(--teal);
    box-shadow: 0 0 0 3px rgba(14, 110, 104, 0.16);
  }
`;

export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`;
