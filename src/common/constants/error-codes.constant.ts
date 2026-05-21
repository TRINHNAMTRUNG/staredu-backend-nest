export const ErrorCodes = {
  AUTH: {
    INVALID_CREDENTIALS: 'AUTH_001',
    TOKEN_EXPIRED:        'AUTH_002',
    TOKEN_INVALID:        'AUTH_003',
    EMAIL_NOT_VERIFIED:   'AUTH_004',
    ACCOUNT_BANNED:       'AUTH_005',
    OTP_EXPIRED:          'AUTH_006',
    OTP_INVALID:          'AUTH_007',
  },
  USER: {
    NOT_FOUND:            'USER_001',
    EMAIL_EXISTS:         'USER_002',
    PHONE_EXISTS:         'USER_003',
    UNAUTHORIZED:         'USER_004',
  },
  COURSE: {
    NOT_FOUND:            'CRS_001',
    ENROLLMENT_CLOSED:    'CRS_002',
    ALREADY_ENROLLED:     'CRS_003',
    CAPACITY_FULL:        'CRS_004',
  },
  PAYMENT: {
    INSUFFICIENT_BALANCE: 'PAY_001',
    GATEWAY_ERROR:        'PAY_002',
    ORDER_NOT_FOUND:      'PAY_003',
    DUPLICATE_PAYMENT:    'PAY_004',
  },
  VALIDATION: {
    INVALID_INPUT: 'VAL_001',
  },
  SYSTEM: {
    INTERNAL_ERROR: 'SYS_001',
    UNAVAILABLE:    'SYS_002',
    RATE_LIMIT:     'SYS_003',
  },
} as const;
