import {
  forecastRangeLabel,
  periodLabel,
  qualityLabel,
  trendLabel,
} from '../../lib/analysisPresentation';
import type { SellingInsightsDto, TrendDirection } from '../../lib/farmProfileApi';
import { formatInr, toBadgeStatus } from '../../lib/priceAnalytics';
import { Icon, type IconName } from '../ui/Icon';
import { StateMessage } from '../ui/StateMessage';
import { StatusBadge } from '../ui/StatusBadge';
import styles from './ProfileAnalysisView.module.css';

export type PriceInsightPanelProps = {
  /** The observed trend, the estimate, and the wording around them. */
  insights: SellingInsightsDto;
};

const DIRECTION_STYLES: Record<TrendDirection, { className: string; icon: IconName }> = {
  rising: { className: styles.directionUp, icon: 'trend' },
  falling: { className: styles.directionDown, icon: 'trendDown' },
  stable: { className: styles.directionSteady, icon: 'trendFlat' },
  insufficient_data: { className: styles.directionUnknown, icon: 'info' },
};

/**
 * The observed trend, the estimate, and the selling guidance (PRD FR-07).
 *
 * The estimate only appears when the backend produced one. When it did not,
 * the panel says so and explains why, instead of showing a number.
 */
export function PriceInsightPanel({ insights }: PriceInsightPanelProps) {
  const trend = insights.observedTrend;
  const forecast = insights.forecast;
  const direction = trend ? DIRECTION_STYLES[trend.direction] : null;

  return (
    <div className={styles.stack}>
      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>Observed price trend</h4>

        {trend && direction ? (
          <>
            <p className={styles.direction + ' ' + direction.className}>
              <Icon name={direction.icon} /> {trendLabel(trend.direction)}
            </p>
            <p className={styles.note}>{trend.summary}</p>

            <dl className={styles.facts}>
              <div>
                <dt className={styles.factTerm}>Period observed</dt>
                <dd className={styles.factValue}>{periodLabel(trend.period)}</dd>
              </div>
              <div>
                <dt className={styles.factTerm}>Observations used</dt>
                <dd className={styles.factValue}>{trend.observationCount}</dd>
              </div>
              <div>
                <dt className={styles.factTerm}>Price field</dt>
                <dd className={styles.factValue}>Modal price, {trend.unitLabel}</dd>
              </div>
              <div>
                <dt className={styles.factTerm}>Data source</dt>
                <dd className={styles.factValue}>
                  <StatusBadge status={toBadgeStatus(trend.dataStatus)} /> {trend.source}
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <StateMessage
            kind="empty"
            title="No price history for this crop and market"
            detail="A price trend needs recorded observations."
          />
        )}
      </section>

      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>Estimated future price</h4>

        {forecast?.status === 'ok' && forecast.pointEstimate !== null ? (
          <>
            <p className={styles.estimate}>
              {formatInr(forecast.pointEstimate)} {forecast.unitLabel}
            </p>
            <p className={styles.note}>
              Approximate range: {forecastRangeLabel(forecast)} &middot; about{' '}
              {forecast.horizonDays} days ahead
            </p>

            <dl className={styles.facts}>
              <div>
                <dt className={styles.factTerm}>Evidence period</dt>
                <dd className={styles.factValue}>
                  {forecast.evidence
                    ? periodLabel({ from: forecast.evidence.from, to: forecast.evidence.to })
                    : 'no recorded period'}
                </dd>
              </div>
              <div>
                <dt className={styles.factTerm}>Observations behind it</dt>
                <dd className={styles.factValue}>
                  {forecast.evidence?.observations ?? 'Unavailable'}
                </dd>
              </div>
              <div>
                <dt className={styles.factTerm}>Forecast horizon</dt>
                <dd className={styles.factValue}>{forecast.horizonLabel}</dd>
              </div>
              <div>
                <dt className={styles.factTerm}>Data quality</dt>
                <dd className={styles.factValue}>{qualityLabel(forecast.dataQuality)}</dd>
              </div>
            </dl>

            <p className={styles.warning}>
              This is an estimate from the prices that were observed, not an observed price
              and not a promise. Check the price at your own market before you sell.
            </p>
          </>
        ) : (
          <StateMessage
            kind="empty"
            title="Not enough data to estimate"
            detail={forecast?.reason ?? 'Compare the recorded prices above while more observations become available.'}
          />
        )}
      </section>

      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>Selling-period guidance</h4>

        <p className={styles.explanation}>{insights.summary}</p>

        {insights.points.length > 0 ? (
          <ul className={styles.points}>
            {insights.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        ) : null}

        {insights.narrative ? (
          <p className={styles.narrative}>{insights.narrative}</p>
        ) : null}

        {insights.caveats.length > 0 ? (
          <ul className={styles.caveats}>
            {insights.caveats.map((caveat) => (
              <li key={caveat}>{caveat}</li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}
