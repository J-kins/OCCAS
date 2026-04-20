import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';

function getToken() {
  return localStorage.getItem('occas_token') || '';
}

async function api(path, options = {}) {
  const token = getToken();
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || 'Request failed');
  }
  return payload;
}

function StatusBadge({ status }) {
  const tone =
    status === 'Booked' ? 'status-blue' :
    status === 'Completed' || status === 'Delivered' ? 'status-green' :
    status === 'Cancelled' ? 'status-gray' :
    'status-red';
  return <span className={`status-pill ${tone}`}>{status}</span>;
}

function StudentNav() {
  const navCls = ({ isActive }) =>
    isActive ? 'occas-nav-link occas-nav-link--active' : 'occas-nav-link';
  return (
    <nav className="student-nav occas-nav" aria-label="Student">
      <NavLink to="/student/dashboard" className={navCls} end>
        Home
      </NavLink>
      <NavLink to="/student/book" className={navCls}>
        Book
      </NavLink>
      <NavLink to="/student/appointments" className={navCls}>
        History
      </NavLink>
      <NavLink to="/student/health-record" className={navCls}>
        Record
      </NavLink>
      <NavLink to="/student/clinic-info" className={navCls}>
        Clinic
      </NavLink>
      <NavLink to="/student/notifications" className={navCls}>
        Alerts
      </NavLink>
    </nav>
  );
}

export function StudentDashboard() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState({ upcoming: [], past: [], cancelled: [] });
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState({ data: [] });
  const [slots, setSlots] = useState([]);

  useEffect(() => {
    api('/api/appointments').then(setAppointments).catch(() => {});
    api('/api/announcements').then(setAnnouncements).catch(() => {});
    api('/api/student/notifications').then(setNotifications).catch(() => {});
    api('/api/slots/available').then(setSlots).catch(() => {});
  }, []);

  const next = appointments.upcoming?.[0];
  const nurseAvailable = (slots || []).some((s) => s.nurse_availability === 'Available');

  return (
    <div className="container student-shell occas-views occas-views--student">
      <StudentNav />
      <h2 className="occas-page-title">Student Dashboard</h2>
      <section className="profile-hero">
        <div>
          <small>Hello Student</small>
          <h3>Welcome to OCCAS</h3>
          <p>Manage appointments, records and reminders from one place.</p>
        </div>
        <div className="hero-pill">{notifications.data?.filter((n) => !n.is_read).length || 0} unread</div>
      </section>
      <section className="quick-actions">
        <button type="button" onClick={() => navigate('/student/book')}>Book Appointment</button>
        <button type="button" onClick={() => navigate('/student/appointments')}>My Appointments</button>
        <button type="button" onClick={() => navigate('/student/clinic-info')}>Clinic Info</button>
        <button type="button" onClick={() => navigate('/student/notifications')}>Notifications</button>
      </section>
      <div className="stats-grid">
        <article className="stat-card">
          <h3>Next Appointment</h3>
          {next ? (
            <p>{next.slot_date} · {next.start_time} - {next.end_time}<br /><StatusBadge status={next.status} /></p>
          ) : (
            <>
              <p>No upcoming appointments.</p>
              <button type="button" onClick={() => navigate('/student/book')}>Book one now</button>
            </>
          )}
        </article>
        <article className="stat-card">
          <h3>Nurse Status Today</h3>
          <p><span className={`badge ${nurseAvailable ? 'green' : ''}`}>{nurseAvailable ? 'Nurse Available Today' : 'Nurse Unavailable Today'}</span></p>
        </article>
        <article className="stat-card"><h3>My Total Bookings</h3><p className="metric">{(appointments.upcoming?.length || 0) + (appointments.past?.length || 0) + (appointments.cancelled?.length || 0)}</p></article>
        <article className="stat-card"><h3>Notifications</h3><p className="metric">{notifications.data?.filter((n) => !n.is_read).length || 0}</p></article>
      </div>
      <div className="split-grid">
        <section className="panel">
          <div className="panel-head"><h3>Recent Appointments</h3><Link to="/student/appointments">View all</Link></div>
          <table className="table"><thead><tr><th>Date</th><th>Time</th><th>Status</th></tr></thead><tbody>{(appointments.past || []).slice(0, 3).map((r) => <tr key={r.id}><td>{r.slot_date}</td><td>{r.start_time} - {r.end_time}</td><td><StatusBadge status={r.status} /></td></tr>)}</tbody></table>
        </section>
        <section className="panel">
          <div className="panel-head"><h3>Latest Clinic Announcements</h3><Link to="/student/clinic-info">View all</Link></div>
          {(announcements || []).slice(0, 2).map((a) => <article className="announcement" key={a.id}><strong>{a.title}</strong><small>{a.published_date}</small><p>{a.body}</p></article>)}
        </section>
      </div>
    </div>
  );
}

export function BookAppointment() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [slots, setSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [bookingRef, setBookingRef] = useState('');

  useEffect(() => {
    api('/api/slots/available').then(setSlots).catch((e) => setMessage(e.message));
  }, []);

  const groupedDates = useMemo(() => {
    const map = new Map();
    for (const slot of slots) {
      if (!map.has(slot.slot_date)) map.set(slot.slot_date, []);
      map.get(slot.slot_date).push(slot);
    }
    return Array.from(map.entries()).map(([date, entries]) => ({
      date,
      entries,
      hasAvailable: entries.some((s) => s.is_available && s.nurse_availability === 'Available'),
      nurseUnavailable: entries.every((s) => s.nurse_availability !== 'Available'),
    }));
  }, [slots]);

  const dateSlots = useMemo(() => slots.filter((s) => s.slot_date === selectedDate), [slots, selectedDate]);

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!selectedSlot) return;
    if (reason.trim().length < 10) return setMessage('Reason for visit must be at least 10 characters.');
    if (!confirm) return setMessage('Please confirm attendance.');

    setLoading(true);
    try {
      const result = await api('/api/appointments', {
        method: 'POST',
        body: JSON.stringify({ slot_id: selectedSlot.id, reason_for_visit: reason.trim() }),
      });
      setBookingRef(result.booking_reference || '');
      setMessage(result.message || 'Booking confirmed.');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container student-shell occas-views occas-views--student">
      <StudentNav />
      <h2 className="occas-page-title">Book Appointment</h2>
      <div className="wizard-steps"><span className={step >= 1 ? 'active' : ''}>Step 1: Select Date</span><span className={step >= 2 ? 'active' : ''}>Step 2: Select Time Slot</span><span className={step >= 3 ? 'active' : ''}>Step 3: Confirm Booking</span></div>

      {!groupedDates.length && <div className="form-banner error">No appointment slots are available yet. Contact administrator to configure slots.</div>}

      {step === 1 && (
        <section className="panel">
          <h3>Select Date</h3>
          <div className="slot-grid">
            {groupedDates.map((d) => <button key={d.date} type="button" className={`slot-btn ${d.hasAvailable ? 'available' : 'unavailable'} ${d.nurseUnavailable ? 'nurse-off' : ''}`} disabled={!d.hasAvailable} onClick={() => { setSelectedDate(d.date); setStep(2); }}>{d.date}{d.nurseUnavailable && <small>Nurse unavailable</small>}</button>)}
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="panel">
          <h3>Select Time Slot for {selectedDate}</h3>
          <div className="slot-grid">
            {dateSlots.map((s) => {
              const canBook = s.is_available && s.nurse_availability === 'Available';
              return <button type="button" key={s.id} className={`slot-btn ${canBook ? 'available' : 'unavailable'}`} disabled={!canBook} onClick={() => { setSelectedSlot(s); setStep(3); }}>{s.start_time} - {s.end_time}{!canBook && <small>Booked</small>}</button>;
            })}
          </div>
          <button type="button" onClick={() => setStep(1)}>Back</button>
        </section>
      )}

      {step === 3 && (
        <section className="panel">
          <h3>Confirm Booking</h3>
          <p><strong>Date:</strong> {selectedDate}</p>
          <p><strong>Time:</strong> {selectedSlot?.start_time} - {selectedSlot?.end_time}</p>
          <form className="auth-form" onSubmit={submit}>
            <label>Reason for visit<textarea value={reason} onChange={(e) => setReason(e.target.value)} minLength={10} maxLength={300} /></label>
            <label className="auth-check"><input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} /> I confirm I will attend this appointment.</label>
            <button className="auth-primary" type="submit" disabled={loading}>{loading ? 'Booking...' : 'Confirm Booking'}</button>
          </form>
          {!!message && <div className={`form-banner ${bookingRef ? 'success' : 'error'}`}>{bookingRef ? `${message} Reference: ${bookingRef}` : message}</div>}
          {bookingRef && (
            <div className="tabs">
              <button type="button" onClick={() => navigate('/student/dashboard')}>Back to Dashboard</button>
              <button type="button" onClick={() => navigate('/student/appointments')}>View My Appointments</button>
            </div>
          )}
          {!bookingRef && <button type="button" onClick={() => setStep(2)}>Back</button>}
        </section>
      )}
    </div>
  );
}

export function MyAppointments() {
  const [tab, setTab] = useState('upcoming');
  const [data, setData] = useState({ upcoming: [], past: [], cancelled: [] });
  const [error, setError] = useState('');

  const load = () => api('/api/appointments').then(setData).catch((e) => setError(e.message));

  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    try {
      await api(`/api/appointments/${id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="container student-shell occas-views occas-views--student">
      <StudentNav />
      <h2 className="occas-page-title">My Appointments</h2>
      {!!error && <div className="form-banner error">{error}</div>}
      <div className="tabs"><button type="button" className={tab === 'upcoming' ? 'tab-active' : ''} onClick={() => setTab('upcoming')}>Upcoming</button><button type="button" className={tab === 'past' ? 'tab-active' : ''} onClick={() => setTab('past')}>Past</button><button type="button" className={tab === 'cancelled' ? 'tab-active' : ''} onClick={() => setTab('cancelled')}>Cancelled</button></div>
      {tab === 'upcoming' && <table className="table"><thead><tr><th>Booking Ref</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead><tbody>{(data.upcoming || []).map((a) => <tr key={a.id}><td>{a.id}</td><td>{a.slot_date}</td><td>{a.start_time} - {a.end_time}</td><td>{a.reason_for_visit}</td><td><StatusBadge status={a.status} /></td><td><button type="button" onClick={() => cancel(a.id)}>Cancel</button></td></tr>)}</tbody></table>}
      {tab === 'past' && <table className="table"><thead><tr><th>Booking Ref</th><th>Date</th><th>Time</th><th>Status</th><th>Consultation</th></tr></thead><tbody>{(data.past || []).map((a) => <tr key={a.id}><td>{a.id}</td><td>{a.slot_date}</td><td>{a.start_time} - {a.end_time}</td><td><StatusBadge status={a.status} /></td><td>{a.consultation_id ? <Link to={`/student/appointments/${a.id}/notes`}>View Notes</Link> : '-'}</td></tr>)}</tbody></table>}
      {tab === 'cancelled' && <table className="table"><thead><tr><th>Booking Ref</th><th>Date</th><th>Time</th><th>Cancellation Date</th><th>Cancelled By</th></tr></thead><tbody>{(data.cancelled || []).map((a) => <tr key={a.id}><td>{a.id}</td><td>{a.slot_date}</td><td>{a.start_time} - {a.end_time}</td><td>{a.cancellation_timestamp}</td><td>Student</td></tr>)}</tbody></table>}
    </div>
  );
}

export function ConsultationNotes() {
  const { id } = useParams();
  const [note, setNote] = useState(null);

  useEffect(() => {
    api('/api/health-record/me').then((payload) => {
      const found = (payload.consultations || []).find((c) => c.appointment_ref === id);
      setNote(found || null);
    }).catch(() => setNote(null));
  }, [id]);

  return (
    <div className="container student-shell occas-views occas-views--student">
      <StudentNav />
      <h2 className="occas-page-title">Consultation Notes</h2>
      {!note ? (
        <p>No notes available for this appointment yet.</p>
      ) : (
        <>
          <p><strong>Appointment Ref:</strong> {id}</p>
          <div className="split-grid"><section className="panel"><h3>Temperature</h3><p>{note.temperature ?? '-'} °C</p></section><section className="panel"><h3>Blood Pressure</h3><p>{note.blood_pressure ?? '-'}</p></section><section className="panel"><h3>Weight</h3><p>{note.weight ?? '-'} kg</p></section><section className="panel"><h3>Diagnosis</h3><p>{note.diagnosis ?? '-'}</p></section></div>
          <section className="panel"><h3>Clinical Notes</h3><p>{note.clinical_notes ?? '-'}</p></section>
          <section className="panel"><h3>Prescription</h3><div className="code-box">{note.prescription ?? '-'}</div></section>
          <section className="panel"><p><strong>Follow-up Required:</strong> {note.follow_up_required ? 'Yes' : 'No'}</p><p><strong>Follow-up Date:</strong> {note.follow_up_date || '-'}</p><p><strong>Consultation Date:</strong> {note.consultation_date || '-'}</p></section>
        </>
      )}
    </div>
  );
}

export function HealthRecord() {
  const [payload, setPayload] = useState({ profile: null, consultations: [] });

  useEffect(() => {
    api('/api/health-record/me').then(setPayload).catch(() => {});
  }, []);

  const p = payload.profile;

  return (
    <div className="container student-shell occas-views occas-views--student">
      <StudentNav />
      <h2 className="occas-page-title">My Health Record</h2>
      <section className="panel"><h3>Personal Medical Profile</h3><p><strong>Blood Group:</strong> {p?.blood_group || '-'}</p><p><strong>Known Allergies:</strong> {p?.known_allergies || '-'}</p><p><strong>Chronic Conditions:</strong> {p?.chronic_conditions || '-'}</p><p><strong>Record Created:</strong> {p?.created_at || '-'}</p><p><strong>Last Updated:</strong> {p?.updated_at || '-'}</p></section>
      <section className="panel"><h3>Consultation History</h3><ul className="history-list">{(payload.consultations || []).map((c) => <li key={c.id}><Link to={`/student/appointments/${c.appointment_ref}/notes`}>{c.slot_date} · {c.diagnosis || 'No diagnosis'} · Follow-up {c.follow_up_required ? 'required' : 'not required'}</Link></li>)}</ul></section>
    </div>
  );
}

export function ClinicInfo() {
  const [announcements, setAnnouncements] = useState([]);
  const [medications, setMedications] = useState([]);
  const [slots, setSlots] = useState([]);

  useEffect(() => {
    api('/api/announcements').then(setAnnouncements).catch(() => {});
    api('/api/medications').then(setMedications).catch(() => {});
    api('/api/slots/available').then(setSlots).catch(() => {});
  }, []);

  const nurseAvailable = (slots || []).some((s) => s.nurse_availability === 'Available');

  return (
    <div className="container student-shell occas-views occas-views--student">
      <StudentNav />
      <h2 className="occas-page-title">Clinic Information</h2>
      <section className="panel"><p><strong>Clinic Name:</strong> MUST Campus Clinic</p><p><strong>Location:</strong> Inside MUST campus</p><p><strong>Operating Hours:</strong> Monday-Friday 8:00am-5:00pm</p><p><strong>Current Nurse Availability:</strong> <span className={`badge ${nurseAvailable ? 'green' : ''}`}>{nurseAvailable ? 'Available' : 'Unavailable'}</span></p></section>
      <section className="panel"><h3>Services Offered</h3><ul><li>General consultation</li><li>Triage and referrals</li><li>Medication dispensing</li></ul></section>
      <section className="panel"><h3>Medication Availability</h3><table className="table"><thead><tr><th>Medication Name</th><th>Available</th></tr></thead><tbody>{(medications || []).map((m) => <tr key={m.id}><td>{m.name}</td><td><StatusBadge status={m.is_available ? 'Completed' : 'No-Show'} /></td></tr>)}</tbody></table></section>
      <section className="panel"><h3>All Clinic Announcements</h3>{(announcements || []).map((a) => <article className="announcement" key={a.id}><strong>{a.title}</strong><small>{a.published_date}</small><p>{a.body}</p></article>)}</section>
    </div>
  );
}

export function Notifications() {
  const [notifications, setNotifications] = useState({ data: [] });
  const [error, setError] = useState('');

  const load = () => api('/api/student/notifications').then(setNotifications).catch((e) => setError(e.message));

  useEffect(() => { load(); }, []);

  const markAllRead = async () => {
    try {
      await api('/api/student/notifications/mark-all-read', { method: 'POST' });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="container student-shell occas-views occas-views--student">
      <StudentNav />
      <div className="panel-head">
        <h2 className="occas-page-title occas-page-title--inline">Notifications</h2>
        <button type="button" onClick={markAllRead}>Mark all as read</button>
      </div>
      {!!error && <div className="form-banner error">{error}</div>}
      <table className="table"><thead><tr><th>Channel</th><th>Type</th><th>Message</th><th>Sent At</th><th>Delivery</th></tr></thead><tbody>{(notifications.data || []).map((n) => <tr key={n.id} className={!n.is_read ? 'row-unread' : ''}><td>{n.channel}</td><td>{n.type}</td><td>{n.appointment_id ? `Appointment ${n.appointment_id}` : 'Notification'}</td><td>{n.sent_at}</td><td><StatusBadge status={n.delivery_status} /></td></tr>)}</tbody></table>
    </div>
  );
}
