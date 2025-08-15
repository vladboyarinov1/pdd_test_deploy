import React, { SVGProps } from 'react';

interface ArrowProps extends SVGProps<SVGSVGElement> {
  color?: string;
}

export const Arrow: React.FC<ArrowProps> = ({ color, ...props }) => (
  <svg
    width="7"
    height="13"
    viewBox="0 0 6.44897 10.4855"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <defs />
    <path
      id="Vector"
      d="M4.74 10.19L0.14 5.59C-0.05 5.4 -0.05 5.08 0.14 4.88L4.74 0.29C5.13 -0.1 5.76 -0.1 6.15 0.29C6.54 0.68 6.54 1.31 6.15 1.7L2.97 4.88C2.77 5.08 2.77 5.4 2.97 5.59L6.15 8.77C6.54 9.16 6.54 9.8 6.15 10.19C5.76 10.58 5.13 10.58 4.74 10.19Z"
      fill={color || 'currentColor'}
      fillOpacity="1"
      fillRule="nonzero"
    />
  </svg>
);
