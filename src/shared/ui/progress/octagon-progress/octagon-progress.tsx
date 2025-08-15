import { FC, useMemo } from 'react';

import s from './octagon-progress.module.scss';

interface OctagonProgressBarProps {
  value: number;
  title: string;
  subtitle: string;
}

export const OctagonProgress: FC<OctagonProgressBarProps> = ({
  value,
  title,
  subtitle
}) => {
  const SIZE = 164;
  const CENTER = 82;
  const STROKE_WIDTH = 16;
  const r = 72;
  const angles = [-112.5, -67.5, -22.5, 22.5, 67.5, 112.5, 157.5, 202.5];

  const corners = angles.map((angleDeg) => {
    const angleRad = (Math.PI / 180) * angleDeg;
    const x = CENTER + r * Math.cos(angleRad);
    const y = CENTER + r * Math.sin(angleRad);
    return [x, y] as [number, number];
  });

  const [x0, y0] = corners[0];
  const [x1, y1] = corners[1];
  const midX = (x0 + x1) / 2;
  const midY = (y0 + y1) / 2;
  const shapePoints = useMemo(
    () => [
      [midX, midY],
      corners[1],
      corners[2],
      corners[3],
      corners[4],
      corners[5],
      corners[6],
      corners[7],
      corners[0],
      [midX, midY]
    ],
    [midX, midY, corners]
  );

  const perimeter = useMemo(() => {
    let length = 0;
    for (let i = 0; i < shapePoints.length - 1; i++) {
      const [xA, yA] = shapePoints[i];
      const [xB, yB] = shapePoints[i + 1];
      length += Math.hypot(xB - xA, yB - yA);
    }
    return length;
  }, [shapePoints]);

  const safeValue = isNaN(value) ? 0 : value;
  const offset = perimeter - (safeValue / 100) * perimeter;

  const pathD = useMemo(() => {
    return (
      shapePoints
        .map((point, i) =>
          i === 0 ? `M${point[0]},${point[1]}` : `L${point[0]},${point[1]}`
        )
        .join(' ') + ' Z'
    );
  }, [shapePoints]);

  return (
    <div className={s.wrapper}>
      <svg
        className={s.octagonSvg}
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
      >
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
        <path
          className={s.octagonBg}
          d={pathD}
          fill="none"
          stroke="#e9f0ee"
          strokeWidth={STROKE_WIDTH}
          strokeLinejoin="miter"
        />
        {safeValue > 0 && (
          <path
            className={s.octagonProgress}
            d={pathD}
            fill="none"
            stroke="url(#progressGradient)"
            strokeWidth={STROKE_WIDTH}
            strokeDasharray={perimeter}
            strokeDashoffset={offset}
            strokeLinecap="round"
            strokeLinejoin="miter"
          />
        )}
        <foreignObject x="0" y="0" width={SIZE} height={SIZE}>
          <div className={s.textContainer}>
            <div className={s.title}>{title}</div>
            <div className={s.subtitle}>{subtitle}</div>
          </div>
        </foreignObject>
      </svg>
    </div>
  );
};
