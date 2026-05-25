import type { UserRole } from '@/types/v1';

export interface RoutePermission {
  path: string;
  allowedRoles: UserRole[];
}

export const PUBLIC_ROUTES: string[] = [
  '/login',
  '/f',
];

export const ADMIN_ROUTE_PERMISSIONS: RoutePermission[] = [
  { path: '/forms', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/forms/new', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/analytics/All', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/analytics/settings', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/analytics/settings/users', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/analytics/settings/surveys', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/analytics/settings/customer-types', allowedRoles: ['SUPER_ADMIN'] },
  { path: '/analytics', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
  { path: '/analytics/reports', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
  { path: '/analytics/export', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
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
  { label: 'ແບບຟອມ', icon: 'pi pi-file-edit', href: '/forms', allowedRoles: ['SUPER_ADMIN'] },
  { label: 'ສ້າງແບບຟອມໃໝ່', icon: 'pi pi-plus', href: '/forms/new', allowedRoles: ['SUPER_ADMIN'] },
  { label: 'ການວິເຄາະ', icon: 'pi pi-chart-bar', href: '/analytics', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
];

export const ANALYTICS_NAV_ITEMS: NavItem[] = [
  { label: 'ຄຳຖາມ-ຄຳຕອບທັງໝົດ', icon: 'pi pi-chart-scatter', href: '/analytics/All', allowedRoles: ['SUPER_ADMIN'] },
  { label: 'ຄຳຕອບທັງໝົດ', icon: 'pi pi-chart-bar', href: '/analytics', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
  { label: 'ລາຍງານ', icon: 'pi pi-file', href: '/analytics/reports', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
  { label: 'ສົ່ງອອກ', icon: 'pi pi-download', href: '/analytics/export', allowedRoles: ['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN'] },
  {
    label: 'ການຕັ້ງຄ່າ',
    icon: 'pi pi-cog',
    href: '/analytics/settings',
    allowedRoles: ['SUPER_ADMIN'],
    children: [
      { label: 'ສ້າງຜ้ູໃຊ້ງານ', icon: 'pi pi-user-plus', href: '/analytics/settings/users', allowedRoles: ['SUPER_ADMIN'] },
      { label: 'ສ້າງແບບສອບຖາມ', icon: 'pi pi-file-edit', href: '/analytics/settings/surveys', allowedRoles: ['SUPER_ADMIN'] },
      { label: 'ສ້າງປະເພດຜູ້ຊົມໃຊ້', icon: 'pi pi-users', href: '/analytics/settings/customer-types', allowedRoles: ['SUPER_ADMIN'] },
    ],
  },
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
