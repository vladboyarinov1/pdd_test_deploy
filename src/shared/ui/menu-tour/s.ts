import { CSSProperties } from 'react';

export const getGroupHighlightStyle = (groupRect: DOMRect): CSSProperties => ({
  position: 'fixed',
  top: `${groupRect.top - 5}px`,
  left: `${groupRect.left - 5}px`,
  width: `${groupRect.width + 10}px`,
  height: `${groupRect.height + 10}px`,
  borderRadius: '8px',
  // boxShadow: '2px 2px 5px var(--tertiary)',
  zIndex: 9,
  padding: '10px',
  backgroundColor: 'rgb(187,187,187)',
  pointerEvents: 'none'
});

export const getHighlightStyle = (rect: DOMRect): CSSProperties => ({
  position: 'fixed',
  top: `${rect.top - 5}px`,
  left: `${rect.left - 5}px`,
  width: `${rect.width + 10}px`,
  height: `${rect.height + 10}px`,
  border: '1.5px solid var(--outline)',
  borderRadius: '8px',
  zIndex: 1000,
  backgroundColor: 'rgb(255,255,255)'
});

export const getTooltipStyle = (
  rect: DOMRect,
  computedLeft: number,
  tooltipWidth: number
): CSSProperties => ({
  position: 'fixed',
  top: `${rect.top - 150}px`,
  left: `${computedLeft}px`,
  width: `${tooltipWidth}px`,
  background: 'linear-gradient(135deg, #fdfbfb, #ebedee)',
  padding: '15px',
  borderRadius: '10px',
  boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
  zIndex: 1000,
  textAlign: 'center',
  lineHeight: '1.2',
  pointerEvents: 'auto',
  color: '#153826'
});

export const buttonStyle: CSSProperties = {
  marginTop: '10px',
  padding: '6px 25px',
  fontSize: '16px',
  backgroundColor: 'var(--outline)',
  color: 'rgb(255, 255, 255)',
  border: 'none',
  borderRadius: '20px',
  cursor: 'pointer',
  width: '50%',
  transition: 'background-color 0.3s ease'
};

export const containerStyle: CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'var(--blur)',
  zIndex: 997,
  pointerEvents: 'auto'
};
