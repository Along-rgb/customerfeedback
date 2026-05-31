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

interface MenuTheme {
  iconColor: string;
  glow: string;
  activeBg: string;
}

const MENU_THEME: Record<string, MenuTheme> = {
  '/All': { iconColor: '#60a5fa', glow: 'rgba(96,165,250,0.30)', activeBg: 'linear-gradient(135deg, rgba(96,165,250,0.14) 0%, #ffffff 100%)' },
  '/analytics': { iconColor: '#34d399', glow: 'rgba(52,211,153,0.30)', activeBg: 'linear-gradient(135deg, rgba(52,211,153,0.14) 0%, #ffffff 100%)' },
  '/provincess': { iconColor: '#34d399', glow: 'rgba(52,211,153,0.30)', activeBg: 'linear-gradient(135deg, rgba(52,211,153,0.14) 0%, #ffffff 100%)' },
  '/reports': { iconColor: '#fbbf24', glow: 'rgba(251,191,36,0.30)', activeBg: 'linear-gradient(135deg, rgba(251,191,36,0.14) 0%, #ffffff 100%)' },
  '/settings/users': { iconColor: '#f472b6', glow: 'rgba(244,114,182,0.30)', activeBg: 'linear-gradient(135deg, rgba(244,114,182,0.14) 0%, #ffffff 100%)' },
  '/settings/surveys': { iconColor: '#fb923c', glow: 'rgba(251,146,60,0.30)', activeBg: 'linear-gradient(135deg, rgba(251,146,60,0.14) 0%, #ffffff 100%)' },
  '/settings/customer-types': { iconColor: '#2dd4bf', glow: 'rgba(45,212,191,0.30)', activeBg: 'linear-gradient(135deg, rgba(45,212,191,0.14) 0%, #ffffff 100%)' },
  '/settings/village': { iconColor: '#f87171', glow: 'rgba(248,113,113,0.30)', activeBg: 'linear-gradient(135deg, rgba(248,113,113,0.14) 0%, #ffffff 100%)' },
};

function getMenuTheme(href: string): MenuTheme {
  return MENU_THEME[href] || { iconColor: '#e2e8f0', glow: 'rgba(255,255,255,0.15)', activeBg: '#ffffff' };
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
  const theme = getMenuTheme(item.href);

  const baseStyle: React.CSSProperties = {
    borderRadius: 10,
    fontWeight: active ? 700 : 600,
    fontSize: '0.93rem',
    lineHeight: 1.5,
    fontFamily: "'Noto Sans Lao Looped', 'Phetsarath', 'Noto Sans Lao', sans-serif",
    color: active ? '#0f172a' : '#ffffff',
    background: active ? theme.activeBg : 'transparent',
    transition: 'all 0.2s ease',
    border: 'none',
    cursor: 'pointer',
    position: 'relative',
    overflow: 'hidden',
  };

  const iconStyle: React.CSSProperties = {
    fontSize: '1.05rem',
    width: 24,
    textAlign: 'center',
    color: theme.iconColor,
    filter: active ? 'none' : 'brightness(1.2)',
    transition: 'color 0.2s ease',
  };

  const hoverGradient = `linear-gradient(90deg, ${theme.glow} 0%, transparent 100%)`;

  return (
    <div>
      {hasChildren ? (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="w-full flex align-items-center justify-content-between gap-2 px-3 py-2"
          style={baseStyle}
          onMouseEnter={(e) => {
            if (!active) e.currentTarget.style.background = hoverGradient;
          }}
          onMouseLeave={(e) => {
            if (!active) e.currentTarget.style.background = 'transparent';
          }}
        >
          <div className="flex align-items-center gap-2" style={{ position: 'relative', zIndex: 1 }}>
            <i className={item.icon} style={iconStyle} />
            <span>{item.label}</span>
          </div>
          <i
            className={`pi ${expanded ? 'pi-chevron-down' : 'pi-chevron-right'}`}
            style={{ fontSize: '0.75rem', position: 'relative', zIndex: 1 }}
          />
        </button>
      ) : (
        <Link href={item.href} style={{ textDecoration: 'none', display: 'block' }}>
          <div
            className="flex align-items-center gap-2 px-3 py-2"
            style={baseStyle}
            onMouseEnter={(e) => {
              if (!active) e.currentTarget.style.background = hoverGradient;
            }}
            onMouseLeave={(e) => {
              if (!active) e.currentTarget.style.background = 'transparent';
            }}
          >
            <i className={item.icon} style={iconStyle} />
            <span style={{ position: 'relative', zIndex: 1 }}>{item.label}</span>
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
        position: 'fixed',
        top: 0,
        left: 0,
        width: 260,
        height: '100vh',
        overflowY: 'auto',
        background: 'linear-gradient(180deg, #0c4a8c 0%, #1565c0 40%, #2196f3 100%)',
        borderRight: '1px solid rgba(255,255,255,0.08)',
        padding: '1.25rem 0.75rem',
        zIndex: 50,
        boxShadow: '4px 0 24px rgba(0,0,0,0.15)',
      }}
    >
      <Link href="/" className="flex align-items-center gap-2 mb-1" style={{ textDecoration: 'none' }}>
        <img src="/images/backgroundlogo.png" alt="EDISurvey" width={42} height={42} />
        <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 700, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          EDL customer
        </span>
      </Link>
      <div className="flex align-items-center justify-content-center py-1" style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>
        Feedback
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', marginBottom: 16, marginTop: 10 }} />
      <div className="flex flex-column gap-2" style={{ flex: 1 }}>
        {menuItems.map((item) => (
          <SidebarItem key={item.href} item={item} pathname={pathname} />
        ))}
      </div>
    </aside>
  );
}
