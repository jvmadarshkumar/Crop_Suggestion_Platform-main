import { useRef } from 'react';

import { PageHeader } from '../components/layout/PageHeader';
import { MarketComparisonChart } from '../components/mandi/MarketComparisonChart';
import { MandiFilterBar } from '../components/mandi/MandiFilterBar';
import { ObservationsTable } from '../components/mandi/ObservationsTable';
import { Pagination } from '../components/mandi/Pagination';
import { PriceSummaryCards } from '../components/mandi/PriceSummaryCards';
import { PriceTrendChart } from '../components/mandi/PriceTrendChart';
import { RelevantMarkets } from '../components/mandi/RelevantMarkets';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Icon } from '../components/ui/Icon';
import { StateMessage } from '../components/ui/StateMessage';
import { DataStatus } from '../components/ui/DataStatus';
import { useMandiDashboard } from '../lib/useMandiDashboard';
import { formatDateRange } from '../lib/dateFormatting';
import styles from './pages.module.css';

/**
 * The mandi price dashboard.
 *
 * Every figure on this page comes from the backend: the filter bar drives
 * the price list, the summary is calculated from the records that are on
 * screen, the comparison and the trend chart use the same records, and the
 * status of the data source is read from the API. Nothing here is a
 * placeholder number (PRD FR-01, FR-03, FR-04, FR-05).
 */
export function MandiPricesPage() {
  const dashboard = useMandiDashboard();
  const trendTarget = useRef<HTMLElement>(null);
  const firstObservation = dashboard.observations[0];
  const priceFailure = dashboard.pricesError;
  const sourceFailure = dashboard.dataSourcesError;

  const cropOptions = dashboard.crops.map((crop) => ({
    slug: crop.slug,
    name: crop.name,
  }));

  const marketOptions = dashboard.markets
    .filter(
      (market) =>
        !dashboard.filters.state || market.state === dashboard.filters.state,
    )
    .filter(
      (market) =>
        !dashboard.filters.district || market.district === dashboard.filters.district,
    )
    .map((market) => ({ slug: market.slug, name: market.name }));

  const selectedCropName =
    dashboard.crops.find((crop) => crop.slug === dashboard.resolvedCrop)?.name ??
    dashboard.filters.crop;

  const selectedMarketName =
    dashboard.markets.find((market) => market.slug === dashboard.filters.market)?.name ??
    dashboard.filters.market;

  function selectMarket(marketSlug: string) {
    dashboard.applyFilters({ ...dashboard.filters, market: marketSlug });
  }

  function openPriceTrend(market: string, crop = dashboard.filters.crop) {
    dashboard.applyFilters({ ...dashboard.filters, crop, market });
    trendTarget.current?.focus({ preventScroll: true });
    trendTarget.current?.scrollIntoView({ block: 'start' });
  }

  return (
    <div className={styles.stack}>
      <PageHeader
        icon="trend"
        title="Mandi prices"
        description="Compare wholesale prices, explore market activity, and follow price trends by crop."
        aside={dashboard.dataSources || dashboard.dataSourcesError ? (
          <DataStatus
            dataSources={dashboard.dataSources}
            error={dashboard.dataSourcesError}
            showNotice={false}
            aboutLink={false}
          />
        ) : null}
      />

      {priceFailure ? (
        <StateMessage
          kind="error"
          title="Market prices can’t be loaded right now"
          detail={sourceFailure ? 'Check that the server is running, then try again.' : priceFailure}
          onRetry={dashboard.retry}
        />
      ) : null}

      <Card title="Filter markets and prices">
        <MandiFilterBar
          values={dashboard.filters}
          resolvedCrop={dashboard.resolvedCrop}
          onChange={dashboard.applyFilters}
          cropOptions={cropOptions}
          stateOptions={dashboard.stateOptions}
          districtOptions={dashboard.districtOptions}
          marketOptions={marketOptions}
          onReset={dashboard.resetFilters}
        />
      </Card>

      <section aria-labelledby="price-overview-title">
        <h2 className={styles.sectionHeading} id="price-overview-title">Price overview</h2>
        {priceFailure ? <StateMessage kind="empty" title="Price summary unavailable" /> : (
          <PriceSummaryCards
            summary={dashboard.summary}
            cropLabel={selectedCropName}
            loading={dashboard.pricesLoading}
            error={null}
            onRetry={dashboard.retry}
          />
        )}
      </section>

      <div className={styles.chartGrid}>
        <Card
          title="Market comparison"
          description="The newest price of the selected crop in every matching market."
        >
          {priceFailure && dashboard.comparisonError ? (
            <StateMessage kind="empty" title="Market comparison unavailable" />
          ) : (
            <MarketComparisonChart
              comparison={dashboard.comparison}
              cropLabel={selectedCropName}
              selectedMarket={dashboard.filters.market}
              loading={dashboard.comparisonLoading}
              error={dashboard.comparisonError}
              onRetry={dashboard.retry}
              onSelectMarket={openPriceTrend}
            />
          )}
        </Card>

        <section className={styles.trendTarget} ref={trendTarget} tabIndex={-1} aria-label="Price trend">
          <Card
            title="Price trend"
            description="The recorded observations of one crop at one market over time."
          >
            {priceFailure && dashboard.seriesError ? (
              <StateMessage kind="empty" title="Price trend unavailable" />
            ) : (
              <PriceTrendChart
                points={dashboard.chartPoints}
                series={dashboard.series}
                loading={dashboard.seriesLoading}
                error={dashboard.seriesError}
                cropLabel={selectedCropName}
                marketLabel={selectedMarketName}
                onRetry={dashboard.retry}
                startAction={firstObservation ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openPriceTrend(
                      firstObservation.market.slug,
                      dashboard.filters.crop || firstObservation.crop.name,
                    )}
                  >
                    View {firstObservation.crop.name} at {firstObservation.market.name}
                    <Icon name="arrow" />
                  </Button>
                ) : null}
              />
            )}
          </Card>
        </section>
      </div>

      <Card
        title="Price observations"
        description={'Newest first · ' + formatDateRange(dashboard.filters.from, dashboard.filters.to)}
      >
        {priceFailure ? <StateMessage kind="empty" title="Price observations unavailable" /> : (
          <>
            <ObservationsTable
              observations={dashboard.observations}
              loading={dashboard.pricesLoading}
              error={null}
              onRetry={dashboard.retry}
              onSelectMarket={selectMarket}
            />

            <Pagination
              page={dashboard.page}
              pageCount={dashboard.pageCount}
              total={dashboard.totalObservations}
              loading={dashboard.pricesLoading}
              onChange={dashboard.goToPage}
            />
          </>
        )}
      </Card>

      <Card
        title="Relevant markets"
        description="The markets that match the selected location, with their latest recorded price."
      >
        {priceFailure && dashboard.relevantMarkets.length === 0 ? (
          <StateMessage kind="empty" title="Relevant markets unavailable" />
        ) : (
          <RelevantMarkets
            markets={dashboard.relevantMarkets}
            loading={dashboard.pricesLoading}
            error={null}
            onRetry={dashboard.retry}
            onSelectMarket={selectMarket}
          />
        )}
      </Card>

      <section className={styles.providerStrip} aria-label="Market data provider">
        <DataStatus
          dataSources={dashboard.dataSources}
          error={dashboard.dataSourcesError}
          onRetry={priceFailure ? undefined : dashboard.retry}
          details="collapsed"
          showNotice={!priceFailure || !sourceFailure}
        />
      </section>
    </div>
  );
}
