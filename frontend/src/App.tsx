import { useEffect, useState } from 'react';
import { Outlet, Route, Routes } from 'react-router-dom';

import { AppShell } from './components/layout/AppShell';
import { readAccountSession, type Account } from './lib/accountApi';
import { CropSuggestionsPage } from './pages/CropSuggestionsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DataSourcesPage } from './pages/DataSourcesPage';
import { LoginPage } from './pages/LoginPage';
import { MandiPricesPage } from './pages/MandiPricesPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  const [account, setAccount] = useState<Account | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    readAccountSession()
      .then((session) => {
        if (!cancelled) setAccount(session.account);
      })
      .catch(() => {
        // Visitors can still use the public workspace while the account API is unavailable.
        if (!cancelled) setAccount(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage account={account} onAccountChange={setAccount} />} />
      <Route element={<AppShell signedIn={Boolean(account)}><Outlet /></AppShell>}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/mandi-prices" element={<MandiPricesPage />} />
        <Route path="/crop-suggestions" element={<CropSuggestionsPage />} />
        <Route path="/data-sources" element={<DataSourcesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;

