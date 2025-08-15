import React from 'react';

import { Typography } from '@/shared/ui';

import s from './shape.module.scss';

type ShapeType = 'circle' | 'square' | 'triangle' | 'octagon';

interface ShapeProps {
  type: ShapeType;
  size: number;
  text?: string;
  color?: string;
  borderColor?: string;
}

export const Shape: React.FC<ShapeProps> = ({
  type,
  size,
  text = '',
  color = 'transparent',
  borderColor = 'var(--primary-main-bg)'
}) => {
  const borderWidth = 10;

  const scaledSize = size;

  let svgWidth = scaledSize;
  let svgHeight = scaledSize;
  let shapeElement: React.ReactNode = null;

  if (type === 'square') {
    const rotatedSize = scaledSize * Math.SQRT2;
    svgWidth = rotatedSize;
    svgHeight = rotatedSize;

    const offset = (rotatedSize - scaledSize) / 2;

    shapeElement = (
      <rect
        strokeLinejoin="round"
        x={borderWidth / 2}
        y={borderWidth / 2}
        width={scaledSize - borderWidth}
        height={scaledSize - borderWidth}
        fill={color}
        stroke={borderColor}
        strokeWidth={borderWidth}
        transform={`translate(${offset}, ${offset}) rotate(45, ${scaledSize / 2}, ${scaledSize / 2})`}
      />
    );
  } else {
    switch (type) {
      case 'circle':
        shapeElement = (
          <circle
            cx={scaledSize / 2}
            cy={scaledSize / 2}
            r={(scaledSize - borderWidth) / 2}
            fill={color}
            stroke={borderColor}
            strokeWidth={borderWidth}
          />
        );
        break;

      case 'triangle': {
        const trianglePoints = `
          ${scaledSize / 2},${borderWidth / 2}
          ${borderWidth / 2},${scaledSize - borderWidth / 2}
          ${scaledSize - borderWidth / 2},${scaledSize - borderWidth / 2}
        `;
        shapeElement = (
          <polygon
            strokeLinejoin="round"
            points={trianglePoints}
            fill={color}
            stroke={borderColor}
            strokeWidth={borderWidth}
          />
        );
        break;
      }

      case 'octagon': {
        const angles = [-112.5, -67.5, -22.5, 22.5, 67.5, 112.5, 157.5, 202.5];

        const center = scaledSize / 2;
        const r = center - borderWidth / 2;

        const corners = angles.map((angleDeg) => {
          const angleRad = (Math.PI / 180) * angleDeg;
          const x = center + r * Math.cos(angleRad);
          const y = center + r * Math.sin(angleRad);
          return [x, y] as [number, number];
        });

        const [x0, y0] = corners[0];
        const [x1, y1] = corners[1];
        const midX = (x0 + x1) / 2;
        const midY = (y0 + y1) / 2;

        const shapePoints = [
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
        ];

        const pathD =
          shapePoints
            .map((point, i) =>
              i === 0 ? `M${point[0]},${point[1]}` : `L${point[0]},${point[1]}`
            )
            .join(' ') + ' Z';

        shapeElement = (
          <path
            d={pathD}
            fill={color}
            stroke={borderColor}
            strokeWidth={borderWidth}
            strokeLinejoin="miter"
          />
        );
        break;
      }

      default:
        shapeElement = null;
    }
  }

  return (
    <svg
      width={svgWidth}
      height={svgHeight}
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      style={{ display: 'block' }}
    >
      {shapeElement}

      {text && (
        <foreignObject x="0" y="0" width={svgWidth} height={svgHeight}>
          <div
            // xmlns="http://www.w3.org/1999/xhtml"
            style={{
              width: '70%',
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
              padding: '1px',
              boxSizing: 'border-box',
              overflowWrap: 'break-word',
              wordWrap: 'break-word',
              margin: '0 auto'
            }}
          >
            <div className={s.subtitle}>
              <Typography>{text}</Typography>
            </div>
          </div>
        </foreignObject>
      )}
    </svg>
  );
};
