<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Medication extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = ['name', 'is_available', 'last_updated'];

    protected $casts = ['is_available' => 'boolean', 'last_updated' => 'datetime'];
}
