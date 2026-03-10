import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard, UtensilsCrossed, Droplets, Scale,
  User, LogOut, Leaf, TrendingUp
} from 'lucide-react';
import { format } from 'date-fns';
import './Layout.css';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/meals', label: 'Meal Log', icon: UtensilsCrossed },
  { to: '/water', label: 'Water Intake', icon: Droplets },
  { to: '/weight', label: 'Weight Track', icon: TrendingUp },
  { to: '/profile', label: 'Profile', icon: User },
];

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/meals': 'Meal Log',
  '/water': 'Water Intake',
  '/weight': 'Weight Tracker',
  '/profile': 'My Profile',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || 'NutriTrack';

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">
            <div className="logo-icon">
              <Leaf size={18} />
            </div>
            <div>
              <div className="logo-text">NutriTrack</div>
              <div className="logo-sub">Diet Management</div>
            </div>
          </div>
        </div>

        <div className="sidebar-user">
          <div className="user-avatar">{initials}</div>
          <div>
            <div className="user-info-name">{user?.name}</div>
            <div className="user-info-sub">{user?.goal ? user.goal.charAt(0).toUpperCase() + user.goal.slice(1) + ' weight' : 'Tracking diet'}</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} className="nav-icon" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={logout}>
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <h1 className="topbar-title">{pageTitle}</h1>
          <div className="topbar-actions">
            <span className="topbar-date">{format(new Date(), 'EEE, MMM d yyyy')}</span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
