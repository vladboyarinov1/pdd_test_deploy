import * as ToggleGroup from '@radix-ui/react-toggle-group';
import clsx from 'clsx';

import styles from './toggle-switch.module.scss';

type ToggleSwitchProps = {
  options: string[];
  value: string;
  onChange: (value: string) => void;
};

export const ToggleSwitch = ({
  options,
  value,
  onChange
}: ToggleSwitchProps) => {
  return (
    <ToggleGroup.Root
      type="single"
      className={styles['toggle-group']}
      value={value}
      onValueChange={(val) => val && onChange(val)}
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option}
          value={option}
          className={clsx(
            styles['toggle-item'],
            value === option && styles.active
          )}
        >
          <span className={styles['toggle-item-text']}>{option}</span>
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
};
