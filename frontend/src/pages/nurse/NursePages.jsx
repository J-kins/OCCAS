import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';

async function api(path, options = {}) {
  const token = localStorage.getItem('occas_token');
  const res = await fetch(path, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

function NurseNav() {
  const navigate = useNavigate();
  const navCls = ({ isActive }) =>
    isActive ? 'occas-nav-link occas-nav-link--active' : 'occas-nav-link';
  const logout = () => {
    localStorage.removeItem('occas_token');
    navigate('/nurse/login');
  };

  return (
    <nav className="student-nav occas-nav" aria-label="Nurse">
      <NavLink to="/nurse/dashboard" className={navCls} end>
        Dashboard
      </NavLink>
      <NavLink to="/nurse/schedule" className={navCls}>
        Today&apos;s Schedule
      </NavLink>
      <NavLink to="/nurse/medications" className={navCls}>
        Medication Register
      </NavLink>
      <NavLink to="/nurse/availability" className={navCls}>
        Update Availability
      </NavLink>
      <button type="button" onClick={logout}>Logout</button>
    </nav>
  );
}

export function NurseOnboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ full_name: '', staff_id: '', email: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const completeSignup = async () => {
    setError('');
    setSuccess('');
    if (!form.full_name || !form.staff_id || !form.email) {
      setError('Please fill all profile fields.');
      return;
    }
    if (!form.email.endsWith('@must.ac.ug')) {
      setError('Nurse email must end with @must.ac.ug.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (form.password !== form.password_confirmation) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await api('/api/auth/nurse-register', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSuccess('Nurse signup complete. Please log in.');
      setStep(4);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-screen">
      <div className="auth-card split-signup">
        <div className="auth-panel">
          <h1>Nurse Sign Up</h1>
          <p>This onboarding is the nurse signup/auth flow before dashboard access.</p>
          <div className="wizard-steps">
            <span className={step >= 1 ? 'active' : ''}>Step 1: Intro</span>
            <span className={step >= 2 ? 'active' : ''}>Step 2: Profile</span>
            <span className={step >= 3 ? 'active' : ''}>Step 3: Password</span>
            <span className={step >= 4 ? 'active' : ''}>Step 4: Done</span>
          </div>
          {!!error && <div className="form-banner error">{error}</div>}
          {!!success && <div className="form-banner success">{success}</div>}

          {step === 1 && (
            <div className="panel">
              <h3>Welcome</h3>
              <p>Create your nurse account first, then continue to nurse login.</p>
              <button type="button" onClick={() => setStep(2)}>Start Sign Up</button>
            </div>
          )}

          {step === 2 && (
            <div className="auth-form">
              <label>Full Name<input value={form.full_name} onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))} /></label>
              <label>Staff ID<input value={form.staff_id} onChange={(e) => setForm((p) => ({ ...p, staff_id: e.target.value }))} /></label>
              <label>Nurse Email<input value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} placeholder="name@must.ac.ug" /></label>
              <div className="tabs">
                <button type="button" onClick={() => setStep(1)}>Back</button>
                <button type="button" onClick={() => setStep(3)}>Continue</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="auth-form">
              <label>Create Password<input type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} /></label>
              <label>Confirm Password<input type="password" value={form.password_confirmation} onChange={(e) => setForm((p) => ({ ...p, password_confirmation: e.target.value }))} /></label>
              <div className="tabs">
                <button type="button" onClick={() => setStep(2)}>Back</button>
                <button type="button" className="auth-primary" onClick={completeSignup} disabled={loading}>{loading ? 'Creating account...' : 'Complete Sign Up'}</button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="panel">
              <h3>Account Created</h3>
              <p>Your nurse signup is complete.</p>
              <button type="button" onClick={() => navigate('/nurse/login')}>Continue to Login</button>
            </div>
          )}

          <p className="auth-meta">Already onboarded? <Link to="/nurse/login">Log in</Link></p>
        </div>
        <aside className="auth-aside">
          <h2>Nurse Auth</h2>
          <p>Onboarding is separate from the dashboard and acts as signup.</p>
        </aside>
      </div>
    </section>
  );
}

export function NurseLogin() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      if (result.role !== 'Nurse') {
        throw new Error('This account is not a nurse account.');
      }
      localStorage.setItem('occas_token', result.token);
      navigate('/nurse/dashboard');
    } catch (e2) {
      setError(e2.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-screen">
      <div className="auth-card split-login">
        <div className="auth-panel">
          <h1>Nurse Login</h1>
          <p>Login after completing nurse onboarding.</p>
          {!!error && <div className="form-banner error">{error}</div>}
          <form className="auth-form" onSubmit={submit}>
            <label>Email or Staff ID<input value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="name@must.ac.ug or NUR-001" /></label>
            <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button type="submit" className="auth-primary" disabled={loading}>{loading ? 'Logging in...' : 'Log In'}</button>
          </form>
          <p className="auth-meta">Need an account? <Link to="/nurse/onboarding">Start onboarding</Link></p>
        </div>
        <aside className="auth-aside">
          <h2>Nurse Portal</h2>
          <p>Triage, schedule, medication, and availability management.</p>
        </aside>
      </div>
    </section>
  );
}

export function NurseDashboard() {
  const [schedule, setSchedule] = useState([]);
  const [error, setError] = useState('');
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  useEffect(() => {
    api(`/api/schedule?date=${today}`)
      .then((data) => setSchedule(data.schedule || data || []))
      .catch((e) => setError(e.message));
  }, [today]);

  return (
    <div className="container student-shell occas-views occas-views--nurse">
      <NurseNav />
      <h2 className="occas-page-title">Nurse Dashboard</h2>
      {!!error && <div className="form-banner error">{error}</div>}
      <section className="panel">
        <h3>Today&apos;s Schedule</h3>
        <table className="table">
          <thead><tr><th>Time</th><th>Student</th><th>Reason</th><th>Status</th></tr></thead>
          <tbody>
            {schedule.map((row) => (
              <tr key={row.appointment_id || row.id}>
                <td>{row.time || row.start_time || '-'}</td>
                <td>{row.student_name || '-'}</td>
                <td>{row.reason_for_visit || '-'}</td>
                <td>{row.status || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export function NurseSchedule() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const load = async (d) => {
    try {
      const data = await api(`/api/schedule?date=${d}`);
      setItems(data.schedule || data || []);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    load(date);
  }, [date]);

  return (
    <div className="container student-shell occas-views occas-views--nurse">
      <NurseNav />
      <h2 className="occas-page-title">Daily Schedule</h2>
      {!!error && <div className="form-banner error">{error}</div>}
      <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <section className="panel">
        <table className="table">
          <thead><tr><th>Time Slot</th><th>Student</th><th>Student Number</th><th>Reason</th><th>Status</th></tr></thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.appointment_id || row.id}>
                <td>{row.time || row.start_time || '-'}</td>
                <td>{row.student_name || '-'}</td>
                <td>{row.student_number || '-'}</td>
                <td>{row.reason_for_visit || '-'}</td>
                <td>{row.status || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export function TriageEntry() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ temperature: '', blood_pressure: '', weight: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!form.temperature || !form.blood_pressure || !form.weight) {
      setError('Please fill all triage fields.');
      return;
    }

    setLoading(true);
    try {
      await api('/api/consultations', {
        method: 'POST',
        body: JSON.stringify({
          appointment_id: Number(appointmentId),
          temperature: Number(form.temperature),
          blood_pressure: form.blood_pressure,
          weight: Number(form.weight),
        }),
      });
      setSuccess('Triage data saved.');
      setTimeout(() => navigate('/nurse/schedule'), 800);
    } catch (e2) {
      setError(e2.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container student-shell occas-views occas-views--nurse">
      <NurseNav />
      <h2 className="occas-page-title">Triage Entry</h2>
      {!!error && <div className="form-banner error">{error}</div>}
      {!!success && <div className="form-banner success">{success}</div>}
      <form className="auth-form panel" onSubmit={submit}>
        <label>Temperature (deg C)<input value={form.temperature} onChange={(e) => setForm((p) => ({ ...p, temperature: e.target.value }))} /></label>
        <label>Blood Pressure<input value={form.blood_pressure} onChange={(e) => setForm((p) => ({ ...p, blood_pressure: e.target.value }))} placeholder="120/80" /></label>
        <label>Weight (kg)<input value={form.weight} onChange={(e) => setForm((p) => ({ ...p, weight: e.target.value }))} /></label>
        <button type="submit" className="auth-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Triage Data'}</button>
      </form>
    </div>
  );
}

export function MedicationRegister() {
  const [medications, setMedications] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    api('/api/medications')
      .then((data) => setMedications(data.medications || data || []))
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (med) => {
    try {
      await api(`/api/medications/${med.id || med.medication_id}`, {
        method: 'PUT',
        body: JSON.stringify({ is_available: !med.is_available }),
      });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const addMedication = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await api('/api/medications', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim() }),
      });
      setName('');
      load();
    } catch (e2) {
      setError(e2.message);
    }
  };

  return (
    <div className="container student-shell occas-views occas-views--nurse">
      <NurseNav />
      <h2 className="occas-page-title">Medication Register</h2>
      {!!error && <div className="form-banner error">{error}</div>}
      <form className="auth-form panel" onSubmit={addMedication}>
        <label>Medication Name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <button type="submit" className="auth-primary">Add Medication</button>
      </form>
      <section className="panel">
        <table className="table">
          <thead><tr><th>Name</th><th>Available</th><th>Action</th></tr></thead>
          <tbody>
            {medications.map((med) => (
              <tr key={med.id || med.medication_id}>
                <td>{med.name}</td>
                <td>{med.is_available ? 'Yes' : 'No'}</td>
                <td><button type="button" onClick={() => toggle(med)}>{med.is_available ? 'Mark Unavailable' : 'Mark Available'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export function UpdateAvailability() {
  const [availability_status, setAvailabilityStatus] = useState('Available');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const save = async () => {
    setMessage('');
    setError('');
    setLoading(true);
    try {
      await api('/api/nurse/availability', {
        method: 'PUT',
        body: JSON.stringify({ availability_status }),
      });
      setMessage('Availability updated successfully.');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container student-shell occas-views occas-views--nurse">
      <NurseNav />
      <h2 className="occas-page-title">Update Availability</h2>
      {!!error && <div className="form-banner error">{error}</div>}
      {!!message && <div className="form-banner success">{message}</div>}
      <section className="panel">
        <p>Current selection: <strong>{availability_status}</strong></p>
        <label><input type="radio" checked={availability_status === 'Available'} onChange={() => setAvailabilityStatus('Available')} /> Available</label>
        <label><input type="radio" checked={availability_status === 'Unavailable'} onChange={() => setAvailabilityStatus('Unavailable')} /> Unavailable</label>
        <label><input type="radio" checked={availability_status === 'On Leave'} onChange={() => setAvailabilityStatus('On Leave')} /> On Leave</label>
        <button type="button" className="auth-primary" onClick={save} disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
      </section>
    </div>
  );
}
