import { FC, useEffect } from 'react';
import { useParams } from 'react-router-dom';

import {
  fetchLessons,
  fetchProgress,
  setWatched
} from '@/features/base-course/base-course-slice';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { Typography, Card } from '@/shared/ui';
import { VideoPlayer } from '@/video-player/video-player';

import s from './lesson.module.scss';

export const Lesson: FC = () => {
  const { courseId, lessonId } = useParams();
  const { lessonsByTopic } = useAppSelector((state) => state.baseCourse);
  const dispatch = useAppDispatch();

  const courseIdNum = Number(courseId);
  const lessonIdNum = Number(lessonId);

  const lesson = lessonsByTopic[courseIdNum]?.find((l) => l.id === lessonIdNum);
  useEffect(() => {
    if (!lessonsByTopic[courseIdNum]) {
      dispatch(fetchLessons(courseIdNum));
    }
  }, [courseIdNum, dispatch, lessonsByTopic]);

  if (!lessonsByTopic[courseIdNum]) {
    return <div>Загрузка...</div>;
  }
  if (!lesson) {
    return <div>Загрузка или урок не найден</div>;
  }

  return (
    <div>
      <Card padding="24px 16px">
        <div>
          <VideoPlayer
            lessonId={lessonIdNum}
            onEnded={() => {
              dispatch(setWatched(lessonIdNum));
              dispatch(fetchProgress());
            }}
            url={lesson.video}
          />
        </div>
        <div className={s.info}>
          <div>
            <Typography variant="caption">{`Занятие ${lesson.id}`}</Typography>
          </div>
          <div>
            <Typography variant="caption">{lesson.duration}</Typography>
          </div>
        </div>
        <div className={s.description}>
          <div className={s.title}>
            <Typography variant="title">{lesson.name}</Typography>
          </div>
          <div className={s.subtitle}>
            <Typography>{lesson.desc}</Typography>
          </div>
        </div>
      </Card>
    </div>
  );
};
