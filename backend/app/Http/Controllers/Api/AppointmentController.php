<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AppointmentController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->attributes->get('auth_user');

        $patient = DB::table('patients')->where('user_id', $user->id)->first();
        if (! $patient) {
            return response()->json(['upcoming' => [], 'past' => [], 'cancelled' => []]);
        }

        $rows = DB::table('appointments')
            ->join('appointment_slots', 'appointments.slot_id', '=', 'appointment_slots.id')
            ->leftJoin('consultations', 'consultations.appointment_id', '=', 'appointments.id')
            ->where('appointments.patient_id', $patient->id)
            ->select(
                'appointments.id',
                'appointments.reason_for_visit',
                'appointments.status',
                'appointments.booking_timestamp',
                'appointments.cancellation_timestamp',
                'appointment_slots.slot_date',
                'appointment_slots.start_time',
                'appointment_slots.end_time',
                'consultations.id as consultation_id'
            )
            ->orderByDesc('appointment_slots.slot_date')
            ->orderByDesc('appointment_slots.start_time')
            ->get();

        $now = now();
        $upcoming = [];
        $past = [];
        $cancelled = [];

        foreach ($rows as $row) {
            $slotDateTime = \Carbon\Carbon::parse($row->slot_date . ' ' . $row->start_time);

            if ($row->status === 'Cancelled') {
                $cancelled[] = $row;
                continue;
            }

            if ($slotDateTime->isFuture() || $row->status === 'Booked') {
                $upcoming[] = $row;
            } else {
                $past[] = $row;
            }
        }

        return response()->json([
            'upcoming' => $upcoming,
            'past' => $past,
            'cancelled' => $cancelled,
            'now' => $now->toDateTimeString(),
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->attributes->get('auth_user');

        $data = $request->validate([
            'slot_id' => 'required|integer',
            'reason_for_visit' => 'required|string|min:10|max:300',
        ]);

        $patient = DB::table('patients')->where('user_id', $user->id)->first();
        if (! $patient) {
            return response()->json(['message' => 'Student profile was not found.'], 404);
        }

        $slot = DB::table('appointment_slots')->where('id', $data['slot_id'])->first();

        if (! $slot || ! $slot->is_available || $slot->nurse_availability !== 'Available') {
            return response()->json([
                'message' => 'Sorry, this slot was just taken by another student. Please go back and select a different time.',
            ], 409);
        }

        $futureCount = DB::table('appointments')
            ->join('appointment_slots', 'appointments.slot_id', '=', 'appointment_slots.id')
            ->where('appointments.patient_id', $patient->id)
            ->where('appointments.status', 'Booked')
            ->where('appointment_slots.slot_date', '>=', now()->toDateString())
            ->count();

        if ($futureCount >= 2) {
            return response()->json([
                'message' => 'You already have 2 upcoming appointments. Please attend or cancel an existing appointment before booking a new one.',
            ], 422);
        }

        $appointmentId = 'BK-' . strtoupper(Str::random(8));

        DB::transaction(function () use ($appointmentId, $patient, $data, $user): void {
            DB::table('appointment_slots')->where('id', $data['slot_id'])->update(['is_available' => false]);

            DB::table('appointments')->insert([
                'id' => $appointmentId,
                'patient_id' => $patient->id,
                'slot_id' => $data['slot_id'],
                'reason_for_visit' => $data['reason_for_visit'],
                'status' => 'Booked',
                'booking_timestamp' => now(),
            ]);

            DB::table('notifications')->insert([
                'appointment_id' => $appointmentId,
                'recipient' => $user->email,
                'type' => 'Confirmation',
                'channel' => 'Email',
                'sent_at' => now(),
                'delivery_status' => 'Sent',
                'is_read' => false,
            ]);
        });

        return response()->json([
            'booking_reference' => $appointmentId,
            'message' => 'A confirmation has been sent to your email and phone number.',
        ], 201);
    }

    public function destroy(Request $request, string $id)
    {
        $user = $request->attributes->get('auth_user');
        $patient = DB::table('patients')->where('user_id', $user->id)->first();

        if (! $patient) {
            return response()->json(['message' => 'Student profile was not found.'], 404);
        }

        $appointment = DB::table('appointments')
            ->join('appointment_slots', 'appointments.slot_id', '=', 'appointment_slots.id')
            ->where('appointments.id', $id)
            ->where('appointments.patient_id', $patient->id)
            ->select('appointments.*', 'appointment_slots.slot_date', 'appointment_slots.start_time')
            ->first();

        if (! $appointment) {
            return response()->json(['message' => 'Appointment not found.'], 404);
        }

        $slotDateTime = \Carbon\Carbon::parse($appointment->slot_date . ' ' . $appointment->start_time);
        if ($slotDateTime->diffInHours(now(), false) > -2) {
            return response()->json(['message' => 'Appointment can only be cancelled at least 2 hours before time.'], 422);
        }

        DB::transaction(function () use ($appointment): void {
            DB::table('appointments')->where('id', $appointment->id)->update([
                'status' => 'Cancelled',
                'cancellation_timestamp' => now(),
            ]);

            DB::table('appointment_slots')->where('id', $appointment->slot_id)->update([
                'is_available' => true,
            ]);
        });

        return response()->json(['message' => 'Appointment cancelled successfully.']);
    }
}
