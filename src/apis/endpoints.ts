// Danh sách các hằng số endpoint của hệ thống Backend NestJS
export const ENDPOINTS = {
  // auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER_RESIDENT: '/auth/register/resident',
    REFRESH_TOKEN: '/auth/refresh-token',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    TWO_FACTOR_GENERATE: '/auth/2fa/generate',
    TWO_FACTOR_TURN_ON: '/auth/2fa/turn-on',
    TWO_FACTOR_TURN_OFF: '/auth/2fa/turn-off',
    TWO_FACTOR_AUTHENTICATE: '/auth/2fa/authenticate',
  },
  // ai endpoints
  AI: {
    CHECK_LIVENESS: '/ai/check-liveness',
    STATUS: '/ai/status',
  },
  // assistant endpoints
  ASSISTANT: {
    CHAT: '/assistant/chat',
    CONFIRM_ACTION: (actionId: string) => `/assistant/actions/${actionId}/confirm`,
    CONVERSATIONS: '/assistant/conversations',
    CONVERSATION: (id: string) => `/assistant/conversations/${id}`,
  },
  // user endpoints
  USERS: {
    ENROLL_FACE: '/users/enroll-face',
    REMOVE_FACE: '/users/me/face',
    PROFILE: '/users/profile',
    UPDATE_PROFILE: '/users/me',
    PHONE_CHANGE_OTP: '/users/me/phone/otp',
    PHONE_CHANGE_VERIFY: '/users/me/phone/verify',
    AVATAR: '/users/avatar',
    CHANGE_PASSWORD: '/users/me/password',
    UPDATE_PUSH_TOKEN: '/users/me/push-token',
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
    DETAIL: (code: string) => `/lockers/${code}`,
    HEALTH: (code: string) => `/lockers/${code}/health`,
    BOXES: (code: string) => `/lockers/${code}/boxes`,
    LOOKUP_RECEIVER: '/lockers/lookup-receiver',
  },
  // package endpoints
  PACKAGES: {
    DROP_OFF: '/packages/drop-off',
    DEPOSIT_STATUS: (id: string) => `/packages/${id}/deposit-status`,
    MY_PACKAGES: '/packages/my-packages',
    DETAIL: (id: string) => `/packages/${id}`,
    QR_TOKEN: (id: string) => `/packages/${id}/qr-token`,
    PICKUP_OTP: '/packages/pickup/otp',
    PICKUP_QR: '/packages/pickup/qr',
    SHIPPER_SEND_OTP: '/packages/shipper/send-otp',
    SHIPPER_VERIFY_OTP: '/packages/shipper/verify-otp',
    SHIPPER_VERIFY_FIREBASE_TOKEN: '/packages/shipper/verify-firebase-token',
  },
  // notification endpoints
  NOTIFICATIONS: {
    LIST: '/notifications',
    UNREAD_COUNT: '/notifications/unread-count',
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/read-all',
    DELETE: (id: string) => `/notifications/${id}`,
  },
  // issue endpoints
  ISSUES: {
    CREATE: '/issues',
    MINE: '/issues/mine',
    MINE_DETAIL: (id: string) => `/issues/mine/${id}`,
  },
  // payment endpoints
  PAYMENTS: {
    CHECK_FEE: (packageId: string) => `/payments/package/${packageId}/fee`,
    PRICING_POLICY: '/payments/pricing-policy',
    CREATE_INTENT: '/payments/create-intent',
    STATUS: (orderCode: number) => `/payments/status/${orderCode}`,
    ORDER_DETAIL: (orderCode: number) => `/payments/order/${orderCode}`,
    SANDBOX_CONFIRM: '/payments/sandbox-confirm',
    SUBSCRIPTION_CREATE_INTENT: '/payments/subscription/create-intent',
    MY_PAYMENTS: '/payments/my-payments',
    MY_INVOICES: '/payments/my-invoices',
    KIOSK_PICKUP: '/payments/kiosk-pickup',
  },
} as const;
