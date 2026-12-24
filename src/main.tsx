import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.tsx';
import AdminApp from './pages/admin/AdminApp';
import { KeysProvider } from './context/KeysContext';
import { SiteDataProvider } from './context/SiteDataContext';
import { getGiftSlug } from './lib/giftHost';
import './index.css';

// Gift subdomains (<name>.sogki.dev) get their own lightweight app: no portfolio
// providers, no admin routes. Loaded lazily so the portfolio bundle doesn't pay for it.
const GiftApp = lazy(() => import('./pages/gift/GiftApp'));

const giftSlug = getGiftSlug();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {giftSlug ? (
      <Suspense fallback={<div className="min-h-screen bg-void" />}>
        <GiftApp slug={giftSlug} />
      </Suspense>
    ) : (
      <BrowserRouter>
        <KeysProvider>
          <SiteDataProvider>
            <Routes>
              <Route path="/admin/*" element={<AdminApp />} />
              <Route path="/*" element={<App />} />
            </Routes>
          </SiteDataProvider>
        </KeysProvider>
      </BrowserRouter>
    )}
  </StrictMode>
);
