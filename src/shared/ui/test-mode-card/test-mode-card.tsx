import { FC } from 'react';

import { Button, Card, SegmentedProgress, Typography } from '@/shared/ui';

import s from './test-mode-card.module.scss';

type Props = {
  title: string;
  success: number;
  fail: number;
  total: number;
  onClick: () => void;
};

export const TestModeCard: FC<Props> = ({
  title,
  success,
  fail,
  total,
  onClick
}) => {
  const hasProgress = success > 0 || fail > 0;
  return (
    <Card className={s.card}>
      <div
        style={{ marginBottom: `${hasProgress ? '32px' : '10px'}` }}
        className={s.titleInfo}
      >
        <Typography variant="title">{title}</Typography>{' '}
        <Typography variant="caption" around>
          {`${success}/${total}`}
        </Typography>
      </div>
      {hasProgress ? (
        <>
          <SegmentedProgress leftNumber={success} rightNumber={fail} />
          <div className={s.stats}>
            <Typography>Без ошибок/с ошибками</Typography>{' '}
            <Typography>{`${success}/${fail}`}</Typography>
          </div>
        </>
      ) : (
        <div className={s.empty}>
          <Typography variant="caption">Вы ещё не проходили</Typography>
        </div>
      )}
      <div className={s.button}>
        <Button onClick={onClick} variant="outline">
          {hasProgress ? 'Продолжить' : 'Начать'}
        </Button>
      </div>
    </Card>
  );
};
