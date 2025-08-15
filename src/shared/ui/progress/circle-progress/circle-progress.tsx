import { CSSProperties, FC } from 'react';

import s from './circle-progress.module.scss';

interface CircleProgressBarProps {
  value: number;
  title: string;
  subtitle: string;
  color?: string;
  titleStyle?: CSSProperties;
}

export const CircleProgress: FC<CircleProgressBarProps> = ({
  value,
  title,
  subtitle,
  color = 'var(--primary-main-bg)',
  titleStyle
}) => {
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const safeValue = isNaN(value) ? 0 : value;
  const offset = circumference - (safeValue / 100) * circumference;

  return (
    <div className={s.wrapper}>
      <svg className={s.ringSvg} width={164} height={164} viewBox="0 0 164 164">
        <defs>
          <linearGradient
            id="progressGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#3BB865" />
            <stop offset="100%" stopColor="#F5E63F" />
          </linearGradient>
        </defs>
        <g transform="rotate(-90, 82, 82)">
          <circle
            stroke={color}
            className={s.ringBg}
            cx="82"
            cy="82"
            r={radius}
            strokeWidth="16"
          />
          <circle
            className={s.ringProgress}
            cx="82"
            cy="82"
            r={radius}
            strokeWidth="16"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            stroke="url(#progressGradient)"
          />
        </g>
        <foreignObject x="0" y="0" width="164" height="164">
          <div className={s.textContainer}>
            <div className={s.title} style={titleStyle}>
              {title}
            </div>
            <div className={s.subtitle}>{subtitle}</div>
          </div>
        </foreignObject>
      </svg>
    </div>
  );
};
