import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  fetchTopics,
  fetchTicketNumbers
} from '@/features/pdd-ticket/pdd-ticket-slice';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { Card, CircleProgress, Typography } from '@/shared/ui';

import s from './tests-list.module.scss';

type Mode = 'topic' | 'ticket';

export const TestList = ({ mode }: { mode: Mode }) => {
  const { topics, ticketNumbers, selectedCategory } = useAppSelector(
    (state) => state.pddTicket
  );
  const stats = useAppSelector((state) => state.fullStat.fullStat);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (mode === 'topic') {
      dispatch(fetchTopics());
    } else if (mode === 'ticket') {
      dispatch(fetchTicketNumbers());
    }
  }, [dispatch, mode]);
  const filteredTickets = ticketNumbers.filter(
    (ticket) => ticket.category.id === selectedCategory
  );

  const filteredTopics = topics.filter(
    (topic) => topic.category_id === selectedCategory
  );

  const handleSelectItem = (id: number) => {
    if (mode === 'topic') {
      navigate(`/test/topic/${id}`);
    } else if (mode === 'ticket') {
      navigate(`/test/ticket/${id}`);
    }
  };
  const topicStats =
    selectedCategory === 1
      ? stats?.pdd?.topic
      : selectedCategory === 2
        ? stats?.pdd_cd?.topic
        : null;

  const total = topicStats ? Number(topicStats.total) : 0;
  const success = topicStats ? Number(topicStats.success) : 0;

  const progressValue = total > 0 ? (success / total) * 100 : 0;

  const renderList = () => {
    const statsBlock = (
      <div className={s.circleStats}>
        <CircleProgress
          titleStyle={{ color: 'var(--caption)', fontSize: '21px' }}
          value={progressValue}
          title={`${success} из ${total}`}
          subtitle=""
          color="var(--caption)"
        />
      </div>
    );
    if (mode === 'topic' && filteredTopics.length > 0) {
      return (
        <>
          {statsBlock}{' '}
          {filteredTopics.map((topic) => (
            <Card
              onClick={() => handleSelectItem(topic.id)}
              padding="24px 16px"
              key={topic.id}
            >
              <div className={s.header}>
                <div className={s.topicName}>
                  <Typography variant="subtitle">{topic.name}</Typography>
                </div>
                <div>
                  <Typography around>0/{topic.count}</Typography>
                </div>
              </div>
            </Card>
          ))}
        </>
      );
    } else if (mode === 'ticket' && filteredTickets.length > 0) {
      return filteredTickets.map((ticket) => (
        <Card
          onClick={() => handleSelectItem(ticket.number)}
          padding="24px 16px"
          key={ticket.number}
        >
          <div className={s.header}>
            <div className={s.topicName}>
              <Typography variant="subtitle">Билет {ticket.number}</Typography>
            </div>
            <div>
              <Typography around>0/{ticket.count}</Typography>
            </div>
          </div>
        </Card>
      ));
    }
    return <Typography>Данные загружаются...</Typography>;
  };

  return <div>{renderList()}</div>;
};
