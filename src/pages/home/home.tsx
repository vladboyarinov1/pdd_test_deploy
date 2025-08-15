import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  fetchCurrentLesson,
  fetchLessons,
  fetchProgress
} from '@/features/base-course/base-course-slice';
import { fetchFullStat } from '@/features/full-stat/full-stat-slice';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import preview from '@/shared/assets/icons/preview.webp?url';
import {
  BottomRegister,
  Button,
  Card,
  CircleProgress,
  LineProgress,
  OctagonProgress,
  SegmentedProgress,
  Typography
} from '@/shared/ui';
import { getSafePercent, timeToSeconds } from '@/shared/utils';

import s from './home.module.scss';

export const Home = () => {
  const { currentLesson, progress } = useAppSelector(
    (state) => state.baseCourse
  );
  const stats = useAppSelector((state) => state.fullStat.fullStat);
  const isAuth = useAppSelector((state) => !!state.auth.token);
  const selectedCategory = useAppSelector(
    (state) => state.pddTicket.selectedCategory
  );
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const statKey = selectedCategory === 2 ? 'pdd_cd' : 'pdd';
  const categoryStats = stats?.[statKey];

  useEffect(() => {
    if (isAuth) {
      dispatch(fetchCurrentLesson());
      dispatch(fetchProgress());
      dispatch(fetchFullStat());
      dispatch(fetchLessons(Number(currentLesson?.id)));
    }
  }, [isAuth, dispatch, currentLesson?.id]);

  const training = categoryStats?.training;
  const topic = categoryStats?.topic;
  const total = categoryStats?.total;
  return (
    <div className={s.wrapper}>
      <Card>
        <div className={s.titleInfo}>
          <div>
            <Typography variant="title">Видеолекции ПДД</Typography>
          </div>
          <div>
            <Typography variant="caption" around>
              {progress ? `${progress.done ?? 0}/${progress.all ?? 0}` : '-/-'}
            </Typography>
          </div>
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
        <div>
          <div className={s.lessonNumber}>
            <Typography variant="caption">
              {`Лекция №${currentLesson?.topic.id ?? '-'}`}
            </Typography>
          </div>
          <div className={s.preview}>
            <div className={s.photoPreview}>
              <img src={preview} alt="" />
            </div>
            <div>
              <Typography style={{ lineHeight: 1.2, color: 'var(--primary)' }}>
                {currentLesson?.name}
              </Typography>
            </div>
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
            </Button>{' '}
            <Button onClick={() => navigate('/courses')} variant="link">
              {' '}
              Все лекции по ПДД{' '}
            </Button>
          </div>
        </div>
      </Card>
      <Card>
        <div className={s.titleInfo}>
          <div>
            <Typography variant="title">Билеты ПДД</Typography>
          </div>
          <div>
            <Typography variant="caption" around>
              {`${total?.success ?? 0}/${total?.total ?? 0}`}
            </Typography>
          </div>
        </div>
        {total && !(total.success === 0 && total.fail === 0) && (
          <>
            <div>
              <SegmentedProgress
                leftNumber={total.success ?? 0}
                rightNumber={total.fail ?? 0}
              />
            </div>
            <div className={s.progressText}>
              <div>
                <Typography variant="caption">Без ошибок/с ошибками</Typography>
              </div>
              <div>
                <Typography variant="caption">
                  {`${total.success ?? 0}/${total.fail ?? 0}`}
                </Typography>
              </div>
            </div>
          </>
        )}
        <div className={s.figureProgress}>
          <Link to={'/tests/tickets'} className={s.linkWrapper}>
            <CircleProgress
              value={
                training ? getSafePercent(training.success, training.total) : 0
              }
              title="Режим тренировки"
              subtitle={`${training?.success ?? 0} из ${training?.total ?? 0}`}
            />
          </Link>
          <Link to={'/tests/topics'}>
            <OctagonProgress
              value={topic ? getSafePercent(topic.success, topic.total) : 0}
              title="Билеты по темам"
              subtitle={`${topic?.success ?? 0} из ${topic?.total ?? 0}`}
            />
          </Link>
        </div>
        <div className={s.buttons}>
          <Button
            className={s.buttonOutline} // style={{ paddingTop: '14px', paddingBottom: '18px' }}
            variant="outline"
            onClick={() => {
              navigate('/tests/exam');
            }}
          >
            {' '}
            Пройти экзамен{' '}
          </Button>{' '}
          <Button
            onClick={() => {
              navigate('/tests/topics');
            }}
            variant="link"
          >
            {' '}
            Все билеты{' '}
          </Button>
        </div>
      </Card>{' '}
      <BottomRegister />
    </div>
  );
};
