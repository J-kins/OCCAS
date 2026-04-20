import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user } = useAuth();
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <div className="logo">MUST</div>
          <strong>OCCAS</strong>
        </div>
        <div className="user">{user ? `${user.name} (${user.role})` : 'Guest'}</div>
      </header>
      <main>{children}</main>
      <footer>Mbarara University of Science and Technology — Campus Clinic Appointment System</footer>
    </div>
  );
}

export function Sidebar({ links }) {
  return <aside className="sidebar">{links.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}</aside>;
}
