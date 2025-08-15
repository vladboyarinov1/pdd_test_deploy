import { useParams } from 'react-router-dom';

import { Card, Typography } from '@/shared/ui';

import { helpDetailsData } from '../data/help-data';

import s from './help-detail.module.scss';

export const HelpDetail = () => {
  const { id } = useParams();
  const numericId = Number(id);

  const detail = helpDetailsData[numericId];

  if (!detail) {
    return <div>Нет данных по ID: {id}</div>;
  }

  return (
    <div className={s.wrapper}>
      <Card>
        {' '}
        <Typography
          style={{
            marginBottom: detail.image ? 0 : 30,
            whiteSpace: 'pre-line',
            lineHeight: 1.1
          }}
          variant={'title'}
        >
          {detail.title}
        </Typography>{' '}
        {detail.image && (
          <div className={s.img}>
            <img src={detail.image} alt={detail.title} />
          </div>
        )}{' '}
        <Typography style={{ whiteSpace: 'pre-line' }}>
          {detail.description}
        </Typography>{' '}
      </Card>
    </div>
  );
};
