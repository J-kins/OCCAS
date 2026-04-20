<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('name', 50)->unique();
        });

        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->foreignId('role_id')->constrained('roles');
            $table->string('login_id', 50)->unique();
            $table->string('full_name', 150);
            $table->string('email')->unique();
            $table->string('phone_number', 20)->nullable();
            $table->string('password_hash');
            $table->enum('account_status', ['Active', 'Inactive', 'Locked'])->default('Active');
            $table->timestamps();
        });

        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users');
            $table->string('student_number', 30)->unique();
            $table->dateTime('registration_date');
        });

        Schema::create('student_records', function (Blueprint $table) {
            $table->id();
            $table->string('student_number', 30)->unique();
            $table->string('student_email')->unique();
            $table->string('password_hash');
            $table->string('full_name', 150)->nullable();
            $table->timestamps();
        });

        Schema::create('staff', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users');
            $table->string('staff_id', 30)->unique();
            $table->enum('staff_type', ['Nurse', 'Clinical Officer', 'Administrator']);
            $table->enum('availability_status', ['Available', 'Unavailable', 'On Leave'])->default('Available');
        });

        Schema::create('patients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users');
            $table->foreignId('student_id')->nullable()->unique()->constrained('students');
            $table->string('blood_group', 10)->nullable();
            $table->text('known_allergies')->nullable();
            $table->text('chronic_conditions')->nullable();
            $table->timestamps();
        });

        Schema::create('appointment_slots', function (Blueprint $table) {
            $table->id();
            $table->date('slot_date');
            $table->time('start_time');
            $table->time('end_time');
            $table->boolean('is_available')->default(true);
            $table->enum('nurse_availability', ['Available', 'Unavailable', 'On Leave'])->default('Available');
            $table->unique(['slot_date', 'start_time']);
        });

        Schema::create('appointments', function (Blueprint $table) {
            $table->string('id', 20)->primary();
            $table->foreignId('patient_id')->constrained('patients');
            $table->foreignId('slot_id')->unique()->constrained('appointment_slots');
            $table->text('reason_for_visit');
            $table->enum('status', ['Booked', 'Completed', 'Cancelled', 'No-Show'])->default('Booked');
            $table->dateTime('booking_timestamp');
            $table->dateTime('cancellation_timestamp')->nullable();
        });

        Schema::create('consultations', function (Blueprint $table) {
            $table->id();
            $table->string('appointment_id', 20)->unique();
            $table->foreign('appointment_id')->references('id')->on('appointments');
            $table->foreignId('patient_id')->constrained('patients');
            $table->foreignId('nurse_staff_id')->nullable()->constrained('staff');
            $table->decimal('temperature', 4, 1)->nullable();
            $table->string('blood_pressure', 20)->nullable();
            $table->decimal('weight', 5, 1)->nullable();
            $table->text('clinical_notes')->nullable();
            $table->text('diagnosis')->nullable();
            $table->text('prescription')->nullable();
            $table->boolean('follow_up_required')->default(false);
            $table->date('follow_up_date')->nullable();
            $table->dateTime('consultation_date');
        });

        Schema::create('medications', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->boolean('is_available')->default(true);
            $table->dateTime('last_updated');
        });

        Schema::create('announcements', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->text('body');
            $table->enum('status', ['Published', 'Draft', 'Unpublished'])->default('Published');
            $table->dateTime('published_date')->nullable();
        });

        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->string('appointment_id', 20);
            $table->foreign('appointment_id')->references('id')->on('appointments');
            $table->string('recipient');
            $table->enum('type', ['Confirmation', 'Reminder_24h', 'Reminder_1h', 'Follow-Up']);
            $table->enum('channel', ['Email', 'SMS']);
            $table->dateTime('sent_at');
            $table->enum('delivery_status', ['Sent', 'Delivered', 'Failed'])->default('Sent');
            $table->boolean('is_read')->default(false);
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('patients');
            $table->foreignId('user_id')->constrained('users');
            $table->string('action');
            $table->string('record_accessed')->nullable();
            $table->dateTime('access_time');
        });

        DB::table('roles')->insert([
            ['name' => 'Student'],
            ['name' => 'Nurse'],
            ['name' => 'Clinical Officer'],
            ['name' => 'Administrator'],
        ]);
    }

    public function down(): void
    {
        foreach (['audit_logs', 'notifications', 'announcements', 'medications', 'consultations', 'appointments', 'appointment_slots', 'patients', 'staff', 'student_records', 'students', 'users', 'roles'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
