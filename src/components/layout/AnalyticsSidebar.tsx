'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getAuthUser } from '@/lib/auth';
import { ANALYTICS_NAV_ITEMS, getVisibleNavItems } from '@/lib/rbac/config';
import type { NavItem } from '@/lib/rbac/config';

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + '/');
}

function SidebarItem({
  item,
  pathname,
  depth = 0,
}: {
  item: NavItem;
  pathname: string;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const active = isActive(pathname, item.href);
  const hasChildren = !!item.children && item.children.length > 0;

  return (
    <div>
      {hasChildren ? (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="w-full flex align-items-center justify-content-between gap-2 px-3 py-2"
          style={{
            borderRadius: 8,
            fontWeight: 600,
            fontSize: '0.95rem',
            lineHeight: 1.6,
            fontFamily: "'Noto Sans Lao Looped', 'Phetsarath', 'Noto Sans Lao', sans-serif",
            color: active ? '#1976d2' : '#ffffff',
            background: active ? 'rgba(255,255,255,0.9)' : 'transparent',
            transition: 'background 0.15s ease',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          <div className="flex align-items-center gap-2">
            <i className={item.icon} style={{ fontSize: '1rem', width: 24, textAlign: 'center' }} />
            <span>{item.label}</span>
          </div>
          <i
            className={`pi ${expanded ? 'pi-chevron-down' : 'pi-chevron-right'}`}
            style={{ fontSize: '0.75rem' }}
          />
        </button>
      ) : (
        <Link href={item.href} style={{ textDecoration: 'none' }}>
          <div
            className="flex align-items-center gap-2 px-3 py-2"
            style={{
              borderRadius: 8,
              fontWeight: 600,
              fontSize: '0.95rem',
              lineHeight: 1.6,
              fontFamily: "'Noto Sans Lao Looped', 'Phetsarath', 'Noto Sans Lao', sans-serif",
              color: active ? '#1976d2' : '#ffffff',
              background: active ? 'rgba(255,255,255,0.9)' : 'transparent',
              transition: 'background 0.15s ease',
            }}
          >
            <i className={item.icon} style={{ fontSize: '1rem', width: 24, textAlign: 'center' }} />
            <span>{item.label}</span>
          </div>
        </Link>
      )}

      {hasChildren && expanded && (
        <div className="flex flex-column gap-1" style={{ paddingLeft: depth === 0 ? '1.5rem' : '1rem', marginTop: 4 }}>
          {item.children!.map((child) => (
            <SidebarItem key={child.href} item={child} pathname={pathname} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function AnalyticsSidebar() {
  const pathname = usePathname();
  const user = getAuthUser();

  const menuItems = getVisibleNavItems(ANALYTICS_NAV_ITEMS, user?.role);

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
        {menuItems.map((item) => (
          <SidebarItem key={item.href} item={item} pathname={pathname} />
        ))}
      </div>
    </aside>
  );
}
