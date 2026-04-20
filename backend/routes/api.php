<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AnnouncementController;
use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ConsultationController;
use App\Http\Controllers\Api\HealthRecordController;
use App\Http\Controllers\Api\MedicationController;
use App\Http\Controllers\Api\NurseController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\ScheduleController;
use App\Http\Controllers\Api\SlotController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/nurse-register', [AuthController::class, 'nurseRegister']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);
Route::get('/announcements', [AnnouncementController::class, 'index']);
Route::get('/slots/available', [SlotController::class, 'available']);

Route::middleware('auth.jwt')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/medications', [MedicationController::class, 'index']);

    Route::middleware('role:Student')->group(function () {
        Route::post('/appointments', [AppointmentController::class, 'store']);
        Route::get('/appointments', [AppointmentController::class, 'index']);
        Route::delete('/appointments/{id}', [AppointmentController::class, 'destroy']);
        Route::get('/health-record/{studentId}', [HealthRecordController::class, 'show']);
        Route::get('/student/notifications', [NotificationController::class, 'index']);
        Route::post('/student/notifications/mark-all-read', [NotificationController::class, 'markAllRead']);
    });

    Route::middleware('role:Nurse')->group(function () {
        Route::get('/schedule', [ScheduleController::class, 'index']);
        Route::post('/consultations', [ConsultationController::class, 'storeTriage']);
        Route::put('/nurse/availability', [NurseController::class, 'updateAvailability']);
        Route::put('/medications/{id}', [MedicationController::class, 'update']);
        Route::post('/medications', [MedicationController::class, 'store']);
    });

    Route::middleware('role:Clinical Officer')->group(function () {
        Route::put('/consultations/{id}', [ConsultationController::class, 'update']);
        Route::get('/health-record/{studentId}', [HealthRecordController::class, 'show']);
    });

    Route::middleware('role:Administrator')->group(function () {
        Route::get('/audit-logs', [AuditLogController::class, 'index']);
        Route::get('/reports/{type}', [ReportController::class, 'show']);
        Route::post('/announcements', [AnnouncementController::class, 'store']);
        Route::post('/admin/slots', [AdminController::class, 'storeSlots']);
        Route::delete('/admin/slots/{id}', [AdminController::class, 'destroySlot']);
        Route::get('/admin/users', [AdminController::class, 'users']);
        Route::put('/admin/users/{id}/status', [AdminController::class, 'updateUserStatus']);
    });
});
