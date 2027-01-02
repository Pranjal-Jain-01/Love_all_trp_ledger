import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// MobileDrawer component - slides over content on mobile
export function MobileDrawer({
  isOpen = false,
  onClose,
  navigationItems = [],
  activeRoute = '',
  organisation = { name: 'Sahyadri Rural Trust' },
  title = 'Navigation',
  logo = 'account_balance',
  subtitle = 'ASIP · Atria Foundation'
}) {
  const { logout } = useAuth();
  if (!isOpen) return null;

  return (
    <div id="mobile-drawer" className="fixed inset-0 z-40 lg:hidden" onClick={onClose}>
      <div className="fixed inset-0 bg-umber/60" onClick={(e) => e.stopPropagation()} />
      <aside
        className="relative w-[260px] max-w-[85vw] h-full bg-umber text-on-umber flex flex-col justify-between z-50"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`${title} menu`}
      >
        <div className="flex flex-col">
          <div className="h-16 px-gutter-md flex items-center justify-between border-b border-on-umber/10">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-8 h-8 rounded bg-primary flex items-center justify-center shrink-0" aria-hidden="true">
                <span className="material-symbols-outlined text-[18px] text-on-primary">{logo}</span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-title-md text-on-umber leading-tight truncate">LoveAll Ledger</span>
                <span className="font-label text-label-sm text-umber-container/70">{subtitle}</span>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close navigation menu"
              className="p-1.5 rounded text-umber-container hover:bg-umber-hover cursor-pointer"
              onClick={onClose}
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
          <nav aria-label={`Mobile ${title} navigation`} className="px-gutter-md py-gutter-md flex flex-col gap-1">
            {navigationItems.map((item, index) => (
              <NavLink
                key={index}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded font-label text-label-md ${
                    isActive
                      ? 'bg-primary text-on-primary'
                      : 'text-umber-container/85 hover:bg-umber-hover'
                  }`
                }
                onClick={onClose}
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

        <div className="p-gutter-md border-t border-on-umber/10 flex flex-col gap-gutter-sm">
          <div className="px-gutter-sm py-2 rounded bg-umber-hover/70">
            <p className="font-label text-label-sm text-umber-container/70">Active Organisation</p>
            <p className="font-label text-label-md text-on-umber truncate">{organisation.name}</p>
          </div>
          <button
            onClick={() => {
              logout();
              onClose();
            }}
            className="flex items-center gap-gutter-sm px-gutter-sm py-2 rounded text-umber-container/80 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
            <span>Switch Role / Sign Out</span>
          </button>
        </div>
      </aside>
    </div>
  );
}

export default MobileDrawer;