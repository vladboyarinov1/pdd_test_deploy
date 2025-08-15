import { FC, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAppSelector } from '@/hooks/hooks';
import { BottomRegister, TestModeCard } from '@/shared/ui';

import s from './test-mode-selector.module.scss';

export const TestModeSelector: FC = () => {
  const navigate = useNavigate();
  const stats = useAppSelector((state) => state.fullStat.fullStat);
  const selectedCategory = useAppSelector(
    (state) => state.pddTicket.selectedCategory
  );
  const theme = useAppSelector((state) => state.theme.value);

  const statKey = selectedCategory === 2 ? 'pdd_cd' : 'pdd';
  const categoryStats = stats?.[statKey];

  const training = categoryStats?.training;
  const topic = categoryStats?.topic;
  const exam = categoryStats?.exam;

  const [solidBg, setSolidBg] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setSolidBg(!entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={s.page}>
      <div
        className={[
          theme === 'dark' ? s.backgroundDark : s.backgroundLight,
          solidBg ? s.fadeOut : ''
        ]
          .join(' ')
          .trim()}
      />

      <div className={s.content}>
        <div ref={sentinelRef} className={s.sentinel} />

        <TestModeCard
          title="Режим тренировки"
          success={training?.success ?? 0}
          fail={training?.fail ?? 0}
          total={training?.total ?? 0}
          onClick={() => navigate('/tests/tickets')}
        />
        <TestModeCard
          title="Билеты по темам"
          success={topic?.success ?? 0}
          fail={topic?.fail ?? 0}
          total={topic?.total ?? 0}
          onClick={() => navigate('/tests/topics')}
        />
        <TestModeCard
          title="Экзамен"
          success={exam?.success ?? 0}
          fail={exam?.fail ?? 0}
          total={exam?.total ?? 0}
          onClick={() => navigate('/tests/exam')}
        />
      </div>
      <BottomRegister />
    </div>
  );
};
