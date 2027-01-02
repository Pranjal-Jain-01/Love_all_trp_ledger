import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileDrawer } from './MobileDrawer';
import { SlideUp } from '../animations/SlideUp';
import { useAuth } from '../../context/AuthContext';

// PageLayout component - composes Sidebar, Header, MobileDrawer, and main content
export function PageLayout({
  children,
  // Sidebar config
  navigationItems = [],
  activeRoute = '',
  organisation = { name: 'Sahyadri Rural Trust' },
  sidebarTitle = 'Admin Workspace',
  sidebarLogo = 'account_balance',
  sidebarSubtitle = 'ASIP · Atria Foundation',
  // Header config
  breadcrumbs = [],
  showSearch = true,
  showNotifications = true,
  user = { name: 'User', role: 'Role', initials: 'US' },
  profileMenuItems = [
    { href: '/admin-org-profile', label: 'Organisation Profile' },
    { href: '/admin-settings', label: 'Platform Settings' },
    { href: '/', label: 'Sign Out' },
  ],
  // Content config
  className = '',
  contentClassName = '',
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { logout } = useAuth();

  // Combine breadcrumbs with default home if not provided
  const fullBreadcrumbs = breadcrumbs.length > 0 ? breadcrumbs : [{ label: 'Dashboard', href: '/' }];

  return (
    <div className={`flex min-h-screen bg-surface text-on-surface font-body antialiased ${className}`}>
      {/* Mobile Slide-Over Drawer */}
      <MobileDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navigationItems={navigationItems}
        activeRoute={activeRoute}
        organisation={organisation}
        title={sidebarTitle}
        logo={sidebarLogo}
        subtitle={sidebarSubtitle}
        onLogout={logout}
      />

      {/* Desktop Persistent Sidebar */}
      <Sidebar
        navigationItems={navigationItems}
        activeRoute={activeRoute}
        organisation={organisation}
        title={sidebarTitle}
        logo={sidebarLogo}
        subtitle={sidebarSubtitle}
        onLogout={logout}
      />

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Shared Top Navigation Bar */}
        <Header
          breadcrumbs={fullBreadcrumbs}
          showSearch={showSearch}
          showNotifications={showNotifications}
          user={user}
          onMenuClick={() => setIsMobileMenuOpen(true)}
          onLogout={logout}
        >
          {profileMenuItems}
        </Header>

        {/* Main Content */}
        <main className={`flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg ${contentClassName}`}>
          <SlideUp duration={500} delay={60}>
            {children}
          </SlideUp>
        </main>
      </div>
    </div>
  );
}

export default PageLayout;
