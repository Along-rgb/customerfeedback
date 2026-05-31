'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import { lo } from '@/lib/i18n/lo';
import { clearAuthStorage, getAuthUser, onAuthChange } from '@/lib/auth';
import { ANALYTICS_NAV_ITEMS, getVisibleNavItems } from '@/lib/rbac/config';
import type { NavItem } from '@/lib/rbac/config';

interface RouterLike {
  push: (url: string) => void;
}

function navItemsToMenuModel(items: NavItem[], pathname: string, router: RouterLike) {
  return items.flatMap((item) => {
    const result = [];
    result.push({
      label: item.label,
      icon: item.icon,
      command: () => router.push(item.href),
      className: pathname === item.href || pathname.startsWith(item.href + '/') ? 'font-bold' : '',
    });
    if (item.children && item.children.length > 0) {
      result.push({ separator: true });
      item.children.forEach((child) => {
        result.push({
          label: child.label,
          icon: child.icon,
          command: () => router.push(child.href),
          className: pathname === child.href || pathname.startsWith(child.href + '/') ? 'font-bold' : '',
        });
      });
      result.push({ separator: true });
    }
    return result;
  });
}

export function Topbar() {
  const router = useRouter();
  const pathname = usePathname();
  const menuRef = useRef<Menu>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [currentUserName, setCurrentUserName] = useState('ຜູ້ໃຊ້');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const updateUser = () => {
      const storedUser = getAuthUser();
      setCurrentUserName(storedUser?.name ?? 'ຜູ້ໃຊ້');
    };

    updateUser();
    return onAuthChange(updateUser);
  }, []);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const user = getAuthUser();
  const visibleNav = getVisibleNavItems(ANALYTICS_NAV_ITEMS, user?.role);
  const sidebarMenuModel = isMobile ? navItemsToMenuModel(visibleNav, pathname, router) : [];

  const userMenuItems = [
    ...sidebarMenuModel,
    ...(sidebarMenuModel.length > 0 ? [{ separator: true }] : []),
    { label: lo.user.changePassword, icon: 'pi pi-key', command: () => router.push('/change-password') },
    { separator: true },
    {
      label: lo.user.logout,
      icon: 'pi pi-sign-out',
      className: 'p-menuitem-danger',
      command: () => clearAuthStorage(),
    },
  ];

  return (
    <header
      className="topbar flex align-items-center justify-content-between px-4 py-3"
      style={{ background: 'linear-gradient(to left, rgba(200, 230, 255, 0.92) 0%, rgba(241, 245, 249, 0.95) 100%)', borderBottom: '1px solid var(--color-border)', width: '100%' }}
    >
      <div className="flex align-items-center" style={{ flex: 1 }}>
        <span
          style={{
            fontSize: '1.35rem',
            fontWeight: 700,
            background: 'linear-gradient(to right, #1e3a5f, #60a5fa)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(1px 1px 2px rgba(0, 0, 0, 0.15))',
            letterSpacing: '0.02em',
          }}
        >
          ແບບສອບຖາມ ແລະ ການປະເມີນ
        </span>
      </div>
      <nav className="flex align-items-center gap-2" style={{ flexShrink: 0 }}>
        <div>
          <Menu
            model={userMenuItems}
            popup
            ref={menuRef}
            onShow={() => setMenuVisible(true)}
            onHide={() => setMenuVisible(false)}
          />
          <Button
            text
            size="small"
            style={{ fontWeight: 600, color: '#1f2937' }}
            onClick={(e) => menuRef.current?.toggle(e)}
          >
            <span className="flex align-items-center gap-2">
              <i className="pi pi-user" />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 120, display: 'inline-block', verticalAlign: 'bottom' }}>
                {currentUserName}
              </span>
              <i className={`pi ${menuVisible ? 'pi-chevron-up' : 'pi-chevron-down'}`} style={{ fontSize: '0.75rem' }} />
            </span>
          </Button>
        </div>
      </nav>
    </header>
  );
}
