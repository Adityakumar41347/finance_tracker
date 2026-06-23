import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { TrendingUp, LayoutDashboard, Briefcase, LogOut, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

interface Props { children: React.ReactNode }

export default function Layout({ children }: Props) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/investments', icon: <Briefcase size={18} />, label: 'Investments' },
  ];

  return (
    <div style={styles.root}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <TrendingUp size={24} color="var(--accent)" />
          <span style={styles.brandText}>FinTrack</span>
        </div>

        <nav style={styles.nav}>
          {navItems.map(({ to, icon, label }) => (
            <NavLink key={to} to={to} style={({ isActive }) => ({
              ...styles.navLink,
              ...(isActive ? styles.navLinkActive : {}),
            })}>
              {icon}
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={styles.bottom}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>
              <User size={16} color="var(--accent)" />
            </div>
            <div style={styles.userText}>
              <div style={styles.userName}>{user?.name}</div>
              <div style={styles.userEmail}>{user?.email}</div>
            </div>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <main style={styles.main}>{children}</main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: { display: 'flex', minHeight: '100vh' },
  sidebar: {
    width: 240,
    background: 'var(--bg-card)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    position: 'fixed',
    top: 0, left: 0, bottom: 0,
    zIndex: 100,
  },
  brand: { display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px', marginBottom: 32 },
  brandText: { fontSize: 20, fontWeight: 700, fontFamily: 'Space Grotesk,sans-serif' },
  nav: { display: 'flex', flexDirection: 'column', gap: 4, flex: 1 },
  navLink: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '10px 12px', borderRadius: 8,
    color: 'var(--text-secondary)', fontSize: 14, fontWeight: 500,
    transition: 'all 0.15s',
  },
  navLinkActive: {
    background: 'var(--accent-glow)',
    color: 'var(--accent)',
  },
  bottom: { borderTop: '1px solid var(--border)', paddingTop: 16, display: 'flex', alignItems: 'center', gap: 8 },
  userInfo: { display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 },
  avatar: {
    width: 32, height: 32, borderRadius: '50%',
    background: 'var(--accent-glow)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  userText: { minWidth: 0 },
  userName: { fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  userEmail: { fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  logoutBtn: {
    background: 'none', border: 'none', color: 'var(--text-muted)',
    padding: 6, borderRadius: 6, transition: 'color 0.15s',
    display: 'flex', alignItems: 'center',
  },
  main: { flex: 1, marginLeft: 240, padding: '32px', maxWidth: 'calc(100vw - 240px)' },
};
