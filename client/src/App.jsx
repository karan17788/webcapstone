import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { FaArrowRight, FaArrowUpRightFromSquare, FaBolt, FaCalendarDays, FaCheck, FaCircleCheck, FaClock, FaEllipsis, FaEye, FaEyeSlash, FaPlus, FaUsers, FaXmark, FaBars, FaChartPie, FaListCheck, FaLinkedin, FaInstagram, FaGithub, FaXTwitter, FaDatabase, FaCode, FaMagnifyingGlass, FaFilter, FaChevronLeft, FaChevronRight, FaDownload, FaCircleInfo, FaBookOpen, FaClockRotateLeft, FaShieldHalved, FaClipboardCheck, FaGear } from 'react-icons/fa6';
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { SiReact, SiVite, SiTailwindcss, SiFramer, SiNodedotjs, SiExpress, SiMongodb, SiMongoose } from 'react-icons/si';
import { api } from './api';
import { useAuth, useTheme } from './contexts';
import { AppShell, Avatar, DashboardSkeleton, EmptyState, ErrorState, PageHeading, Spinner } from './components';

const toast = (icon, title) => Swal.fire({ toast: true, position: 'top-end', icon, title, showConfirmButton: false, timer: 2600, timerProgressBar: true });
const MotionLink = motion.create(Link);

function ProtectedRoute({ children, admin = false }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner label="Restoring your session" />;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

function PublicLanding() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 12);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    return () => window.removeEventListener('scroll', updateHeader);
  }, []);

  const features = [
    { icon: <FaBolt />, title: 'Smart Project Management', text: 'Turn complex initiatives into clear, flexible plans with boards built for momentum.' },
    { icon: <FaUsers />, title: 'Team Collaboration', text: 'Keep decisions, conversations, and ownership connected in one shared workspace.' },
    { icon: <FaListCheck />, title: 'Task Assignment', text: 'Assign clear owners, priorities, due dates, and next steps without the follow-up.' },
    { icon: <FaChartPie />, title: 'Progress Tracking', text: 'Understand project health and team momentum with useful, easy-to-read views.' },
    { icon: <FaChartPie />, title: 'Team Analytics', text: 'Spot workload patterns and identify where attention will make the biggest impact.' },
    { icon: <FaCalendarDays />, title: 'Deadline Management', text: 'Surface upcoming work and overdue items early, so teams can stay on track.' }
  ];

  const testimonials = [
    { name: 'Ava Morgan', role: 'Head of Product', company: 'Northstar Labs', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80', quote: 'SprintFlow gives our team one dependable place to plan launches and keep decisions moving.' },
    { name: 'Daniel Kim', role: 'Operations Director', company: 'Meridian Studio', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80', quote: 'The clarity is immediately noticeable. Everyone knows what matters, who owns it, and what comes next.' },
    { name: 'Sophia Bennett', role: 'Engineering Lead', company: 'Fieldwork', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80', quote: 'It is focused enough for delivery work and flexible enough as projects evolve across the team.' }
  ];

  return <div className="landing">
    <header className={`landing-nav-wrap ${scrolled ? 'landing-nav-scrolled' : ''}`}>
      <div className="landing-nav">
        <Link className="brand-lockup" to="/" aria-label="SprintFlow home"><span className="brand-mark"><FaBolt /></span><span>Sprint<span className="brand-light">Flow</span></span></Link>
        <nav className={mobileOpen ? 'landing-mobile-open' : ''} aria-label="Primary navigation">
          <a className="landing-active" href="#home" onClick={() => setMobileOpen(false)}>Home</a>
          <a href="#features" onClick={() => setMobileOpen(false)}>Features</a>
          <a href="#solutions" onClick={() => setMobileOpen(false)}>Solutions</a>
          <a href="#about" onClick={() => setMobileOpen(false)}>About</a>
          <a href="#contact" onClick={() => setMobileOpen(false)}>Contact</a>
        </nav>
        <div className="landing-actions">
          <Link className="button button-quiet" to={user ? '/dashboard' : '/login'}>{user ? 'Workspace' : 'Login'}</Link>
          <Link className="button button-primary" to={user ? '/dashboard' : '/signup'}>Get Started <FaArrowRight /></Link>
          <button className="landing-menu-button" type="button" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>{mobileOpen ? <FaXmark /> : <FaBars />}</button>
        </div>
      </div>
    </header>

    <section className="hero" id="home">
      <motion.div className="hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>
        <div className="hero-badge"><span className="pulse-dot" /> THE WORKSPACE BUILT FOR MOMENTUM</div>
        <h1>Bring Your Team&apos;s<br /><span>Best Work Into Focus.</span></h1>
        <p>Plan projects, manage tasks, collaborate with your team, and track progress — all from one powerful workspace.</p>
        <div className="hero-cta">
          <Link className="button button-primary button-large" to={user ? '/dashboard' : '/signup'}>Start Free <FaArrowRight /></Link>
          <a className="hero-secondary" href="#features">Explore Features <FaArrowRight /></a>
        </div>
        <div className="hero-proof"><div className="avatar-stack"><Avatar name="Ava Morgan" /><Avatar name="Daniel Kim" /><Avatar name="Sophia Bennett" /></div><div><b>Trusted by ambitious teams</b><small>Product, design & engineering</small></div></div>
      </motion.div>
      <motion.div className="hero-visual" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .65, delay: .08 }}>
        <div className="hero-photo-frame">
          <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=1000&q=88" alt="Professional team leader working in a modern office" loading="eager" />
          <div className="hero-photo-overlay" />
          <div className="hero-photo-label"><span /><small>SPRINTFLOW WORKSPACE</small></div>
        </div>
        <motion.div className="floating-stat hero-stat-completed" animate={{ y: [0, -5, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}><span className="stat-check"><FaCircleCheck /></span><span><small>Project completed</small><b>85%</b></span></motion.div>
        <motion.div className="floating-stat hero-stat-tasks" animate={{ y: [0, 4, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}><span className="stat-check blue-stat"><FaListCheck /></span><span><small>Tasks completed</small><b>24</b></span></motion.div>
        <motion.div className="floating-stat hero-stat-team" animate={{ y: [0, -4, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}><span className="stat-check violet-stat"><FaUsers /></span><span><small>Team members</small><b>12</b></span></motion.div>
        <div className="hero-status-card"><span className="status-live" /> <span><small>Project status</small><b>On Track</b></span></div>
      </motion.div>
    </section>

    <section className="landing-trust" id="solutions"><span>POWERING FOCUSED TEAMS ACROSS EVERY DEPARTMENT</span><div><b>Product</b><b>Design</b><b>Engineering</b><b>Operations</b><b>Marketing</b></div></section>

    <section className="landing-features" id="features">
      <div className="section-kicker">EVERYTHING YOUR TEAM NEEDS</div>
      <h2>One workspace.<br /><span>More meaningful progress.</span></h2>
      <p>Purposeful tools keep plans clear, ownership visible, and your team moving in the same direction.</p>
      <div className="feature-cards">
        {features.map((feature, index) => <motion.article key={feature.title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .25 }} transition={{ duration: .38, delay: index * .05 }} whileHover={{ y: -6 }}><div className={`feature-icon feature-tone-${index % 3}`}>{feature.icon}</div><h3>{feature.title}</h3><p>{feature.text}</p><span className="feature-link">Explore feature <FaArrowRight /></span></motion.article>)}
      </div>
    </section>

    <section className="landing-stats" id="about">
      <div><AnimatedNumber value="10000+" /><b>Tasks Managed</b><small>Illustrative platform statistic</small></div>
      <div><AnimatedNumber value="500+" /><b>Projects Completed</b><small>Illustrative platform statistic</small></div>
      <div><AnimatedNumber value="1200+" /><b>Active Users</b><small>Illustrative platform statistic</small></div>
      <div><AnimatedNumber value="98%" /><b>Team Productivity</b><small>Illustrative platform statistic</small></div>
    </section>

    <section className="how-section">
      <div className="section-kicker">HOW IT WORKS</div>
      <h2>From first idea to finished work.</h2>
      <p>Start simply, then scale your workflow as the team grows.</p>
      <div className="how-grid">
        {[['01', 'Create Your Workspace', 'Set up a focused home for your team, projects, and shared priorities.', <FaBolt />], ['02', 'Organize Your Projects', 'Build boards, lists, and tasks that mirror the way your team delivers work.', <FaListCheck />], ['03', 'Collaborate and Track Progress', 'Share updates, assign owners, and keep every project moving with confidence.', <FaUsers />]].map(([number, title, text, icon]) => <motion.article key={number} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} whileHover={{ y: -5 }}><span className="how-number">{number}</span><div className="how-icon">{icon}</div><h3>{title}</h3><p>{text}</p></motion.article>)}
      </div>
    </section>

    <section className="testimonial-section">
      <div className="section-kicker">TEAM STORIES</div>
      <h2>Built around the way teams work.</h2>
      <p>Sample feedback for a product demo experience.</p>
      <div className="testimonial-grid">
        {testimonials.map((testimonial) => <motion.article key={testimonial.name} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} whileHover={{ y: -5 }}><div className="testimonial-stars" aria-label="5 out of 5 stars">★★★★★</div><blockquote>“{testimonial.quote}”</blockquote><div className="testimonial-person"><img src={testimonial.image} alt={`${testimonial.name}, ${testimonial.role} at ${testimonial.company}`} loading="lazy" /><div><b>{testimonial.name}</b><small>{testimonial.role} · {testimonial.company}</small></div></div></motion.article>)}
      </div>
    </section>

    <section className="landing-bottom" id="contact"><div><div className="section-kicker">START YOUR NEXT PROJECT</div><h2>Great work starts<br />with a clear workspace.</h2></div><Link className="button button-primary button-large" to={user ? '/dashboard' : '/signup'}>Get Started Free <FaArrowRight /></Link></section>

    <footer className="landing-footer">
      <div className="footer-main">
        <div className="footer-brand"><Link className="brand-lockup" to="/" aria-label="SprintFlow home"><span className="brand-mark"><FaBolt /></span><span>Sprint<span className="brand-light">Flow</span></span></Link><p>Helping modern teams organize projects, collaborate effectively, and achieve more together.</p><div className="footer-social"><a href="https://www.linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedin /></a><a href="https://www.instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a><a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub"><FaGithub /></a><a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X"><FaXTwitter /></a></div></div>
        <div><h3>Product</h3><a href="#features">Features</a><a href="#solutions">Project Management</a><a href="#features">Team Collaboration</a><a href="#features">Analytics</a><span>Pricing</span></div>
        <div><h3>Company</h3><a href="#about">About Us</a><span>Our Team</span><a href="#contact">Contact</a><span>Careers</span></div>
        <div><h3>Support</h3><span>Help Center</span><span>Documentation</span><span>Privacy Policy</span><span>Terms &amp; Conditions</span></div>
        <div className="footer-newsletter"><h3>Stay in the loop</h3><p>Product news and thoughtful workspace updates.</p><form onSubmit={(event) => { event.preventDefault(); toast('success', 'You’re subscribed'); event.currentTarget.reset(); }}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" placeholder="Work email" required /><button type="submit" aria-label="Subscribe"><FaArrowRight /></button></form></div>
      </div>
      <div className="footer-bottom"><span>© 2026 SprintFlow. All Rights Reserved.</span><span>Designed to help teams do their best work.</span></div>
    </footer>
  </div>;
}

function AuthLayout({ title, subtitle, children, alternate, alternateText }) {
  return <div className="auth-page">
    <motion.aside className="auth-story" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .45, ease: 'easeOut' }}>
      <Link to="/" className="brand-lockup auth-brand"><span className="brand-mark"><FaArrowRight /></span><span>Sprint<span className="brand-light">Flow</span></span></Link>
      <div className="auth-story-content">
        <div className="auth-story-kicker"><span /> BUILT FOR TEAMS IN MOTION</div>
        <h2>Make room for<br /><span>great work.</span></h2>
        <p>One calm workspace to bring people, priorities, and projects into focus.</p>
        <div className="auth-preview">
          <div className="auth-preview-heading"><span><i /> Sprint planning</span><b>•••</b></div>
          <div className="auth-preview-progress"><span><i /></span><b>72%</b></div>
          <div className="auth-preview-row"><i className="preview-check"><FaCheck /></i><span>Map the product journey</span><b>Today</b></div>
          <div className="auth-preview-row"><i className="preview-check checked"><FaCheck /></i><span>Share the first prototype</span><b>Done</b></div>
          <div className="auth-preview-row"><i className="preview-check" /><span>Plan customer interviews</span><b>Fri</b></div>
          <div className="auth-preview-footer"><div className="avatar-stack"><Avatar name="Ava Morgan" /><Avatar name="Jordan Lee" /><Avatar name="Sam Rivera" /></div><span>Good work, together.</span></div>
        </div>
        <div className="auth-story-quote"><span>★★★★★</span><p>“Finally, a project space that makes the work feel lighter.”</p><small>Product team · SprintFlow workspace</small></div>
      </div>
      <div className="auth-story-footer">© 2026 SprintFlow <span>·</span> Thoughtful work starts here</div>
    </motion.aside>
    <motion.main className="auth-side" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4, delay: .08 }}>
      <div className="auth-card"><div className="auth-emblem">✳</div><h1>{title}</h1><p className="auth-subtitle">{subtitle}</p>{children}<div className="auth-alternate">{alternateText} <Link to={alternate}>{alternate === '/login' ? 'Sign in' : 'Create an account'}</Link></div></div>
      <div className="auth-footer"><span>🔒</span> Your workspace is private and secure</div>
    </motion.main>
  </div>;
}

function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      await signIn({ email: form.get('email'), password: form.get('password') });
      await toast('success', 'Welcome back');
      navigate('/dashboard');
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Unable to sign in', text: error.message });
    } finally { setBusy(false); }
  }
  return <AuthLayout title="Welcome back" subtitle="Sign in to pick up where your team left off." alternate="/signup" alternateText="New to SprintFlow?"><form className="auth-form" onSubmit={submit}><label>Email address<input name="email" type="email" placeholder="you@company.com" required autoComplete="email" /></label><label>Password<span className="field-inline password-wrap"><input name="password" type={showPassword ? 'text' : 'password'} placeholder="Your password" required autoComplete="current-password" /><button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <FaEyeSlash /> : <FaEye />}</button><Link to="/forgot-password">Forgot?</Link></span></label><button className="button button-primary button-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <FaArrowRight /></button></form></AuthLayout>;
}

function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const strength = [password.length >= 10, /[A-Z]/.test(password), /[a-z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length;
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = form.get('password');
    if (password !== form.get('confirmPassword')) return Swal.fire({ icon: 'error', title: 'Passwords do not match' });
    setBusy(true);
    try {
      const session = await signUp({ name: form.get('name'), email: form.get('email'), password });
      await Swal.fire({ icon: 'success', title: 'Your workspace starts here', text: session.message });
      navigate('/dashboard');
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Could not create account', text: error.message });
    } finally { setBusy(false); }
  }
  return <AuthLayout title="Create your account" subtitle="A better way to move work forward starts here." alternate="/login" alternateText="Already have an account?"><form className="auth-form" onSubmit={submit}><label>Your name<input name="name" placeholder="Alex Morgan" required autoComplete="name" maxLength="80" /></label><label>Work email<input name="email" type="email" placeholder="you@company.com" required autoComplete="email" /></label><label>Password<span className="field-inline password-wrap"><input name="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 10 characters" required minLength="10" autoComplete="new-password" /><button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <FaEyeSlash /> : <FaEye />}</button></span>{password && <span className="password-strength"><span className="strength-bars">{[1, 2, 3, 4].map((bar) => <i key={bar} className={strength >= bar + 1 ? `strength-${strength}` : ''} />)}</span><small>{strength < 2 ? 'Add more variety' : strength < 4 ? 'Getting stronger' : 'Strong password'}</small></span>}</label><label>Confirm password<span className="field-inline password-wrap"><input name="confirmPassword" type={showConfirm ? 'text' : 'password'} placeholder="Enter your password again" required minLength="10" autoComplete="new-password" /><button type="button" className="password-toggle" aria-label={showConfirm ? 'Hide password' : 'Show password'} onClick={() => setShowConfirm((value) => !value)}>{showConfirm ? <FaEyeSlash /> : <FaEye />}</button></span></label><button className="button button-primary button-full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'} <FaArrowRight /></button><small className="terms-note">By continuing, you agree to our Terms of Service and Privacy Policy.</small></form></AuthLayout>;
}

function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  async function submit(event) {
    event.preventDefault();
    try {
      const email = new FormData(event.currentTarget).get('email');
      const response = await api('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }, false);
      setSent(true);
      await toast('success', response.message);
    } catch (error) { Swal.fire({ icon: 'error', title: 'Request failed', text: error.message }); }
  }
  return <AuthLayout title={sent ? 'Check your inbox' : 'Reset your password'} subtitle="We’ll send you a secure link to get back into your account." alternate="/login" alternateText="Remembered your password?"><form className="auth-form" onSubmit={submit}><label>Email address<input name="email" type="email" placeholder="you@company.com" required /></label><button className="button button-primary button-full">{sent ? 'Send another link' : 'Send reset link'} <FaArrowRight /></button></form></AuthLayout>;
}

function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await api('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token: params.get('token'), password: form.get('password') }) }, false);
      await Swal.fire({ icon: 'success', title: 'Password updated', text: 'Sign in with your new password.' });
      navigate('/login');
    } catch (error) { Swal.fire({ icon: 'error', title: 'Could not reset password', text: error.message }); }
  }
  return <AuthLayout title="Choose a new password" subtitle="Use at least 10 characters to keep your account secure." alternate="/login" alternateText="Back to"><form className="auth-form" onSubmit={submit}><label>New password<input name="password" type="password" minLength="10" required /></label><button className="button button-primary button-full">Update password <FaArrowRight /></button></form></AuthLayout>;
}

function MetricCard({ label, value, note, icon, tone }) {
  return <motion.article className="metric-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -3 }} transition={{ duration: .22 }}><div className={`metric-icon ${tone}`}>{icon}</div><span className="metric-label">{label}</span><AnimatedNumber value={value} /><small>{note}</small></motion.article>;
}

function AnimatedNumber({ value }) {
  const text = String(value);
  const match = text.match(/-?\d+(?:\.\d+)?/);
  const motionValue = useMotionValue(0);
  const formatted = useTransform(motionValue, (current) => `${Math.round(current)}${match ? text.slice(match.index + match[0].length) : ''}`);

  useEffect(() => {
    if (!match) return undefined;
    const controls = animate(motionValue, Number(match[0]), { duration: .65, ease: 'easeOut' });
    return () => controls.stop();
  }, [match?.[0], motionValue]);

  if (!match) return <strong>{text}</strong>;
  return <motion.strong>{formatted}</motion.strong>;
}

function BoardTile({ board }) {
  const progress = board.cardCount ? Math.round((board.completedCount / board.cardCount) * 100) : 0;
  return <MotionLink to={`/boards/${board._id}`} className={`board-tile board-${board.background || 'violet'}`} whileHover={{ y: -4 }} transition={{ duration: .18 }}><div className="board-tile-top"><span className="board-icon">✳</span><span className="tile-more"><FaEllipsis /></span></div><h3>{board.title}</h3><p>{board.description || 'A shared space for great work.'}</p><div className="board-tile-footer"><span>{board.cardCount || 0} tasks</span><div className="avatar-stack">{(board.members || []).slice(0, 3).map((member) => <Avatar key={member.user?._id || member.user} name={member.user?.name || 'Member'} image={member.user?.avatar} />)}</div></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></MotionLink>;
}

function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [boards, setBoards] = useState([]);
  const [myWork, setMyWork] = useState(null);
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [deadlineError, setDeadlineError] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  async function load() {
    try {
      const [metrics, boardData] = await Promise.all([api('/analytics'), api('/boards')]);
      setData(metrics);
      setBoards(boardData.boards);
      try {
        const work = await api('/my-work');
        setMyWork(work);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        setUpcomingTasks(work.tasks.filter((task) => !task.completedAt && task.dueDate && new Date(task.dueDate) >= today).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 4));
        setDeadlineError('');
      } catch (exception) {
        setMyWork(null);
        setDeadlineError(exception.message);
      }
    } catch (exception) { setError(exception.message); }
  }
  useEffect(() => { load(); }, []);
  async function createBoard() {
    const result = await Swal.fire({ title: 'Create a board', input: 'text', inputLabel: 'Board name', inputPlaceholder: 'e.g. Website launch', showCancelButton: true, confirmButtonText: 'Create board', inputValidator: (value) => !value?.trim() && 'Please enter a board name' });
    if (!result.isConfirmed) return;
    try {
      const response = await api('/boards', { method: 'POST', body: JSON.stringify({ title: result.value.trim() }) });
      await toast('success', 'Board created');
      navigate(`/boards/${response.board._id}`);
    } catch (exception) { Swal.fire({ icon: 'error', title: 'Could not create board', text: exception.message }); }
  }
  async function createTask() {
    const manageableBoards = boards.filter((board) => user?.role === 'admin' || String(board.owner?._id || board.owner) === String(user?.id));
    if (!manageableBoards.length) {
      await Swal.fire({ icon: 'info', title: 'Choose a board you own', text: 'Create a board or ask a board owner to add a task for you.' });
      return;
    }
    const boardChoice = await Swal.fire({
      title: 'Choose a project',
      input: 'select',
      inputOptions: Object.fromEntries(manageableBoards.map((board) => [board._id, board.title])),
      inputPlaceholder: 'Select a board',
      showCancelButton: true,
      confirmButtonText: 'Continue',
      inputValidator: (value) => !value && 'Choose a board first.'
    });
    if (!boardChoice.isConfirmed) return;
    try {
      const { lists } = await api(`/boards/${boardChoice.value}`);
      if (!lists.length) {
        await Swal.fire({ icon: 'info', title: 'This board has no lists', text: 'Add a list to the board before creating a task.' });
        return;
      }
      const listChoice = await Swal.fire({
        title: 'Choose a list',
        input: 'select',
        inputOptions: Object.fromEntries(lists.map((list) => [list._id, list.title])),
        inputPlaceholder: 'Select a list',
        showCancelButton: true,
        confirmButtonText: 'Continue',
        inputValidator: (value) => !value && 'Choose a list first.'
      });
      if (!listChoice.isConfirmed) return;
      const taskChoice = await Swal.fire({
        title: 'Create a task',
        input: 'text',
        inputLabel: 'Task title',
        inputPlaceholder: 'What needs to get done?',
        showCancelButton: true,
        confirmButtonText: 'Create task',
        inputValidator: (value) => !value?.trim() && 'Please enter a task title'
      });
      if (!taskChoice.isConfirmed) return;
      await api(`/boards/${boardChoice.value}/cards`, {
        method: 'POST',
        body: JSON.stringify({ title: taskChoice.value.trim(), listId: listChoice.value })
      });
      await toast('success', 'Task created');
      await load();
    } catch (exception) {
      await Swal.fire({ icon: 'error', title: 'Could not create task', text: exception.message });
    }
  }
  async function completeFocusTask(task) {
    try {
      await api(`/boards/${task.list.boardId}/cards/${task._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completedAt: new Date().toISOString() })
      });
      await load();
    } catch (exception) {
      await Swal.fire({ icon: 'error', title: 'Could not complete task', text: exception.message });
    }
  }
  if (!data && !error) return <DashboardSkeleton />;
  const metrics = data?.metrics;
  const trend = data?.weeklyTrend || [];
  const maxTrend = Math.max(1, ...trend.map((item) => item.count));
  const chartPoints = trend.map((item, index) => ({
    ...item,
    x: trend.length > 1 ? 12 + index * (656 / (trend.length - 1)) : 340,
    y: 127 - (item.count / maxTrend) * 102
  }));
  const chartLine = chartPoints.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');
  const chartArea = chartPoints.length ? `${chartLine} L ${chartPoints.at(-1).x} 145 L ${chartPoints[0].x} 145 Z` : '';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const focusTasks = (myWork?.tasks || [])
    .filter((task) => !task.completedAt && task.dueDate && new Date(task.dueDate) < new Date(todayStart.getTime() + 86400000))
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);
  return <><section className="dashboard-welcome"><div className="dashboard-welcome-copy"><div className="dashboard-welcome-meta"><span>WORKSPACE OVERVIEW</span><time dateTime={new Date().toISOString()}>{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</time></div><h1>{greeting}, {user?.name?.split(' ')[0] || 'there'}</h1><p>Here’s what’s happening across your workspace today. Make space for focused work and steady progress.</p></div><div className="dashboard-welcome-actions"><button className="button button-quiet" onClick={() => navigate('/team')}><FaUsers /> Invite member</button><button className="button button-quiet" onClick={createTask}><FaListCheck /> Create task</button><button className="button button-primary" onClick={createBoard}><FaPlus /> New board</button></div></section>
    {error && <div className="error-banner">{error}<button onClick={load}>Try again</button></div>}
    <section className="metric-grid dashboard-kpis">
      <MetricCard label="Total projects" value={boards.length} note="Boards you can access" icon={<FaClipboardCheck />} tone="tone-violet" />
      <MetricCard label="Completed" value={metrics?.completed ?? '—'} note={`${metrics?.completedThisWeek ?? 0} finished this week`} icon={<FaCircleCheck />} tone="tone-green" />
      <MetricCard label="Pending" value={metrics?.pending ?? '—'} note={`${metrics?.dueSoon ?? 0} due in the next 7 days`} icon={<FaClock />} tone="tone-blue" />
      <MetricCard label="Overdue" value={metrics?.overdue ?? '—'} note="Needs a little attention" icon={<FaCalendarDays />} tone="tone-orange" />
      <MetricCard label="Team members" value={metrics?.teamMembers ?? '—'} note="Across your boards" icon={<FaUsers />} tone="tone-violet" />
      <MetricCard label="Productivity" value={`${metrics?.productivityScore ?? 0}%`} note="Team progress score" icon={<FaBolt />} tone="tone-indigo" />
    </section>
    <section className="section-block"><div className="section-heading"><div><h2>Your boards</h2><p>Pick up where your team left off.</p></div><Link className="text-link" to="/boards">View all <FaArrowRight /></Link></div><div className="board-grid">{boards.slice(0, 3).map((board) => <BoardTile board={board} key={board._id} />)}<button className="new-board-tile" onClick={createBoard}><span><FaPlus /></span><b>Create a board</b><small>Start something great</small></button></div>{!boards.length && <EmptyState title="Your next big thing starts here" description="Create your first board to bring your team and tasks together." action={<button className="button button-primary" onClick={createBoard}><FaPlus /> Create your first board</button>} />}</section>
    <section className="lower-grid dashboard-lower">
      <div className="panel-card">
        <div className="section-heading">
          <div><h2>Team momentum</h2><p>Daily completions · last 7 days</p></div>
          <span className="momentum-chip">↗ {metrics?.completionRate ?? 0}% complete</span>
        </div>
        <div className="momentum-chart">
          <div className="chart-y"><span>{maxTrend}</span><span>{Math.round(maxTrend * .75)}</span><span>{Math.round(maxTrend * .5)}</span><span>{Math.round(maxTrend * .25)}</span><span>0</span></div>
          <div className="chart-area">
            <div className="chart-gridlines"><i /><i /><i /><i /><i /></div>
            <svg className="chart-svg" viewBox="0 0 680 160" preserveAspectRatio="none" role="img" aria-label="Daily task completion over the last seven days">
              <defs><linearGradient id="completion-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity=".25" /><stop offset="100%" stopColor="#7c3aed" stopOpacity=".015" /></linearGradient></defs>
              <path d={chartArea} fill="url(#completion-fill)" />
              <path d={chartLine} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              {chartPoints.map((point) => <circle key={point.date} cx={point.x} cy={point.y} r="4" fill="#fff" stroke="#2563eb" strokeWidth="2" vectorEffect="non-scaling-stroke"><title>{`${point.label}: ${point.count} completed`}</title></circle>)}
            </svg>
            <div className="chart-axis">{trend.map((item) => <small key={item.date}>{item.label}</small>)}</div>
          </div>
        </div>
      </div>
      <div className="panel-card">
        <div className="section-heading">
          <div><h2>Workload balance</h2><p>Open tasks by teammate</p></div>
          <FaUsers className="panel-heading-icon" />
        </div>
        {data?.workload?.length ? <div className="workload-list">
          {data.workload.slice(0, 4).map(({ user: teammate, count }) => (
            <div className="workload-row" key={teammate._id}>
              <Avatar name={teammate.name} image={teammate.avatar} />
              <span><b>{teammate.name}</b><small>{count} open {count === 1 ? 'task' : 'tasks'}</small></span>
              <div className="workload-track"><i style={{ width: `${Math.min(100, count * 14)}%` }} /></div>
            </div>
          ))}
        </div> : <p className="muted-copy">Assign tasks to teammates to see workload balance.</p>}
      </div>
      <div className="panel-card quick-actions"><div className="section-heading"><div><h2>Quick actions</h2><p>Keep your momentum going.</p></div><FaBolt className="panel-heading-icon" /></div><Link to="/my-work"><span className="quick-action-icon quick-blue"><FaCheck /></span><span><b>Focus on my work</b><small>See your next priorities</small></span><FaArrowRight /></Link><Link to="/boards"><span className="quick-action-icon quick-violet"><FaPlus /></span><span><b>Start a project</b><small>Create a shared board</small></span><FaArrowRight /></Link><Link to="/calendar"><span className="quick-action-icon quick-green"><FaCalendarDays /></span><span><b>Review deadlines</b><small>Open your project calendar</small></span><FaArrowRight /></Link></div>
    </section>
    <section className="section-block"><div className="section-heading"><div><h2>Today’s focus</h2><p>Overdue and due-today tasks assigned to you.</p></div><Link className="text-link" to="/my-work">View my work <FaArrowRight /></Link></div>{deadlineError ? <div className="error-banner">{deadlineError}<button onClick={load}>Try again</button></div> : focusTasks.length ? <div className="dashboard-focus-list">{focusTasks.map((task) => {
      const overdue = new Date(task.dueDate) < todayStart;
      const boardTitle = boards.find((board) => String(board._id) === String(task.list?.boardId))?.title || 'Project';
      return <div className="dashboard-focus-task" key={task._id}><button className="focus-complete-button" type="button" aria-label={`Mark ${task.title} complete`} title="Mark complete" onClick={() => completeFocusTask(task)}><FaCheck /></button><Link to={task.list?.boardId ? `/boards/${task.list.boardId}` : '/my-work'}><b>{task.title}</b><small>{boardTitle} · {task.list?.title || 'Task'}</small></Link><span className={`focus-due ${overdue ? 'focus-due-overdue' : ''}`}>{overdue ? 'Overdue' : 'Due today'}</span><span className={`priority-pill priority-pill-${task.priority}`}>{task.priority}</span></div>;
    })}</div> : <EmptyState title="You’re clear for today" description="No overdue or due-today tasks are assigned to you." action={<Link className="button button-quiet" to="/my-work">Open My Work</Link>} />}</section>
    <section className="section-block"><div className="section-heading"><div><h2>Upcoming deadlines</h2><p>Tasks assigned to you with a due date.</p></div><Link className="text-link" to="/calendar">Open calendar <FaArrowRight /></Link></div>{deadlineError && <div className="error-banner">{deadlineError}<button onClick={load}>Try again</button></div>}{upcomingTasks.length ? <div className="dashboard-deadlines">{upcomingTasks.map((task) => <Link className="dashboard-deadline" to={task.list?.boardId ? `/boards/${task.list.boardId}` : '/my-work'} key={task._id}><span className={`priority-dot priority-${task.priority}`} /><span><b>{task.title}</b><small>{task.list?.title || 'Task'} · {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''}</small></span><FaArrowRight /></Link>)}</div> : !deadlineError && <div className="activity-empty">No upcoming due dates among your assigned tasks.</div>}</section>
    <section className="section-block"><div className="section-heading"><div><h2>Recent activity</h2><p>The latest moves across your workspace.</p></div><Link className="text-link" to="/activity">View activity feed <FaArrowRight /></Link></div><ActivityList items={data?.activity || []} /></section>
  </>;
}

function FaClipboardIcon() {
  return <span className="clipboard-mark">▤</span>;
}

function ActivityList({ items }) {
  if (!items.length) return <div className="activity-empty">Activity from your boards will show up here.</div>;
  return <div className="activity-list">{items.slice(0, 6).map((item) => <div className="activity-row" key={item._id}><Avatar name={item.userId?.name || 'Teammate'} image={item.userId?.avatar} /><span><b>{item.userId?.name || 'Someone'}</b> {item.action}<small>{new Date(item.createdAt).toLocaleString()}</small></span><FaArrowUpRightFromSquare className="activity-arrow" /></div>)}</div>;
}

async function loadBoardSnapshots() {
  const { boards } = await api('/boards');
  const snapshots = await Promise.all(boards.map((board) => api(`/boards/${board._id}`)));
  return snapshots;
}

function WorkspacePage() {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState(null);
  const [workspaceId, setWorkspaceId] = useState('');
  const [details, setDetails] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [detailsError, setDetailsError] = useState('');

  function rememberWorkspace(workspace) {
    if (!workspace) return;
    localStorage.setItem('sprintflow-active-workspace', workspace._id);
    localStorage.setItem('sprintflow-active-workspace-name', workspace.name);
    window.dispatchEvent(new Event('sprintflow-workspace-change'));
  }

  async function load() {
    try {
      const { workspaces: items } = await api('/workspaces');
      setWorkspaces(items);
      setLoadError('');
      const storedId = localStorage.getItem('sprintflow-active-workspace');
      const selected = items.find((item) => item._id === storedId) || items.find((item) => item.isDefault) || items[0];
      if (selected) {
        setWorkspaceId(selected._id);
        rememberWorkspace(selected);
      }
    } catch (error) {
      setLoadError(error.message);
    }
  }

  async function loadDetails(id = workspaceId) {
    if (!id) return;
    setDetails(null);
    try {
      setDetails(await api(`/workspaces/${id}`));
      setDetailsError('');
    } catch (error) {
      setDetailsError(error.message);
    }
  }

  useEffect(() => { load(); }, []);
  useEffect(() => { loadDetails(); }, [workspaceId]);

  async function createWorkspace() {
    const result = await Swal.fire({
      title: 'Create a workspace',
      input: 'text',
      inputLabel: 'Workspace name',
      inputPlaceholder: 'e.g. Product team',
      showCancelButton: true,
      confirmButtonText: 'Create workspace',
      inputValidator: (value) => !value?.trim() && 'Enter a workspace name'
    });
    if (!result.isConfirmed) return;
    try {
      const response = await api('/workspaces', { method: 'POST', body: JSON.stringify({ name: result.value.trim() }) });
      setWorkspaceId(response.workspace._id);
      rememberWorkspace(response.workspace);
      await load();
      setWorkspaceId(response.workspace._id);
      await toast('success', 'Workspace created');
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Could not create workspace', text: error.message });
    }
  }

  async function editWorkspace() {
    const nameResult = await Swal.fire({
      title: 'Workspace name',
      input: 'text',
      inputValue: details.workspace.name,
      showCancelButton: true,
      confirmButtonText: 'Continue',
      inputValidator: (value) => !value?.trim() && 'Enter a workspace name'
    });
    if (!nameResult.isConfirmed) return;
    const descriptionResult = await Swal.fire({
      title: 'Workspace description',
      input: 'textarea',
      inputValue: details.workspace.description || '',
      inputAttributes: { maxlength: 2000 },
      showCancelButton: true,
      confirmButtonText: 'Save workspace'
    });
    if (!descriptionResult.isConfirmed) return;
    try {
      const response = await api(`/workspaces/${workspaceId}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: nameResult.value.trim(), description: descriptionResult.value })
      });
      rememberWorkspace(response.workspace);
      await loadDetails();
      await load();
      await toast('success', 'Workspace updated');
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Could not update workspace', text: error.message });
    }
  }

  async function inviteMember() {
    const result = await Swal.fire({
      title: 'Add a workspace member',
      input: 'email',
      inputLabel: 'Email of an existing SprintFlow account',
      showCancelButton: true,
      confirmButtonText: 'Add member',
      inputValidator: (value) => !value?.trim() && 'Enter an email address'
    });
    if (!result.isConfirmed) return;
    try {
      const response = await api(`/workspaces/${workspaceId}/members`, {
        method: 'POST',
        body: JSON.stringify({ email: result.value.trim() })
      });
      await loadDetails();
      await toast('success', response.message);
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Could not add member', text: error.message });
    }
  }

  async function createProject() {
    const result = await Swal.fire({
      title: 'Create a project board',
      input: 'text',
      inputLabel: 'Board name',
      inputPlaceholder: 'e.g. Product launch',
      showCancelButton: true,
      confirmButtonText: 'Create board',
      inputValidator: (value) => !value?.trim() && 'Enter a board name'
    });
    if (!result.isConfirmed) return;
    try {
      await api('/boards', {
        method: 'POST',
        body: JSON.stringify({ title: result.value.trim(), workspaceId })
      });
      await loadDetails();
      await toast('success', 'Board created');
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Could not create board', text: error.message });
    }
  }

  async function updateMemberRole(member, role) {
    if (member.role === role) return;
    try {
      await api(`/workspaces/${workspaceId}/members/${member.user._id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role })
      });
      await loadDetails();
      await toast('success', 'Workspace role updated');
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Could not update role', text: error.message });
    }
  }

  async function removeMember(member) {
    const result = await Swal.fire({
      title: `Remove ${member.user.name} from this workspace?`,
      text: 'Their board memberships will not change.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Remove member',
      confirmButtonColor: '#dc2626'
    });
    if (!result.isConfirmed) return;
    try {
      const response = await api(`/workspaces/${workspaceId}/members/${member.user._id}`, { method: 'DELETE' });
      await loadDetails();
      await toast('success', response.message);
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Could not remove member', text: error.message });
    }
  }

  if (!workspaces) return loadError ? <ErrorState error={loadError} onRetry={load} /> : <Spinner label="Loading workspaces" />;
  const canManage = details && ['owner', 'admin'].includes(details.role);
  const canManageRoles = details && (details.role === 'owner' || user?.role === 'admin');
  return <>
    <PageHeading eyebrow="TEAM SETTINGS" title="Workspace management" description="Manage workspace details, members, and projects." action={<button className="button button-primary" onClick={createWorkspace}><FaPlus /> New workspace</button>} />
    {loadError && <div className="error-banner">{loadError}<button onClick={load}>Try again</button></div>}
    <div className="workspace-toolbar"><label><FaUsers /><span>Workspace</span><select value={workspaceId} onChange={(event) => {
      const id = event.target.value;
      setWorkspaceId(id);
      rememberWorkspace(workspaces.find((item) => item._id === id));
    }}>{workspaces.map((item) => <option value={item._id} key={item._id}>{item.name}</option>)}</select></label>{canManage && <button className="button button-quiet" onClick={editWorkspace}>Edit details</button>}</div>
    {detailsError ? <ErrorState error={detailsError} onRetry={() => loadDetails()} /> : !details ? <Spinner label="Loading workspace details" /> : <>
      <section className="workspace-summary-card"><div><div className="section-kicker">WORKSPACE</div><h2>{details.workspace.name}</h2><p>{details.workspace.description || 'Add a short description to help members understand this workspace.'}</p><small>Owned by {details.workspace.owner?.name || 'Workspace owner'} · {details.role}</small></div><div className="workspace-summary-stats"><span><b>{details.workspace.members.length}</b><small>Members</small></span><span><b>{details.boards.length}</b><small>Projects you can access</small></span></div></section>
      <div className="team-notice"><FaCircleInfo /><span>Workspace membership manages the directory and workspace settings. It does not grant access to every board; board access remains separately controlled.</span></div>
      <section className="section-block"><div className="section-heading"><div><h2>Workspace members</h2><p>People added to this workspace and their workspace roles.</p></div>{canManage && <button className="button button-primary" onClick={inviteMember}><FaPlus /> Add member</button>}</div>{details.workspace.members.length ? <div className="workspace-member-list">{details.workspace.members.map((member) => {
        const isWorkspaceOwner = member.user?._id === details.workspace.owner?._id;
        return <article className="workspace-member-row" key={member.user?._id}><Avatar name={member.user?.name || 'Member'} image={member.user?.avatar} /><span className="workspace-member-info"><b>{member.user?.name || 'Member'}</b><small>{member.user?.email || ''}</small></span>{isWorkspaceOwner ? <span className="role-pill role-owner">Owner</span> : canManageRoles ? <select aria-label={`Role for ${member.user?.name || 'member'}`} value={member.role} onChange={(event) => updateMemberRole(member, event.target.value)}><option value="member">Member</option><option value="admin">Admin</option></select> : <span className={`role-pill role-${member.role}`}>{member.role}</span>}{canManage && !isWorkspaceOwner && member.user?._id !== user?.id && <button className="button button-quiet workspace-remove-button" onClick={() => removeMember(member)}>Remove</button>}</article>;
      })}</div> : <EmptyState title="No workspace members yet" description="Add an existing SprintFlow account to collaborate in this workspace." />}</section>
      <section className="section-block"><div className="section-heading"><div><h2>Workspace projects</h2><p>Only projects you can access are listed here.</p></div>{canManage && <button className="button button-primary" onClick={createProject}><FaPlus /> Create project</button>}</div>{details.boards.length ? <div className="project-report-list">{details.boards.map((board) => {
        const percent = board.cardCount ? Math.round((board.completedCount / board.cardCount) * 100) : 0;
        return <Link className="project-report-row" to={`/boards/${board._id}`} key={board._id}><div><b>{board.title}</b><small>{board.cardCount} tasks · {board.completedCount} completed</small></div><div className="project-report-track"><i style={{ width: `${percent}%` }} /></div><strong>{percent}%</strong></Link>;
      })}</div> : <EmptyState title="No accessible projects in this workspace" description="Create a board here or ask its owner to add you to the board separately." />}</section>
    </>}
  </>;
}

function TeamPage() {
  const { user } = useAuth();
  const [snapshots, setSnapshots] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');

  async function load() {
    try { setSnapshots(await loadBoardSnapshots()); setLoadError(''); }
    catch (error) { setLoadError(error.message); }
  }
  useEffect(() => { load(); }, []);

  const membersById = new Map();
  (snapshots || []).forEach(({ board, cards = [] }) => {
    const boardId = String(board._id);
    const ownerId = String(board.owner?._id || board.owner);
    const members = [...(board.members || [])];
    if (board.owner && !members.some((item) => String(item.user?._id || item.user) === ownerId)) {
      members.push({ user: board.owner, role: 'owner' });
    }
    members.forEach((membership) => {
      const person = membership.user;
      if (!person || typeof person !== 'object') return;
      const id = String(person._id);
      const member = membersById.get(id) || { ...person, memberships: [], taskIds: new Set() };
      member.memberships.push({ boardId, boardTitle: board.title, membershipRole: membership.role || (id === ownerId ? 'owner' : 'member'), canManage: user?.role === 'admin' || ownerId === String(user?.id) });
      cards.forEach((card) => {
        if (card.assignedMembers?.some((assignee) => String(assignee._id || assignee) === id)) member.taskIds.add(String(card._id));
      });
      membersById.set(id, member);
    });
  });
  const members = [...membersById.values()].map((person) => ({ ...person, assignedTaskCount: person.taskIds.size, displayRole: person.memberships.some((membership) => membership.membershipRole === 'owner') ? 'Owner' : 'Member' }));
  const filtered = members.filter((person) => {
    const text = `${person.name} ${person.email}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (role === 'all' || person.displayRole.toLowerCase() === role);
  });

  async function inviteMember() {
    const manageable = (snapshots || []).filter(({ board }) => user?.role === 'admin' || String(board.owner?._id || board.owner) === String(user?.id));
    if (!manageable.length) {
      await Swal.fire({ icon: 'info', title: 'Board owner permission required', text: 'You can invite teammates to boards that you own.' });
      return;
    }
    const result = await Swal.fire({
      title: 'Invite a teammate',
      html: '<input id="team-invite-email" class="swal2-input" type="email" placeholder="teammate@company.com"><select id="team-invite-board" class="swal2-select"></select>',
      showCancelButton: true,
      confirmButtonText: 'Invite to board',
      didOpen: () => {
        const select = document.getElementById('team-invite-board');
        manageable.forEach(({ board }) => {
          const option = document.createElement('option');
          option.value = board._id;
          option.textContent = board.title;
          select.appendChild(option);
        });
      },
      preConfirm: () => {
        const email = document.getElementById('team-invite-email').value.trim();
        const boardId = document.getElementById('team-invite-board').value;
        if (!email) { Swal.showValidationMessage('Enter the email address for an existing SprintFlow account.'); return false; }
        return { email, boardId };
      }
    });
    if (!result.isConfirmed) return;
    try {
      const response = await api(`/boards/${result.value.boardId}/invitations`, { method: 'POST', body: JSON.stringify({ email: result.value.email }) });
      await toast('success', response.message);
      await load();
    } catch (error) { Swal.fire({ icon: 'error', title: 'Could not invite teammate', text: error.message }); }
  }

  async function removeMember(person) {
    const eligible = person.memberships.filter((membership) => membership.canManage && membership.membershipRole !== 'owner' && String(person._id) !== String(user?.id));
    if (!eligible.length) {
      await Swal.fire({ icon: 'info', title: 'No removable board membership', text: 'Only a board owner or administrator can remove a member, and a board owner cannot be removed.' });
      return;
    }
    const result = await Swal.fire({
      title: `Remove ${person.name}?`,
      text: 'Choose which board membership to remove. Other board memberships will remain.',
      input: 'select',
      inputOptions: Object.fromEntries(eligible.map((membership) => [membership.boardId, membership.boardTitle])),
      inputPlaceholder: 'Select a board',
      showCancelButton: true,
      confirmButtonText: 'Continue',
      inputValidator: (value) => !value && 'Choose a board first.'
    });
    if (!result.isConfirmed) return;
    const board = eligible.find((membership) => membership.boardId === result.value);
    const confirmation = await Swal.fire({ title: `Remove from ${board.boardTitle}?`, text: `${person.name} will lose access to this board.`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Remove member', confirmButtonColor: '#dc2626' });
    if (!confirmation.isConfirmed) return;
    try {
      const response = await api(`/boards/${board.boardId}/members/${person._id}`, { method: 'DELETE' });
      await toast('success', response.message);
      await load();
    } catch (error) { Swal.fire({ icon: 'error', title: 'Could not remove member', text: error.message }); }
  }

  if (!snapshots) return loadError ? <ErrorState error={loadError} onRetry={load} /> : <Spinner label="Loading workspace team" />;
  return <>
    <PageHeading eyebrow="WORKSPACE" title="Team members" description="People who collaborate on boards you can access." action={<button className="button button-primary" onClick={inviteMember}><FaPlus /> Invite member</button>} />
    <div className="team-notice"><FaCircleInfo /><span>Team membership is shown for your accessible boards. Invitations require a SprintFlow account and board-owner access.</span></div>
    <div className="team-toolbar"><label className="team-search"><FaMagnifyingGlass /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or email" /></label><label className="team-role-filter"><FaFilter /><select value={role} onChange={(event) => setRole(event.target.value)}><option value="all">All roles</option><option value="owner">Board owner</option><option value="member">Member</option></select></label><span className="team-count">{filtered.length} {filtered.length === 1 ? 'person' : 'people'}</span></div>
    {filtered.length ? <div className="team-grid">{filtered.map((person) => <article className="team-card" key={person._id}>
      <div className="team-card-person"><Avatar name={person.name} image={person.avatar} size="lg" /><div><h2>{person.name}</h2><p>{person.email}</p></div><span className={`role-pill role-${person.displayRole.toLowerCase()}`}>{person.displayRole}</span></div>
      <div className="team-card-stats"><div><b>{person.memberships.length}</b><small>Boards</small></div><div><b>{person.assignedTaskCount}</b><small>Assigned tasks</small></div></div>
      <div className="team-board-chips">      {person.memberships.map((membership) => <Link key={membership.boardId} to={`/boards/${membership.boardId}`}>{membership.boardTitle}</Link>)}</div>
      {person.memberships.some((membership) => membership.canManage && membership.membershipRole !== 'owner' && String(person._id) !== String(user?.id)) && <button className="button button-quiet team-remove-button" onClick={() => removeMember(person)}>Manage access</button>}
    </article>)}</div> : <EmptyState title="No team members found" description={members.length ? 'Try another search or role filter.' : 'People added to boards you can access will appear here.'} />}
  </>;
}

function CalendarPage() {
  const { user } = useAuth();
  const [snapshots, setSnapshots] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [view, setView] = useState('month');
  const [anchor, setAnchor] = useState(() => new Date());
  const [activeTask, setActiveTask] = useState(null);
  async function load() {
    try { setSnapshots(await loadBoardSnapshots()); setLoadError(''); }
    catch (error) { setLoadError(error.message); }
  }
  useEffect(() => { load(); }, []);
  const events = (snapshots || []).flatMap((snapshot) => snapshot.cards
    .filter((card) => card.dueDate)
    .map((card) => ({ ...card, dueDate: new Date(card.dueDate), board: snapshot.board, members: snapshot.board.members || [], ownerId: String(snapshot.board.owner?._id || snapshot.board.owner) })))
    .sort((a, b) => a.dueDate - b.dueDate);

  let startOfPeriod = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  if (view === 'week') {
    const start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
    start.setDate(start.getDate() - start.getDay());
    startOfPeriod.setTime(start.getTime());
  } else if (view === 'day') {
    startOfPeriod = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  } else startOfPeriod.setDate(startOfPeriod.getDate() - startOfPeriod.getDay());
  const days = view === 'day' ? [startOfPeriod] : view === 'week' ? Array.from({ length: 7 }, (_, index) => {
    const day = new Date(startOfPeriod);
    day.setDate(day.getDate() + index);
    return day;
  }) : Array.from({ length: 42 }, (_, index) => {
    const day = new Date(startOfPeriod);
    day.setDate(day.getDate() + index);
    return day;
  });
  function changePeriod(direction) {
    setAnchor((current) => {
      const next = new Date(current);
      if (view === 'month') next.setMonth(next.getMonth() + direction);
      else next.setDate(next.getDate() + direction * (view === 'week' ? 7 : 1));
      return next;
    });
  }
  const todayKey = new Date().toDateString();
  const currentLabel = view === 'month'
    ? anchor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : view === 'day'
      ? days[0].toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      : `${days[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${days[6].toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
  if (!snapshots) return loadError ? <ErrorState error={loadError} onRetry={load} /> : <Spinner label="Loading project deadlines" />;

  return <>
    <PageHeading eyebrow="PLAN AHEAD" title="Calendar" description="Due dates from tasks across your accessible boards." />
    <div className="calendar-toolbar"><div className="calendar-period-controls"><button className="icon-button" aria-label="Previous period" onClick={() => changePeriod(-1)}><FaChevronLeft /></button><button className="icon-button" aria-label="Next period" onClick={() => changePeriod(1)}><FaChevronRight /></button><h2>{currentLabel}</h2><button className="button button-quiet" onClick={() => setAnchor(new Date())}>Today</button></div><div className="calendar-view-switch"><button className={view === 'day' ? 'selected' : ''} onClick={() => setView('day')}>Day</button><button className={view === 'week' ? 'selected' : ''} onClick={() => setView('week')}>Week</button><button className={view === 'month' ? 'selected' : ''} onClick={() => setView('month')}>Month</button></div></div>
    <div className={`calendar-grid ${view === 'week' ? 'calendar-week-view' : ''} ${view === 'day' ? 'calendar-day-view' : ''}`}>
      {(view === 'day' ? [days[0].toLocaleDateString(undefined, { weekday: 'short' })] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']).map((day) => <div className="calendar-weekday" key={day}>{day}</div>)}
      {days.map((day) => {
        const dayEvents = events.filter((event) => event.dueDate.toDateString() === day.toDateString());
        const sameMonth = day.getMonth() === anchor.getMonth();
        return <div className={`calendar-day ${view === 'month' && !sameMonth ? 'calendar-day-outside' : ''} ${day.toDateString() === todayKey ? 'calendar-day-today' : ''}`} key={day.toISOString()}>
          <span className="calendar-day-number">{day.getDate()}</span>
          <div className="calendar-day-events">{dayEvents.map((event) => {
            const overdue = !event.completedAt && event.dueDate < new Date(new Date().setHours(0, 0, 0, 0));
            const isOwner = user?.role === 'admin' || event.ownerId === String(user?.id);
            return <button key={event._id} className={`calendar-event ${event.completedAt ? 'event-complete' : overdue ? 'event-overdue' : ''}`} title={`${event.title} · ${event.board.title}`} onClick={() => setActiveTask({ card: event, boardId: event.board._id, members: event.members.map((membership) => membership.user).filter(Boolean), isOwner })}><span>{event.title}</span><small>{event.board.title}</small></button>;
          })}</div>
        </div>;
      })}
    </div>
    <div className="calendar-legend"><span><i className="legend-upcoming" />Upcoming</span><span><i className="legend-overdue" />Overdue</span><span><i className="legend-done" />Completed</span></div>
    {activeTask && <AnimatePresence><CardDialog key={activeTask.card._id} card={activeTask.card} boardId={activeTask.boardId} members={activeTask.members} isOwner={activeTask.isOwner} userId={user?.id} onClose={() => setActiveTask(null)} onUpdated={() => { setActiveTask(null); load(); }} /></AnimatePresence>}
  </>;
}

function ActivityPage() {
  const [items, setItems] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState('all');
  async function load() {
    setItems(null);
    try { setItems((await api(`/activity?type=${encodeURIComponent(filter)}`)).activity || []); setLoadError(''); }
    catch (error) { setLoadError(error.message); }
  }
  useEffect(() => { load(); }, [filter]);
  if (!items) return loadError ? <ErrorState error={loadError} onRetry={load} /> : <Spinner label="Loading recent activity" />;
  return <>
    <PageHeading eyebrow="TEAM UPDATES" title="Activity feed" description="The 50 latest persisted events from boards you can access." />
    <div className="activity-filter-row"><span><FaClockRotateLeft /> Recent activity</span><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter activity"><option value="all">All activity</option><option value="board">Boards</option><option value="list">Lists</option><option value="card">Tasks</option><option value="member">Members</option><option value="comment">Comments</option></select></div>
    {items.length ? <div className="activity-feed">{items.map((item) => <article className="activity-feed-item" key={item._id}><div className={`activity-feed-icon activity-${item.entityType === 'list' ? 'board' : item.entityType}`}>{item.entityType === 'member' ? <FaUsers /> : item.entityType === 'board' ? <FaClipboardCheck /> : item.entityType === 'list' ? <FaListCheck /> : item.entityType === 'comment' ? <FaBookOpen /> : <FaCheck />}</div><Avatar name={item.userId?.name || 'Teammate'} image={item.userId?.avatar} /><div className="activity-feed-copy"><b>{item.userId?.name || 'A teammate'}</b><span>{item.action}</span><small>{item.entityType} · {new Date(item.createdAt).toLocaleString()}</small></div></article>)}</div> : <EmptyState title="No activity in this view" description="Activity appears here as teammates make changes to accessible boards." />}
  </>;
}

const helpArticles = [
  { title: 'Getting Started', text: 'SprintFlow organizes work in boards. Open My Boards to create a project, add lists for stages, then add tasks and assign teammates.' },
  { title: 'Creating Boards', text: 'Create a board from the dashboard or My Boards. Board owners can update board details, manage lists, invite existing SprintFlow users, and manage tasks.' },
  { title: 'Managing Tasks', text: 'Add tasks to a board list, set priorities and due dates, assign board members, and use comments to keep decisions alongside the work.' },
  { title: 'Inviting Team Members', text: 'Board owners can invite an existing SprintFlow account by email from the board or Team Members page. The invited person receives an in-app notification.' },
  { title: 'Understanding Analytics', text: 'Analytics summarizes tasks across boards you can access, including completion, overdue work, weekly progress, and open-task assignments.' },
  { title: 'Account Settings', text: 'Update your display name and avatar from My Profile. Settings currently offers a locally saved appearance preference and security information.' }
];
const helpFaqs = [
  ['Can I invite someone without a SprintFlow account?', 'Not currently. Board invitations work with an existing SprintFlow account email.'],
  ['Who can edit or delete a board?', 'Board owners and platform administrators can manage board-level settings. Members can work with tasks assigned to them, according to server permissions.'],
  ['Where do I find my assigned tasks?', 'Open My Work to see assigned tasks and their due-date groups.'],
  ['Are notification preferences configurable?', 'Notification preferences are not configurable yet; assignment and invitation updates are delivered in-app.'],
  ['Do board changes sync live between users?', 'The current project refreshes data through its API; live websocket synchronization is not implemented.']
];

function HelpPage() {
  const [query, setQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const location = useLocation();
  const filteredArticles = helpArticles.filter((article) => `${article.title} ${article.text}`.toLowerCase().includes(query.toLowerCase()));
  useEffect(() => {
    if (location.hash !== '#faqs') return undefined;
    const frame = window.requestAnimationFrame(() => document.getElementById('faqs')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    }));
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash]);
  return <>
    <div className="help-hero"><div className="section-kicker">SPRINTFLOW SUPPORT</div><h1>How can we help?</h1><p>Find practical guidance for your workspace, boards, and tasks.</p><label><FaMagnifyingGlass /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search help articles" aria-label="Search help articles" /></label></div>
    <section className="section-block"><div className="section-heading"><div><h2>Help topics</h2><p>Guides to help your team get more from SprintFlow.</p></div></div>{filteredArticles.length ? <div className="help-article-grid">{filteredArticles.map((article, index) => <article key={article.title}><span className="help-article-icon">{index === 0 ? <FaBolt /> : index === 1 ? <FaClipboardCheck /> : index === 2 ? <FaListCheck /> : index === 3 ? <FaUsers /> : index === 4 ? <FaChartPie /> : <FaGear />}</span><h3>{article.title}</h3><p>{article.text}</p></article>)}</div> : <EmptyState title="No articles found" description="Try searching for boards, tasks, invitations, analytics, or settings." />}</section>
    <section className="section-block" id="faqs"><div className="section-heading"><div><h2>Frequently asked questions</h2><p>Quick answers to common workspace questions.</p></div></div><div className="faq-list">{helpFaqs.map(([question, answer], index) => <details key={question} open={openFaq === index} onToggle={(event) => { if (event.currentTarget.open) setOpenFaq(index); else if (openFaq === index) setOpenFaq(-1); }}><summary>{question}<span>{openFaq === index ? '−' : '+'}</span></summary><p>{answer}</p></details>)}</div></section>
    <section className="help-contact"><div><span className="help-article-icon"><FaCircleInfo /></span><div><h2>Need more help?</h2><p>Support contact details have not been configured in this project. Please use the support channel provided by your project maintainer.</p></div></div></section>
  </>;
}

function AboutPage() {
  const values = [
    ['Easy Project Management', 'Organize initiatives into boards, lists, and actionable tasks.', <FaClipboardCheck />],
    ['Team Collaboration', 'Bring teammates, assignments, and task conversations into shared context.', <FaUsers />],
    ['Real-Time Progress Tracking', 'Track completion and due dates from current API data. Live websocket synchronization is not implemented.', <FaChartPie />],
    ['Secure User Authentication', 'Protected pages use JWT access tokens and rotating refresh-cookie sessions.', <FaShieldHalved />],
    ['Productivity Analytics', 'Review completion, overdue work, and assignment distribution.', <FaBolt />],
    ['Organized Workspaces', 'Keep projects and their people grouped in accessible team boards.', <FaDatabase />]
  ];
  const technologies = [
    ['React', 'Frontend interface', <SiReact />], ['Vite', 'Frontend tooling', <SiVite />], ['Tailwind CSS', 'CSS framework', <SiTailwindcss />], ['Framer Motion', 'UI animation', <SiFramer />],
    ['React Icons', 'Icon library', <FaCode />], ['Node.js', 'JavaScript runtime', <SiNodedotjs />], ['Express', 'API framework', <SiExpress />], ['MongoDB', 'Database', <SiMongodb />], ['Mongoose', 'ODM', <SiMongoose />]
  ];
  return <>
    <section className="about-hero"><div className="section-kicker">ABOUT SPRINTFLOW</div><h1>Everything Your Team Needs to Work Better Together.</h1><p>SprintFlow is a modern project management and team collaboration platform designed to help teams organize projects, manage tasks, track progress and achieve their goals efficiently.</p></section>
    <section className="about-purpose-grid"><article><span className="about-icon"><FaBolt /></span><h2>Our Mission</h2><p>Help teams improve productivity, organization, and collaboration by bringing plans, ownership, and project conversations into one useful workspace.</p></article><article><span className="about-icon"><FaCircleInfo /></span><h2>Our Vision</h2><p>Make project management simple, efficient, and accessible so teams can focus on meaningful work instead of chasing updates.</p></article></section>
    <section className="section-block"><div className="section-heading"><div><h2>Why choose SprintFlow?</h2><p>Practical capabilities for teams that want their work to stay clear and connected.</p></div></div><div className="about-value-grid">{values.map(([title, text, icon]) => <article key={title}><span className="about-icon">{icon}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className="section-block"><div className="section-heading"><div><h2>Technology stack</h2><p>Technologies declared in this project&apos;s client and server manifests.</p></div></div><div className="technology-grid">{technologies.map(([name, description, icon], index) => <article key={name}><span className={`technology-mark technology-mark-${index % 4}`}>{icon}</span><div><b>{name}</b><small>{description}</small></div></article>)}</div></section>
    <section className="developer-card"><span className="about-icon"><FaCode /></span><div><div className="section-kicker">DEVELOPER INFORMATION</div><h2>Built as an existing full-stack project</h2><p>The repository documentation does not publish an individual developer name, biography, or professional credentials. No personal identity or achievements are inferred here.</p><span className="developer-source">Project documentation: README.md · docs/architecture.md</span></div></section>
    <section className="application-info"><div><div className="section-kicker">APPLICATION INFORMATION</div><h2>SprintFlow</h2></div><dl><div><dt>Application Name</dt><dd>SprintFlow</dd></div><div><dt>Application Type</dt><dd>Project Management System</dd></div><div><dt>Version</dt><dd>1.0.0</dd></div><div><dt>Technology Stack</dt><dd>React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Mongoose</dd></div><div><dt>Copyright</dt><dd>© 2026 SprintFlow. All Rights Reserved.</dd></div></dl></section>
  </>;
}

function WhatsNewPage() {
  const releases = [
    { version: '1.0.0', date: 'Current project version', type: 'Initial release', title: 'SprintFlow project workspace', text: 'This sample changelog describes capabilities documented in the current repository. It is not a verified historical release record.', changes: ['Board and task management with comments', 'Team invitations and in-app notifications', 'Analytics, My Work, and administrator tools'] }
  ];
  return <>
    <PageHeading eyebrow="PRODUCT UPDATES" title="What’s new" description="A changelog view for SprintFlow. Sample release notes are clearly marked because no release history is maintained in this repository." />
    <div className="changelog-banner"><FaCircleInfo /><span>Sample release notes — these summarize current project capabilities, not a dated production release history.</span></div>
    <div className="changelog-list">{releases.map((release) => <article className="changelog-card" key={release.version}><div className="changelog-version"><span>VERSION {release.version}</span><small>{release.date}</small></div><div><span className="changelog-type">{release.type}</span><h2>{release.title}</h2><p>{release.text}</p><ul>{release.changes.map((change) => <li key={change}>{change}</li>)}</ul></div></article>)}</div>
  </>;
}

function ReportsPage() {
  const [report, setReport] = useState(null);
  const [loadError, setLoadError] = useState('');
  async function load() {
    try {
      const [analytics, { boards }] = await Promise.all([api('/analytics'), api('/boards')]);
      setReport({ analytics, boards });
      setLoadError('');
    } catch (error) { setLoadError(error.message); }
  }
  useEffect(() => { load(); }, []);
  if (!report) return loadError ? <ErrorState error={loadError} onRetry={load} /> : <Spinner label="Preparing reports" />;
  const metrics = report.analytics.metrics;
  const distribution = [
    { label: 'Completed', count: metrics.completed, tone: 'report-completed' },
    { label: 'Other open', count: Math.max(0, metrics.pending - metrics.overdue), tone: 'report-pending' },
    { label: 'Overdue', count: metrics.overdue, tone: 'report-overdue' }
  ];
  function exportCsv() {
    const escapeCell = (value) => {
      const safe = String(value ?? '').replace(/^[=+\-@]/, (prefix) => `'${prefix}`);
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = [
      ['Report', 'Value'],
      ['Total boards', report.boards.length],
      ['Total tasks', metrics.total],
      ['Completed tasks', metrics.completed],
      ['Pending tasks', metrics.pending],
      ['Overdue tasks', metrics.overdue],
      ['Completion percentage', `${metrics.completionRate}%`],
      [],
      ['Board', 'Tasks', 'Completed', 'Completion percentage'],
      ...report.boards.map((board) => [board.title, board.cardCount || 0, board.completedCount || 0, `${board.cardCount ? Math.round((board.completedCount / board.cardCount) * 100) : 0}%`])
    ];
    const csv = rows.map((row) => row.map(escapeCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sprintflow-report.csv';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }
  return <>
    <PageHeading eyebrow="WORKSPACE REPORTS" title="Reports" description="Current project and task performance from the analytics API." action={<button className="button button-primary" onClick={exportCsv}><FaDownload /> Export CSV</button>} />
    <div className="report-metrics">
      <MetricCard label="Total boards" value={report.boards.length} note="Boards you can access" icon={<FaClipboardCheck />} tone="tone-violet" />
      <MetricCard label="Total tasks" value={metrics.total} note="Across accessible boards" icon={<FaListCheck />} tone="tone-blue" />
      <MetricCard label="Completed" value={metrics.completed} note={`${metrics.completionRate}% completion rate`} icon={<FaCircleCheck />} tone="tone-green" />
      <MetricCard label="Pending" value={metrics.pending} note="Tasks not yet completed" icon={<FaClock />} tone="tone-indigo" />
      <MetricCard label="Overdue" value={metrics.overdue} note="Open tasks past due date" icon={<FaCalendarDays />} tone="tone-orange" />
    </div>
    <div className="report-panels"><section className="panel-card"><div className="section-heading"><div><h2>Task distribution</h2><p>Current status across accessible projects</p></div></div><div className="report-progress-list">{distribution.map((item) => <div key={item.label}><div><span>{item.label}</span><b>{item.count}</b></div><div className="report-progress-track"><i className={item.tone} style={{ width: `${metrics.total ? (item.count / metrics.total) * 100 : 0}%` }} /></div></div>)}</div><div className="report-completion"><span>Completion percentage</span><b>{metrics.completionRate}%</b></div></section>
      <section className="panel-card"><div className="section-heading"><div><h2>Productivity overview</h2><p>Based on actual analytics returned by the API</p></div></div><div className="report-score"><strong>{metrics.productivityScore}%</strong><small>Productivity score</small></div><div className="report-note">Scoring method reflects the current API sample formula and should be treated as an operational overview, not an individual performance measure.</div><div className="report-weekly"><FaCircleCheck /><span><b>{metrics.completedThisWeek}</b> tasks completed this week</span></div></section></div>
    <section className="section-block"><div className="section-heading"><div><h2>Project performance</h2><p>Board-level task totals and completion calculated by the boards API.</p></div></div>{report.boards.length ? <div className="project-report-list">{report.boards.map((board) => {
      const total = board.cardCount || 0;
      const completed = board.completedCount || 0;
      const percent = total ? Math.round((completed / total) * 100) : 0;
      return <Link className="project-report-row" to={`/boards/${board._id}`} key={board._id}><div><b>{board.title}</b><small>{completed} of {total} tasks completed</small></div><div className="project-report-track"><i style={{ width: `${percent}%` }} /></div><strong>{percent}%</strong></Link>;
    })}</div> : <EmptyState title="No boards to report" description="Create or join a board to see project performance." />}</section>
  </>;
}

function BoardsPage() {
  const [boards, setBoards] = useState(null);
  const [query, setQuery] = useState('');
  const [visibility, setVisibility] = useState('all');
  const [loadError, setLoadError] = useState('');
  const navigate = useNavigate();
  async function load() {
    try { setBoards((await api('/boards')).boards); setLoadError(''); }
    catch (error) { setLoadError(error.message); }
  }
  useEffect(() => { load(); }, []);
  async function create() {
    const result = await Swal.fire({ title: 'Create a board', input: 'text', inputLabel: 'Board name', showCancelButton: true, confirmButtonText: 'Create', inputValidator: (value) => !value?.trim() && 'Please enter a board name' });
    if (!result.isConfirmed) return;
    try {
      const response = await api('/boards', { method: 'POST', body: JSON.stringify({ title: result.value.trim() }) });
      toast('success', 'Board created');
      navigate(`/boards/${response.board._id}`);
    } catch (error) { Swal.fire({ icon: 'error', title: 'Could not create board', text: error.message }); }
  }
  if (!boards) return loadError ? <ErrorState error={loadError} onRetry={load} /> : <Spinner />;
  const visibleBoards = boards.filter((board) => {
    const matchesQuery = `${board.title} ${board.description || ''}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (visibility === 'all' || board.visibility === visibility);
  });
  return <><PageHeading eyebrow="YOUR WORKSPACE" title="Boards" description="All your projects, in one place." action={<button className="button button-primary" onClick={create}><FaPlus /> New board</button>} /><div className="board-filter-bar"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter boards by name…" aria-label="Filter boards by name" /><select value={visibility} onChange={(event) => setVisibility(event.target.value)} aria-label="Filter by visibility"><option value="all">All visibility</option><option value="private">Private</option><option value="workspace">Workspace</option></select></div><div className="board-grid all-boards">{visibleBoards.map((board) => <BoardTile key={board._id} board={board} />)}{boards.length > 0 && <button className="new-board-tile" onClick={create}><span><FaPlus /></span><b>Create a board</b><small>Bring a project to life</small></button>}</div>{!boards.length && <EmptyState title="No boards yet" description="Create a board and invite your team to get started." action={<button className="button button-primary" onClick={create}>Create a board</button>} />}{boards.length > 0 && !visibleBoards.length && <EmptyState title="No boards match those filters" description="Try a different name or visibility setting." />}</>;
}

function CardDialog({ card, boardId, members, isOwner, userId, onClose, onUpdated }) {
  const [comments, setComments] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [savingComment, setSavingComment] = useState(false);
  const assigned = card.assignedMembers?.some((member) => member._id === userId);

  useEffect(() => {
    let active = true;
    api(`/boards/${boardId}/cards/${card._id}/comments`)
      .then((result) => { if (active) setComments(result.comments); })
      .catch((error) => Swal.fire({ icon: 'error', title: 'Could not load comments', text: error.message }));
    return () => { active = false; };
  }, [boardId, card._id]);

  function localDateTime(value) {
    if (!value) return '';
    const date = new Date(value);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  }

  async function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = {
      title: form.get('title'),
      description: form.get('description'),
      priority: form.get('priority'),
      dueDate: form.get('dueDate') ? new Date(form.get('dueDate')).toISOString() : null,
      labels: String(form.get('labels') || '').split(',').map((label) => label.trim()).filter(Boolean),
      assignedMembers: form.getAll('assignedMembers')
    };
    try {
      await api(`/boards/${boardId}/cards/${card._id}`, { method: 'PATCH', body: JSON.stringify(body) });
      toast('success', 'Task updated');
      onUpdated();
    } catch (error) { Swal.fire({ icon: 'error', title: 'Could not update task', text: error.message }); }
  }

  async function complete() {
    try {
      await api(`/boards/${boardId}/cards/${card._id}`, { method: 'PATCH', body: JSON.stringify({ completedAt: card.completedAt ? null : new Date().toISOString() }) });
      onUpdated();
    } catch (error) { Swal.fire({ icon: 'error', title: 'Could not update task', text: error.message }); }
  }

  async function addComment(event) {
    event.preventDefault();
    if (!commentText.trim()) return;
    setSavingComment(true);
    try {
      const result = await api(`/boards/${boardId}/cards/${card._id}/comments`, { method: 'POST', body: JSON.stringify({ comment: commentText }) });
      setComments((current) => [...(current || []), result.comment]);
      setCommentText('');
    } catch (error) { Swal.fire({ icon: 'error', title: 'Could not add comment', text: error.message }); }
    finally { setSavingComment(false); }
  }

  async function remove() {
    const result = await Swal.fire({ title: 'Delete this task?', text: 'Its comments will also be deleted.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete task', confirmButtonColor: '#df6676' });
    if (!result.isConfirmed) return;
    try {
      await api(`/boards/${boardId}/cards/${card._id}`, { method: 'DELETE' });
      toast('success', 'Task deleted');
      onUpdated();
    } catch (error) { Swal.fire({ icon: 'error', title: 'Could not delete task', text: error.message }); }
  }

  return <motion.div className="dialog-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <motion.section className="task-dialog" role="dialog" aria-modal="true" aria-labelledby="task-dialog-title" initial={{ opacity: 0, y: 12, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: .98 }} transition={{ duration: .18 }}>
      <header className="task-dialog-header"><div><span className={`priority-dot priority-${card.priority}`} />{card.priority} priority</div><button className="icon-button" aria-label="Close task details" onClick={onClose}><FaXmark /></button></header>
      {isOwner ? <form onSubmit={save} className="task-edit-form">
        <label>Task title<input name="title" defaultValue={card.title} required maxLength="200" /></label>
        <label>Description<textarea name="description" defaultValue={card.description} rows="3" maxLength="10000" /></label>
        <div className="task-field-grid"><label>Priority<select name="priority" defaultValue={card.priority}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label><label>Due date<input name="dueDate" type="datetime-local" defaultValue={localDateTime(card.dueDate)} /></label></div>
        <label>Labels <small>Separate labels with commas</small><input name="labels" defaultValue={(card.labels || []).join(', ')} placeholder="Design, Launch" /></label>
        <label>Assign teammates<select name="assignedMembers" multiple defaultValue={(card.assignedMembers || []).map((member) => member._id)}>{members.map((member) => <option key={member._id} value={member._id}>{member.name}</option>)}</select></label>
        <div className="task-dialog-actions"><button type="button" className="button button-danger" onClick={remove}>Delete task</button><button className="button button-primary">Save changes</button></div>
      </form> : <div className="task-member-view"><h2 id="task-dialog-title">{card.title}</h2><p>{card.description || 'No description provided.'}</p>{assigned && <button className={`button ${card.completedAt ? 'button-quiet' : 'button-primary'}`} onClick={complete}>{card.completedAt ? 'Mark as in progress' : 'Mark complete'} <FaCheck /></button>}</div>}
      <div className="task-comments"><h3>Comments</h3>{comments === null ? <Spinner label="Loading comments" /> : comments.length ? <div className="comment-list">{comments.map((item) => <article className="comment-item" key={item._id}><Avatar name={item.userId?.name || 'Member'} image={item.userId?.avatar} /><div><b>{item.userId?.name || 'Member'} <small>{new Date(item.createdAt).toLocaleString()}</small></b><p>{item.comment}</p></div></article>)}</div> : <p className="muted-copy">Start the conversation on this task.</p>}<form className="comment-form" onSubmit={addComment}><textarea value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Write a comment…" maxLength="3000" rows="2" /><button className="button button-primary" disabled={savingComment || !commentText.trim()}>{savingComment ? 'Sending…' : 'Comment'}</button></form></div>
    </motion.section>
  </motion.div>;
}

function BoardPage() {
  const { boardId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [boardData, setBoardData] = useState(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(null);
  const [activeCard, setActiveCard] = useState(null);
  const [taskQuery, setTaskQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dueFilter, setDueFilter] = useState('all');
  const [selectedTaskIds, setSelectedTaskIds] = useState(() => new Set());
  const isOwner = boardData && (boardData.board.owner?._id === user?.id || user?.role === 'admin');
  async function load() {
    try { setBoardData(await api(`/boards/${boardId}`)); setError(''); }
    catch (exception) { setError(exception.message); }
  }
  useEffect(() => { load(); }, [boardId]);
  async function addTask(list) {
    const result = await Swal.fire({ title: `Add to ${list.title}`, input: 'text', inputLabel: 'Task title', inputPlaceholder: 'What needs to get done?', showCancelButton: true, confirmButtonText: 'Add task', inputValidator: (value) => !value?.trim() && 'Please enter a task title' });
    if (!result.isConfirmed) return;
    try {
      await api(`/boards/${boardId}/cards`, { method: 'POST', body: JSON.stringify({ title: result.value.trim(), listId: list._id }) });
      toast('success', 'Task added');
      load();
    } catch (exception) { Swal.fire({ icon: 'error', title: 'Could not add task', text: exception.message }); }
  }
  async function addList() {
    const result = await Swal.fire({ title: 'Add a list', input: 'text', inputLabel: 'List name', showCancelButton: true, confirmButtonText: 'Add list', inputValidator: (value) => !value?.trim() && 'Please enter a list name' });
    if (!result.isConfirmed) return;
    try { await api(`/boards/${boardId}/lists`, { method: 'POST', body: JSON.stringify({ title: result.value.trim() }) }); load(); }
    catch (exception) { Swal.fire({ icon: 'error', title: 'Could not add list', text: exception.message }); }
  }
  async function inviteMember() {
    const result = await Swal.fire({ title: 'Invite a teammate', input: 'email', inputLabel: 'SprintFlow account email', showCancelButton: true, confirmButtonText: 'Add to board', inputValidator: (value) => !value && 'Enter an email address' });
    if (!result.isConfirmed) return;
    try { const response = await api(`/boards/${boardId}/invitations`, { method: 'POST', body: JSON.stringify({ email: result.value }) }); toast('success', response.message); load(); }
    catch (exception) { Swal.fire({ icon: 'error', title: 'Could not invite teammate', text: exception.message }); }
  }
  async function editBoard() {
    const result = await Swal.fire({
      title: 'Rename board',
      input: 'text',
      inputValue: boardData.board.title,
      showCancelButton: true,
      confirmButtonText: 'Save name',
      inputValidator: (value) => !value?.trim() && 'Please enter a board name'
    });
    if (!result.isConfirmed || result.value.trim() === boardData.board.title) return;
    try {
      await api(`/boards/${boardId}`, { method: 'PATCH', body: JSON.stringify({ title: result.value.trim() }) });
      toast('success', 'Board updated');
      load();
    } catch (exception) { Swal.fire({ icon: 'error', title: 'Could not update board', text: exception.message }); }
  }
  async function deleteBoard() {
    const result = await Swal.fire({ title: 'Delete this board?', text: 'Its lists, tasks, comments, and activity will be deleted.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete board', confirmButtonColor: '#df6676' });
    if (!result.isConfirmed) return;
    try {
      await api(`/boards/${boardId}`, { method: 'DELETE' });
      await toast('success', 'Board deleted');
      navigate('/boards');
    } catch (exception) { Swal.fire({ icon: 'error', title: 'Could not delete board', text: exception.message }); }
  }
  async function manageList(list) {
    const result = await Swal.fire({
      title: 'List settings',
      input: 'text',
      inputLabel: 'List name',
      inputValue: list.title,
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: 'Save name',
      denyButtonText: 'Delete list',
      inputValidator: (value) => !value?.trim() && 'Please enter a list name'
    });
    if (result.isConfirmed) {
      try { await api(`/boards/${boardId}/lists/${list._id}`, { method: 'PATCH', body: JSON.stringify({ title: result.value.trim() }) }); load(); }
      catch (exception) { Swal.fire({ icon: 'error', title: 'Could not update list', text: exception.message }); }
    } else if (result.isDenied) {
      const confirmDelete = await Swal.fire({ title: `Delete “${list.title}”?`, text: 'Tasks and comments in this list will be removed.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete list', confirmButtonColor: '#df6676' });
      if (!confirmDelete.isConfirmed) return;
      try { await api(`/boards/${boardId}/lists/${list._id}`, { method: 'DELETE' }); toast('success', 'List deleted'); load(); }
      catch (exception) { Swal.fire({ icon: 'error', title: 'Could not delete list', text: exception.message }); }
    }
  }
  async function toggleComplete(card) {
    try {
      await api(`/boards/${boardId}/cards/${card._id}`, { method: 'PATCH', body: JSON.stringify({ completedAt: card.completedAt ? null : new Date().toISOString() }) });
      load();
    } catch (exception) { toast('error', exception.message); }
  }
  async function moveCard(list) {
    if (!dragging || !isOwner) return;
    try { await api(`/boards/${boardId}/cards/${dragging._id}/move`, { method: 'PATCH', body: JSON.stringify({ listId: list._id, position: list.cards.length }) }); setDragging(null); load(); }
    catch (exception) { toast('error', exception.message); setDragging(null); }
  }
  async function bulkUpdateTasks(updates, label) {
    const selected = cards.filter((card) => selectedTaskIds.has(card._id));
    if (!selected.length) return;
    const results = await Promise.allSettled(selected.map((card) => api(`/boards/${boardId}/cards/${card._id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    })));
    const failedIds = selected.filter((card, index) => results[index].status === 'rejected').map((card) => card._id);
    setSelectedTaskIds(new Set(failedIds));
    await load();
    const completed = selected.length - failedIds.length;
    if (failedIds.length) {
      const firstFailure = results.find((result) => result.status === 'rejected');
      await Swal.fire({
        icon: 'warning',
        title: 'Some tasks could not be updated',
        text: `${completed} ${label}; ${failedIds.length} failed. ${firstFailure.reason.message}`
      });
    } else {
      await toast('success', `${completed} tasks ${label}`);
    }
  }
  if (!boardData && !error) return <Spinner label="Opening your board" />;
  if (error) return <EmptyState title="We couldn't open this board" description={error} action={<Link className="button button-primary" to="/boards">Back to boards</Link>} />;
  const { board, lists, cards } = boardData;
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const nextDay = new Date(dayStart);
  nextDay.setDate(nextDay.getDate() + 1);
  const matchesTaskFilters = (card) => {
    const dueDate = card.dueDate ? new Date(card.dueDate) : null;
    const completed = Boolean(card.completedAt);
    const dueMatches = dueFilter === 'all'
      || (dueFilter === 'no-date' && !dueDate)
      || (dueFilter === 'overdue' && dueDate && dueDate < dayStart && !completed)
      || (dueFilter === 'today' && dueDate && dueDate >= dayStart && dueDate < nextDay && !completed)
      || (dueFilter === 'upcoming' && dueDate && dueDate >= nextDay && !completed);
    const statusMatches = statusFilter === 'all' || (statusFilter === 'completed' ? completed : !completed);
    const assigneeMatches = assigneeFilter === 'all' || card.assignedMembers?.some((member) => String(member._id || member) === assigneeFilter);
    const textMatches = `${card.title} ${card.description || ''}`.toLowerCase().includes(taskQuery.trim().toLowerCase());
    return dueMatches && statusMatches && assigneeMatches && textMatches && (priorityFilter === 'all' || card.priority === priorityFilter);
  };
  const taskFiltersActive = Boolean(taskQuery || priorityFilter !== 'all' || assigneeFilter !== 'all' || statusFilter !== 'all' || dueFilter !== 'all');
  return <><div className="board-header"><div><div className="eyebrow"><Link to="/boards">BOARDS</Link> / PROJECT</div><h1>{board.title}</h1><p>{board.description || 'A shared space for your team to move work forward.'}</p><div className="board-team"><div className="avatar-stack">{board.members?.slice(0, 5).map((member) => <Avatar key={member.user?._id} name={member.user?.name || 'Member'} image={member.user?.avatar} />)}</div><span>{board.members?.length || 1} collaborators</span>{isOwner && <button className="invite-button" onClick={inviteMember}><FaPlus /> Invite</button>}</div></div><div className="board-header-actions">{isOwner && <><button className="button button-quiet" onClick={editBoard}>Rename</button><button className="button button-danger" onClick={deleteBoard}>Delete</button></>}<button className="button button-quiet" onClick={load}>↻ Refresh</button>{isOwner && <button className="button button-primary" onClick={() => lists[0] && addTask(lists[0])}><FaPlus /> Add task</button>}</div></div>
    <div className="board-task-filters"><label className="board-task-search"><FaMagnifyingGlass /><input value={taskQuery} onChange={(event) => { setTaskQuery(event.target.value); setSelectedTaskIds(new Set()); }} placeholder="Search tasks…" aria-label="Search tasks by title or description" /></label><label><FaFilter /><select value={priorityFilter} onChange={(event) => { setPriorityFilter(event.target.value); setSelectedTaskIds(new Set()); }} aria-label="Filter by priority"><option value="all">All priorities</option><option value="urgent">Urgent</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label><label><FaUsers /><select value={assigneeFilter} onChange={(event) => { setAssigneeFilter(event.target.value); setSelectedTaskIds(new Set()); }} aria-label="Filter by assignee"><option value="all">All assignees</option>{board.members?.map((member) => member.user).filter(Boolean).map((member) => <option value={member._id} key={member._id}>{member.name}</option>)}</select></label><label><FaClipboardCheck /><select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setSelectedTaskIds(new Set()); }} aria-label="Filter by completion status"><option value="all">All task status</option><option value="open">Open</option><option value="completed">Completed</option></select></label><label><FaCalendarDays /><select value={dueFilter} onChange={(event) => { setDueFilter(event.target.value); setSelectedTaskIds(new Set()); }} aria-label="Filter by due date"><option value="all">Any due date</option><option value="overdue">Overdue</option><option value="today">Due today</option><option value="upcoming">Upcoming</option><option value="no-date">No due date</option></select></label><button className="button button-quiet board-filter-reset" onClick={() => { setTaskQuery(''); setPriorityFilter('all'); setAssigneeFilter('all'); setStatusFilter('all'); setDueFilter('all'); setSelectedTaskIds(new Set()); }}>Clear filters</button></div>
    {isOwner && <div className="board-bulk-actions"><button className="button button-quiet" onClick={() => {
      const visibleIds = cards.filter(matchesTaskFilters).map((card) => card._id);
      const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedTaskIds.has(id));
      setSelectedTaskIds((current) => {
        const next = new Set(current);
        visibleIds.forEach((id) => allVisibleSelected ? next.delete(id) : next.add(id));
        return next;
      });
    }} disabled={!cards.some(matchesTaskFilters)}>{cards.some(matchesTaskFilters) && cards.filter(matchesTaskFilters).every((card) => selectedTaskIds.has(card._id)) ? 'Clear selection' : 'Select visible'}</button><span>{selectedTaskIds.size} selected</span><button className="button button-quiet" disabled={!selectedTaskIds.size} onClick={() => bulkUpdateTasks({ completedAt: new Date().toISOString() }, 'completed')}>Complete selected</button><button className="button button-quiet" disabled={!selectedTaskIds.size} onClick={() => bulkUpdateTasks({ completedAt: null }, 'reopened')}>Reopen selected</button><label className="bulk-priority-select"><span>Priority</span><select disabled={!selectedTaskIds.size} defaultValue="" aria-label="Set priority for selected tasks" onChange={(event) => { if (event.target.value) bulkUpdateTasks({ priority: event.target.value }, 'updated'); event.target.value = ''; }}><option value="" disabled>Set priority…</option><option value="urgent">Urgent</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label></div>}
    <div className="board-canvas">{lists.map((list, index) => {
      const allListCards = cards.filter((card) => card.listId === list._id || card.listId?._id === list._id).sort((a, b) => a.position - b.position);
      const listCards = allListCards.filter(matchesTaskFilters);
      return <section className="board-column" key={list._id} onDragOver={(event) => event.preventDefault()} onDrop={() => moveCard({ ...list, cards: allListCards })}><div className="column-heading"><div className="column-title"><span className={`column-dot dot-${index % 4}`} />{list.title}<small>{listCards.length}</small></div>{isOwner && <div><button className="icon-button column-more" onClick={() => addTask(list)} aria-label={`Add task to ${list.title}`}><FaPlus /></button><button className="icon-button column-more" onClick={() => manageList(list)} aria-label={`Settings for ${list.title}`}><FaEllipsis /></button></div>}</div><motion.div className="column-cards" layout>{listCards.map((card) => <motion.article layout initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} whileHover={{ y: -3 }} transition={{ duration: .16 }} key={card._id} className={`task-card ${card.completedAt ? 'task-completed' : ''}`} draggable={isOwner} onClick={() => setActiveCard(card)} onDragStart={() => setDragging(card)}><div className="task-card-top">{isOwner && <input className="task-select-checkbox" type="checkbox" checked={selectedTaskIds.has(card._id)} aria-label={`Select ${card.title}`} onClick={(event) => event.stopPropagation()} onChange={() => setSelectedTaskIds((current) => { const next = new Set(current); if (next.has(card._id)) next.delete(card._id); else next.add(card._id); return next; })} />}<span className={`priority-dot priority-${card.priority}`} />{card.priority}<button className="icon-button task-more" aria-label="Task menu" onClick={(event) => { event.stopPropagation(); toggleComplete(card); }}>{card.completedAt ? <FaCircleCheck /> : <FaCheck />}</button></div><h3>{card.title}</h3>{card.description && <p>{card.description}</p>}{card.labels?.length > 0 && <div className="task-labels">{card.labels.map((label) => <span key={label}>{label}</span>)}</div>}<div className="task-card-footer"><span className={card.dueDate && new Date(card.dueDate) < new Date() && !card.completedAt ? 'due-overdue' : ''}>{card.dueDate ? <><FaCalendarDays /> {new Date(card.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</> : <span className="no-due">No due date</span>}</span><div className="avatar-stack">{card.assignedMembers?.slice(0, 3).map((member) => <Avatar key={member._id} name={member.name} image={member.avatar} />)}</div></div></motion.article>)}</motion.div>{taskFiltersActive && allListCards.length > 0 && !listCards.length && <div className="board-filter-empty">No matching tasks</div>}{isOwner && <button className="column-add" onClick={() => addTask(list)}><FaPlus /> Add a task</button>}</section>;
    })}{isOwner && <button className="add-list-button" onClick={addList}><FaPlus /> Add another list</button>}</div>
    <section className="section-block board-activity"><div className="section-heading"><div><h2>Board activity</h2><p>Recent updates from your team.</p></div></div><ActivityList items={boardData.activity || []} /></section>
    <AnimatePresence>{activeCard && <CardDialog key={activeCard._id} card={activeCard} boardId={boardId} members={board.members?.map((member) => member.user).filter(Boolean) || []} isOwner={isOwner} userId={user?.id} onClose={() => setActiveCard(null)} onUpdated={() => { setActiveCard(null); load(); }} />}</AnimatePresence>
  </>;
}

function MyWorkPage() {
  const [work, setWork] = useState(null);
  const [loadError, setLoadError] = useState('');
  async function load() {
    try { setWork(await api('/my-work')); setLoadError(''); }
    catch (error) { setLoadError(error.message); }
  }
  useEffect(() => { load(); }, []);
  if (!work) return loadError ? <ErrorState error={loadError} onRetry={load} /> : <Spinner />;
  const groups = [
    ['Overdue', work.groups.overdue, 'overdue-group'],
    ['Due today', work.groups.dueToday, 'today-group'],
    ['Due this week', work.groups.dueThisWeek, 'week-group']
  ];
  return <><PageHeading eyebrow="YOUR PERSONAL WORKSPACE" title="My work" description="Your personal focus, gathered from every board." /><div className="mywork-summary"><div className="mywork-progress"><span>Completion progress</span><b>{work.completionRate}%</b><div className="progress-track"><span style={{ width: `${work.completionRate}%` }} /></div></div><div><span>Assigned tasks</span><b>{work.tasks.length}</b></div><div><span>Needs attention</span><b>{work.groups.overdue.length}</b></div><div className="mywork-score"><span>Productivity score</span><b>{work.productivityScore}%</b><div className="progress-track"><span style={{ width: `${work.productivityScore}%` }} /></div></div></div>{groups.map(([label, tasks, className]) => <section className="section-block" key={label}><div className="section-heading"><div><h2>{label}</h2><p>{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</p></div></div>{tasks.length ? <div className="work-task-list">{tasks.map((task) => <div className={`work-task ${className}`} key={task._id}><span className="work-check">{task.completedAt ? <FaCheck /> : ''}</span><div><b>{task.title}</b><small>{task.list?.title} · {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}</small></div><span className={`priority-pill priority-pill-${task.priority}`}>{task.priority}</span></div>)}</div> : <div className="activity-empty">Nothing in this section. Nice work.</div>}</section>)}<section className="section-block"><div className="section-heading"><div><h2>All assigned tasks</h2><p>Your complete task list.</p></div></div>{work.tasks.length ? <div className="work-task-list">{work.tasks.map((task) => <div className="work-task" key={task._id}><span className={`work-check ${task.completedAt ? 'checked' : ''}`}>{task.completedAt && <FaCheck />}</span><div><b>{task.title}</b><small>{task.list?.title} · {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}</small></div><span className={`priority-pill priority-pill-${task.priority}`}>{task.priority}</span></div>)}</div> : <EmptyState title="Nothing assigned just yet" description="When teammates assign tasks to you, they’ll show up here." />}</section><section className="section-block"><div className="section-heading"><div><h2>Recent activity</h2><p>Updates from the boards you’re part of.</p></div></div><ActivityList items={work.recentActivity || []} /></section></>;
}

function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [rangeDays, setRangeDays] = useState(7);
  async function load() {
    setData(null);
    try { setData(await api(`/analytics?days=${rangeDays}`)); setLoadError(''); }
    catch (error) { setLoadError(error.message); }
  }
  useEffect(() => { load(); }, [rangeDays]);
  if (!data) return loadError ? <ErrorState error={loadError} onRetry={load} /> : <Spinner />;
  const total = Math.max(1, data.metrics.total);
  const completedShare = (data.metrics.completed / total) * 100;
  const overdueShare = (data.metrics.overdue / total) * 100;
  const donut = `conic-gradient(#22c55e 0 ${completedShare}%, #ef4444 ${completedShare}% ${completedShare + overdueShare}%, #7c3aed ${completedShare + overdueShare}% 100%)`;
  return <>
    <PageHeading eyebrow="TEAM INSIGHTS" title="Analytics" description="A healthy view of progress, priorities, and workload." action={<label className="analytics-range-control">Completed in <select value={rangeDays} onChange={(event) => setRangeDays(Number(event.target.value))} aria-label="Analytics date range"><option value={7}>7 days</option><option value={30}>30 days</option><option value={90}>90 days</option></select></label>} />
    <div className="analytics-highlight"><div><span>PRODUCTIVITY SCORE</span><strong>{data.metrics.productivityScore}</strong><small>Based on completed and overdue work</small></div><div className="score-gauge"><div style={{ '--score': `${data.metrics.productivityScore * 3.6}deg` }}><b>{data.metrics.productivityScore}%</b></div></div></div>
    <div className="metric-grid analytics-metrics">
      <MetricCard label="Total tasks" value={data.metrics.total} note="Across accessible boards" icon={<FaClipboardIcon />} tone="tone-violet" />
      <MetricCard label="Completed" value={data.metrics.completed} note={`${data.metrics.completionRate}% completion rate`} icon={<FaCircleCheck />} tone="tone-green" />
      <MetricCard label="Pending" value={data.metrics.pending} note={`${data.metrics.dueSoon} due this week`} icon={<FaClock />} tone="tone-blue" />
      <MetricCard label="Overdue" value={data.metrics.overdue} note="Open tasks past due date" icon={<FaCalendarDays />} tone="tone-orange" />
    </div>
    <div className="analytics-panels">
      <div className="panel-card"><div className="section-heading"><div><h2>Workload distribution</h2><p>Open assignments per teammate</p></div></div>{data.workload.length ? <div className="workload-list">{data.workload.map(({ user: teammate, count }) => <div className="workload-row" key={teammate._id}><Avatar name={teammate.name} image={teammate.avatar} /><span><b>{teammate.name}</b><small>{count} open tasks</small></span><div className="workload-track"><i style={{ width: `${Math.min(100, count * 12)}%` }} /></div></div>)}</div> : <EmptyState title="No workload data yet" description="Assign tasks to see how work is distributed." />}</div>
      <div className="panel-card"><div className="section-heading"><div><h2>Progress in selected range</h2><p>Completed in the last {data.metrics.rangeDays} days</p></div></div><div className="weekly-total">{data.metrics.completedInRange}<span> tasks completed</span></div><div className="weekly-note">Small, consistent progress adds up. Keep the momentum going.</div></div>
      <div className="panel-card status-mix-card"><div className="section-heading"><div><h2>Task status</h2><p>Current board mix</p></div></div><div className="status-donut" style={{ background: donut }}><div><b>{data.metrics.total}</b><small>tasks</small></div></div><div className="donut-legend"><span><i className="legend-done" />Completed <b>{data.metrics.completed}</b></span><span><i className="legend-overdue" />Overdue <b>{data.metrics.overdue}</b></span><span><i className="legend-open" />Other open <b>{Math.max(0, data.metrics.pending - data.metrics.overdue)}</b></span></div></div>
    </div>
    <section className="section-block"><div className="section-heading"><div><h2>Team performance</h2><p>Latest activity this week</p></div></div><ActivityList items={data.activity} /></section>
  </>;
}

function NotificationsPage() {
  const [notifications, setNotifications] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [markingAll, setMarkingAll] = useState(false);
  const navigate = useNavigate();
  async function load() {
    try { setNotifications((await api('/notifications')).notifications); setLoadError(''); }
    catch (error) { setLoadError(error.message); }
  }
  useEffect(() => { load(); }, []);
  async function open(notification) {
    try {
      if (!notification.readAt) {
        await api(`/notifications/${notification._id}/read`, { method: 'PATCH' });
        setNotifications((items) => items.map((item) => item._id === notification._id ? { ...item, readAt: new Date().toISOString() } : item));
        window.dispatchEvent(new Event('sprintflow-notifications-change'));
      }
      if (notification.link) navigate(notification.link);
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Could not open notification', text: error.message });
    }
  }
  async function markAllRead() {
    setMarkingAll(true);
    try {
      await api('/notifications/read-all', { method: 'PATCH' });
      const readAt = new Date().toISOString();
      setNotifications((items) => items.map((item) => item.readAt ? item : { ...item, readAt }));
      window.dispatchEvent(new Event('sprintflow-notifications-change'));
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Could not update notifications', text: error.message });
    } finally {
      setMarkingAll(false);
    }
  }
  if (!notifications) return loadError ? <ErrorState error={loadError} onRetry={load} /> : <Spinner />;
  const unreadCount = notifications.filter((item) => !item.readAt).length;
  return <><PageHeading eyebrow="STAY IN THE LOOP" title="Notifications" description="Important updates from your team and projects." action={unreadCount ? <button className="button button-quiet" onClick={markAllRead} disabled={markingAll}>{markingAll ? 'Marking…' : 'Mark all as read'}</button> : null} />{notifications.length ? <div className="notification-list">{notifications.map((item) => <button onClick={() => open(item)} className={`notification-item ${!item.readAt ? 'notification-unread' : ''}`} key={item._id}><span className="notification-symbol">{item.type === 'assignment' ? <FaClipboardIcon /> : item.type === 'invitation' ? <FaUsers /> : <FaCalendarDays />}</span><span><b>{item.title}</b><small>{item.body}</small><small>{new Date(item.createdAt).toLocaleString()}</small></span>{!item.readAt && <i />}</button>)}</div> : <EmptyState title="You’re all caught up" description="New assignments and team updates will appear here." />}</>;
}

function GoalsPage() {
  const [goals, setGoals] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      setGoals((await api('/goals')).goals);
      setLoadError('');
    } catch (error) {
      setLoadError(error.message);
    }
  }
  useEffect(() => { load(); }, []);

  async function createGoal(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const { goal } = await api('/goals', {
        method: 'POST',
        body: JSON.stringify({ title, description, targetDate: targetDate || null })
      });
      setGoals((items) => [goal, ...(items || [])]);
      setTitle('');
      setDescription('');
      setTargetDate('');
      await toast('success', 'Goal created');
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Could not create goal', text: error.message });
    } finally {
      setSaving(false);
    }
  }

  async function toggleGoal(goal) {
    try {
      const { goal: updated } = await api(`/goals/${goal._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !goal.completedAt })
      });
      setGoals((items) => items.map((item) => item._id === updated._id ? updated : item));
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Could not update goal', text: error.message });
    }
  }

  async function deleteGoal(goal) {
    const result = await Swal.fire({
      title: 'Delete this goal?',
      text: 'This will permanently remove the goal from your account.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete goal'
    });
    if (!result.isConfirmed) return;
    try {
      await api(`/goals/${goal._id}`, { method: 'DELETE' });
      setGoals((items) => items.filter((item) => item._id !== goal._id));
      await toast('success', 'Goal deleted');
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'Could not delete goal', text: error.message });
    }
  }

  if (!goals) return loadError ? <ErrorState error={loadError} onRetry={load} /> : <Spinner label="Loading your goals" />;
  const openGoals = goals.filter((goal) => !goal.completedAt);
  const completedGoals = goals.filter((goal) => goal.completedAt);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  function renderGoal(goal) {
    const targetDate = goal.targetDate ? new Date(`${goal.targetDate.slice(0, 10)}T00:00:00`) : null;
    const overdue = targetDate && targetDate < today && !goal.completedAt;
    const targetDateLabel = goal.targetDate
      ? new Date(`${goal.targetDate.slice(0, 10)}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
      : '';
    return <article className={`goal-card ${goal.completedAt ? 'goal-completed' : ''}`} key={goal._id}>
      <button className={`goal-check ${goal.completedAt ? 'goal-check-complete' : ''}`} type="button" aria-label={goal.completedAt ? `Reopen ${goal.title}` : `Complete ${goal.title}`} onClick={() => toggleGoal(goal)}>{goal.completedAt && <FaCheck />}</button>
      <div className="goal-card-copy"><h3>{goal.title}</h3>{goal.description && <p>{goal.description}</p>}{goal.targetDate && <small className={overdue ? 'goal-overdue' : ''}>{overdue ? 'Overdue · ' : 'Target · '}{targetDateLabel}</small>}</div>
      <button className="goal-delete" type="button" aria-label={`Delete ${goal.title}`} onClick={() => deleteGoal(goal)}>Delete</button>
    </article>;
  }

  return <>
    <PageHeading eyebrow="PERSONAL PRODUCTIVITY" title="Goals" description="Keep personal goals visible and make progress at your own pace." />
    <form className="goal-form" onSubmit={createGoal}>
      <div className="goal-form-heading"><span className="goal-form-icon"><FaCircleCheck /></span><div><h2>Add a goal</h2><p>Goals are private to your account.</p></div></div>
      <div className="goal-form-fields"><label>Goal title<input required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Finish the quarterly planning" /></label><label>Target date <span>(optional)</span><input type="date" value={targetDate} onChange={(event) => setTargetDate(event.target.value)} /></label><label className="goal-description-field">Details <span>(optional)</span><input maxLength={1000} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add a little context" /></label><button className="button button-primary" type="submit" disabled={saving || !title.trim()}>{saving ? 'Saving…' : <><FaPlus /> Add goal</>}</button></div>
    </form>
    <section className="section-block"><div className="section-heading"><div><h2>In progress</h2><p>{openGoals.length} open {openGoals.length === 1 ? 'goal' : 'goals'}</p></div></div>{openGoals.length ? <div className="goal-list">{openGoals.map(renderGoal)}</div> : <EmptyState title="No goals in progress" description="Add a goal above to make your next milestone visible." />}</section>
    {completedGoals.length > 0 && <section className="section-block"><div className="section-heading"><div><h2>Completed</h2><p>{completedGoals.length} completed {completedGoals.length === 1 ? 'goal' : 'goals'}</p></div></div><div className="goal-list">{completedGoals.map(renderGoal)}</div></section>}
  </>;
}

function SearchPage() {
  const [params] = useSearchParams();
  const query = params.get('q') || '';
  const { user } = useAuth();
  const [results, setResults] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [activeTask, setActiveTask] = useState(null);
  async function load() {
    if (!query.trim()) {
      setResults({ tasks: [], boards: [], members: [] });
      return;
    }
    try {
      const [searchResult, snapshots] = await Promise.all([
        api(`/search?q=${encodeURIComponent(query)}`),
        loadBoardSnapshots()
      ]);
      const taskResults = searchResult.cards.map((card) => {
        const snapshot = snapshots.find(({ cards }) => cards.some((item) => item._id === card._id));
        return snapshot ? { ...card, board: snapshot.board, members: snapshot.board.members || [], ownerId: String(snapshot.board.owner?._id || snapshot.board.owner) } : null;
      }).filter(Boolean);
      const boardResults = snapshots.filter(({ board }) => `${board.title} ${board.description || ''}`.toLowerCase().includes(query.toLowerCase()));
      const memberMap = new Map();
      snapshots.forEach(({ board }) => (board.members || []).forEach((membership) => {
        const person = membership.user;
        if (person && typeof person === 'object' && `${person.name} ${person.email}`.toLowerCase().includes(query.toLowerCase())) memberMap.set(String(person._id), person);
      }));
      setResults({ tasks: taskResults, boards: boardResults, members: [...memberMap.values()] });
      setLoadError('');
    }
    catch (error) { setLoadError(error.message); }
  }
  useEffect(() => { setResults(null); setLoadError(''); load(); }, [query]);
  if (!results) return loadError ? <ErrorState error={loadError} onRetry={load} /> : <Spinner />;
  const resultCount = results.tasks.length + results.boards.length + results.members.length;
  return <>
    <PageHeading eyebrow="WORKSPACE SEARCH" title={query ? `Results for “${query}”` : 'Search your workspace'} description={`${resultCount} matching ${resultCount === 1 ? 'result' : 'results'} across supported workspace resources.`} />
    <div className="search-result-sections">
      {results.boards.length > 0 && <section><div className="section-heading"><div><h2>Boards &amp; projects</h2><p>{results.boards.length} results</p></div></div><div className="search-board-results">{results.boards.map(({ board }) => <Link className="search-board-result" key={board._id} to={`/boards/${board._id}`}><span className="search-result-icon"><FaClipboardCheck /></span><span><b>{board.title}</b><small>{board.description || 'Project board'}</small></span><FaArrowUpRightFromSquare /></Link>)}</div></section>}
      {results.tasks.length > 0 && <section><div className="section-heading"><div><h2>Tasks</h2><p>{results.tasks.length} results from task search</p></div></div><div className="work-task-list">{results.tasks.map((card) => <button className="work-task search-task-result" key={card._id} onClick={() => setActiveTask({ card, boardId: card.board._id, members: card.members.map((membership) => membership.user).filter(Boolean), isOwner: user?.role === 'admin' || card.ownerId === String(user?.id) })}><span className={`priority-dot priority-${card.priority}`} /><span><b>{card.title}</b><small>{card.board.title} · {card.description || 'No description'}</small></span><span className={`priority-pill priority-pill-${card.priority}`}>{card.priority}</span></button>)}</div></section>}
      {results.members.length > 0 && <section><div className="section-heading"><div><h2>Team members</h2><p>{results.members.length} results from accessible boards</p></div></div><div className="search-member-results">{results.members.map((person) => <div className="search-member-result" key={person._id}><Avatar name={person.name} image={person.avatar} /><span><b>{person.name}</b><small>{person.email}</small></span></div>)}</div></section>}
    </div>
    {!resultCount && <EmptyState title="No matching workspace results" description="Search finds task titles and descriptions, board names and descriptions, and people on boards you can access." />}
    {activeTask && <AnimatePresence><CardDialog key={activeTask.card._id} card={activeTask.card} boardId={activeTask.boardId} members={activeTask.members} isOwner={activeTask.isOwner} userId={user?.id} onClose={() => setActiveTask(null)} onUpdated={() => { setActiveTask(null); load(); }} /></AnimatePresence>}
  </>;
}

function ProfilePage() {
  const { user, updateUser } = useAuth();
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const result = await api('/profile', { method: 'PATCH', body: JSON.stringify({ name: form.get('name'), avatar: form.get('avatar') }) });
      updateUser(result.user);
      toast('success', 'Profile updated');
    } catch (error) { Swal.fire({ icon: 'error', title: 'Could not update profile', text: error.message }); }
  }
  return <><PageHeading eyebrow="YOUR ACCOUNT" title="My profile" description="Manage your personal information and how teammates see you." />
    <div className="profile-overview-card"><div className="profile-large"><Avatar name={user?.name || 'Member'} image={user?.avatar} size="lg" /><div><span className="profile-role-pill">{user?.role || 'member'}</span><h2>{user?.name}</h2><span>{user?.email}</span></div></div><div className="profile-account-facts"><div><small>Account role</small><b>{user?.role || 'Member'}</b></div><div><small>Email status</small><b>{user?.emailVerifiedAt ? 'Verified' : 'Not verified'}</b></div><div><small>Workspace access</small><b>Authenticated</b></div></div></div>
    <div className="settings-card profile-card"><h2 className="settings-section-title">Personal information</h2><form className="settings-form" onSubmit={submit}><label>Full name<input name="name" defaultValue={user?.name} maxLength="80" required /></label><label>Email address<input value={user?.email || ''} disabled /></label><label>Profile photo URL<input name="avatar" defaultValue={user?.avatar || ''} placeholder="https://…" /></label><button className="button button-primary">Save profile <FaArrowRight /></button></form><div className="verify-panel"><div><b>Email verification</b><small>{user?.emailVerifiedAt ? 'Your email address is verified.' : 'Email verification is simulated for this starter.'}</small></div><span className={`status-pill ${user?.emailVerifiedAt ? 'status-done' : ''}`}>{user?.emailVerifiedAt ? 'Verified' : 'Pending'}</span></div></div></>;
}

function SettingsPage() {
  const { dark, toggleTheme } = useTheme();
  return <><PageHeading eyebrow="MAKE IT YOURS" title="Settings" description="Manage appearance and review account security." /><div className="settings-card"><div className="setting-row"><div><b>Appearance</b><small>Choose a light or dark interface. Your preference is saved on this device.</small></div><button className={`toggle ${dark ? 'toggle-on' : ''}`} aria-label="Toggle dark mode" aria-pressed={dark} onClick={toggleTheme}><i /></button></div><div className="setting-row"><div><b>Account security</b><small>Access tokens are short-lived. Refresh sessions use secure HTTP-only cookies.</small></div><span className="status-pill status-done">Protected</span></div><div className="setting-row"><div><b>Notifications</b><small>Assignment and invitation alerts are delivered in-app. Notification preferences are not configurable yet.</small></div><span className="status-pill">In-app</span></div></div></>;
}

function AdminPage() {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [newestFirst, setNewestFirst] = useState(true);
  async function load() {
    try { setData(await api('/admin/users')); setLoadError(''); }
    catch (error) { setLoadError(error.message); }
  }
  useEffect(() => { load(); }, []);
  const filteredUsers = (data?.users || [])
    .filter((person) => `${person.name} ${person.email} ${person.role}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (newestFirst ? 1 : -1) * (new Date(b.createdAt) - new Date(a.createdAt)));
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const visibleUsers = filteredUsers.slice(page * pageSize, (page + 1) * pageSize);
  async function setRole(userId, role) {
    try { await api(`/admin/users/${userId}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }); toast('success', 'User role updated'); load(); }
    catch (error) { Swal.fire({ icon: 'error', title: 'Could not update role', text: error.message }); }
  }
  if (!data) return loadError ? <ErrorState error={loadError} onRetry={load} /> : <Spinner />;
  return <>
    <PageHeading eyebrow="ADMINISTRATION" title="Admin dashboard" description="Manage users and monitor your SprintFlow instance." />
    <div className="metric-grid"><MetricCard label="Users" value={data.totals.users} note="Registered accounts" icon={<FaUsers />} tone="tone-violet" /><MetricCard label="Boards" value={data.totals.boards} note="Workspace projects" icon={<FaClipboardIcon />} tone="tone-blue" /><MetricCard label="Tasks" value={data.totals.cards} note="Across all boards" icon={<FaCircleCheck />} tone="tone-green" /><MetricCard label="Access" value="RBAC" note="Role-based permissions" icon={<FaCheck />} tone="tone-orange" /></div>
    <section className="section-block">
      <div className="section-heading"><div><h2>People</h2><p>Change platform-level roles. Board membership remains separately managed.</p></div></div>
      <div className="table-toolbar"><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} placeholder="Search people…" aria-label="Search users" /><button className="button button-quiet" onClick={() => setNewestFirst((value) => !value)}>{newestFirst ? 'Newest first' : 'Oldest first'}</button></div>
      <div className="table-wrap"><table className="people-table"><thead><tr><th>Person</th><th>Role</th><th>Joined</th><th>Change role</th></tr></thead><tbody>{visibleUsers.map((person) => <tr key={person._id}><td><div className="table-person"><Avatar name={person.name} image={person.avatar} /><span><b>{person.name}</b><small>{person.email}</small></span></div></td><td><span className={`role-pill role-${person.role}`}>{person.role}</span></td><td>{new Date(person.createdAt).toLocaleDateString()}</td><td><select value={person.role} onChange={(event) => setRole(person._id, event.target.value)}><option value="member">Member</option><option value="owner">Owner</option><option value="admin">Admin</option></select></td></tr>)}</tbody></table>{!visibleUsers.length && <EmptyState title="No people found" description="Try a different name, email, or role." />}</div>
      <div className="table-pagination"><span>{filteredUsers.length ? `${page * pageSize + 1}–${Math.min((page + 1) * pageSize, filteredUsers.length)} of ${filteredUsers.length} people` : '0 people'}</span><div><button className="button button-quiet" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}>Previous</button><span>Page {page + 1} of {pageCount}</span><button className="button button-quiet" disabled={page + 1 >= pageCount} onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))}>Next</button></div></div>
    </section>
  </>;
}

function NotFoundPage() {
  return <div className="not-found"><span>404</span><h1>This page wandered off.</h1><p>The link may be outdated, or the page may have moved.</p><Link className="button button-primary" to="/dashboard">Back to your workspace <FaArrowRight /></Link></div>;
}

function App() {
  const { user } = useAuth();
  const protectedPage = (element, admin = false) => <ProtectedRoute admin={admin}><AppShell>{element}</AppShell></ProtectedRoute>;
  return <Routes>
    <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <PublicLanding />} />
    <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
    <Route path="/signup" element={user ? <Navigate to="/dashboard" replace /> : <SignupPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
    <Route path="/dashboard" element={protectedPage(<DashboardPage />)} />
    <Route path="/boards" element={protectedPage(<BoardsPage />)} />
    <Route path="/boards/:boardId" element={protectedPage(<BoardPage />)} />
    <Route path="/my-work" element={protectedPage(<MyWorkPage />)} />
    <Route path="/workspace" element={protectedPage(<WorkspacePage />)} />
    <Route path="/team" element={protectedPage(<TeamPage />)} />
    <Route path="/calendar" element={protectedPage(<CalendarPage />)} />
    <Route path="/goals" element={protectedPage(<GoalsPage />)} />
    <Route path="/analytics" element={protectedPage(<AnalyticsPage />)} />
    <Route path="/reports" element={protectedPage(<ReportsPage />)} />
    <Route path="/notifications" element={protectedPage(<NotificationsPage />)} />
    <Route path="/activity" element={protectedPage(<ActivityPage />)} />
    <Route path="/search" element={protectedPage(<SearchPage />)} />
    <Route path="/profile" element={protectedPage(<ProfilePage />)} />
    <Route path="/settings" element={protectedPage(<SettingsPage />)} />
    <Route path="/help" element={protectedPage(<HelpPage />)} />
    <Route path="/about" element={protectedPage(<AboutPage />)} />
    <Route path="/whats-new" element={protectedPage(<WhatsNewPage />)} />
    <Route path="/admin" element={protectedPage(<AdminPage />, true)} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>;
}

export default App;
