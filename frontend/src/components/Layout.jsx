import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const isLanding = pathname === '/';
  const isStudentOrNurse =
    pathname.startsWith('/student') ||
    pathname.startsWith('/nurse') ||
    pathname.startsWith('/nurses');

  return (
    <div className="shell">
      {!isLanding && (
        <header className={`topbar${isStudentOrNurse ? ' topbar--occas' : ''}`}>
          <div className="brand">
            <img src="/must-logo.png" alt="MUST" className="brand-logo" width={40} height={40} />
            <strong>OCCAS</strong>
          </div>
          <div className="user">{user ? `${user.name} (${user.role})` : 'Guest'}</div>
        </header>
      )}
      <main
        className={
          isLanding ? 'main-landing' : isStudentOrNurse ? 'main-occas-app' : undefined
        }
      >
        {children}
      </main>
      <footer
        className={
          isLanding ? 'footer-landing' : isStudentOrNurse ? 'footer-occas' : undefined
        }
      >
        Mbarara University of Science and Technology — Campus Clinic Appointment System
      </footer>
    </div>
  );
}

export function Sidebar({ links }) {
  return <aside className="sidebar">{links.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}</aside>;
}
