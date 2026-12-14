import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Inbox, LayoutDashboard, LogOut, Newspaper, Layers, ExternalLink, FileText } from 'lucide-react';
import Logo from '../components/brand/Logo';
import { useSeo } from '../lib/seo';
import { api } from './api';
import Login from './Login';
import Dashboard from './Dashboard';
import Enquiries from './Enquiries';
import PostsList from './PostsList';
import PostEditor from './PostEditor';
import ProgramsList from './ProgramsList';
import ProgramEditor from './ProgramEditor';
import PagesList from './PagesList';
import PageEditor from './PageEditor';
import styles from './admin.module.css';

type Session = { email: string } | null;
const SessionCtx = createContext<{ admin: Session; setAdmin: (a: Session) => void }>({ admin: null, setAdmin: () => {} });
export const useSession = () => useContext(SessionCtx);

export default function AdminApp() {
  useSeo({ title: 'Admin', path: '/admin', description: 'Antarang admin', noindex: true });
  const [admin, setAdmin] = useState<Session | undefined>(undefined);

  useEffect(() => {
    api<{ admin: Session }>('/api/admin/session')
      .then((r) => setAdmin(r.admin))
      .catch(() => setAdmin(null));
  }, []);

  if (admin === undefined) return <div className={styles.boot} aria-busy="true" />;

  return (
    <SessionCtx.Provider value={{ admin, setAdmin }}>
      {admin ? (
        <Shell>
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="enquiries" element={<Enquiries />} />
            <Route path="journal" element={<PostsList />} />
            <Route path="journal/:id" element={<PostEditor />} />
            <Route path="programs" element={<ProgramsList />} />
            <Route path="programs/:id" element={<ProgramEditor />} />
            <Route path="pages" element={<PagesList />} />
            <Route path="pages/:id" element={<PageEditor />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </Shell>
      ) : (
        <Login />
      )}
    </SessionCtx.Provider>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { admin, setAdmin } = useSession();
  const navigate = useNavigate();
  const signOut = useCallback(async () => {
    await api('/api/admin/session', { method: 'DELETE' }).catch(() => {});
    setAdmin(null);
    navigate('/admin');
  }, [setAdmin, navigate]);

  const link = ({ isActive }: { isActive: boolean }) => [styles.navLink, isActive && styles.navActive].filter(Boolean).join(' ');

  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#admin-main">
        Skip to content
      </a>
      <aside className={styles.sidebar} aria-label="Admin">
        <div className={styles.brand}>
          <Logo variant="full" className={styles.logo} />
          <span className={styles.brandTag}>Admin</span>
        </div>
        <nav aria-label="Admin sections">
          <ul role="list" className={styles.nav}>
            <li>
              <NavLink to="/admin" end className={link}>
                <LayoutDashboard aria-hidden="true" /> Overview
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/enquiries" className={link}>
                <Inbox aria-hidden="true" /> Enquiries
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/pages" className={link}>
                <FileText aria-hidden="true" /> Pages
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/journal" className={link}>
                <Newspaper aria-hidden="true" /> Journal
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/programs" className={link}>
                <Layers aria-hidden="true" /> Programs
              </NavLink>
            </li>
          </ul>
        </nav>
        <div className={styles.sideFoot}>
          <a href="/" target="_blank" rel="noopener" className={styles.navLink}>
            <ExternalLink aria-hidden="true" /> View website<span className="visually-hidden"> (opens in a new tab)</span>
          </a>
          <button type="button" className={styles.navLink} onClick={signOut}>
            <LogOut aria-hidden="true" /> Sign out
          </button>
          <p className={styles.who}>{admin?.email}</p>
        </div>
      </aside>
      <main id="admin-main" className={styles.main}>
        {children}
      </main>
    </div>
  );
}
