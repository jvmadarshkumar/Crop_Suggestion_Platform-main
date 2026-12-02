import type { ReactNode } from 'react';
import styles from './StatCard.module.css';

type StatCardProps = {
  label: string;
  value: ReactNode;
  featured?: boolean;
  unit?: string;
};

export function StatCard({ label, value, featured = false, unit }: StatCardProps) {
  return (
    <div className={featured ? styles.card + ' ' + styles.featured : styles.card}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.value}>
        {value}
        {unit ? <span className={styles.unit}>{unit}</span> : null}
      </dd>
    </div>
  );
}

