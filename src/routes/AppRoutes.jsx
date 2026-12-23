import { Routes, Route } from 'react-router-dom';
import LandingPage from '../pages/landing/LandingPage';
import App from '../App';
import NotFoundPage from '../pages/NotFoundPage';
import PricingPage from '../pages/PricingPage';
import AdminPage from '../pages/AdminPage';
import ScrollToTop from './ScrollToTop';
import { ROUTES } from './paths';

export default function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path={ROUTES.HOME} element={<LandingPage />} />
        <Route path={ROUTES.CHECK} element={<App />} />
        <Route path={ROUTES.PRICING} element={<PricingPage />} />
        <Route path={ROUTES.ADMIN} element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}