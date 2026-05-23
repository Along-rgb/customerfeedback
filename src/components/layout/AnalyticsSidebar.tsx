'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { lo } from '@/lib/i18n/lo';
import { getAuthUser } from '@/lib/auth';

export function AnalyticsSidebar() {
  const pathname = usePathname();
  const user = getAuthUser();

  const menuItems = [
    { label: 'ຄຳຖາມ-ຄຳຕອບທັງໝົດ', icon: 'pi pi-chart-scatter', href: '/analytics/All' },
    { label: lo.analytics.totalResponses, icon: 'pi pi-chart-bar', href: '/analytics' },
    { label: 'ລາຍງານ', icon: 'pi pi-file', href: '/analytics/reports' },
    { label: 'ສົ່ງອອກ', icon: 'pi pi-download', href: '/analytics/export' },
    { label: 'ການຕັ້ງຄ່າ', icon: 'pi pi-cog', href: '/analytics/settings' },
  ];

  return (
    <aside
      className="hidden md:flex flex-column"
      style={{
        width: 260,
        background: '#1f60a1',
        borderRight: '1px solid var(--color-border)',
        padding: '1rem 0.75rem',
      }}
    >
      <div className="flex flex-column gap-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{ textDecoration: 'none' }}
            >
              <div
                className="flex align-items-center gap-2 px-3 py-2"
                style={{
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  color: isActive ? '#1976d2' : '#ffffff',
                  background: isActive ? 'rgba(255,255,255,0.9)' : 'transparent',
                  transition: 'background 0.15s ease',
                }}
              >
                <i className={item.icon} style={{ fontSize: '1rem', width: 24, textAlign: 'center' }} />
                <span>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
