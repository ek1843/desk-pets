import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import PageGuard, { SettingsGuard } from './components/layout/PageGuard';
import HomePage from './pages/HomePage';
import VotePage from './pages/VotePage';
import ReferralPage from './pages/ReferralPage';
import OffersPage from './pages/OffersPage';
import TbdPage from './pages/TbdPage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route
            path="/vote"
            element={
              <PageGuard pageId="vote">
                <VotePage />
              </PageGuard>
            }
          />
          <Route
            path="/referral-program"
            element={
              <PageGuard pageId="referral">
                <ReferralPage />
              </PageGuard>
            }
          />
          <Route
            path="/exciting-offers"
            element={
              <PageGuard pageId="offers">
                <OffersPage />
              </PageGuard>
            }
          />
          <Route
            path="/tbd"
            element={
              <PageGuard pageId="tbd">
                <TbdPage />
              </PageGuard>
            }
          />
          <Route
            path="/settings"
            element={
              <SettingsGuard>
                <SettingsPage />
              </SettingsGuard>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
