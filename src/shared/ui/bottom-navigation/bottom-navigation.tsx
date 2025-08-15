import * as ToggleGroup from '@radix-ui/react-toggle-group';
import clsx from 'clsx';
import { useNavigate, useLocation } from 'react-router-dom';

import ArchiveIcon from '@/shared/assets/icons/archive.svg';
import HomeIcon from '@/shared/assets/icons/home.svg';
import PlayIcon from '@/shared/assets/icons/menu-play.svg';
import QuestionCircleIcon from '@/shared/assets/icons/question-circle.svg';
import StarCircleIcon from '@/shared/assets/icons/star-circle.svg';

import s from './bottom-navigation.module.scss';

const navItems = [
  { id: 'home', icon: <HomeIcon />, label: 'Home', path: '/' },
  {
    id: 'courses',
    icon: <PlayIcon />,
    label: 'Play',
    path: '/pre-courses'
  },
  { id: 'tests', icon: <ArchiveIcon />, label: 'Tests', path: '/tests' },
  {
    id: 'help',
    icon: <QuestionCircleIcon />,
    label: 'Help',
    path: '/help'
  },
  {
    id: 'favorite',
    icon: <StarCircleIcon />,
    label: 'Favorite',
    path: '/favorite',
    special: true
  }
];

type BottomNavigationProps = {
  onItemRender?: (index: number, el: HTMLElement | null) => void;
  onFavoriteClick?: () => void;
};

export const BottomNavigation = ({
  onItemRender,
  onFavoriteClick
}: BottomNavigationProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const activeItem =
    navItems.find((item) => {
      if (item.path === '/') {
        return location.pathname === '/';
      }
      if (item.id === 'courses') {
        return (
          location.pathname.startsWith('/pre-courses') ||
          location.pathname.startsWith('/courses')
        );
      }
      return location.pathname.startsWith(item.path);
    })?.id || '';

  const handleNavigation = (value: string) => {
    const item = navItems.find((item) => item.id === value);
    if (!item) return;
    if (item.special) {
      onFavoriteClick?.();
    } else {
      navigate(item.path);
    }
  };

  return (
    <div className={s['nav-container']}>
      <ToggleGroup.Root
        type="single"
        value={activeItem}
        onValueChange={handleNavigation}
        className={s['toggle-group']}
      >
        {navItems.map(({ id, icon, special }, index) => (
          <ToggleGroup.Item
            key={id}
            value={id}
            className={clsx(s['toggle-item'], special && s.special)}
            ref={(el) => onItemRender?.(index, el)}
          >
            {icon}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </div>
  );
};
