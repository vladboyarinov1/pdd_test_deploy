import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

import {
  getGroupHighlightStyle,
  getHighlightStyle,
  getTooltipStyle,
  buttonStyle,
  containerStyle
} from './s';

const STORAGE_KEY = 'menuTourCompleted';

const navDescriptions = [
  'Это кнопка "Главная". Она ведет на главную страницу.',
  'Здесь вы найдете видеолекции.',
  'Практикуйтесь с билетами ПДД.',
  'Получите помощь и ответы на вопросы.',
  'Спецпредложение'
];

type MenuTourProps = {
  itemElements: (HTMLElement | null)[];
  onComplete?: () => void;
  visibleInitial?: boolean;
};

export const MenuTour = ({
  itemElements,
  onComplete,
  visibleInitial
}: MenuTourProps) => {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (typeof visibleInitial === 'boolean') return visibleInitial;
    return !localStorage.getItem(STORAGE_KEY);
  });
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (!visible && onComplete) onComplete();
  }, [visible, onComplete]);

  useEffect(() => {
    if (typeof visibleInitial === 'boolean') {
      setVisible(visibleInitial);
    }
  }, [visibleInitial]);

  if (!visible) return null;

  const els = itemElements.filter((el): el is HTMLElement => el !== null);
  const descriptions = navDescriptions.slice(0, els.length);
  if (els.length === 0) return null;
  const stepsCount = descriptions.length;

  const currentEl = els[currentStep];
  const currentDesc = descriptions[currentStep];

  const firstRect = els[0].getBoundingClientRect();
  const groupRect = els.slice(1).reduce((acc: DOMRect, el) => {
    const r = el.getBoundingClientRect();
    return new DOMRect(
      Math.min(acc.left, r.left),
      Math.min(acc.top, r.top),
      Math.max(acc.right, r.right) - Math.min(acc.left, r.left),
      Math.max(acc.bottom, r.bottom) - Math.min(acc.top, r.top)
    );
  }, firstRect);
  const groupHighlightStyle = getGroupHighlightStyle(groupRect);

  const rect = currentEl.getBoundingClientRect();
  const highlightStyle = getHighlightStyle(rect);
  const tooltipWidth = 253;
  const margin = 10;
  let left = rect.left + rect.width / 2 - tooltipWidth / 2;
  if (left < margin) left = margin;
  if (left + tooltipWidth > window.innerWidth - margin) {
    left = window.innerWidth - tooltipWidth - margin;
  }
  const tooltipStyle = getTooltipStyle(rect, left, tooltipWidth);

  const handleNext = () => {
    if (currentStep < stepsCount - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      localStorage.setItem(STORAGE_KEY, 'true');
      setVisible(false);
    }
  };

  return (
    <div style={containerStyle}>
      <motion.div
        style={groupHighlightStyle}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      />
      <motion.div
        style={highlightStyle}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />
      <motion.div
        style={tooltipStyle}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p>{currentDesc}</p>
        <button style={buttonStyle} onClick={handleNext}>
          {currentStep < stepsCount - 1 ? 'Далее' : 'Завершить'}
        </button>
      </motion.div>
    </div>
  );
};
