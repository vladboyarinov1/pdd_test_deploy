import { clsx } from 'clsx';
import {
  ComponentPropsWithoutRef,
  ElementType,
  ForwardedRef,
  forwardRef,
  ReactElement
} from 'react';

import PlayIcon from '@/shared/assets/icons/play.svg';
import StopIcon from '@/shared/assets/icons/stop.svg';

import s from './button.module.scss';

type InferType<T> = T extends ElementType<infer U> ? U : never;

export type ButtonProps<T extends ElementType = 'button'> = {
  as?: T;
  variant?: 'primary' | 'secondary' | 'outline' | 'link' | 'video';
  fullWidth?: boolean;
  className?: string;
  isDisabled?: boolean;
  isPlaying?: boolean;
  onClick?: () => void;
} & ComponentPropsWithoutRef<T>;

export const Button = forwardRef(
  <T extends ElementType = 'button'>(
    props: ButtonProps<T>,
    ref: ForwardedRef<InferType<T>>
  ): ReactElement<T> => {
    const {
      as: Component = 'button',
      variant = 'primary',
      className,
      isDisabled,
      isPlaying,
      children,
      onClick,
      ...rest
    } = props;

    const buttonClass = clsx(
      s.button,
      s[variant],
      isDisabled && s.disabled,
      className
    );

    if (Component === 'a' && isDisabled) {
      (rest as ComponentPropsWithoutRef<'a'>).href = '#';
    }

    return (
      <Component
        onClick={onClick}
        className={buttonClass}
        ref={ref}
        disabled={Component === 'button' ? isDisabled : undefined}
        aria-disabled={Component === 'a' ? isDisabled : undefined}
        {...rest}
      >
        {variant === 'video' ? (
          <span className={s.icon}>
            {isPlaying ? <StopIcon /> : <PlayIcon />}
          </span>
        ) : (
          children
        )}
      </Component>
    );
  }
);
Button.displayName = 'Button';
