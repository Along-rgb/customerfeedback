'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import { lo } from '@/lib/i18n/lo';
import { clearAuthStorage, getAuthUser } from '@/lib/auth';
import { MAIN_NAV_ITEMS, getVisibleNavItems } from '@/lib/rbac/config';

export function Topbar() {
  const router = useRouter();
  const pathname = usePathname();
  const menuRef = useRef<Menu>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [currentUserName, setCurrentUserName] = useState('ຜູ້ໃຊ້');

  useEffect(() => {
    const storedUser = getAuthUser();
    if (storedUser?.name) {
      setCurrentUserName(storedUser.name);
    }
  }, []);

  const user = getAuthUser();
  const visibleNav = getVisibleNavItems(MAIN_NAV_ITEMS, user?.role);

  const userMenuItems = [
    { label: lo.user.profile, icon: 'pi pi-user', command: () => router.push('/profile') },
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
      className="flex align-items-center justify-content-between px-4 py-3"
      style={{ background: '#1f60a1', borderBottom: '1px solid var(--color-border)' }}
    >
      <Link href="/" className="flex align-items-center gap-2" style={{ textDecoration: 'none' }}>
        <img src="/images/backgroundlogo.png" alt="EDISurvey" width={50} height={50} />
        <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 700, color: 'white' }}>
          {lo.app.title} || ການສ້າງຟອມສອບຖາມ , ສຳຫຼວດ ແລະ ສັງລວມເພື່ອການປະເມີນຂໍ້ມູນ
        </span>
      </Link>
      <nav className="flex align-items-center gap-2">
        {visibleNav.map((item) => (
          <Link key={item.href} href={item.href}>
            <Button
              className={`topbar-nav-btn${pathname.startsWith(item.href) ? ' topbar-active' : ''}`}
              label={item.label}
              size="small"
              icon={item.icon}
              style={{ color: 'white' }}
            />
          </Link>
        ))}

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
            style={{ fontWeight: 600, color: 'white' }}
            onClick={(e) => menuRef.current?.toggle(e)}
          >
            <span className="flex align-items-center gap-2">
              <i className="pi pi-user" />
              <span>{currentUserName}</span>
              <i className={`pi ${menuVisible ? 'pi-chevron-up' : 'pi-chevron-down'}`} style={{ fontSize: '0.75rem' }} />
            </span>
          </Button>
        </div>
      </nav>
    </header>
  );
}
