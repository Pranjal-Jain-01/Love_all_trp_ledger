import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Sidebar component for desktop persistent navigation
// Accepts navigation items, active route, and organization info as props
// Sign-out uses AuthContext-owned logout (no inline window.location).

export function Sidebar({
  navigationItems = [],
  activeRoute = '',
  organisation = { name: 'Sahyadri Rural Trust' },
  title = 'Admin Workspace',
  logo = 'account_balance',
  subtitle = 'ASIP · Atria Foundation'
}) {
  const { logout } = useAuth();
  return (
    <aside
      id="app-sidebar"
      className="hidden lg:flex lg:w-[260px] shrink-0 bg-umber text-on-umber flex-col justify-between min-h-screen border-r border-umber-hover"
      aria-label="Main navigation"
    >
      <div className="flex flex-col">
        {/* Logo/Brand Section */}
        <div className="h-16 px-gutter-lg flex items-center gap-gutter-sm border-b border-on-umber/10">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center shrink-0" aria-hidden="true">
            <span className="material-symbols-outlined text-[18px] text-on-primary">{logo}</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-title text-title-md text-on-umber leading-tight truncate">LoveAll Ledger</span>
            <span className="font-label text-label-sm text-umber-container/70">{subtitle}</span>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-gutter-md py-gutter-md">
          <p className="px-gutter-sm pb-gutter-xs font-label text-label-sm text-umber-container/60 uppercase tracking-wider">
            {title}
          </p>
          <nav aria-label={`${title} navigation`} className="flex flex-col gap-0.5">
            {navigationItems.map((item, index) => (
              <NavLink
                key={index}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-gutter-sm px-gutter-sm py-2 rounded font-label text-label-md transition-colors transition-transform duration-200 ${
                    isActive
                      ? 'bg-primary text-on-primary hover:scale-105'
                      : 'text-umber-container/85 hover:bg-umber-hover hover:text-on-umber hover:scale-105'
                  }`
                }
                aria-current={item.path === activeRoute ? 'page' : undefined}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`ml-auto px-1.5 py-0.5 rounded-full font-label text-label-sm ${item.badgeClass || 'bg-warning-container text-on-warning-container'}`}>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      {/* Footer with organisation info and sign out */}
      <div className="p-gutter-md border-t border-on-umber/10">
        <div className="px-gutter-sm py-2 rounded bg-umber-hover/70">
          <p className="font-label text-label-sm text-umber-container/70">Active Organisation</p>
          <p className="font-label text-label-md text-on-umber truncate">{organisation.name}</p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-gutter-sm px-gutter-sm py-2 rounded text-umber-container/80 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
          <span>Switch Role / Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;