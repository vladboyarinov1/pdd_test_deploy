import { motion, AnimatePresence } from 'framer-motion';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Swiper as SwiperClass } from 'swiper';
import { Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import { completeOnboarding } from '@/features/onboarding/onboarding-slice';
import { useAppDispatch } from '@/hooks/hooks';
import { Button, Typography } from '@/shared/ui';

import { leftVariant, rightVariant, slides, topVariant } from './slider.config';
import s from './slider.module.scss';
import 'swiper/css';
import 'swiper/css/pagination';

const swiperStyles = `
  .swiper-pagination-bullet {
    width: 3px;
    height: 3px;
    background-color: var(--primary);
    border-radius: 50%;
    opacity: 1;
    transition: all 0.5s ease;
  }
  .swiper-pagination-bullet-active {
    width: 32px;
    height: 3px;
    background: var(--primary);
    border-radius: 4px;
    margin-top: 3px;
    transition: all 0.5s ease;
  }
  .swiper-pagination {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }
`;

export const Slider = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const swiperRef = useRef<SwiperClass | null>(null);
  const navigate = useNavigate();

  const dispatch = useAppDispatch();

  const isLastSlide = activeSlide === slides.length - 1;

  const handleContinue = () => {
    if (isLastSlide) {
      dispatch(completeOnboarding());
      navigate('/');
    } else {
      swiperRef.current?.slideNext();
    }
  };

  const handleSkip = () => {
    dispatch(completeOnboarding());
    navigate('/');
  };

  return (
    <div className={s.wrapper}>
      <style>{swiperStyles}</style>
      <div className={s.sliderContainer}>
        <Swiper
          className={s.test}
          style={{
            width: '100%',
            margin: 0,
            padding: 0
          }}
          speed={500}
          modules={[Pagination]}
          slidesPerView={1}
          spaceBetween={0}
          centeredSlides={false}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          onSlideChangeTransitionStart={(swiper) => {
            setActiveSlide(swiper.activeIndex);
          }}
          allowTouchMove={true}
          pagination={{ clickable: true }}
          autoHeight={true}
        >
          {slides.map((slide, index) => (
            <SwiperSlide key={index}>
              <div className={s.slideInner}>
                {index === 0 && slide.images && (
                  <div className={s.firstSlide}>
                    <motion.img
                      src={slide.images.top}
                      alt="Top"
                      variants={topVariant}
                      initial="hidden"
                      animate="visible"
                      className={s.imageTop}
                    />
                    <motion.img
                      src={slide.images.left}
                      alt="Left"
                      variants={leftVariant}
                      initial="hidden"
                      animate="visible"
                      className={s.imageLeft}
                    />
                    <motion.img
                      src={slide.images.right}
                      alt="Right"
                      variants={rightVariant}
                      initial="hidden"
                      animate="visible"
                      className={s.imageRight}
                    />
                  </div>
                )}{' '}
                {index === 1 && slide.images?.carParking && (
                  <motion.img
                    src={slide.images.carParking}
                    alt="Car Parking"
                    initial="hidden"
                    animate="visible"
                    className={s.carParking}
                  />
                )}{' '}
                {index === 2 && slide.images?.drivingCheckList && (
                  <motion.img
                    src={slide.images.drivingCheckList}
                    alt="Cone"
                    initial="hidden"
                    animate="visible"
                    className={s.drivingCheckList}
                  />
                )}{' '}
                {index === 3 && slide.images?.carYieldTurnSigns && (
                  <motion.img
                    src={slide.images.carYieldTurnSigns}
                    alt="Cone"
                    initial="hidden"
                    animate="visible"
                    className={s.carYieldTurnSigns}
                  />
                )}
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <div className={s.buttonsBlock}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
          >
            <Typography
              style={{
                textAlign: 'center',
                lineHeight: 1,
                width: '80%',
                margin: '0 auto'
              }}
              variant="title"
              component="h2"
            >
              {slides[activeSlide].content}
            </Typography>
          </motion.div>
        </AnimatePresence>

        <div className={s.buttonContainer}>
          <Button onClick={handleContinue}>Продолжить</Button>{' '}
          {!isLastSlide && (
            <Button
              className={s.buttonMiss}
              as="a"
              variant="link"
              onClick={handleSkip}
            >
              Пропустить
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
