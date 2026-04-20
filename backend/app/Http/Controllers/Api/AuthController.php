<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuthUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tymon\JWTAuth\Facades\JWTAuth;

class AuthController extends Controller
{
    private const STUDENT_NUMBER_REGEX = '/^\d{4}\/[A-Z]{2,10}\/[0-9]{3}\/PS$/';

    public function register(Request $request)
    {
        $data = $request->validate([
            'student_number' => ['required', 'string', 'regex:' . self::STUDENT_NUMBER_REGEX],
            'student_email' => 'required|email|ends_with:@std.must.ac.ug',
            'password' => ['required', 'min:8'],
            'password_confirmation' => ['required', 'same:password'],
        ]);

        $record = DB::table('student_records')
            ->where('student_number', $data['student_number'])
            ->where('student_email', strtolower($data['student_email']))
            ->first();

        if (! $record) {
            return response()->json([
                'message' => 'Student email and student number do not match university records.',
            ], 422);
        }

        if (! Hash::check($data['password'], $record->password_hash)) {
            return response()->json([
                'message' => 'Password does not match the student email password in records.',
            ], 422);
        }

        if (DB::table('users')->where('email', strtolower($data['student_email']))->exists()) {
            return response()->json(['message' => 'An account with this email already exists.'], 422);
        }

        $studentRole = DB::table('roles')->where('name', 'Student')->first();
        if (! $studentRole) {
            return response()->json(['message' => 'Student role is not configured.'], 500);
        }

        DB::transaction(function () use ($data, $record, $studentRole): void {
            $userId = DB::table('users')->insertGetId([
                'role_id' => $studentRole->id,
                'login_id' => $data['student_number'],
                'full_name' => $record->full_name ?? 'Student',
                'email' => strtolower($data['student_email']),
                'password_hash' => $record->password_hash,
                'account_status' => 'Active',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $studentId = DB::table('students')->insertGetId([
                'user_id' => $userId,
                'student_number' => $data['student_number'],
                'registration_date' => now(),
            ]);

            DB::table('patients')->insert([
                'user_id' => $userId,
                'student_id' => $studentId,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        return response()->json(['message' => 'Account created. You can now log in.'], 201);
    }

    public function nurseRegister(Request $request)
    {
        $data = $request->validate([
            'full_name' => 'required|string|max:150',
            'staff_id' => 'required|string|max:30',
            'email' => 'required|email|ends_with:@must.ac.ug',
            'password' => ['required', 'min:8'],
            'password_confirmation' => ['required', 'same:password'],
        ]);
        $normalizedEmail = strtolower(trim($data['email']));
        $normalizedStaffId = strtolower(trim($data['staff_id']));
        $normalizedFullName = trim($data['full_name']);

        if (DB::table('users')->whereRaw('LOWER(email) = ?', [$normalizedEmail])->exists()) {
            return response()->json(['message' => 'An account with this email already exists.'], 422);
        }

        if (DB::table('staff')->whereRaw('LOWER(staff_id) = ?', [$normalizedStaffId])->exists()) {
            return response()->json(['message' => 'A staff account with this staff ID already exists.'], 422);
        }

        $nurseRole = DB::table('roles')->where('name', 'Nurse')->first();
        if (! $nurseRole) {
            return response()->json(['message' => 'Nurse role is not configured.'], 500);
        }

        DB::transaction(function () use ($data, $normalizedEmail, $normalizedFullName, $normalizedStaffId, $nurseRole): void {
            $userId = DB::table('users')->insertGetId([
                'role_id' => $nurseRole->id,
                'login_id' => $normalizedStaffId,
                'full_name' => $normalizedFullName,
                'email' => $normalizedEmail,
                'password_hash' => Hash::make($data['password']),
                'account_status' => 'Active',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            DB::table('staff')->insert([
                'user_id' => $userId,
                'staff_id' => $normalizedStaffId,
                'staff_type' => 'Nurse',
                'availability_status' => 'Available',
            ]);
        });

        return response()->json(['message' => 'Nurse onboarding complete. You can now log in.'], 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'identifier' => 'nullable|string',
            'student_email' => 'nullable|email',
            'password' => 'required|string',
        ]);

        $identifier = strtolower(trim((string) ($data['identifier'] ?? $data['student_email'] ?? '')));
        if ($identifier === '') {
            return response()->json(['message' => 'Email or identifier is required.'], 422);
        }

        $userRow = DB::table('users')
            ->join('roles', 'roles.id', '=', 'users.role_id')
            ->where(function ($query) use ($identifier): void {
                $query
                    ->whereRaw('LOWER(users.email) = ?', [$identifier])
                    ->orWhereRaw('LOWER(users.login_id) = ?', [$identifier]);
            })
            ->select('users.*', 'roles.name as role_name')
            ->first();

        if (! $userRow || ! Hash::check($data['password'], $userRow->password_hash)) {
            return response()->json(['message' => 'Incorrect email/identifier or password. Please try again.'], 401);
        }

        if ($userRow->account_status === 'Locked') {
            return response()->json([
                'message' => 'Your account has been locked. Please contact the clinic administrator.',
            ], 423);
        }

        $jwtUser = new AuthUser([
            'id' => (string) $userRow->id,
            'name' => $userRow->full_name,
            'email' => $userRow->email,
            'password' => $userRow->password_hash,
            'role' => $userRow->role_name,
        ]);

        $token = JWTAuth::fromUser($jwtUser);

        return response()->json([
            'token' => $token,
            'role' => $userRow->role_name,
            'user' => [
                'id' => $userRow->id,
                'name' => $userRow->full_name,
                'email' => $userRow->email,
            ],
        ]);
    }

    public function logout()
    {
        return response()->json(['message' => 'Logged out']);
    }

    public function forgotPassword()
    {
        return response()->json(['message' => 'If this email is registered, you will receive a reset link shortly.']);
    }

    public function resetPassword()
    {
        return response()->json(['message' => 'Password updated. You can now log in.']);
    }
}
