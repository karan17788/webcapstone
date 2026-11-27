import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { FaArrowRightFromBracket, FaArrowRightLong, FaBars, FaBell, FaBolt, FaBookOpen, FaBullseye, FaCalendarDays, FaChartPie, FaChevronLeft, FaChevronRight, FaCircleInfo, FaCircleQuestion, FaClipboardCheck, FaClockRotateLeft, FaFileLines, FaGear, FaHouse, FaMagnifyingGlass, FaMoon, FaPlus, FaSun, FaUser, FaUsers, FaXmark } from 'react-icons/fa6';
import { useEffect, useState } from 'react';
import { useAuth, useTheme } from './contexts';
import Swal from 'sweetalert2';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from './api';

export function Avatar({ name = 'S', size = 'sm', image }) {
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  return image
    ? <img className={`avatar avatar-${size}`} src={image} alt={name} />
    : <span className={`avatar avatar-${size}`} aria-label={name}>{initials}</span>;
}

export function Spinner({ label = 'Loading' }) {
  return <div className="loading-state"><span className="spinner" /><span>{label}</span></div>;
}

export function DashboardSkeleton() {
  return <div className="skeleton-page" aria-label="Loading dashboard" aria-busy="true">
    <div className="skeleton-heading"><i /><i /></div>
    <div className="skeleton-metrics">{[1, 2, 3, 4, 5, 6].map((item) => <div className="skeleton-block" key={item}><i /><i /><i /></div>)}</div>
    <div className="skeleton-section"><i /><div>{[1, 2, 3].map((item) => <div className="skeleton-block" key={item}><i /><i /><i /></div>)}</div></div>
  </div>;
}

export function EmptyState({ title, description, action }) {
  return <div className="empty-state"><div className="empty-icon"><FaClipboardCheck /></div><h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function ErrorState({ error, onRetry }) {
  return <EmptyState title="Something went wrong" description={error} action={<button className="button button-primary" onClick={onRetry}>Try again</button>} />;
}

export function AppShell({ children }) {
  const { user, signOut } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [unread, setUnread] = useState(0);
  const [activeWorkspace, setActiveWorkspace] = useState(null);
  const [workspaceError, setWorkspaceError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const closeMenu = () => setMobileOpen(false);
  const breadcrumbName = [
    ['/dashboard', 'Overview'], ['/boards', 'My Boards'], ['/my-work', 'My Work'],
    ['/workspace', 'Workspace'], ['/team', 'Team Members'], ['/calendar', 'Calendar'], ['/goals', 'Goals'], ['/analytics', 'Analytics'],
    ['/reports', 'Reports'], ['/notifications', 'Notifications'], ['/activity', 'Activity Feed'],
    ['/search', 'Search'], ['/profile', 'My Profile'], ['/settings', 'Settings'],
    ['/help', 'Help Center'], ['/about', 'About SprintFlow'], ['/whats-new', "What's New"], ['/admin', 'Admin Panel']
  ].find(([path]) => location.pathname === path || (path !== '/dashboard' && location.pathname.startsWith(`${path}/`)))?.[1] || 'Workspace';

  useEffect(() => {
    if (!search.trim()) return undefined;
    const timer = setTimeout(() => navigate(`/search?q=${encodeURIComponent(search.trim())}`), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (location.pathname !== '/search') setSearch('');
  }, [location.pathname]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const refreshUnread = () => api('/notifications/unread-count').then(({ unread }) => {
      if (active) setUnread(unread);
    }).catch(() => {
      if (active) setUnread(0);
    });
    refreshUnread();
    window.addEventListener('sprintflow-notifications-change', refreshUnread);
    return () => {
      active = false;
      window.removeEventListener('sprintflow-notifications-change', refreshUnread);
    };
  }, [user?.id, location.pathname]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    api('/workspaces').then(({ workspaces }) => {
      if (!active) return;
      const savedId = localStorage.getItem('sprintflow-active-workspace');
      const selected = workspaces.find((workspace) => workspace._id === savedId)
        || workspaces.find((workspace) => workspace.isDefault)
        || workspaces[0];
      setActiveWorkspace(selected || null);
      setWorkspaceError('');
      if (selected) {
        localStorage.setItem('sprintflow-active-workspace', selected._id);
        localStorage.setItem('sprintflow-active-workspace-name', selected.name);
      }
    }).catch((error) => {
      if (!active) return;
      setWorkspaceError(error.message);
      setActiveWorkspace(null);
    });
    return () => { active = false; };
  }, [user?.id]);

  useEffect(() => {
    const updateWorkspace = () => {
      const id = localStorage.getItem('sprintflow-active-workspace');
      const name = localStorage.getItem('sprintflow-active-workspace-name');
      if (id && name) setActiveWorkspace((current) => ({ ...(current || {}), _id: id, name }));
    };
    window.addEventListener('sprintflow-workspace-change', updateWorkspace);
    return () => window.removeEventListener('sprintflow-workspace-change', updateWorkspace);
  }, []);

  async function logout() {
    await signOut();
    await Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Signed out successfully', showConfirmButton: false, timer: 2000 });
    navigate('/login');
  }

  const navGroups = [
    { title: 'WORKSPACE', links: [
      { to: '/dashboard', label: 'Overview', icon: <FaHouse /> },
      { to: '/workspace', label: 'Workspace', icon: <FaUsers /> },
      { to: '/boards', label: 'My Boards', icon: <FaClipboardCheck /> },
      { to: '/my-work', label: 'My Work', icon: <FaBolt /> },
      { to: '/team', label: 'Team Members', icon: <FaUsers /> }
    ] },
    { title: 'PRODUCTIVITY', links: [
      { to: '/calendar', label: 'Calendar', icon: <FaCalendarDays /> },
      { to: '/goals', label: 'Goals', icon: <FaBullseye /> },
      { to: '/analytics', label: 'Analytics', icon: <FaChartPie /> },
      { to: '/reports', label: 'Reports', icon: <FaFileLines /> }
    ] },
    { title: 'COMMUNICATION', links: [
      { to: '/notifications', label: 'Notifications', icon: <FaBell /> },
      { to: '/activity', label: 'Activity Feed', icon: <FaClockRotateLeft /> }
    ] },
    { title: 'ACCOUNT', links: [
      { to: '/profile', label: 'My Profile', icon: <FaUser /> },
      { to: '/settings', label: 'Settings', icon: <FaGear /> }
    ] },
    { title: 'SUPPORT', links: [
      { to: '/help', label: 'Help Center', icon: <FaCircleQuestion /> },
      { to: '/help#faqs', label: 'FAQs', icon: <FaBookOpen /> },
      { to: '/about', label: 'About SprintFlow', icon: <FaCircleInfo /> },
      { to: '/whats-new', label: "What's New", icon: <FaBolt /> }
    ] }
  ];

  return <div className="app-shell">
    {mobileOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={closeMenu} />}
    <motion.aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''} ${collapsed ? 'sidebar-collapsed' : ''}`} animate={{ width: collapsed ? 78 : 252, flexBasis: collapsed ? 78 : 252 }} transition={{ type: 'spring', stiffness: 280, damping: 30 }}>
      <div className="sidebar-brand-row"><button className="brand-lockup" onClick={() => navigate('/dashboard')} title="SprintFlow"><span className="brand-mark"><FaBolt /></span><span className="brand-name">Sprint<span className="brand-light">Flow</span></span></button><button className="icon-button collapse-toggle" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? <FaChevronRight /> : <FaChevronLeft />}</button></div>
      <button className="workspace-switch" type="button" onClick={() => navigate('/workspace')} title={workspaceError || 'Manage workspaces'}><span className="workspace-avatar">{activeWorkspace?.name?.slice(0, 1).toUpperCase() || 'S'}</span><span className="workspace-copy"><b>{activeWorkspace?.name || (workspaceError ? 'Workspace unavailable' : 'Loading workspace')}</b><small>{workspaceError ? 'Unable to load' : 'Manage workspaces'}</small></span><span className="switch-chevron">⌄</span></button>
      <nav className="side-nav" aria-label="Workspace navigation">
        {navGroups.map((group) => <div className="nav-group" key={group.title}>
          {!collapsed && <div className="nav-caption">{group.title}</div>}
          {group.links.map((link) => <NavLink key={link.to} title={collapsed ? link.label : undefined} onClick={closeMenu} to={link.to} end={link.to === '/dashboard' || link.to === '/help#faqs'} className={({ isActive }) => {
            const faqsActive = link.label === 'FAQs' && location.pathname === '/help' && location.hash === '#faqs';
            const helpCenterActive = link.label === 'Help Center' && location.pathname === '/help' && location.hash !== '#faqs';
            const active = link.label === 'FAQs' ? faqsActive : link.label === 'Help Center' ? helpCenterActive : isActive;
            return `nav-link ${active ? 'nav-active' : ''}`;
          }}><span className="nav-icon">{link.icon}</span><span className="nav-label">{link.label}</span></NavLink>)}
        </div>)}
      </nav>
      <div className="sidebar-bottom">
        {user?.role === 'admin' && <div className="nav-group admin-nav-group">{!collapsed && <div className="nav-caption">ADMINISTRATION</div>}<NavLink title={collapsed ? 'Admin Panel' : undefined} to="/admin" onClick={closeMenu} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><span className="nav-icon"><FaUsers /></span><span className="nav-label">Admin Panel</span></NavLink></div>}
        <div className="sidebar-profile">
          <Avatar name={user?.name || 'Member'} image={user?.avatar} />
          <span className="profile-id"><b>{user?.name}</b><small>{user?.role === 'admin' ? 'Administrator' : user?.email}</small></span>
          <button className="icon-button logout-button" title="Sign out" onClick={logout}><FaArrowRightFromBracket /></button>
        </div>
      </div>
    </motion.aside>
    <main className="main-area">
      <header className="topbar">
        <button className="icon-button mobile-menu" onClick={() => setMobileOpen((open) => !open)} aria-label="Toggle navigation">{mobileOpen ? <FaXmark /> : <FaBars />}</button>
        <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><b>{breadcrumbName}</b></div>
        <div className="topbar-actions">
          <form className="search-box" onSubmit={(event) => { event.preventDefault(); if (search.trim()) navigate(`/search?q=${encodeURIComponent(search.trim())}`); }}><FaMagnifyingGlass /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search anything..." /><kbd>⌘ K</kbd></form>
          <button className="icon-button theme-toggle" aria-label="Toggle dark mode" onClick={toggleTheme}>{dark ? <FaSun /> : <FaMoon />}</button>
          <button className="icon-button notification-trigger" aria-label={`${unread} unread notifications`} onClick={() => navigate('/notifications')}><FaBell />{unread > 0 && <i>{unread > 9 ? '9+' : unread}</i>}</button>
          <button className="icon-button top-add" title="Create a board" onClick={() => navigate('/boards')}><FaPlus /></button>
          <div className="profile-menu">
            <button className="top-avatar" title="Account menu" aria-expanded={profileOpen} onClick={() => setProfileOpen((value) => !value)}><Avatar name={user?.name || 'Member'} image={user?.avatar} /><span className="profile-caret">⌄</span></button>
            {profileOpen && <div className="profile-dropdown"><div className="profile-dropdown-user"><Avatar name={user?.name || 'Member'} image={user?.avatar} /><span><b>{user?.name}</b><small>{user?.email}</small></span></div><button onClick={() => { navigate('/profile'); setProfileOpen(false); }}><FaUser /> Your profile</button><button onClick={() => { navigate('/settings'); setProfileOpen(false); }}><FaGear /> Preferences</button><button onClick={logout}><FaArrowRightFromBracket /> Sign out</button></div>}
          </div>
        </div>
      </header>
      <div className="page-content"><AnimatePresence mode="wait" initial={false}><motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: .18, ease: 'easeOut' }}>{children}</motion.div></AnimatePresence></div>
      <motion.button className="floating-action" aria-label="Create a board" title="Create a board" onClick={() => navigate('/boards')} whileHover={{ scale: 1.07, y: -2 }} whileTap={{ scale: .96 }}><FaPlus /></motion.button>
    </main>
  </div>;
}

export function PageHeading({ eyebrow, title, description, action, children }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div><div className="heading-actions">{children}{action}</div></div>;
}

export function PrimaryButton({ children, onClick, type = 'button', icon }) {
  return <button className="button button-primary" type={type} onClick={onClick}>{icon}{children}<FaArrowRightLong className="button-arrow" /></button>;
}
