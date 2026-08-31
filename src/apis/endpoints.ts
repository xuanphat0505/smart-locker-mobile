// Danh sách các hằng số endpoint của hệ thống Backend NestJS
export const ENDPOINTS = {
  // auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER_RESIDENT: '/auth/register/resident',
    REGISTER_SHIPPER: '/auth/register/shipper',
    REFRESH_TOKEN: '/auth/refresh-token',
    LOGOUT: '/auth/logout',
  },
  // user endpoints
  USERS: {
    PROFILE: '/users/profile',
    UPDATE_PROFILE: '/users/profile',
  },
  // building endpoints
  BUILDINGS: {
    LIST: '/buildings',
    NEARBY: '/buildings/nearby',
    DETAIL: (id: string) => `/buildings/${id}`,
  },
  // locker endpoints
  LOCKERS: {
    LIST: '/lockers',
    DETAIL: (id: string) => `/lockers/${id}`,
    INTERACTION: '/lockers/interact',
  },
  // shipment endpoints
  SHIPMENTS: {
    LIST: '/shipments',
    DETAIL: (id: string) => `/shipments/${id}`,
    CREATE: '/shipments',
    CONFIRM_PICKUP: (id: string) => `/shipments/${id}/pickup`,
  },
} as const;
