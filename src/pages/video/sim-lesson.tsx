import { FC, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { Card, Typography } from '@/shared/ui';
import { VideoPlayer } from '@/video-player/video-player';

import s from './video.module.scss';

const SIM_URL = 'https://pdd-base-course.hb.ru-msk.vkcloud-storage.ru/sim.mp4';
const SIM_STORAGE_KEY = 'sim_lesson_time';

export const SimLesson: FC = () => {
  const navigate = useNavigate();

  const handleEnded = useCallback(() => {
    try {
      localStorage.setItem('sim_lesson_complete', 'true');
    } catch { /* empty */ }
    navigate('/courses');
  }, [navigate]);

  const handleDuration = useCallback((seconds: number) => {
    try {
      localStorage.setItem('sim_lesson_duration', String(Math.floor(seconds)));
    } catch {}
  }, []);

  const isTelegram = useMemo(() => !!window.Telegram?.WebApp, []);

  if (!isTelegram) {
    navigate('/courses');
    return null;
  }

  return (
    <div className={s.wrapper}>
      <Card padding="24px 16px">
        <div>
          <VideoPlayer
            url={SIM_URL}
            lessonId={-1}
            storageKey={SIM_STORAGE_KEY}
            onEnded={handleEnded}
            onDuration={handleDuration}
          />
        </div>
        <div className={s.info}>
          <div>
            <Typography variant="caption">Спец-лекция</Typography>
          </div>
          <div>
            <Typography variant="caption">18:11</Typography>
          </div>
        </div>
        <div className={s.description}>
          <div className={s.title}>
            <Typography
              style={{ lineHeight: 1.2, marginBottom: 20 }}
              variant="title"
            >
              Средства индивидуальной мобильности
            </Typography>
          </div>
          <div>
            <Typography>
              В этой лекции мы разберём, какие виды средств индивидуальной
              мобильности существуют, как они регулируются ПДД РФ и какие
              правила обязаны соблюдать их пользователи для безопасного
              передвижения.
            </Typography>
          </div>
        </div>
      </Card>
    </div>
  );
};
