import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { HomePage, RegisterPage, LoginPage, ForgotPasswordPage, ResetPasswordPage } from './pages/public/PublicPages';
import { StudentDashboard, BookAppointment, MyAppointments, ConsultationNotes, HealthRecord, ClinicInfo, Notifications } from './pages/student/StudentPages';
import { NurseOnboarding, NurseLogin, NurseDashboard, NurseSchedule, TriageEntry, MedicationRegister, UpdateAvailability } from './pages/nurse/NursePages';
import { OfficerDashboard, PatientHealthRecord } from './pages/officer/OfficerPages';
import { AdminDashboard, ManageSlots, ManageUsers, AnnouncementsAdmin, Reports, AuditLogs } from './pages/admin/AdminPages';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path='/' element={<HomePage />} />
        <Route path='/register' element={<RegisterPage />} />
        <Route path='/login' element={<LoginPage />} />
        <Route path='/forgot-password' element={<ForgotPasswordPage />} />
        <Route path='/reset-password/:token' element={<ResetPasswordPage />} />
        <Route path='/student/dashboard' element={<StudentDashboard />} />
        <Route path='/student/book' element={<BookAppointment />} />
        <Route path='/student/appointments' element={<MyAppointments />} />
        <Route path='/student/appointments/:id/notes' element={<ConsultationNotes />} />
        <Route path='/student/health-record' element={<HealthRecord />} />
        <Route path='/student/clinic-info' element={<ClinicInfo />} />
        <Route path='/student/notifications' element={<Notifications />} />
        <Route path='/nurse/dashboard' element={<NurseDashboard />} />
        <Route path='/nurse/onboarding' element={<NurseOnboarding />} />
        <Route path='/nurse/login' element={<NurseLogin />} />
        <Route path='/nurse/schedule' element={<NurseSchedule />} />
        <Route path='/nurse/triage/:appointmentId' element={<TriageEntry />} />
        <Route path='/nurse/medications' element={<MedicationRegister />} />
        <Route path='/nurse/availability' element={<UpdateAvailability />} />
        <Route path='/nurses/dashboard' element={<Navigate to='/nurse/dashboard' />} />
        <Route path='/nurses/onboarding' element={<Navigate to='/nurse/onboarding' />} />
        <Route path='/nurses/login' element={<Navigate to='/nurse/login' />} />
        <Route path='/nurses/schedule' element={<Navigate to='/nurse/schedule' />} />
        <Route path='/nurses/triage/:appointmentId' element={<TriageEntry />} />
        <Route path='/nurses/medications' element={<Navigate to='/nurse/medications' />} />
        <Route path='/nurses/availability' element={<Navigate to='/nurse/availability' />} />
        <Route path='/officer/dashboard' element={<OfficerDashboard />} />
        <Route path='/officer/patients/:studentId' element={<PatientHealthRecord />} />
        <Route path='/admin/dashboard' element={<AdminDashboard />} />
        <Route path='/admin/slots' element={<ManageSlots />} />
        <Route path='/admin/users' element={<ManageUsers />} />
        <Route path='/admin/announcements' element={<AnnouncementsAdmin />} />
        <Route path='/admin/reports' element={<Reports />} />
        <Route path='/admin/audit' element={<AuditLogs />} />
        <Route path='*' element={<Navigate to='/' />} />
      </Routes>
    </Layout>
  );
}
