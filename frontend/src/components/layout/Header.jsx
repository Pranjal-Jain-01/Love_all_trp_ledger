import { useState, useRef, useEffect, Fragment } from 'react';
import { NavLink } from 'react-router-dom';

// Header component with breadcrumb, search, notifications, user menu
export function Header({
  breadcrumbs = [],
  showSearch = true,
  showNotifications = true,
  user = { name: 'User', role: 'Role', initials: 'US' },
  onMenuClick,
  onLogout,
  children
}) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);
  const profileBtnRef = useRef(null);

  const handleLogout = () => {
    setShowProfileMenu(false);
    Promise.resolve(onLogout?.()).catch(() => {});
  };

  // Close profile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target) &&
          profileBtnRef.current && !profileBtnRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 bg-surface-container-lowest border-b border-outline-variant px-gutter-md md:px-gutter-lg flex items-center justify-between gap-gutter-md sticky top-0 z-20">
      {/* Left: Menu button + Breadcrumbs */}
      <div className="flex items-center gap-gutter-sm min-w-0">
        {onMenuClick && (
          <button
            type="button"
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-2 rounded-md text-umber hover:bg-surface-container-low cursor-pointer"
            onClick={onMenuClick}
          >
            <span className="material-symbols-outlined text-[22px]">menu</span>
          </button>
        )}

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-body-sm min-w-0">
          {breadcrumbs.map((crumb, index) => (
            <Fragment key={index}>
              {index > 0 && (
                <span className="material-symbols-outlined text-[16px] text-outline hidden sm:inline" aria-hidden="true">chevron_right</span>
              )}
              {crumb.href ? (
                <NavLink
                  to={crumb.href}
                  className={({ isActive }) =>
                    `font-${isActive ? 'label' : 'body'} text-${isActive ? 'label-md' : 'body-sm'} ${isActive ? 'text-umber' : 'text-on-surface-variant'} hover:text-primary truncate`
                  }
                >
                  {crumb.label}
                </NavLink>
              ) : (
                <span className="font-label text-label-md text-umber truncate">{crumb.label}</span>
              )}
            </Fragment>
          ))}
        </nav>
      </div>

      {/* Right: Search, Notifications, User Menu */}
      <div className="flex items-center gap-gutter-md shrink-0">
        {showSearch && (
          <div className="hidden md:flex items-center relative">
            <span className="material-symbols-outlined text-[18px] text-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
            <input
              type="search"
              aria-label="Global search"
              placeholder="Search users, orgs, grants..."
              className="w-64 pl-9 pr-3 py-1.5 rounded-md bg-surface border border-outline-variant text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        )}

        {showNotifications && (
          <button
            type="button"
            aria-label="Notifications"
            className="relative p-2 rounded text-on-surface-variant hover:text-umber hover:bg-surface-container-low cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error" aria-hidden="true"></span>
          </button>
        )}

        {/* User Profile Menu */}
        <div className="relative pl-gutter-sm border-l border-outline-variant" ref={profileMenuRef}>
          <button
            ref={profileBtnRef}
            id="profile-menu-btn"
            type="button"
            aria-expanded={showProfileMenu}
            aria-haspopup="true"
            className="flex items-center gap-gutter-sm cursor-pointer rounded-md p-1 hover:bg-surface-container-low"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            <div className="w-8 h-8 rounded-full bg-umber text-on-umber flex items-center justify-center font-label text-label-md shrink-0">
              {user.initials}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="font-label text-label-md text-umber leading-tight">{user.name}</span>
              <span className="font-body text-body-sm text-on-surface-variant leading-tight">{user.role}</span>
            </div>
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant hidden sm:inline" aria-hidden="true">
              {showProfileMenu ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          <div
            id="profile-menu-dropdown"
            hidden={!showProfileMenu}
            className="absolute right-0 mt-2 w-48 bg-surface-container-lowest border border-outline-variant rounded-md shadow-md py-1 z-30"
            role="menu"
          >
            {children?.map((child, index) => (
              String(child.label).toLowerCase().includes('sign out') ? (
                <button
                  key={index}
                  type="button"
                  className="block w-full text-left px-gutter-md py-2 font-body text-body-sm text-error hover:bg-error-container/40"
                  onClick={handleLogout}
                >
                  {child.label}
                </button>
              ) : (
                <NavLink
                  key={index}
                  to={child.href}
                  className="block px-gutter-md py-2 font-body text-body-sm text-umber hover:bg-surface-container-low"
                  onClick={() => setShowProfileMenu(false)}
                >
                  {child.label}
                </NavLink>
              )
            ))}
            {!children && (
              <>
                <NavLink
                  to="/admin-org-profile"
                  className="block px-gutter-md py-2 font-body text-body-sm text-umber hover:bg-surface-container-low"
                  onClick={() => setShowProfileMenu(false)}
                >
                  Organisation Profile
                </NavLink>
                <NavLink
                  to="/admin-settings"
                  className="block px-gutter-md py-2 font-body text-body-sm text-umber hover:bg-surface-container-low"
                  onClick={() => setShowProfileMenu(false)}
                >
                  Platform Settings
                </NavLink>
                <button
                  type="button"
                  className="block w-full text-left px-gutter-md py-2 font-body text-body-sm text-error hover:bg-error-container/40 border-t border-outline-variant"
                  onClick={handleLogout}
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
