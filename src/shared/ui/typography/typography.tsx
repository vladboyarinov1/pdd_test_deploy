import classnames from 'classnames';
import React from 'react';
import type { JSX } from 'react';

import s from './typography.module.scss';

type Variant =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'caption'
  | 'title'
  | 'subtitle'
  | 'rich';

interface TypographyProps {
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  style?: React.CSSProperties;
  component?: React.ElementType;
  around?: boolean;
}

const defaultComponents: Record<Variant, keyof JSX.IntrinsicElements> = {
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  body: 'p',
  caption: 'span',
  title: 'h3',
  subtitle: 'h4',
  rich: 'span'
};

export const Typography: React.FC<TypographyProps> = (props) => {
  const {
    variant = 'caption',
    component,
    className,
    style,
    children,
    around,
    ...rest
  } = props;

  const Tag = component || defaultComponents[variant];

  const classes = classnames(
    s.typography,
    s[`${variant}`],
    {
      [s.around]: around
    },
    className
  );

  return (
    <Tag className={classes} style={style} {...rest}>
      <span className={s.aroundText}>{children}</span>
    </Tag>
  );
};
