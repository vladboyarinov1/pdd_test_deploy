import {
  animate,
  motion,
  useAnimation,
  useMotionValue,
  useTransform
} from 'framer-motion';
import { useEffect, useState } from 'react';

import { useAppSelector } from '@/hooks/hooks';
import { Logo } from '@/shared/assets/icons/components/logo';

import s from './logo-anumation.module.scss';

export const LogoAnimation = () => {
  const theme = useAppSelector((state) => state.theme.value);
  const [isCircleFormed, setIsCircleFormed] = useState(false);
  const angle = useMotionValue(0);
  const gradientAngle = useMotionValue(0);
  const pulseControls = useAnimation();
  const WEDGE_SIZE = 30;

  useEffect(() => {
    const angleControls = animate(angle, 330, {
      duration: 2,
      ease: 'linear',
      onComplete: () => {
        setIsCircleFormed(true);
        pulseControls.start({
          scale: [1, 1.02, 1],
          transition: {
            duration: 2,
            ease: 'easeInOut',
            repeat: Infinity
          }
        });
      }
    });

    const gradientControls = animate(gradientAngle, 360, {
      duration: 9,
      ease: 'linear',
      repeat: Infinity
    });

    return () => {
      angleControls.stop();
      gradientControls.stop();
    };
  }, [angle, gradientAngle, pulseControls]);

  const maskGradient = useTransform(angle, (currentAngle) => {
    const wedgeEnd = currentAngle + WEDGE_SIZE;
    return `conic-gradient(
      #fff 0deg ${wedgeEnd}deg,
      transparent ${wedgeEnd}deg 360deg
    )`;
  });

  const rotatingGradient = useTransform(gradientAngle, (val) => {
    return `linear-gradient(${val}deg, #3bb865 40%, #f5e63f)`;
  });

  return (
    <div className={s.container}>
      <motion.div
        animate={pulseControls}
        className={s.gradientCircle}
        style={{
          boxShadow: isCircleFormed
            ? `inset 0 0 45px 15px ${theme === 'light' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(41, 48, 44, 0.9)'}`
            : `inset 0 0 20px 15px ${theme === 'light' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(41, 48, 44, 0.6)'}`,
          background: rotatingGradient,
          WebkitMaskImage: maskGradient,
          maskImage: maskGradient,
          opacity: theme === 'light' ? 1 : 0.3
        }}
      />
      <div className={s.iconWrapper}>
        <Logo color={theme === 'light' ? '#153826' : '#B7C6C2'} />
      </div>
    </div>
  );
};
