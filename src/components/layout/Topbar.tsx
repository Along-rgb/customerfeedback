'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import { lo } from '@/lib/i18n/lo';
import { clearAuthStorage, getAuthUser } from '@/lib/auth';

export function Topbar() {
  const router = useRouter();
  const pathname = usePathname();
  const menuRef = useRef<Menu>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [currentUserName, setCurrentUserName] = useState(process.env.NEXT_PUBLIC_USER_NAME || 'ຜູ້ໃຊ້');

  const isForms = pathname.startsWith('/forms') && !pathname.startsWith('/forms/new');
  const isAnalytics = pathname.startsWith('/analytics');
  const isNewForm = pathname.startsWith('/forms/new');

  useEffect(() => {
    const storedUser = getAuthUser();
    if (storedUser?.name) {
      setCurrentUserName(storedUser.name);
    }
  }, []);

  const userMenuItems = [
    { label: lo.user.profile, icon: 'pi pi-user', command: () => router.push('/profile') },
    { label: lo.user.changePassword, icon: 'pi pi-key', command: () => router.push('/change-password') },
    { separator: true },
    {
      label: lo.user.logout,
      icon: 'pi pi-sign-out',
      className: 'p-menuitem-danger',
      command: () => {
        clearAuthStorage();
        router.push('/login');
      },
    },
  ];

  return (
    <header
      className="flex align-items-center justify-content-between px-4 py-3"
      style={{ background: '#1f60a1', borderBottom: '1px solid var(--color-border)' }}
    >
      <Link href="/" className="flex align-items-center gap-2" style={{ textDecoration: 'none' }}>
        <Image src="/images/backgroundlogo.png" alt="EDISurvey" width={50} height={50} />
        <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 700, color: 'white' }}>
          {lo.app.title} || ການສ້າງຟອມສອບຖາມ , ສຳຫຼວດ ແລະ ສັງລວມເພື່ອການປະເມີນຂໍ້ມູນ
        </span>
      </Link>
      <nav className="flex align-items-center gap-2">
        <Link href="/forms"><Button className={`topbar-nav-btn topbar-nav-btn-green${isForms ? ' topbar-active' : ''}`} label={lo.nav.forms} size="small" icon="pi pi-list" style={{ backgroundColor: '#10b981', borderColor: '#10b981', color: 'white' }} /></Link>
        <Link href="/analytics"><Button className={`topbar-nav-btn topbar-nav-btn-purple${isAnalytics ? ' topbar-active' : ''}`} label={lo.nav.analytics} size="small" icon="pi pi-chart-bar" style={{ backgroundColor: '#8b5cf6', borderColor: '#8b5cf6', color: 'white' }} /></Link>
        <Link href="/forms/new"><Button className={`topbar-nav-btn topbar-nav-btn-primary${isNewForm ? ' topbar-active' : ''}`} label={lo.nav.newForm} size="small" icon="pi pi-plus" /></Link>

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
              <span>{process.env.NEXT_PUBLIC_USER_NAME || 'ຜູ້ໃຊ້'}</span>
              <i className={`pi ${menuVisible ? 'pi-chevron-up' : 'pi-chevron-down'}`} style={{ fontSize: '0.75rem' }} />
            </span>
          </Button>
        </div>
      </nav>
    </header>
  );
}
