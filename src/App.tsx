import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppShell } from './components/AppShell';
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

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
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
            <Route path="/admin" element={<AdminStudioPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </AppProvider>
    </BrowserRouter>
  );
};

export default App;
