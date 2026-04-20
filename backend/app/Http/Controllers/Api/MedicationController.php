<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MedicationController extends Controller
{
    public function index()
    {
        return response()->json(DB::table('medications')->orderBy('name')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate(['name' => 'required|string|max:150']);

        DB::table('medications')->insert([
            'name' => $data['name'],
            'is_available' => true,
            'last_updated' => now(),
        ]);

        return response()->json(['message' => 'Medication added successfully.'], 201);
    }

    public function update(Request $request, int $id)
    {
        $data = $request->validate(['is_available' => 'required|boolean']);

        DB::table('medications')
            ->where('id', $id)
            ->update([
                'is_available' => $data['is_available'],
                'last_updated' => now(),
            ]);

        return response()->json(['message' => 'Medication updated successfully.']);
    }
}
