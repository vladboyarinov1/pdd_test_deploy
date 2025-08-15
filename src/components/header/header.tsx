import { FC, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { setCategory } from '@/features/pdd-ticket/pdd-ticket-slice';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { Arrow } from '@/shared/assets/icons/components/arrow';
import { Logo } from '@/shared/assets/icons/components/logo';
import { Modal, ToggleSwitch, Typography } from '@/shared/ui';

import s from '../layout/layout.module.scss';

type HeaderProps = {
  theme: 'light' | 'dark';
  setShowModal: (show: boolean) => void;
  isTestInProgress: boolean;
  isTestScreen: boolean;
};

export const Header: FC<HeaderProps> = ({
  theme,
  setShowModal,
  isTestInProgress,
  isTestScreen
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const isHome = location.pathname === '/';
  const selectedCategory = useAppSelector(
    (state) => state.pddTicket.selectedCategory
  );
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [pendingCategory, setPendingCategory] = useState<string | null>(null);
  const categoryMapping: { [key: string]: number } = {
    AB: 1,
    CD: 2
  };
  const idToCategory: { [key: number]: string } = {
    1: 'AB',
    2: 'CD'
  };

  const handleCategoryChange = (value: string) => {
    const categoryId = categoryMapping[value];
    if (categoryId && categoryId !== selectedCategory) {
      setPendingCategory(value);
      setShowCategoryModal(true);
    }
  };

  const confirmCategoryChange = () => {
    if (pendingCategory) {
      dispatch(setCategory(categoryMapping[pendingCategory]));
    }
    setShowCategoryModal(false);
    setPendingCategory(null);
  };

  const cancelCategoryChange = () => {
    setShowCategoryModal(false);
    setPendingCategory(null);
  };

  const getCurrentPageName = () => {
    const { pathname, state } = location;

    if (pathname === '/courses') return 'Базовый курс ПДД';
    else if (
      pathname.startsWith('/courses/') &&
      pathname.split('/').length === 3
    )
      return state?.courseId ? `Лекция ${state.courseId}` : 'Лекция';
    else if (pathname.split('/').length === 5 && pathname.includes('/lesson/'))
      return 'Назад';
    else if (pathname === '/pre-courses') return 'Видеолекции ПДД';
    else if (pathname === '/tests') return 'Билеты ПДД';
    else if (pathname === '/tests/topics') return 'Билеты по темам';
    else if (pathname === '/tests/tickets') return 'Билеты ПДД';
    else if (pathname === '/tests/exam') return 'Назад';
    else if (pathname.startsWith('/test/')) return 'Назад';
    else if (pathname === '/help') return 'Помощь';
    else if (pathname.startsWith('/help/') && pathname.split('/').length === 3)
      return 'Назад';
    // else if (pathname === '/favorite') return 'Избранное';
    else if (pathname === '/text') return 'Тест ПДД';
    else if (pathname.startsWith('/text/') && pathname.split('/').length === 3)
      return 'Назад';
    else return 'Страница';
  };

  const currentPageName = getCurrentPageName();
  const handleBack = () => {
    if (location.pathname === '/tests') {
      navigate('/', { replace: true });
    } else {
      navigate(-1);
    }
  };
  return (
    <div className={s.header}>
      {isHome ? (
        <div className={s.logo}>
          <Logo
            color={theme === 'light' ? '#153826' : '#B7C6C2'}
            width={50}
            height={50}
          />
        </div>
      ) : (
        <button
          className={s.pageTitle}
          onClick={() => {
            if (isTestInProgress) {
              setShowModal(true);
            } else {
              handleBack();
            }
          }}
        >
          <div className={s.currentPageBtn}>
            <div className={s.arrowIcon}>
              <Arrow color={'var(--caption)'} />
            </div>
            <div className={s.breadcrumbText}>
              <Typography>{currentPageName}</Typography>
            </div>
          </div>
        </button>
      )}
      <div className={s.switch}>
        {!isTestScreen && (
          <div className={s.switch}>
            {isHome && (
              <Typography className={s.category}>Категория</Typography>
            )}
            <ToggleSwitch
              options={['AB']}
              value={idToCategory[selectedCategory] || 'AB'}
              onChange={(value) => value !== '' && handleCategoryChange(value)}
            />
          </div>
        )}
      </div>
      {showCategoryModal && pendingCategory && (
        <Modal
          isOpen={showCategoryModal}
          onClose={cancelCategoryChange}
          title={`Вы уверены, что хотите сменить категорию на ${pendingCategory}?`}
          subtitle="Билеты и курсы изменятся"
          buttons={[
            {
              label: `Переключить на ${pendingCategory}`,
              onClick: confirmCategoryChange,
              variant: 'outline'
            },
            {
              label: `Оставить категорию ${idToCategory[selectedCategory]}`,
              onClick: cancelCategoryChange,
              variant: 'link'
            }
          ]}
        />
      )}
    </div>
  );
};
