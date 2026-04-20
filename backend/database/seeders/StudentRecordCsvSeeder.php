<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class StudentRecordCsvSeeder extends Seeder
{
    public function run(): void
    {
        $csvPath = database_path('seeders/data/student_records.csv');

        if (! file_exists($csvPath)) {
            $this->command?->warn("CSV not found: {$csvPath}");
            return;
        }

        $handle = fopen($csvPath, 'r');
        if (! $handle) {
            $this->command?->error("Unable to open CSV: {$csvPath}");
            return;
        }

        $header = fgetcsv($handle);
        if (! $header) {
            fclose($handle);
            $this->command?->warn('student_records.csv is empty.');
            return;
        }

        $header = array_map('trim', $header);
        $seeded = 0;

        while (($row = fgetcsv($handle)) !== false) {
            if (count($row) !== count($header)) {
                continue;
            }

            $data = array_combine($header, $row);
            if (! $data) {
                continue;
            }

            $studentNumber = trim((string) ($data['student_number'] ?? ''));
            $studentEmail = strtolower(trim((string) ($data['student_email'] ?? '')));
            $plainPassword = (string) ($data['plain_password'] ?? '');
            $fullName = trim((string) ($data['full_name'] ?? ''));

            if ($studentNumber === '' || $studentEmail === '' || $plainPassword === '') {
                continue;
            }

            DB::table('student_records')->updateOrInsert(
                ['student_number' => $studentNumber],
                [
                    'student_email' => $studentEmail,
                    'password_hash' => Hash::make($plainPassword),
                    'full_name' => $fullName !== '' ? $fullName : null,
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );

            $seeded++;
        }

        fclose($handle);

        $this->command?->info("Seeded {$seeded} student record(s) from CSV.");
    }
}
