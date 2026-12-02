import type { ButtonProps } from './Button';
import { Button } from './Button';
import styles from './Chip.module.css';

type ChipProps = Omit<ButtonProps, 'variant' | 'size' | 'block' | 'className' | 'aria-pressed'> & {
  pressed?: boolean;
};

export function Chip({ pressed, ...props }: ChipProps) {
  return <Button {...props} variant="secondary" size="sm" className={styles.chip} data-chip="" aria-pressed={pressed} />;
}

