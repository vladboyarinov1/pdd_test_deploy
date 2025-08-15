import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { Link, Outlet } from 'react-router-dom';

import {
  fetchTopics,
  Lesson,
  Topic
} from '@/features/base-course/base-course-slice';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { Card, LineProgress, Typography } from '@/shared/ui';
import { getSafePercent, timeToSeconds } from '@/shared/utils';
import { formatTime } from '@/shared/utils/format-time-string';

import s from './video.module.scss';

import preview from '@/shared/assets/icons/preview.webp?url';

type TopicCardProps = {
  topic: Topic;
  watchedSeconds: number;
  progressPercent: string | number;
  globalProgressTopicId?: number;
  getStatusText: (status: 'waiting' | 'watched' | 'blocked') => string;
};

function TopicCard(props: TopicCardProps) {
  const {
    topic,
    watchedSeconds,
    progressPercent,
    globalProgressTopicId,
    getStatusText
  } = props;

  const { ref, entry } = useInView({
    threshold: [0.7, 0.9],
    rootMargin: '-10% 0px -20% 0px',
    triggerOnce: false
  });

  const [stableInView, setStableInView] = useState(false);

  useEffect(() => {
    if (!entry) return;
    const ratio = entry.intersectionRatio;
    if (ratio < 0.7 && stableInView) {
      setStableInView(false);
    } else if (ratio > 0.9 && !stableInView) {
      setStableInView(true);
    }
  }, [entry, stableInView]);

  const cardMotion = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.4, ease: 'easeInOut' }
  };

  const infoMotion = {
    initial: { opacity: 0, height: 0 },
    animate: stableInView
      ? { opacity: 1, height: 'auto' }
      : { opacity: 0, height: 0 },
    transition: { duration: 0.4, ease: 'easeInOut' }
  };

  return (
    <motion.div ref={ref} className={s.cardWrapper} {...cardMotion}>
      <Link
        to={`/courses/${topic.id}`}
        className={s.cardLink}
        state={{
          courseName: topic.name,
          courseId: topic.id,
          duration: topic.total_time
        }}
      >
        {' '}
        <Card
          padding="24px 16px"
          className={topic.status === 'watched' ? s.watchedCard : ''}
        >
          <div
            className={`${s.title} ${stableInView ? s.titleActive : s.titleInactive}`}
          >
            <div className={s.textContainer}>
              <Typography variant="subtitle">{topic.name}</Typography>
            </div>
            <div className={s.photoPreview}>
              <img src={topic.image || preview} alt="preview" />
            </div>
          </div>
          {topic.id === globalProgressTopicId && (
            <div
              style={!stableInView ? { marginTop: '10px' } : {}}
              className={s.progress}
            >
              <LineProgress
                value={Number(progressPercent)}
                hideLabels
                showCenterTime
                currentTime={watchedSeconds}
              />
            </div>
          )}
          <div className={s.info}>
            <div
              className={s.statusText}
              style={{
                color: topic.status === 'waiting' ? 'var(--outline)' : '',
                visibility: topic.status === 'blocked' ? 'hidden' : 'visible'
              }}
            >
              {Number(progressPercent) > 0 && topic.id === globalProgressTopicId
                ? 'Продолжить'
                : getStatusText(topic.status)}
            </div>

            <motion.div className={s.extraInfo} {...infoMotion}>
              <div className={s.timeNumber}>
                <div>
                  <Typography variant="caption">{`Лекция №${topic.id}`}</Typography>
                </div>
                <div>
                  <Typography variant="caption">
                    {formatTime(
                      topic.total_time
                        ? topic.total_time.toString()
                        : '00:00:00'
                    )}
                  </Typography>
                </div>
              </div>
            </motion.div>
          </div>
        </Card>{' '}
      </Link>
    </motion.div>
  );
}

function SimCard() {
  const { ref, entry } = useInView({
    threshold: [0.7, 0.9],
    rootMargin: '-10% 0px -20% 0px',
    triggerOnce: false
  });
  const [stableInView, setStableInView] = useState(false);

  useEffect(() => {
    if (!entry) return;
    const ratio = entry.intersectionRatio;
    if (ratio < 0.7 && stableInView) {
      setStableInView(false);
    } else if (ratio > 0.9 && !stableInView) {
      setStableInView(true);
    }
  }, [entry, stableInView]);

  const cardMotion = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.4, ease: 'easeInOut' }
  };
  const infoMotion = {
    initial: { opacity: 0, height: 0 },
    animate: stableInView
      ? { opacity: 1, height: 'auto' }
      : { opacity: 0, height: 0 },
    transition: { duration: 0.4, ease: 'easeInOut' }
  };

  const watched = Number(localStorage.getItem('sim_lesson_time') ?? '0');
  const duration = Number(localStorage.getItem('sim_lesson_duration') ?? '0');
  const isComplete = localStorage.getItem('sim_lesson_complete') === 'true';
  const progressPercent =
    duration > 0
      ? Math.min(100, Math.max(0, (watched / duration) * 100)).toFixed(0)
      : '0';
  const statusText = isComplete
    ? 'Просмотрено'
    : watched > 0
      ? 'Продолжить'
      : 'Начать просмотр';

  return (
    <motion.div ref={ref} className={s.cardWrapper} {...cardMotion}>
      <Link to={`/courses/sim`} className={s.cardLink}>
        {' '}
        <Card padding="24px 16px" className="">
          <div
            className={`${s.title} ${stableInView ? s.titleActive : s.titleInactive}`}
          >
            <div className={s.textContainer}>
              <Typography variant="subtitle">
                Средства индивидуальной мобильности
              </Typography>
            </div>
            <div className={s.photoPreview}>
              <img src={preview} alt="preview" />
            </div>
          </div>
          {!isComplete && watched > 0 && (
            <div
              style={!stableInView ? { marginTop: '10px' } : {}}
              className={s.progress}
            >
              <LineProgress
                value={Number(progressPercent)}
                hideLabels
                showCenterTime
                currentTime={watched}
              />
            </div>
          )}
          <div className={s.info}>
            <div
              className={s.statusText}
              style={{ color: 'var(--outline)', visibility: 'visible' }}
            >
              {statusText}
            </div>
            <motion.div className={s.extraInfo} {...infoMotion}>
              <div className={s.timeNumber}>
                <div>
                  <Typography variant="caption">Спец-лекция</Typography>
                </div>
                <div>
                  <Typography variant="caption">18:11</Typography>
                </div>
              </div>
            </motion.div>
          </div>
        </Card>{' '}
      </Link>
    </motion.div>
  );
}

export const Video = () => {
  const { topics, lessonsByTopic } = useAppSelector(
    (state) => state.baseCourse
  );
  const { progress } = useAppSelector((state) => state.baseCourse);
  const isAuth = useAppSelector((state) => !!state.auth.token);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (isAuth) {
      dispatch(fetchTopics());
    }
  }, [isAuth, dispatch]);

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

  const getLessonWatchedTime = (lesson: Lesson) => {
    if (lesson.status === 'watched') {
      return timeToSeconds(lesson.duration);
    } else {
      const savedTime = localStorage.getItem(`lesson_${lesson.id}_time`);
      if (savedTime) {
        const time = parseFloat(savedTime);
        const durationSeconds = timeToSeconds(lesson.duration);
        return Math.min(time, durationSeconds);
      }
      return 0;
    }
  };

  const calculateTopicProgress = (topic: Topic) => {
    const lessons = lessonsByTopic[topic.id] || [];
    if (!lessons.length) {
      const savedProgress = localStorage.getItem(`topic_${topic.id}_progress`);
      return savedProgress ? parseFloat(savedProgress) : 0;
    }
    const totalTimeSeconds = timeToSeconds(topic.total_time.toString());
    if (totalTimeSeconds === 0) return 0;
    const totalWatchedSeconds = lessons.reduce((sum, lesson) => {
      return sum + getLessonWatchedTime(lesson);
    }, 0);
    const progressVal = (totalWatchedSeconds / totalTimeSeconds) * 100;
    const cappedProgress = Math.min(progressVal, 100).toFixed(0);
    localStorage.setItem(`topic_${topic.id}_progress`, cappedProgress);
    return cappedProgress;
  };

  const calculateTopicWatchedTime = (topic: Topic) => {
    const lessons = lessonsByTopic[topic.id] || [];
    let totalWatchedSeconds = 0;
    if (lessons.length > 0) {
      totalWatchedSeconds = lessons.reduce((sum, lesson) => {
        return sum + getLessonWatchedTime(lesson);
      }, 0);
    } else {
      const savedTime = localStorage.getItem(`topic_${topic.id}_watched_time`);
      totalWatchedSeconds = savedTime ? parseFloat(savedTime) : 0;
    }
    localStorage.setItem(
      `topic_${topic.id}_watched_time`,
      totalWatchedSeconds.toString()
    );
    return totalWatchedSeconds;
  };

  return (
    <div className={s.wrapper}>
      <div className={s.progress}>
        <LineProgress
          background={'var(--caption)'}
          height={32}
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
      {window.Telegram?.WebApp && <SimCard />}
      {topics.map((topic: Topic) => {
        const progressPercent = calculateTopicProgress(topic);
        const watchedSeconds = calculateTopicWatchedTime(topic);
        return (
          <TopicCard
            key={topic.id}
            topic={topic}
            watchedSeconds={watchedSeconds}
            progressPercent={progressPercent}
            globalProgressTopicId={progress?.topic?.id}
            getStatusText={getStatusText}
          />
        );
      })}{' '}
      <Outlet />
    </div>
  );
};
