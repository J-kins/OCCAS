<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ConsultationController extends Controller
{
    public function storeTriage(Request $request)
    {
        $data = $request->validate([
            'appointment_id' => 'required|string',
            'temperature' => 'required|numeric',
            'blood_pressure' => 'required|string|max:20',
            'weight' => 'required|numeric',
        ]);

        $appointment = DB::table('appointments')->where('id', $data['appointment_id'])->first();
        if (! $appointment) {
            return response()->json(['message' => 'Appointment not found.'], 404);
        }

        $user = $request->attributes->get('auth_user');
        $nurse = DB::table('staff')
            ->join('users', 'users.id', '=', 'staff.user_id')
            ->where('users.email', $user->email)
            ->select('staff.id')
            ->first();

        DB::table('consultations')->updateOrInsert(
            ['appointment_id' => $data['appointment_id']],
            [
                'patient_id' => $appointment->patient_id,
                'nurse_staff_id' => $nurse?->id,
                'temperature' => $data['temperature'],
                'blood_pressure' => $data['blood_pressure'],
                'weight' => $data['weight'],
                'consultation_date' => now(),
            ]
        );

        DB::table('appointments')
            ->where('id', $data['appointment_id'])
            ->update(['status' => 'Booked']);

        return response()->json(['message' => 'Triage data saved successfully.']);
    }

    public function update(Request $request, string $id)
    {
        $data = $request->validate([
            'clinical_notes' => 'required|string',
            'diagnosis' => 'required|string',
            'prescription' => 'required|string',
            'follow_up_required' => 'required|boolean',
            'follow_up_date' => 'nullable|date',
        ]);

        DB::table('consultations')->where('id', $id)->update([
            'clinical_notes' => $data['clinical_notes'],
            'diagnosis' => $data['diagnosis'],
            'prescription' => $data['prescription'],
            'follow_up_required' => $data['follow_up_required'],
            'follow_up_date' => $data['follow_up_date'] ?? null,
            'consultation_date' => now(),
        ]);

        return response()->json(['message' => 'Consultation saved.']);
    }
}
