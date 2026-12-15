import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ClerkProvider } from '@clerk/react';
import { AppProvider } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { AdminClerkGate } from './components/AdminClerkGate';
import { HomePage } from './pages/HomePage';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { WinterHubsPage } from './pages/WinterHubsPage';
import { WorkPage } from './pages/WorkPage';
import { PlaybookPage } from './pages/PlaybookPage';
import { TaxesCompliancePage } from './pages/TaxesCompliancePage';
import { FamilyPage } from './pages/FamilyPage';
import { SourcesPage } from './pages/SourcesPage';
import { JournalPage } from './pages/JournalPage';
import { AdminStudioPage } from './pages/AdminStudioPage';
import { CLERK_PUBLISHABLE_KEY, IS_CLERK_CONFIGURED } from './utils/clerkConfig';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const AppRoutes: React.FC = () => (
  <BrowserRouter>
    <AppProvider>
      <ScrollToTop />
      <AppShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/calculators" element={<CalculatorsPage />} />
          <Route path="/winter-hubs" element={<WinterHubsPage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/playbook" element={<PlaybookPage />} />
          <Route path="/taxes-compliance" element={<TaxesCompliancePage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/family" element={<FamilyPage />} />
          <Route path="/sources" element={<SourcesPage />} />
          <Route
            path="/admin/*"
            element={
              <AdminClerkGate>
                <AdminStudioPage />
              </AdminClerkGate>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </AppProvider>
  </BrowserRouter>
);

export const App: React.FC = () => {
  if (!IS_CLERK_CONFIGURED) {
    return <AppRoutes />;
  }
  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} afterSignOutUrl="/">
      <AppRoutes />
    </ClerkProvider>
  );
};

export default App;
