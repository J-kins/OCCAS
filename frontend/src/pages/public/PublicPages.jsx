import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  HeartPulse,
  MapPin,
  Pill,
  Sparkles,
} from 'lucide-react';

const STUDENT_NUMBER_REGEX = /^\d{4}\/[A-Z]{2,10}\/[0-9]{3}\/PS$/;
const STUDENT_EMAIL_REGEX = /^[^\s@]+@std\.must\.ac\.ug$/i;

function Banner({ type, message }) {
  if (!message) return null;
  return <div className={`form-banner ${type}`}>{message}</div>;
}

export function HomePage() {
  const [announcements, setAnnouncements] = useState([]);
  const [nurseToday, setNurseToday] = useState('unknown');

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const load = async () => {
      try {
        const [annRes, slotsRes] = await Promise.all([
          fetch('/api/announcements'),
          fetch(`/api/slots/available?from=${today}&to=${today}`),
        ]);
        const ann = annRes.ok ? await annRes.json() : [];
        const slots = slotsRes.ok ? await slotsRes.json() : [];
        setAnnouncements(Array.isArray(ann) ? ann.slice(0, 3) : []);
        if (!Array.isArray(slots) || slots.length === 0) {
          setNurseToday('unknown');
        } else {
          const hasNurse = slots.some((s) => s.nurse_availability === 'Available');
          setNurseToday(hasNurse ? 'available' : 'unavailable');
        }
      } catch {
        setAnnouncements([]);
        setNurseToday('unknown');
      }
    };
    load();
  }, []);

  const nurseBadge =
    nurseToday === 'available'
      ? { label: 'Nurse available today', className: 'landing-badge landing-badge--green' }
      : nurseToday === 'unavailable'
        ? { label: 'Nurse unavailable today', className: 'landing-badge landing-badge--muted' }
        : { label: 'No nurse schedule posted today', className: 'landing-badge landing-badge--neutral' };

  return (
    <div className="landing">
      <header className="landing-header" id="home">
        <div className="landing-header__inner">
          <Link to="/" className="landing-brand">
            <img src="/must-logo.png" alt="" width={44} height={44} className="landing-brand__logo" />
            <span className="landing-brand__text">
              <strong>OCCAS</strong>
              <small>MUST Campus Clinic</small>
            </span>
          </Link>
          <nav className="landing-nav" aria-label="Primary">
            <a href="#home">Home</a>
            <a href="#about-care">About</a>
            <a href="#services">Services</a>
            <a href="#how">How it works</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="landing-header__cta">
            <Link to="/login" className="landing-btn landing-btn--ghost">Login</Link>
            <Link to="/register" className="landing-btn landing-btn--ghost">Register</Link>
            <Link to="/login" className="landing-btn landing-btn--appointment">Appointment</Link>
          </div>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero__grid">
          <div className="landing-hero__copy">
            <p className="landing-kicker">
              <Sparkles size={16} aria-hidden />
              Online campus clinic
            </p>
            <h1 className="landing-title">
              Have a better visit at the{' '}
              <span className="landing-title__accent">MUST</span> clinic
            </h1>
            <p className="landing-lede">
              Fast, easy, and private booking. Skip the walk-in guesswork and see when nurses are on duty before you leave your room.
            </p>
            <div className="landing-hero__actions">
              <Link to="/login" className="landing-btn landing-btn--primary">Book an appointment</Link>
              <a href="#about-care" className="landing-btn landing-btn--outline">Learn more</a>
            </div>
            <div className="landing-social-proof">
              <div className="landing-stars" aria-hidden>
                {'★★★★★'.split('').map((s, i) => (
                  <span key={i} className="landing-star">{s}</span>
                ))}
              </div>
              <p>Trusted by students for quick campus care scheduling.</p>
            </div>
            <div className={nurseBadge.className}>{nurseBadge.label}</div>
          </div>
          <div className="landing-hero__visual">
            <div className="landing-hero__blob" aria-hidden />
            <img
              src="/landing-hero.png"
              alt="Campus clinic care"
              className="landing-hero__img"
              width={560}
              height={560}
            />
          </div>
        </div>
      </section>

      <section className="landing-strip" aria-label="Quick links">
        <div className="landing-strip__inner">
          <span className="landing-strip__label">You may be looking for:</span>
          <div className="landing-strip__links">
            <Link to="/register">Student registration</Link>
            <Link to="/login">Student login</Link>
            <Link to="/nurse/onboarding">Nurse signup</Link>
            <Link to="/nurse/login">Nurse login</Link>
            <a href="#services">Clinic services</a>
            <a href="#announcements">Announcements</a>
          </div>
        </div>
      </section>

      <section className="landing-about" id="about-care">
        <div className="landing-about__grid">
          <div>
            <p className="landing-tag landing-tag--yellow">About us</p>
            <h2 className="landing-section-title">Our clinic team is ready when you are</h2>
            <p className="landing-muted">
              Mbarara University of Science and Technology Campus Clinic — inside the MUST campus. We combine triage, consultation, and follow-up care in one coordinated schedule.
            </p>
            <ul className="landing-checklist">
              <li><CheckCircle2 size={20} className="landing-checkicon" aria-hidden /> Monday–Friday, 8:00am–5:00pm</li>
              <li><CheckCircle2 size={20} className="landing-checkicon" aria-hidden /> Secure student accounts with verified records</li>
              <li><CheckCircle2 size={20} className="landing-checkicon" aria-hidden /> Live nurse availability tied to appointment slots</li>
              <li><CheckCircle2 size={20} className="landing-checkicon" aria-hidden /> Medication availability updated by nursing staff</li>
            </ul>
            <a href="#services" className="landing-btn landing-btn--outline landing-btn--inline">Learn more</a>
          </div>
          <div className="landing-about__card">
            <div className="landing-about__photo" role="img" aria-label="Clinic team illustration" />
            <div className="landing-about__float">
              <strong>Today</strong>
              <span className={nurseBadge.className}>{nurseBadge.label}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-services" id="services">
        <p className="landing-tag landing-tag--blue">Services</p>
        <h2 className="landing-section-title landing-section-title--center">Explore what OCCAS offers</h2>
        <p className="landing-muted landing-muted--center">
          Everything you need to plan a visit, stay informed, and keep your health record in one place.
        </p>
        <div className="landing-service-grid">
          {[
            { icon: CalendarCheck, title: 'Online booking', desc: 'Pick a date and slot in minutes, with clear nurse availability for each day.', color: 'blue' },
            { icon: HeartPulse, title: 'Student health record', desc: 'View allergies, chronic conditions, and past consultations in one secure profile.', color: 'green' },
            { icon: ClipboardList, title: 'Appointments & notes', desc: 'Track upcoming visits, cancellations, and read consultation notes when released.', color: 'yellow' },
            { icon: Pill, title: 'Medication register', desc: 'See which common medications are in stock before you arrive at the dispensary.', color: 'blue' },
            { icon: MapPin, title: 'Clinic information', desc: 'Location on campus, hours, and contact details always up to date.', color: 'green' },
            { icon: Bell, title: 'Announcements', desc: 'Important clinic notices appear here and inside the student portal instantly.', color: 'yellow' },
          ].map(({ icon: Icon, title, desc, color }) => (
            <article key={title} className={`landing-service-card landing-service-card--${color}`}>
              <div className="landing-service-card__icon" aria-hidden>
                <Icon size={22} strokeWidth={2} />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
              <Link to="/login" className="landing-readmore">Read more</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-how" id="how">
        <div className="landing-how__inner">
          <div>
            <p className="landing-tag landing-tag--green">How it works</p>
            <h2 className="landing-section-title">Three simple steps</h2>
          </div>
          <ol className="landing-steps">
            <li><span className="landing-step-num">1</span> Register with your verified student email and number.</li>
            <li><span className="landing-step-num">2</span> Choose an open slot while the nurse is marked available.</li>
            <li><span className="landing-step-num">3</span> Arrive on time with your booking reference ready.</li>
          </ol>
        </div>
      </section>

      <section className="landing-announce" id="announcements">
        <h2 className="landing-section-title">Latest clinic announcements</h2>
        <div className="landing-announce__grid">
          {announcements.length === 0 ? (
            <p className="landing-muted">No published announcements yet. Check back soon.</p>
          ) : (
            announcements.map((a) => (
              <article key={a.id} className="landing-announce-card">
                <h3>{a.title}</h3>
                <small>{a.published_date ? String(a.published_date).slice(0, 10) : ''}</small>
                <p>{(a.body || '').slice(0, 120)}{(a.body || '').length > 120 ? '…' : ''}</p>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="landing-cta" id="contact">
        <div className="landing-cta__inner">
          <div>
            <h2 className="landing-section-title landing-section-title--light">Ready to book?</h2>
            <p className="landing-cta__sub">New students register first. Returning students can log straight in.</p>
          </div>
          <div className="landing-cta__buttons">
            <Link to="/register" className="landing-btn landing-btn--yellow">Register</Link>
            <Link to="/login" className="landing-btn landing-btn--outline landing-btn--on-dark">Login</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export function RegisterPage(){
  const [form, setForm] = useState({
    student_number: '',
    student_email: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onChange = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const validate = () => {
    if (!STUDENT_EMAIL_REGEX.test(form.student_email)) {
      return 'Use a valid student email ending with @std.must.ac.ug.';
    }
    if (!STUDENT_NUMBER_REGEX.test(form.student_number)) {
      return 'Student number must follow format YYYY/COURSE/NNN/PS, e.g. 2024/BSE/072/PS.';
    }
    if (form.password.length < 8) {
      return 'Password must be at least 8 characters.';
    }
    if (form.password !== form.password_confirmation) {
      return 'Create password and confirm password must match.';
    }
    return '';
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload.message || 'Failed to create account.');
      } else {
        setSuccess('Account created. You can now log in.');
        setTimeout(() => navigate('/login'), 900);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-screen">
      <div className="auth-card split-signup">
        <div className="auth-panel">
          <h1>Create account</h1>
          <p>First provide your student email and student number from university records.</p>
          <Banner type="error" message={error} />
          <Banner type="success" message={success} />
          <form className="auth-form" onSubmit={onSubmit}>
            <label>
              Student Email
              <input value={form.student_email} onChange={onChange('student_email')} placeholder="name@std.must.ac.ug" type="email" />
            </label>
            <label>
              Student Number
              <input value={form.student_number} onChange={onChange('student_number')} placeholder="2024/BSE/072/PS" />
            </label>
            <label>
              Create Password
              <input value={form.password} onChange={onChange('password')} type="password" placeholder="Use your student email password" />
            </label>
            <label>
              Confirm Password
              <input value={form.password_confirmation} onChange={onChange('password_confirmation')} type="password" placeholder="Confirm your password" />
            </label>
            <button disabled={loading} type="submit" className="auth-primary">{loading ? 'Creating account...' : 'Create My Account'}</button>
          </form>
          <p className="auth-meta">Already have an account? <Link to="/login">Log in</Link></p>
        </div>
        <aside className="auth-aside">
          <h2>Student onboarding</h2>
          <p>Format example: 2024/BSE/072/PS. Email domain required: @std.must.ac.ug.</p>
        </aside>
      </div>
    </section>
  );
}

export function LoginPage(){
  const [form, setForm] = useState({ student_email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!STUDENT_EMAIL_REGEX.test(form.student_email)) {
      setError('Use a valid student email ending with @std.must.ac.ug.');
      return;
    }
    if (!form.password) {
      setError('Password is required.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.message || 'Login failed.');
      } else {
        localStorage.setItem('occas_token', payload.token);
        window.location.href = '/student/dashboard';
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-screen">
      <div className="auth-card split-login">
        <div className="auth-panel">
          <h1>Welcome back</h1>
          <p>Sign in using your student email and password.</p>
          <Banner type="error" message={error} />
          <form className="auth-form" onSubmit={onSubmit}>
            <label>
              Student Email
              <input
                value={form.student_email}
                onChange={(e) => setForm((prev) => ({ ...prev, student_email: e.target.value }))}
                placeholder="name@std.must.ac.ug"
                type="email"
              />
            </label>
            <label>
              Password
              <input
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                type="password"
                placeholder="Enter your password"
              />
            </label>
            <div className="auth-row">
              <label className="auth-check">
                <input type="checkbox" /> Remember me
              </label>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>
            <button disabled={loading} type="submit" className="auth-primary">{loading ? 'Logging in...' : 'Login to your account'}</button>
          </form>
          <p className="auth-meta">New here? <Link to="/register">Sign up</Link></p>
        </div>
        <aside className="auth-aside">
          <h2>MUST OCCAS</h2>
          <p>Student login is verified against university student records.</p>
        </aside>
      </div>
    </section>
  );
}

export function ForgotPasswordPage(){return <div className="container"><h2>Send Reset Link</h2><input placeholder="Email"/><button>Send Reset Link</button></div>}
export function ResetPasswordPage(){return <div className="container"><h2>Reset Password</h2><input type="password" placeholder="New password"/><input type="password" placeholder="Confirm new password"/><button>Reset My Password</button></div>}
