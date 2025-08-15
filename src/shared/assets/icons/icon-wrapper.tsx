import * as React from 'react';

export type IconProps = {
  autoSize?: boolean;
  color?: string;
  svgProps?: React.SVGProps<SVGSVGElement>;
  insideBorder?: string;
} & Omit<React.HTMLProps<HTMLSpanElement>, 'color' | 'size'>;

export const IconWrapper: React.FC<{ icon: React.ReactNode } & IconProps> = ({
  color: colorProp,
  icon,
  ...restProps
}) => {
  const color = colorProp ? colorProp : 'currentColor';

  return (
    <span
      aria-hidden="true"
      role="img"
      style={{
        color: color,
        display: 'inline-flex',
        fontSize: 'inherit'
      }}
      {...restProps}
    >
      {icon}
    </span>
  );
};
