import { FC, ReactNode, KeyboardEvent, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { motion, useAnimation, AnimatePresence, PanInfo } from 'framer-motion';
import { Button, Typography } from '@/shared/ui';
import s from './modal.module.scss';

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  content?: ReactNode;
  buttons?: {
    label: string;
    onClick: () => void;
    variant?: 'outline' | 'link';
  }[];
};

export const Modal: FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  content,
  buttons
}) => {
  const controls = useAnimation();
  const dragRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const webApp = window.Telegram?.WebApp;

    if (isOpen) {
      controls.start({ y: 0, scale: 1 });
      webApp?.disableVerticalSwipes();
      document.body.classList.add('modalOpen');
    } else {
      document.body.classList.remove('modalOpen');
      webApp?.enableVerticalSwipes();
    }

    return () => {
      document.body.classList.remove('modalOpen');
      webApp?.enableVerticalSwipes();
    };
  }, [isOpen, controls]);

  const handleDrag = (_event: MouseEvent | TouchEvent, info: PanInfo) => {
    const dragProgress = Math.min(
      info.offset.y / (window.innerHeight * 0.5),
      1
    );
    const scale = 1 - dragProgress * 0.1;
    controls.start({ scale }, { duration: 0 });
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent, info: PanInfo) => {
    console.log('Drag info:', {
      offsetY: info.offset.y,
      velocityY: info.velocity.y
    });
    const threshold = window.innerHeight * 0.5;
    if (info.offset.y > threshold || info.velocity.y > 600) {
      controls.start({ y: window.innerHeight, scale: 0.9 }).then(onClose);
    } else {
      controls.start({ y: 0, scale: 1 });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      onClose();
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={s.modalOverlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          role="button"
          tabIndex={0}
          onKeyDown={handleKeyDown}
        >
          <motion.div
            ref={dragRef}
            className={s.modal}
            drag="y"
            dragConstraints={{ top: 0, bottom: window.innerHeight }}
            dragElastic={0.3}
            dragPropagation={true}
            onDrag={handleDrag}
            onDragEnd={handleDragEnd}
            initial={{ y: window.innerHeight, scale: 0.9 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: window.innerHeight, scale: 0.9 }}
            transition={{
              type: 'spring',
              stiffness: 500,
              damping: 25,
              mass: 0.8
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={s.dragHandle} />
            {title && (
              <Typography variant="title" className={s.title}>
                {title}
              </Typography>
            )}{' '}
            {subtitle && (
              <div className={s.subtitle}>
                <Typography variant="caption">{subtitle}</Typography>
              </div>
            )}{' '}
            {content && <div className={s.content}>{content}</div>}{' '}
            {buttons && (
              <div className={s.buttons}>
                {buttons.map((button, index) => (
                  <Button
                    key={index}
                    onClick={button.onClick}
                    variant={button.variant}
                  >
                    {button.label}
                  </Button>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return ReactDOM.createPortal(modalContent, document.body);
};
