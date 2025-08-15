import { FC, ReactNode, KeyboardEvent } from 'react';

import s from './card.module.scss';

type CardProps = {
  children: ReactNode;
  className?: string;
  padding?: string;
  margin?: string;
  onClick?: () => void;
};

export const Card: FC<CardProps> = ({
  children,
  className = '',
  padding,
  margin,
  onClick
}) => {
  const isInteractive = typeof onClick === 'function';

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!isInteractive) return;

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.();
    }
  };

  return (
    <div
      className={`${s.card} ${className}`}
      style={{ padding, margin }}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
    >
      {children}
    </div>
  );
};
