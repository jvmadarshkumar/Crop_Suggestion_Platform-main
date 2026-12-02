import { Link } from 'react-router-dom';

import { formatTimestamp } from '../../lib/dateFormatting';
import type { DataSourcesDto } from '../../lib/mandiApi';
import { toBadgeStatus } from '../../lib/priceAnalytics';
import { Button } from './Button';
import { Icon } from './Icon';
import { StateMessage } from './StateMessage';
import { StatusBadge } from './StatusBadge';
import styles from './DataStatus.module.css';

type DataStatusProps = {
  dataSources: DataSourcesDto | null;
  error?: string | null;
  onRetry?: () => void;
  details?: 'none' | 'collapsed' | 'expanded';
  showNotice?: boolean;
  aboutLink?: boolean;
};

export function DataStatus({
  dataSources,
  error,
  onRetry,
  details = 'none',
  showNotice = true,
  aboutLink = true,
}: DataStatusProps) {
  if (!dataSources && !error) {
    return details === 'none' ? (
      <span className={styles.checking} role="status">Checking data source…</span>
    ) : (
      <StateMessage kind="loading" title="Checking the data source" />
    );
  }

  const status = error || !dataSources ? 'unavailable' : toBadgeStatus(dataSources.dataStatus);
  const notice = error ?? dataSources?.notice;

  const providerDetails = dataSources && !error && details !== 'none' ? (
    <dl className={styles.definition}>
      <dt>Provider</dt>
      <dd>{dataSources.provider.displayName}</dd>
      <dt>Mode</dt>
      <dd>{dataSources.provider.mode === 'demo' ? 'Demo' : 'Live provider'}</dd>
      <dt>Attribution</dt>
      <dd>{dataSources.source.attribution}</dd>
      <dt>Checked</dt>
      <dd><time dateTime={dataSources.checkedAt}>{formatTimestamp(dataSources.checkedAt)}</time></dd>
      <dt>Upstream check</dt>
      <dd>{dataSources.upstream.message}</dd>
    </dl>
  ) : null;

  return (
    <div className={styles.status}>
      <div className={styles.row}>
        <div className={styles.message} role="status">
          <StatusBadge status={status} />
          {showNotice && notice ? <span>{notice}</span> : null}
        </div>
        {aboutLink ? (
          <Link className={styles.about} to="/data-sources">
            About this data <Icon name="arrow" />
          </Link>
        ) : null}
        {error && onRetry ? (
          <Button variant="ghost" size="sm" onClick={onRetry}>Try again</Button>
        ) : null}
      </div>

      {providerDetails && details === 'collapsed' ? (
        <details className={styles.details}>
          <summary>Details <Icon name="chevron" /></summary>
          {providerDetails}
        </details>
      ) : providerDetails}
    </div>
  );
}

