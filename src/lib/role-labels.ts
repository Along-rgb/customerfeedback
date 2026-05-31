import type { UserRole } from '@/types/v1';

export const ROLE_LABEL_MAP: Record<UserRole, string> = {
  SUPER_ADMIN: 'ຊູບເປີແອັດມີນ',
  REGION_ADMIN: 'ແອັດມີນພາກ',
  PROVINCE_ADMIN: 'ແອັດມີນແຂວງ',
};

export const ROLE_OPTIONS: { label: string; value: UserRole }[] = [
  { label: ROLE_LABEL_MAP.SUPER_ADMIN, value: 'SUPER_ADMIN' },
  { label: ROLE_LABEL_MAP.REGION_ADMIN, value: 'REGION_ADMIN' },
  { label: ROLE_LABEL_MAP.PROVINCE_ADMIN, value: 'PROVINCE_ADMIN' },
];

export function getRoleLabel(role: UserRole): string {
  return ROLE_LABEL_MAP[role] ?? role;
}

export function getRoleBadgeColors(role: UserRole): { background: string; color: string } {
  switch (role) {
    case 'SUPER_ADMIN':
      return { background: '#dbeafe', color: '#1d4ed8' };
    case 'REGION_ADMIN':
      return { background: '#dcfce7', color: '#15803d' };
    case 'PROVINCE_ADMIN':
      return { background: '#fef3c7', color: '#b45309' };
    default:
      return { background: '#f3f4f6', color: '#374151' };
  }
}
