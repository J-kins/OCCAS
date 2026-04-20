import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const STUDENT_NUMBER_REGEX = /^\d{4}\/[A-Z]{2,10}\/[0-9]{3}\/PS$/;
const STUDENT_EMAIL_REGEX = /^[^\s@]+@std\.must\.ac\.ug$/i;

function Banner({ type, message }) {
  if (!message) return null;
  return <div className={`form-banner ${type}`}>{message}</div>;
}

export function HomePage(){
  return (
    <div className="container">
      <h1>MUST Campus Clinic — Book Your Appointment Online</h1>
      <p>Fast, easy, private. No more walking to the clinic to find the nurse unavailable.</p>
      <div className="actions">
        <Link to="/login">Login</Link>
        <Link to="/register">Register</Link>
        <a href="#about">Learn More</a>
      </div>
      <section id="about"><h2>About the Clinic</h2><p>Inside MUST campus, Monday-Friday 8:00am-5:00pm.</p></section>
      <section><h2>Nurse Availability</h2><span className="badge green">Nurse Available Today</span></section>
      <section><h2>How it Works</h2><ol><li>Register your account</li><li>Book your slot online</li><li>Arrive at your appointment time</li></ol></section>
      <section><h2>Latest Announcements</h2><p>Read-only list of latest 3 announcements.</p></section>
      <section><Link to="/register">New student? Register here</Link> <Link to="/login">Already have an account? Login</Link></section>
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
