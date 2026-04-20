<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SlotController extends Controller
{
    public function available(Request $request)
    {
        $from = $request->query('from', now()->toDateString());
        $to = $request->query('to', now()->addDays(14)->toDateString());

        $slots = DB::table('appointment_slots')
            ->whereBetween('slot_date', [$from, $to])
            ->orderBy('slot_date')
            ->orderBy('start_time')
            ->get();

        return response()->json($slots);
    }
}
