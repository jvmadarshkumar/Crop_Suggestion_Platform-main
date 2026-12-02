import type { ReactNode } from 'react';

import { Button } from './Button';
import { Icon } from './Icon';
import styles from './StateMessage.module.css';

export type StateMessageProps = {
  kind: 'loading' | 'empty' | 'error';
  loadingLayout?: 'standard' | 'stats' | 'chart' | 'table';
  title: string;
  detail?: string;
  onRetry?: () => void;
  children?: ReactNode;
};

export function StateMessage({ kind, title, detail, onRetry, children, loadingLayout = 'standard' }: StateMessageProps) {
  const loading = kind === 'loading';
  const error = kind === 'error';
  const skeletonCount = { standard: 3, stats: 3, chart: 1, table: 12 }[loadingLayout];

  return (
    <div className={styles.state} data-kind={kind} data-layout={loading ? loadingLayout : undefined}>
      {loading ? (
        <div className={styles.skeleton} aria-hidden="true">
          {Array.from({ length: skeletonCount }, (_, index) => <span key={index} />)}
        </div>
      ) : (
        <span className={styles.icon}>
          <Icon name={error ? 'info' : 'search'} />
        </span>
      )}

      <div className={loading && loadingLayout !== 'standard' ? 'visually-hidden' : styles.content}>
        <div role={error ? 'alert' : 'status'}>
          <p className={styles.title}>{title}</p>
          {detail ? <p className={styles.detail}>{detail}</p> : null}
        </div>
        {children || onRetry ? (
          <div className={styles.actions}>
            {children}
            {onRetry ? (
              <Button variant="secondary" size="sm" onClick={onRetry}>Try again</Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

