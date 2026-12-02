import { formatInr, type PriceSummary } from '../../lib/priceAnalytics';
import { StateMessage } from '../ui/StateMessage';
import { StatCard } from '../ui/StatCard';
import styles from './PriceSummaryCards.module.css';

/**
 * The minimum, maximum, and average price of the observations on screen.
 *
 * Every figure is calculated from the records the API returned. When there
 * is nothing to calculate the component says so instead of showing a zero.
 */

export type PriceSummaryCardsProps = {
  summary: PriceSummary | null;
  cropLabel?: string;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
};

export function PriceSummaryCards({
  summary,
  cropLabel = '',
  loading,
  error,
  onRetry,
}: PriceSummaryCardsProps) {
  if (error) {
    return (
      <StateMessage
        kind="error"
        title="Could not calculate the price summary"
        detail={error}
        onRetry={onRetry}
      />
    );
  }

  if (loading && !summary) {
    return (
      <StateMessage
        kind="loading"
        loadingLayout="stats"
        title="Working out the price range"
        detail="The minimum, maximum, and average are calculated from the records that match the filters."
      />
    );
  }

  if (!summary) {
    return (
      <StateMessage
        kind="empty"
        title="No prices to summarise"
        detail="Choose a crop and a date range to see the minimum, maximum, and average price."
      />
    );
  }

  const observations = summary.count === 1 ? 'observation' : 'observations';
  const unit = summary.unitLabel.replace(/^INR /, '');

  return (
    <div>
      <dl className={styles.grid}>
        <StatCard label="Minimum price" value={formatInr(summary.minPrice)} unit={unit} />
        <StatCard label="Maximum price" value={formatInr(summary.maxPrice)} unit={unit} />
        <StatCard label="Average modal price" value={formatInr(summary.averageModalPrice)} unit={unit} featured />
      </dl>

      <p className={styles.footnote}>
        <strong>{cropLabel || 'Across all crops'}</strong>
        {cropLabel
          ? ' · ' + summary.count.toLocaleString('en-IN') + ' ' + observations + ' on this page.'
          : ' · Select a crop for a meaningful price range.'}
        {summary.mixedUnits
          ? ' Observations recorded in another unit were left out, because prices in different units cannot be averaged together.'
          : ''}
      </p>
    </div>
  );
}
