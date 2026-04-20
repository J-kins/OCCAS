<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ScheduleController extends Controller
{
    public function index(Request $request)
    {
        $date = $request->query('date', now()->toDateString());

        $rows = DB::table('appointments')
            ->join('appointment_slots', 'appointments.slot_id', '=', 'appointment_slots.id')
            ->join('patients', 'appointments.patient_id', '=', 'patients.id')
            ->join('users', 'patients.user_id', '=', 'users.id')
            ->leftJoin('students', 'patients.student_id', '=', 'students.id')
            ->leftJoin('consultations', 'consultations.appointment_id', '=', 'appointments.id')
            ->where('appointment_slots.slot_date', $date)
            ->select(
                'appointments.id as appointment_id',
                'appointments.reason_for_visit',
                'appointments.status',
                'appointment_slots.slot_date',
                'appointment_slots.start_time',
                'appointment_slots.end_time',
                'users.full_name as student_name',
                'students.student_number',
                DB::raw('CASE WHEN consultations.id IS NULL THEN 0 ELSE 1 END as has_triage')
            )
            ->orderBy('appointment_slots.start_time')
            ->get();

        return response()->json($rows);
    }
}
