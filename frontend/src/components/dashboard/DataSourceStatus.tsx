import { useEffect, useState } from 'react';

import { fetchDataSources, type DataSourcesDto } from '../../lib/mandiApi';
import { DataStatus } from '../ui/DataStatus';

export function DataSourceStatus({ detailed = false }: { detailed?: boolean }) {
  const [source, setSource] = useState<DataSourcesDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchDataSources()
      .then((data) => {
        if (!cancelled) setSource(data);
      })
      .catch(() => {
        if (!cancelled) setError('The market data provider could not be reached.');
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  function retry() {
    setError(null);
    setAttempt((value) => value + 1);
  }

  return (
    <DataStatus
      dataSources={source}
      error={error}
      details={detailed ? 'expanded' : 'none'}
      onRetry={detailed ? retry : undefined}
      showNotice={detailed}
      aboutLink={!detailed}
    />
  );
}

