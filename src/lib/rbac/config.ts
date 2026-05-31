import type { UserRole } from '@/types/v1';

export interface RoutePermission {
  path: string;
  allowedRoles: UserRole[];
}

export const PUBLIC_ROUTES: string[] = [
  '/login',
  '/f/',
];

export const ADMIN_ROUTE_PERMISSIONS: RoutePermission[] = [
  // SUPER_ADMIN only
  { path: '/All', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/settings', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/settings/users', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/settings/surveys', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/settings/surveys/new', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/settings/customer-types', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/settings/village', allowedRoles: ['SUPER_ADMIN'] },
  // REGION_ADMIN / PROVINCE_ADMIN shared
  { path: '/analytics', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
  { path: '/reports', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
  { path: '/export', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
  // PROVINCE_ADMIN only
  { path: '/provincess', allowedRoles: ['PROVINCE_ADMIN'] },
  // Common
  { path: '/change-password', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
  { path: '/profile', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
];

export interface NavItem {
  label: string;
  icon: string;
  href: string;
  allowedRoles: UserRole[];
  children?: Omit<NavItem, 'children'>[];
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  { label: 'ການວິເຄາະທັງໝົດ', icon: 'pi pi-chart-scatter', href: '/All', allowedRoles: ['SUPER_ADMIN'] },
  { label: 'ຄຳຕອບທັງໝົດ', icon: 'pi pi-chart-bar', href: '/analytics', allowedRoles: ['REGION_ADMIN'] },
  { label: 'ຄຳຕອບທັງໝົດ', icon: 'pi pi-chart-bar', href: '/provincess', allowedRoles: ['PROVINCE_ADMIN'] },
  { label: 'ລາຍງານ', icon: 'pi pi-file', href: '/reports', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
  { label: 'ສົ່ງອອກ', icon: 'pi pi-download', href: '/export', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
  { label: 'ແບບຟອມ', icon: 'pi pi-file-edit', href: '/settings/surveys', allowedRoles: ['SUPER_ADMIN'] },
  { label: 'ສ້າງແບບຟອມໃໝ່', icon: 'pi pi-plus', href: '/settings/surveys/new', allowedRoles: ['SUPER_ADMIN'] },
];

export const ANALYTICS_NAV_ITEMS: NavItem[] = [
  { label: 'ພາບລວມ Feedback', icon: 'pi pi-chart-scatter', href: '/All', allowedRoles: ['SUPER_ADMIN'] },
  { label: 'ຄຳຕອບທັງໝົດ', icon: 'pi pi-chart-bar', href: '/analytics', allowedRoles: ['REGION_ADMIN'] },
  { label: 'ຄຳຕອບທັງໝົດ', icon: 'pi pi-chart-bar', href: '/provincess', allowedRoles: ['PROVINCE_ADMIN'] },
  { label: 'ລາຍງານ', icon: 'pi pi-file', href: '/reports', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
  { label: 'ສ້າງຜູ້ໃຊ້ງານ', icon: 'pi pi-user-plus', href: '/settings/users', allowedRoles: ['SUPER_ADMIN'] },
  { label: 'ແບບສອບຖາມທັງໝົດ', icon: 'pi pi-file-edit', href: '/settings/surveys', allowedRoles: ['SUPER_ADMIN'] },
  { label: 'ສ້າງປະເພດຜູ້ຊົມໃຊ້', icon: 'pi pi-users', href: '/settings/customer-types', allowedRoles: ['SUPER_ADMIN'] },
  { label: 'ສ້າງບ້ານໃໝ່', icon: 'pi pi-home', href: '/settings/village', allowedRoles: ['SUPER_ADMIN'] },
];

export function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => pathname.startsWith(route));
}

export function isRouteAllowed(pathname: string, role: UserRole | undefined): boolean {
  if (isPublicRoute(pathname)) return true;
  if (!role) return false;

  const matchedPermission = ADMIN_ROUTE_PERMISSIONS
    .sort((a, b) => b.path.length - a.path.length)
    .find((perm) => pathname === perm.path || pathname.startsWith(perm.path + '/'));

  if (!matchedPermission) return !!role;
  return matchedPermission.allowedRoles.includes(role);
}

export function getVisibleNavItems(items: NavItem[], role: UserRole | undefined): NavItem[] {
  if (!role) return [];
  return items.filter((item) => item.allowedRoles.includes(role));
}
