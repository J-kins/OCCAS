<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->attributes->get('auth_user');

        $items = DB::table('notifications')
            ->where('recipient', $user->email)
            ->orderByDesc('sent_at')
            ->paginate(15);

        return response()->json($items);
    }

    public function markAllRead(Request $request)
    {
        $user = $request->attributes->get('auth_user');

        DB::table('notifications')
            ->where('recipient', $user->email)
            ->update(['is_read' => true]);

        return response()->json(['message' => 'All notifications marked as read.']);
    }
}
