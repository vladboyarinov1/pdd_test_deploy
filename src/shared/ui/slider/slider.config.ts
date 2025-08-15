import carYieldTurn from '@/shared/assets/icons/carYieldTurn.webp?url';
import cone from '@/shared/assets/icons/cone.webp?url';
import carParking from '@/shared/assets/icons/second.webp?url';
import drivingCheckList from '@/shared/assets/icons/third.webp?url';
import trafficLight from '@/shared/assets/icons/traffic-light.webp?url';
import volumetricPlay from '@/shared/assets/icons/volumetric-play.webp?url';

export const topVariant = {
  hidden: { transform: 'translate(-50%, -150%)', opacity: 0 },
  visible: {
    transform: 'translate(-50%, -60%)',
    opacity: 1,
    transition: { duration: 2, ease: 'easeOut' }
  }
};

export const leftVariant = {
  hidden: { transform: 'translate(-150%, -25%)', opacity: 0 },
  visible: {
    transform: 'translate(-90%, -25%)',
    opacity: 1,
    transition: { duration: 2, ease: 'easeOut' }
  }
};

export const rightVariant = {
  hidden: { transform: 'translate(50%, -50%)', opacity: 0 },
  visible: {
    transform: 'translate(-25%, -50%)',
    opacity: 1,
    transition: { duration: 2, ease: 'easeOut' }
  }
};

export const slides = [
  {
    content: 'Добро пожаловать в онлайн-автошколу ПДД.ТВ!',
    images: {
      top: volumetricPlay,
      left: cone,
      right: trafficLight
    }
  },
  {
    content: 'Смотрите обучающие лекции онлайн',
    images: {
      carParking: carParking
    }
  },
  {
    content: 'Тренируйтесь по билетам для категорий AB и CD',
    images: {
      drivingCheckList: drivingCheckList
    }
  },
  {
    content: 'Сдайте пробный экзамен для своей категории',
    images: {
      carYieldTurnSigns: carYieldTurn
    }
  }
];
