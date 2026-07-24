import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { OfflineBanner, ToastRegion, LiveRegion, CelebrationOverlay } from './feedback';
import { InstallPrompt, UpdateBanner } from '@features/pwa/InstallPrompt';

const NAV = [
  { to: '/', label: 'Home', icon: '🏠', end: true },
  { to: '/cookbook', label: 'Cookbook', icon: '📖', end: false },
  { to: '/draw', label: 'Draw', icon: '🍽️', end: false, primary: true },
  { to: '/progress', label: 'Progress', icon: '🗺️', end: false },
  { to: '/settings', label: 'Settings', icon: '⚙️', end: false },
];

export function BottomNavigation() {
  return (
    <nav className="bottom-nav" aria-label="Primary">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={`nav-item ${item.primary ? 'nav-draw' : ''}`}
        >
          <span className="nav-icon" aria-hidden="true">
            {item.icon}
          </span>
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <OfflineBanner />
      <main id="main-content" className="app-main" tabIndex={-1}>
        <UpdateBanner />
        {children}
      </main>
      <BottomNavigation />
      <InstallPrompt />
      <ToastRegion />
      <CelebrationOverlay />
      <LiveRegion />
    </div>
  );
}
