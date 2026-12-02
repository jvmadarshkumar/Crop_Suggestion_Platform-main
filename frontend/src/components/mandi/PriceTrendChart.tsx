import type { ReactNode } from 'react';

import type { PriceSeriesDto } from '../../lib/mandiApi';
import { formatDateRange, toBadgeStatus, type ChartPoint } from '../../lib/priceAnalytics';
import { UplotChart } from '../charts/UplotChart';
import { StateMessage } from '../ui/StateMessage';
import { StatusBadge } from '../ui/StatusBadge';
import styles from './PriceTrendChart.module.css';

/**
 * The price trend of one crop at one market.
 *
 * A line is only drawn when the source really returned more than one
 * observation. With a single point there is no movement to show, so the
 * component says that instead of drawing a line that invents a trend
 * (PRD FR-04).
 */

export type PriceTrendChartProps = {
  points: ChartPoint[];
  series: PriceSeriesDto | null;
  loading: boolean;
  error: string | null;
  /** The crop the farmer selected. */
  cropLabel: string;
  /** The market the farmer selected. */
  marketLabel: string;
  onRetry: () => void;
  /** Opens the history for a matching price observation. */
  startAction?: ReactNode;
};

export function PriceTrendChart({
  points,
  series,
  loading,
  error,
  cropLabel,
  marketLabel,
  onRetry,
  startAction,
}: PriceTrendChartProps) {
  if (error) {
    return (
      <StateMessage
        kind="error"
        title="Could not load the price history"
        detail={error}
        onRetry={onRetry}
      />
    );
  }

  if (!cropLabel || !marketLabel) {
    return (
      <StateMessage
        kind="empty"
        title="Choose a crop and market"
        detail={startAction
          ? 'Pick both in the filters, or start with a recorded price.'
          : 'Select a crop and a market in the filters above.'}
      >
        {startAction}
      </StateMessage>
    );
  }

  if (loading && points.length === 0) {
    return (
      <StateMessage
        kind="loading"
        loadingLayout="chart"
        title="Loading the price history"
        detail="The observations for this crop at this market are collected."
      />
    );
  }

  if (points.length < 2) {
    return (
      <StateMessage
        kind="empty"
        title="Not enough observations for a trend"
        detail={
          points.length === 1
            ? 'Only one observation is available for this crop and market. A trend needs at least two observations.'
            : 'No observation was found for this crop at this market in the selected date range.'
        }
      />
    );
  }

  const unitLabel = series?.series.unitLabel ?? 'INR per quintal';
  const observedDates = formatDateRange(points[0].observedAt, points[points.length - 1].observedAt);

  return (
    <div>
      <UplotChart
        title="Modal price over time"
        description={'Modal price in ' + unitLabel + ' · ' + observedDates}
        yLabel={'Modal price (' + unitLabel + ')'}
        seriesLabel="Modal price"
        points={points}
        ariaLabel={
          'Line chart of the modal price of ' +
          cropLabel +
          ' at ' +
          marketLabel +
          ' over ' +
          points.length +
          ' observations, in ' +
          unitLabel +
          '.'
        }
      />

      <p className={styles.footnote}>
        {series ? <StatusBadge status={toBadgeStatus(series.dataSource.dataStatus)} /> : null}
        <span>{points.length} observations of {cropLabel} at {marketLabel}.</span>
      </p>
    </div>
  );
}
