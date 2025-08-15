import { FC, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { EXTERNAL_DOMAINS } from '@/config';
import { useAppSelector } from '@/hooks/hooks';
import preview from '@/shared/assets/icons/preview.webp?url';
import signs from '@/shared/assets/icons/signs.webp?url';
import {
  BottomRegister,
  Button,
  Card,
  LineProgress,
  Typography
} from '@/shared/ui';
import { getSafePercent, timeToSeconds } from '@/shared/utils';

import s from './pre-courses.module.scss';

export const PreCourses: FC = () => {
  const navigate = useNavigate();
  const { currentLesson, progress } = useAppSelector(
    (state) => state.baseCourse
  );
  const theme = useAppSelector((state) => state.theme.value);

  const [solidBg, setSolidBg] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setSolidBg(!entry.isIntersecting),
      { root: null, threshold: 0 }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, []);

  const handleGoToCourses = () => navigate('/courses');

  return (
    <div
      className={[
        s.page,
        solidBg ? s.solid : '',
        theme === 'light' ? s.light : ''
      ]
        .join(' ')
        .trim()}
    >
      <div
        className={[
          theme === 'dark' ? s.backgroundDark : s.backgroundLight,
          solidBg ? s.fadeOut : ''
        ]
          .join(' ')
          .trim()}
      >
        <div className={s.textOverlay}>
          <Typography style={{ lineHeight: 1 }} variant="subtitle">
            Зарегистрируйтесь, чтобы получить доступ к VR-урокам и расширенным
            видеоурокам
          </Typography>
          <Button
            onClick={() => window.open(EXTERNAL_DOMAINS.registerPage, '_blank')}
          >
            Регистрация
          </Button>
        </div>
      </div>
      <div className={s.content}>
        <div ref={sentinelRef} className={s.sentinel} />
        <Card className={s.card}>
          <div className={s.titleInfo}>
            <Typography variant="title">Базовый курс ПДД</Typography>
            <Typography variant="caption" around>
              {progress ? `${progress.done}/${progress.all}` : '0/0'}
            </Typography>
          </div>
          <div className={s.progress}>
            <LineProgress
              value={
                progress?.total_time
                  ? getSafePercent(
                      timeToSeconds(progress.watched_time ?? '00:00:00'),
                      timeToSeconds(progress.total_time)
                    )
                  : 0
              }
              completedText={progress?.watched_time ?? '00:00:00'}
              totalText={progress?.total_time ?? '00:00:00'}
            />
          </div>

          <div className={s.lessonInfo}>
            <Typography variant="caption">
              Лекция №{currentLesson?.topic.id}
            </Typography>
            <div className={s.preview}>
              <img src={preview} alt="preview" className={s.photoPreview} />
              <Typography style={{ lineHeight: 1.2 }}>
                {currentLesson?.name}
              </Typography>
            </div>
            <div className={s.buttons}>
              <Button
                onClick={() =>
                  navigate(
                    `/courses/${currentLesson?.topic.id}/lesson/${currentLesson?.id}`
                  )
                }
                className={s.buttonOutline}
                variant="outline"
              >
                {timeToSeconds(progress?.watched_time ?? '00:00:00') > 0
                  ? 'Продолжить просмотр'
                  : 'Начать просмотр'}
              </Button>
              <Button onClick={handleGoToCourses} variant="link">
                Список лекций
              </Button>
            </div>
          </div>
        </Card>

        <Card className={s.card}>
          <div className={s.wrapperImg}>
            <img src={signs} alt="signs" />
          </div>
          <Typography variant="title" className={s.title}>
            Интерактивный текст ПДД 2025
          </Typography>
          <Typography>
            Полный свод правил дорожного движения на 2025 год
          </Typography>
          <div className={s.button}>
            <Button onClick={() => navigate('/text')} variant="outline">
              Смотреть текст
            </Button>
          </div>
        </Card>
      </div>
      <BottomRegister />
    </div>
  );
};
