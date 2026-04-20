<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnnouncementController extends Controller
{
    public function index()
    {
        return response()->json(
            DB::table('announcements')
                ->where('status', 'Published')
                ->orderByDesc('published_date')
                ->limit(10)
                ->get()
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'body' => 'required|string',
            'status' => 'nullable|in:Published,Draft,Unpublished',
        ]);

        DB::table('announcements')->insert([
            'title' => $data['title'],
            'body' => $data['body'],
            'status' => $data['status'] ?? 'Published',
            'published_date' => now(),
        ]);

        return response()->json(['message' => 'Announcement saved successfully.']);
    }
}
