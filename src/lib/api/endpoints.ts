/**
 * Centralized API endpoint paths.
 * All paths are relative to NEXT_PUBLIC_API_BASE_URL defined in .env.local
 *
 * Usage: import { ENDPOINTS } from '@/lib/api/endpoints';
 */

export const ENDPOINTS = {
  // Auth
  AUTH_LOGIN: '/auth/login',

  // Surveys
  SURVEYS: '/surveys',
  SURVEYS_ACTIVE: '/surveys/active',
  SURVEY_BY_ID: (id: string) => `/surveys/${id}`,

  // Survey Responses
  SURVEY_RESPONSES: '/survey-responses',

  // Users
  USERS: '/users',
  USER_CHANGE_PASSWORD: '/users/change-password',
  USER_RESET_PASSWORD: (id: string) => `/users/${id}/reset-password`,
  USER_UPDATE_ROLE: (id: string) => `/users/${id}/role`,
  USER_UPDATE_STATUS: (id: string) => `/users/${id}/status`,

  // Customer Types
  CUSTOMER_TYPES: '/customer-types',
  CUSTOMER_TYPE_BY_ID: (id: string) => `/customer-types/${id}`,

  // Geography
  REGIONS: '/regions',
  PROVINCES: '/provinces',
  DISTRICTS: '/districts',
  VILLAGES: '/villages',
  VILLAGE_BY_ID: (id: string) => `/villages/${id}`,
} as const;
