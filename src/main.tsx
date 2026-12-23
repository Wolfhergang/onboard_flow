import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { CATALOG_MAX_AGE, queryCacheBuster, queryClient, queryPersister } from './lib/queryClient';
import './i18n';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: queryPersister, maxAge: CATALOG_MAX_AGE, buster: queryCacheBuster }}
    >
      <App />
    </PersistQueryClientProvider>
  </StrictMode>,
);
