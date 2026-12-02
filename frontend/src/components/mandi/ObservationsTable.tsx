import type { PriceObservationDto } from '../../lib/mandiApi';
import { formatInr, formatObservationDate, toBadgeStatus } from '../../lib/priceAnalytics';
import { StateMessage } from '../ui/StateMessage';
import { StatusBadge } from '../ui/StatusBadge';
import styles from './ObservationsTable.module.css';

const rangeEnd = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

export type ObservationsTableProps = {
  observations: PriceObservationDto[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectMarket?: (marketSlug: string) => void;
};

export function ObservationsTable({ observations, loading, error, onRetry, onSelectMarket }: ObservationsTableProps) {
  if (error) {
    return <StateMessage kind="error" title="Could not load the price observations" detail={error} onRetry={onRetry} />;
  }

  if (loading && observations.length === 0) {
    return <StateMessage kind="loading" loadingLayout="table" title="Loading price observations" />;
  }

  if (observations.length === 0) {
    return (
      <StateMessage
        kind="empty"
        title="No observations match these filters"
        detail="Clear a filter or widen the date range to see more prices."
      />
    );
  }

  const first = observations[0];
  const sameUnit = observations.every(({ unit, unitLabel, currency }) =>
    unit === first.unit && unitLabel === first.unitLabel && currency === first.currency,
  );
  const commonUnit = sameUnit ? first.unitLabel : null;

  return (
    <div className={styles.tableArea}>
      <p className={styles.scrollHint}>Scroll sideways to see all columns.</p>
      <div className={styles.wrap} tabIndex={0} role="region" aria-label="Scrollable price observations">
        <table className={styles.table}>
          <caption>{commonUnit ? 'Prices in ' + commonUnit : 'Units are shown beside each modal price.'}</caption>
          <thead>
            <tr>
              <th scope="col">Crop</th>
              <th scope="col">Market</th>
              <th scope="col">Observed on</th>
              <th scope="col" className={styles.priceColumn}>Modal price</th>
              <th scope="col" className={styles.priceColumn}>Price range</th>
              <th scope="col">Source</th>
            </tr>
          </thead>
          <tbody>
            {observations.map((observation) => (
              <tr key={[observation.crop.slug, observation.crop.variety, observation.crop.grade, observation.market.slug, observation.observedAt, observation.source].join('|')}>
                <td className={styles.cropName}>{observation.crop.name}</td>
                <td>
                  {onSelectMarket ? (
                    <button
                      type="button"
                      className={styles.marketButton}
                      onClick={() => onSelectMarket(observation.market.slug)}
                    >
                      {observation.market.name}
                    </button>
                  ) : observation.market.name}
                  <span className={styles.location}>
                    {observation.market.locality ? observation.market.locality + ', ' : ''}
                    {observation.market.district}, {observation.market.state}
                  </span>
                </td>
                <td className={styles.date}>
                  <time dateTime={observation.observedAt}>{formatObservationDate(observation.observedAt)}</time>
                </td>
                <td className={styles.priceColumn}>
                  <strong>{formatInr(observation.modalPrice)}</strong>
                  {commonUnit ? null : <span className={styles.location}>{observation.unitLabel}</span>}
                </td>
                <td className={styles.priceColumn}>
                  {formatInr(observation.minPrice)} – {rangeEnd.format(observation.maxPrice)}
                </td>
                <td>
                  <span title={observation.source}>
                    <StatusBadge status={toBadgeStatus(observation.dataStatus)} />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

