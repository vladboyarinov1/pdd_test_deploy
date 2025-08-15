import classNames from 'classnames';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { matchPath, useLocation, useNavigate } from 'react-router-dom';

import { setBackgroundColor } from '@/features/background-color-slice/background-color-slice';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { BottomNavigation, Modal } from '@/shared/ui';
import { MenuTour } from '@/shared/ui/menu-tour/menu-tour';

import { Header } from '../header';

import s from './layout.module.scss';

type LayoutProps = {
  onFavoriteClick: () => void;
  children: ReactNode;
};

export const Layout = ({ children, onFavoriteClick }: LayoutProps) => {
  const [shouldShowTour, setShouldShowTour] = useState<boolean | null>(null);
  const theme = useAppSelector((state) => state.theme.value);
  const isTestCompleted = useAppSelector(
    (state) => state.pddTicket.isTestCompleted
  );
  const { currentLesson, progress } = useAppSelector(
    (state) => state.baseCourse
  );
  const dispatch = useAppDispatch();
  const headerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showGradient, setShowGradient] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [showHeader, setShowHeader] = useState(true);

  const itemRefs = useRef<(HTMLElement | null)[]>([]);

  const themeColors = {
    light: '#E9F0EE',
    dark: '#171C1A'
  };

  const setItemRef = (index: number, el: HTMLElement | null) => {
    if (el) {
      itemRefs.current[index] = el;
    }
  };
  const scrollTopPaths = [
    '/courses',
    '/tests/tickets',
    '/tests/topics',
    '/test/topic/:topicId',
    '/text',
    '/text/:id'
  ];
  const shouldShowScrollTop = scrollTopPaths.some((pattern) =>
    matchPath(pattern, location.pathname)
  );
  const showContinueButton = ['/courses', '/courses/:courseId'].some(
    (pattern) => matchPath(pattern, location.pathname)
  );

  useEffect(() => {
    const initData = window.Telegram?.WebApp?.initData;
    if (!initData) {
      setShouldShowTour(false);
      return;
    }
    fetch('https://api.pddtv.ru/v2/telegram/webhook/init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initData })
    })
      .then((r) => r.json())
      .then((x) => {
        if (!x?.token) {
          setShouldShowTour(false);
          return;
        }
        return fetch('https://api.pddtv.ru/v2/auth/state', {
          headers: { Authorization: `Bearer ${x.token}` }
        })
          .then((r) => r.json())
          .then((u) => {
            const show = String(u?.is_show_tour) === '0';
            setShouldShowTour(show);
            if (show) {
              const onEnd = () => {
                fetch('https://api.pddtv.ru/v2/user/set-view-tour', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${x.token}`
                  },
                  body: JSON.stringify({})
                }).catch(() => {});
              };
              (window as any).__menuTourOnComplete = onEnd;
            }
          });
      })
      .catch(() => setShouldShowTour(false));
  }, []);
  useEffect(() => {
    const container = containerRef.current;
    const headerEl = headerRef.current;
    if (!container || !headerEl) {
      setShowHeader(true);
      return;
    }

    const path = location.pathname;
    const isPre = path === '/pre-courses';
    const isTests = path === '/tests' || path.startsWith('/tests/');

    if (!isPre && !isTests) {
      setShowHeader(true);
      return;
    }

    const headerHeight = headerEl.offsetHeight;
    const multiplier = isPre ? 0.45 : 0.45;
    const thresholdPx = multiplier * window.innerHeight - headerHeight;

    const onScroll = () => {
      setShowHeader(container.scrollTop < thresholdPx);
    };

    container.addEventListener('scroll', onScroll);
    window.addEventListener('resize', onScroll);
    onScroll();

    return () => {
      container.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [location.pathname]);

  useEffect(() => {
    const containerEl = containerRef.current;
    if (containerEl) {
      containerEl.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname]);

  useEffect(() => {
    const color = themeColors[theme];
    dispatch(setBackgroundColor(color));
  }, [dispatch, theme]);

  useEffect(() => {
    const handleScroll = () => {
      if (containerRef.current) {
        const scrollTop = containerRef.current.scrollTop;
        setShowScrollTop(scrollTop > 200);
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      handleScroll();
    }

    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  useEffect(() => {
    const containerEl = containerRef.current;
    if (!containerEl) return;

    const checkScrollPosition = () => {
      const { scrollTop, scrollHeight, clientHeight } = containerEl;
      const isOverflow = scrollHeight > clientHeight;
      const isScrolledToBottom = scrollTop + clientHeight + 1 >= scrollHeight;
      const needGradient = isOverflow && !isScrolledToBottom;
      setShowGradient(needGradient);
    };

    containerEl.addEventListener('scroll', checkScrollPosition);
    window.addEventListener('resize', checkScrollPosition);
    checkScrollPosition();

    return () => {
      containerEl.removeEventListener('scroll', checkScrollPosition);
      window.removeEventListener('resize', checkScrollPosition);
    };
  }, []);

  const hiddenNavPaths = [
    '/tests/topics',
    '/tests/tickets',
    '/test/topic/:topicId',
    '/test/ticket/:ticketId',
    '/courses',
    '/courses/:courseId',
    '/courses/:courseId/lesson/:lessonId'
  ];
  const shouldShowBottomNav = !hiddenNavPaths.some((pattern) =>
    matchPath(pattern, location.pathname)
  );

  const isTestScreen = ['/test/topic/', '/test/ticket/', '/tests/exam'].some(
    (path) => location.pathname.startsWith(path)
  );
  const isTestInProgress =
    ['/test/topic/', '/test/ticket/', '/tests/exam'].some((path) =>
      location.pathname.startsWith(path)
    ) && !isTestCompleted;

  const handleConfirm = () => {
    setShowModal(false);
    navigate(-1);
  };

  return (
    <div className={s.layout} style={{ backgroundColor: themeColors[theme] }}>
      <div className={s.container} ref={containerRef}>
        {location.pathname === '/pre-courses' ||
        location.pathname === '/tests' ? (
          <div
            ref={headerRef}
            className={classNames(s.headerWrapper, { [s.hidden]: !showHeader })}
          >
            <Header
              theme={theme}
              setShowModal={setShowModal}
              isTestScreen={isTestScreen}
              isTestInProgress={isTestInProgress}
            />
          </div>
        ) : (
          <Header
            theme={theme}
            setShowModal={setShowModal}
            isTestScreen={isTestScreen}
            isTestInProgress={isTestInProgress}
          />
        )}

        <main className={s.content}>{children}</main>

        {shouldShowScrollTop && showScrollTop && (
          <button
            className={s.scrollTopButton}
            onClick={() =>
              containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
            }
            aria-label="Прокрутить наверх"
          >
            ↑
          </button>
        )}

        {showModal && (
          <Modal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            title="Вы уверены, что хотите покинуть тест?"
            subtitle="Ваш прогресс будет потерян."
            buttons={[
              {
                label: 'Покинуть тест',
                onClick: handleConfirm,
                variant: 'outline'
              },
              {
                label: 'Остаться',
                onClick: () => setShowModal(false),
                variant: 'link'
              }
            ]}
          />
        )}
      </div>

      <footer
        className={classNames(s.bottomNav, {
          [s.lightGradient]: theme === 'light' && showGradient,
          [s.darkGradient]: theme === 'dark' && showGradient
        })}
      >
        {location.pathname === '/' && shouldShowTour !== null && (
          <MenuTour
            itemElements={itemRefs.current}
            visibleInitial={shouldShowTour}
            onComplete={(window as any).__menuTourOnComplete}
          />
        )}

        {showContinueButton ? (
          <button
            onClick={() =>
              navigate(
                `/courses/${currentLesson?.topic.id}/lesson/${currentLesson?.id}`
              )
            }
            className={s.button}
          >
            {(() => {
              const watched = progress?.watched_time ?? '00:00:00';
              const [h = '0', m = '0', s = '0'] = watched.split(':');
              const seconds = Number(h) * 3600 + Number(m) * 60 + Number(s);
              return seconds > 0 ? 'Продолжить просмотр' : 'Начать просмотр';
            })()}
          </button>
        ) : (
          shouldShowBottomNav && (
            <BottomNavigation
              onItemRender={setItemRef}
              onFavoriteClick={onFavoriteClick}
            />
          )
        )}
      </footer>
    </div>
  );
};
