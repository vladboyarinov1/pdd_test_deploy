import React from 'react';
import s from './traffic-sign.module.scss';

interface Props {
  sign: string;
  label: string;
  size?: string;
  type?: 'sign' | 'marking';
}

export const TrafficSign: React.FC<Props> = ({
  sign,
  label,
  size = '80px',
  type = 'sign'
}) => {
  const folder = type === 'marking' ? 'markings' : 'signs';
  const fileName = type === 'marking' ? `${sign}r.svg` : `${sign}.svg`;

  return (
    <div className={s.wrapper}>
      <img
        src={`/${folder}/${fileName}`}
        alt={`${label}`}
        className={s.img}
        style={{ width: size, height: size }}
      />
      <div className={s.label}>{label}</div>
    </div>
  );
};
