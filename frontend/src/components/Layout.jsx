import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  IconDashboard,
  IconPlus,
  IconList,
  IconSearch,
  IconShield,
  IconLogout,
  IconMenu,
  IconClose,
} from './Icons';

const userNavItems = [
  { to: '/', icon: IconDashboard, label: 'Dashboard' },
  { to: '/register', icon: IconPlus, label: 'Register Complaint' },
  { to: '/complaints', icon: IconList, label: 'All Complaints' },
];

const adminNavItems = [
  { to: '/admin', icon: IconShield, label: 'Admin Panel' },
  { to: '/', icon: IconDashboard, label: 'Dashboard' },
  { to: '/complaints', icon: IconList, label: 'All Complaints' },
  { to: '/search', icon: IconSearch, label: 'Search by Location' },
];

function Logo({ compact = false }) {
  return (
    <div className="sidebar-logo" style={compact ? { marginBottom: 0, padding: 0 } : undefined}>
      <span className="sidebar-logo-mark" aria-hidden="true">CA</span>
      Civic<span>AI</span>
    </div>
  );
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = user?.role === 'admin' ? adminNavItems : userNavItems;

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-layout">
      <a href="#main-content" className="skip-link">Skip to main content</a>

      <header className="mobile-header" aria-label="Mobile navigation">
        <Logo compact />
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setSidebarOpen(o => !o)}
          aria-expanded={sidebarOpen}
          aria-controls="sidebar-nav"
          aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
        >
          {sidebarOpen ? <IconClose /> : <IconMenu />}
        </button>
      </header>

      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
        aria-hidden={!sidebarOpen}
      />

      <aside
        id="sidebar-nav"
        className={`sidebar ${sidebarOpen ? 'open' : ''}`}
        aria-label="Main navigation"
      >
        <Logo />
        <div className="nav-section-label" aria-hidden="true">Menu</div>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={`${to}-${label}`}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeSidebar}
          >
            <Icon /> {label}
          </NavLink>
        ))}

        <div className="sidebar-footer">
          {user ? (
            <>
              <div className="user-chip">
                <div className="user-chip-name">{user.name}</div>
                <div className={`user-chip-role ${user.role === 'admin' ? 'admin' : ''}`}>
                  {user.role === 'admin' ? 'Administrator' : 'Citizen'}
                </div>
              </div>
              <button type="button" className="nav-link" onClick={handleLogout}>
                <IconLogout /> Logout
              </button>
            </>
          ) : (
            <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Login
            </NavLink>
          )}
        </div>
      </aside>

      <main
        id="main-content"
        className={`main-content ${location.pathname.startsWith('/admin') || location.pathname === '/search' ? 'admin-shell' : ''}`}
        tabIndex={-1}
      >
        {children}
      </main>
    </div>
  );
}
