import * as Progress from '@radix-ui/react-progress';
import { FC } from 'react';

import { Typography } from '@/shared/ui';

import s from './line-progress.module.scss';

interface ProgressBarProps {
  value?: number;
  completedText?: string;
  totalText?: string;
  height?: number | string;
  background?: string;
  hideLabels?: boolean;
  currentTime?: number;
  showCenterTime?: boolean;
}

export const LineProgress: FC<ProgressBarProps> = ({
  value = 0,
  completedText = '0',
  totalText = '0',
  height = '12px',
  background = 'var(--primary-main-bg)',
  hideLabels = false,
  currentTime = 0,
  showCenterTime = false
}) => {
  const safeValue = Math.min(Math.max(value, 0), 100);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={s.progressContainer}>
      {!hideLabels && (
        <div className={s.labels}>
          <Typography variant="caption">{completedText}</Typography>{' '}
          <Typography variant="caption">{totalText}</Typography>
        </div>
      )}
      <div style={{ position: 'relative' }}>
        <Progress.Root
          className={s.Root}
          style={{ height: height, backgroundColor: background }}
          value={safeValue}
        >
          <Progress.Indicator
            className={s.Indicator}
            style={{
              width: `${safeValue}%`,
              transition: 'width 300ms cubic-bezier(0.65, 0, 0.35, 1)'
            }}
          />
        </Progress.Root>
        {showCenterTime && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: 'var(--caption)',
              fontSize: '12px'
            }}
          >
            {formatTime(currentTime)}
          </div>
        )}
      </div>
    </div>
  );
};
