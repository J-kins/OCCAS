<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class NurseController extends Controller
{
    public function updateAvailability(Request $request)
    {
        $data = $request->validate([
            'status' => 'required|in:Available,Unavailable,On Leave',
        ]);

        DB::table('appointment_slots')
            ->where('slot_date', '>=', now()->toDateString())
            ->update(['nurse_availability' => $data['status']]);

        $user = $request->attributes->get('auth_user');
        DB::table('staff')
            ->join('users', 'users.id', '=', 'staff.user_id')
            ->where('users.email', $user->email)
            ->update(['availability_status' => $data['status']]);

        return response()->json(['message' => 'Availability updated. Existing bookings were not cancelled.']);
    }
}
