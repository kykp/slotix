import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { BookingPage } from '@pages/booking';
import { FavoritesPage } from '@pages/favorites';
import { HomePage } from '@pages/home';
import { MasterBookingsPage } from '@pages/master-bookings';
import { MasterDashboardPage } from '@pages/master-dashboard';
import { MasterProfileEditPage } from '@pages/master-profile-edit';
import { MasterProfilePage } from '@pages/master-profile';
import { MasterSchedulePage } from '@pages/master-schedule';
import { MasterServiceFormPage } from '@pages/master-service-form';
import { MasterServicesPage } from '@pages/master-services';
import { MyBookingsPage } from '@pages/my-bookings';
import { ProfilePage } from '@pages/profile';
import { SearchPage } from '@pages/search';
import { ROUTES } from '@shared/config';
import { AppHeader } from '@widgets/app-header';
import { MasterTabBar } from '@widgets/master-tab-bar';
import { TabBar } from '@widgets/tab-bar';

import styles from './App.module.css';

const HIDE_TAB_BAR_PREFIXES = ['/master/', '/booking/'];
const HIDE_CABINET_TAB_PREFIXES = ['/m/services/new', '/m/services/'];

const isCabinetRoute = (pathname: string): boolean =>
  pathname === ROUTES.CABINET || pathname.startsWith('/m/');

const shouldHideCabinetTab = (pathname: string): boolean =>
  HIDE_CABINET_TAB_PREFIXES.some((prefix) => pathname.startsWith(prefix)) &&
  pathname !== ROUTES.CABINET_SERVICES;

export const App = () => {
  const location = useLocation();
  const inCabinet = isCabinetRoute(location.pathname);
  const hideClientTab = inCabinet
    ? true
    : HIDE_TAB_BAR_PREFIXES.some((prefix) => location.pathname.startsWith(prefix));
  const hideCabinetTab = inCabinet && shouldHideCabinetTab(location.pathname);

  return (
    <div className={styles.app}>
      <AppHeader />
      <main className={styles.content}>
        <Routes>
          <Route path={ROUTES.HOME} element={<HomePage />} />
          <Route path={ROUTES.MASTER} element={<MasterProfilePage />} />
          <Route path={ROUTES.BOOKING} element={<BookingPage />} />
          <Route path={ROUTES.SEARCH} element={<SearchPage />} />
          <Route path={ROUTES.FAVORITES} element={<FavoritesPage />} />
          <Route path={ROUTES.MY_BOOKINGS} element={<MyBookingsPage />} />
          <Route path={ROUTES.PROFILE} element={<ProfilePage />} />

          <Route path={ROUTES.CABINET} element={<MasterDashboardPage />} />
          <Route path={ROUTES.CABINET_BOOKINGS} element={<MasterBookingsPage />} />
          <Route path={ROUTES.CABINET_SERVICES} element={<MasterServicesPage />} />
          <Route path={ROUTES.CABINET_SERVICE_NEW} element={<MasterServiceFormPage />} />
          <Route path={ROUTES.CABINET_SERVICE_EDIT} element={<MasterServiceFormPage />} />
          <Route path={ROUTES.CABINET_SCHEDULE} element={<MasterSchedulePage />} />
          <Route path={ROUTES.CABINET_PROFILE} element={<MasterProfileEditPage />} />

          <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
        </Routes>
      </main>
      {inCabinet ? (hideCabinetTab ? null : <MasterTabBar />) : hideClientTab ? null : <TabBar />}
    </div>
  );
};
