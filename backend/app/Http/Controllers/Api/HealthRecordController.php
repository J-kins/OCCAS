<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class HealthRecordController extends Controller
{
    public function show(Request $request, string $studentId)
    {
        $user = $request->attributes->get('auth_user');

        $patientQuery = DB::table('patients')
            ->join('users', 'users.id', '=', 'patients.user_id')
            ->leftJoin('students', 'students.id', '=', 'patients.student_id')
            ->where('patients.user_id', $user->id)
            ->select('patients.*', 'users.full_name', 'users.email', 'students.student_number');

        if ($studentId !== 'me') {
            $patientQuery->where('students.student_number', $studentId);
        }

        $patient = $patientQuery->first();

        if (! $patient) {
            return response()->json(['message' => 'Health record not found.'], 404);
        }

        DB::table('audit_logs')->insert([
            'patient_id' => $patient->id,
            'user_id' => $user->id,
            'action' => 'STUDENT_VIEW',
            'record_accessed' => 'PATIENT-' . $patient->id,
            'access_time' => now(),
        ]);

        $consultations = DB::table('consultations')
            ->join('appointments', 'appointments.id', '=', 'consultations.appointment_id')
            ->join('appointment_slots', 'appointment_slots.id', '=', 'appointments.slot_id')
            ->where('consultations.patient_id', $patient->id)
            ->select(
                'consultations.*',
                'appointments.id as appointment_ref',
                'appointment_slots.slot_date',
                'appointment_slots.start_time',
                'appointment_slots.end_time'
            )
            ->orderByDesc('consultations.consultation_date')
            ->get();

        return response()->json([
            'profile' => [
                'patient_id' => $patient->id,
                'student_number' => $patient->student_number,
                'full_name' => $patient->full_name,
                'email' => $patient->email,
                'blood_group' => $patient->blood_group,
                'known_allergies' => $patient->known_allergies,
                'chronic_conditions' => $patient->chronic_conditions,
                'created_at' => $patient->created_at,
                'updated_at' => $patient->updated_at,
            ],
            'consultations' => $consultations,
        ]);
    }
}
