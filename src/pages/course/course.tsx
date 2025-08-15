import { FC, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';

import { fetchLessons } from '@/features/base-course/base-course-slice';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import block from '@/shared/assets/icons/block.svg?url';
import preview from '@/shared/assets/icons/preview.webp?url';
import { Typography, Card, LineProgress } from '@/shared/ui';
import { formatTime } from '@/shared/utils/format-time-string';

import s from './course.module.scss';

export const Course: FC = () => {
  const { courseId } = useParams();
  const { lessonsByTopic } = useAppSelector((state) => state.baseCourse);
  const dispatch = useAppDispatch();
  const location = useLocation();
  const courseName = location.state?.courseName;
  const courseDuration = location.state?.duration;

  useEffect(() => {
    dispatch(fetchLessons(Number(courseId)));
  }, [dispatch, courseId]);

  const lessons = lessonsByTopic[Number(courseId)] || [];

  const getStatusText = (status: 'waiting' | 'watched' | 'blocked') => {
    switch (status) {
      case 'blocked':
        return 'Недоступно';
      case 'watched':
        return 'Просмотрено';
      case 'waiting':
        return 'Смотреть';
      default:
        return status;
    }
  };

  const getProgress = (lessonId: number, duration: string) => {
    const savedTime = localStorage.getItem(`lesson_${lessonId}_time`);
    if (savedTime) {
      const time = parseFloat(savedTime);
      const [minutes, seconds] = duration.split(':').map(Number);
      const totalSeconds = minutes * 60 + seconds;
      const progress = (time / totalSeconds) * 100;
      return Math.min(progress, 100).toFixed(0);
    }
    return '0';
  };
  const getWatchedTime = (lessonId: number) => {
    const savedTime = localStorage.getItem(`lesson_${lessonId}_time`);
    return savedTime ? parseFloat(savedTime) : 0;
  };
  return (
    <div className={s.wrapper}>
      <div className={s.courseTitle}>
        <div>
          <Typography variant={'title'}>{courseName}</Typography>
        </div>
        <div>
          <Typography>
            {formatTime(
              courseDuration !== null ? courseDuration.toString() : '00:00:00'
            )}
          </Typography>
        </div>
      </div>
      {lessons.map((lesson) => {
        const progressPercent = getProgress(lesson.id, lesson.duration);
        const watchedTime = getWatchedTime(lesson.id);
        return (
          <Link
            state={{ courseName, lessonName: lesson.name }}
            className={`${s.cardLink} ${lesson.status === 'blocked' ? s.blockedLink : ''}`}
            key={lesson.id}
            to={`lesson/${lesson.id}`}
          >
            {' '}
            <Card
              padding="24px 16px"
              className={`${s.card} ${lesson.status === 'watched' ? s.watchedCard : ''}`}
            >
              <div>
                <Typography variant="subtitle">{lesson.name}</Typography>
              </div>
              <div className={s.photoPreview}>
                <img src={lesson.image || preview} alt="preview" />{' '}
                {lesson.status === 'blocked' && (
                  <div className={s.lockIconWrapper}>
                    <img src={block} alt="blocked" className={s.lockIcon} />
                  </div>
                )}
              </div>
              {Number(progressPercent) > 0 && (
                <div className={s.progress}>
                  <LineProgress
                    value={Number(progressPercent)}
                    hideLabels
                    showCenterTime
                    currentTime={watchedTime}
                  />
                </div>
              )}
              <div className={s.info}>
                <div
                  style={{
                    color: lesson.status === 'waiting' ? 'var(--outline)' : ''
                  }}
                >
                  {Number(progressPercent) > 0
                    ? 'Продолжить'
                    : getStatusText(lesson.status)}
                </div>
                <div className={s.timeNum}>
                  <Typography>{`Занятие ${lesson.id}`}</Typography>{' '}
                  <Typography>{lesson.duration}</Typography>
                </div>
              </div>
            </Card>{' '}
          </Link>
        );
      })}
    </div>
  );
};
