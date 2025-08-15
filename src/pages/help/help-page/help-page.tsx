import { Link } from 'react-router-dom';

import { Button, Card, Typography } from '@/shared/ui';

import { helpCards } from '../data/help-data';

import s from './help-page.module.scss';
import { useAppSelector } from '@/hooks/hooks.ts';

export const HelpPage = () => {
  const version = useAppSelector((state) => state.onboarding.version);
  return (
    <div className={s.wrapper}>
      <ul>
        {helpCards.map((card) => (
          <li key={card.id}>
            <Link to={`/help/${card.id}`} className={s.cardLink}>
              <Card padding={'20px'}>
                <Typography className={s.title} variant={'subtitle'}>
                  {card.title}
                </Typography>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
      <div className={s.contact}>
        <div className={s.subtitile}>
          <Typography>Остались вопросы?</Typography>
        </div>
        <div>
          <Button
            as={'a'}
            href={'https://t.me/+2f2h6Mj3wKI1MDBi'}
            variant={'outline'}
          >
            Написать в Telegram
          </Button>
        </div>
        <div className={s.version}>v{version}</div>
      </div>
    </div>
  );
};
