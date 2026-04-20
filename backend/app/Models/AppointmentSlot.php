<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

class AppointmentSlot extends Model
{
    use HasFactory;

    protected $fillable = ['slot_date', 'start_time', 'end_time', 'is_available', 'nurse_availability'];

    protected $casts = ['slot_date' => 'date', 'is_available' => 'boolean'];

    public $timestamps = false;

    public function appointment(): HasOne
    {
        return $this->hasOne(Appointment::class, 'slot_id');
    }
}
