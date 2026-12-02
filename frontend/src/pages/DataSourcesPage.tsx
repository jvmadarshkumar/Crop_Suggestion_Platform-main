import { DataSourceStatus } from '../components/dashboard/DataSourceStatus';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';
import styles from './pages.module.css';

const STATUS_NOTES = [
  { status: 'live', meaning: 'Fetched from a verified provider for the request.' },
  { status: 'recent', meaning: 'A previously recorded observation, shown with its date.' },
  { status: 'demo', meaning: 'Sample data for exploring the dashboard. These are demonstration prices.' },
  { status: 'unavailable', meaning: 'The data source could not provide records.' },
] as const;

export function DataSourcesPage() {
  return (
    <div className={styles.stack}>
      <PageHeader
        icon="database"
        title="About the data"
        description="Check the active market data provider and what each price label means."
      />

      <Card title="Active market data provider">
        <DataSourceStatus detailed />
      </Card>

      <div className={styles.detailGrid}>
        <Card title="Data status labels">
          <dl className={styles.definition}>
            {STATUS_NOTES.map(({ status, meaning }) => (
              <div key={status}>
                <dt><StatusBadge status={status} /></dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card title="How price estimates work">
          <p className={styles.method}>
            A seven-day estimate needs at least seven observations across five different
            dates and seven calendar days for the same crop, market, and unit. When
            there is too little history, the app shows <strong>Not enough data to estimate</strong>.
          </p>
        </Card>
      </div>
    </div>
  );
}

