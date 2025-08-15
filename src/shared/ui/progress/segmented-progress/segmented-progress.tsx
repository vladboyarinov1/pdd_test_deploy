import React from 'react';

import s from './segmented-progress.module.scss';

interface SegmentedProgressProps {
  leftNumber: number | string;
  rightNumber: number | string;
}

export const SegmentedProgress: React.FC<SegmentedProgressProps> = ({
  leftNumber,
  rightNumber
}) => {
  return (
    <div className={s.barContainer}>
      <div className={s.leftSection} style={{ flex: `${leftNumber} 0 0%` }}>
        <span className={s.number}>{leftNumber}</span>
      </div>
      <div className={s.rightSection} style={{ flex: `${rightNumber} 0 0%` }}>
        <span className={s.number}>{rightNumber}</span>
      </div>
    </div>
  );
};
