import { type ReactNode } from 'react';

import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  ListChecks,
  LogOut,
  Droplets,
  Image as ImageIcon,
  Bus,
  MapPin,
  Bell
} from 'lucide-react';

interface Props { children: ReactNode; title: string; subtitle?: string; }

const navItems = [
  { id: 'nav-dash', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { id: 'nav-reqs', label: 'Requisitos',  icon: ListChecks,      path: '/requirements' },
  { id: 'nav-banners', label: 'Publicidad',  icon: ImageIcon,       path: '/banners' },
  { id: 'nav-mobiles', label: 'Móviles',     icon: Bus,             path: '/mobiles' },
  { id: 'nav-points', label: 'Puntos Fijos', icon: MapPin,          path: '/points' },
  { id: 'nav-notify', label: 'Mensajería',   icon: Bell,            path: '/notifications' },
];

export default function Shell({ children, title, subtitle }: Props) {
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-dot"><Droplets size={18} /></div>
          <div>
            <div className="sidebar-brand-title">EasyLab</div>
            <div className="sidebar-brand-sub">Admin Panel</div>
          </div>
        </div>

        {navItems.map(({ id, label, icon: Icon, path }) => (
          <button
            key={path}
            id={id}
            className={`sidebar-nav-item ${location.pathname === path ? 'active' : ''}`}
            onClick={() => navigate(path)}
          >
            <span className="sidebar-nav-icon"><Icon size={17} /></span>
            {label}
          </button>
        ))}

        <div className="sidebar-footer">
          <button id="btn-logout" className="sidebar-nav-item" onClick={logout}>
            <span className="sidebar-nav-icon"><LogOut size={17} /></span>
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="main">
        <header className="topbar">
          <div>
            <div className="topbar-title">{title}</div>
            {subtitle && <div className="topbar-subtitle">{subtitle}</div>}
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
