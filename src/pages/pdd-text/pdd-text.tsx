import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, Typography } from '@/shared/ui';
import s from '@/pages/help/help-page/help-page.module.scss';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { TrafficSign } from '@/pages/pdd-text/traffic-sign/traffic-sign.tsx';
import { pddDetailsData, pddTopics } from '@/pages/pdd-text/pdd-data.ts';
import { motion, AnimatePresence } from 'framer-motion';

const markdownComponents: Record<string, any> = {
  div: (props: any) => {
    if (props.className === 'traffic-sign') {
      return (
        <TrafficSign
          sign={props['data-sign']}
          label={props['data-label']}
          type={props['data-type'] as 'sign' | 'marking'}
        />
      );
    }
    return <div {...props} />;
  }
};

function replaceTrafficSignPlaceholders(text: string): string {
  return text.replace(
    /\[TrafficSign:([\d.]+):([^\]:]+)(?:\:type=(sign|marking))?\]/g,
    (_, sign, label, type = 'sign') =>
      `<div class="traffic-sign" data-sign="${sign}" data-label="${label}" data-type="${type}"></div>`
  );
}

export const PddText = () => {
  const { id } = useParams();
  const [expanded, setExpanded] = useState<number | null>(null);

  if (id) {
    const numericId = Number(id);
    const detail = pddDetailsData[numericId];

    if (!detail) {
      return <Typography>Тема не найдена</Typography>;
    }

    const parsed = replaceTrafficSignPlaceholders(detail.description);

    return (
      <div className={s.wrapper}>
        <Card padding="20px">
          <Typography style={{ lineHeight: 1.2 }} variant="title">
            {detail.title}
          </Typography>
          <div className={s.markdown}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={markdownComponents}
            >
              {parsed}
            </ReactMarkdown>
          </div>
        </Card>
      </div>
    );
  }

  const toggleExpand = (topicId: number) => {
    setExpanded((prev) => (prev === topicId ? null : topicId));
  };

  return (
    <div className={s.wrapper}>
      <ul className={s.topicList}>
        {pddTopics.map((topic) => (
          <li key={topic.id} className={s.topicItem}>
            {topic.children ? (
              <>
                <Card
                  padding="20px"
                  className={`${s.cardLink} ${s.expandable} ${expanded === topic.id ? s.open : ''}`}
                  onClick={() => toggleExpand(topic.id)}
                >
                  <div className={s.cardHeader}>
                    <span className={s.toggleIcon}>
                      <motion.span
                        animate={{ rotate: expanded === topic.id ? 90 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        ▶
                      </motion.span>
                    </span>
                    <Typography className={s.title} variant="subtitle">
                      {topic.title}
                    </Typography>
                  </div>
                </Card>

                <AnimatePresence initial={false}>
                  {expanded === topic.id && (
                    <motion.ul
                      className={s.subList}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                    >
                      {topic.children.map((sub: any) => (
                        <li key={sub.id}>
                          <Link to={`/text/${sub.id}`} className={s.cardLink}>
                            <Card padding="20px">
                              <Typography className={s.title} variant="body">
                                {sub.title}
                              </Typography>
                            </Card>
                          </Link>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <Link to={`/text/${topic.id}`} className={s.cardLink}>
                <Card padding="20px">
                  <Typography className={s.title} variant="subtitle">
                    {topic.title}
                  </Typography>
                </Card>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};
