export const ROUTES = {
  HOME: '/',
  SEARCH: '/search',
  MASTER: '/master/:id',
  BOOKING: '/booking/:masterId',
  MY_BOOKINGS: '/bookings',
  FAVORITES: '/favorites',
  PROFILE: '/profile',

  CABINET: '/m',
  CABINET_BOOKINGS: '/m/bookings',
  CABINET_SERVICES: '/m/services',
  CABINET_SERVICE_NEW: '/m/services/new',
  CABINET_SERVICE_EDIT: '/m/services/:id',
  CABINET_SCHEDULE: '/m/schedule',
  CABINET_PROFILE: '/m/profile',
} as const;
