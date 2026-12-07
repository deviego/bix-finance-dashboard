'use client';

import styled from 'styled-components';

export const Button = styled.button<{ $variant?: 'primary' | 'ghost' }>`
  height: 44px;
  border-radius: 12px;
  border: 1px solid ${({ $variant }) => ($variant === 'ghost' ? 'var(--line)' : 'transparent')};
  background: ${({ $variant }) =>
    $variant === 'ghost'
      ? '#fff'
      : 'linear-gradient(180deg, #b3a9ff 0%, #7c6ef2 100%)'};
  color: ${({ $variant }) => ($variant === 'ghost' ? 'var(--ink)' : '#fff')};
  padding: 0 16px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: ${({ $variant }) =>
    $variant === 'ghost'
      ? 'inset 0 1px 0 #fff, 0 1px 2px rgba(17, 17, 26, 0.05)'
      : 'inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 8px 16px -8px rgba(124, 110, 242, 0.75)'};
  transition: transform 160ms ease, box-shadow 160ms ease, background 160ms ease;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
  }

  &:active:not(:disabled) { transform: translateY(0); }
  &:disabled { opacity: 0.55; }

  @media (min-width: 640px) { border-radius: 15px; }
  @media (hover: none) {
    &:hover:not(:disabled) { transform: none; }
  }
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
  background: #fff;
  padding: 0 12px;
  color: var(--ink);
  color-scheme: light;

  &:hover { border-color: #9a92e2; }
  &:focus {
    outline: none;
    border-color: #9a92e2;
    box-shadow: 0 0 0 3px rgba(194, 188, 250, 0.45);
  }

  @media (min-width: 640px) { border-radius: 15px; }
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
