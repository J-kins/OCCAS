<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class AuthUser extends Authenticatable implements JWTSubject
{
    protected $fillable = ['id', 'name', 'email', 'password', 'role'];
    protected $hidden = ['password'];

    public function getJWTIdentifier(): mixed
    {
        return $this->id;
    }

    public function getJWTCustomClaims(): array
    {
        return ['role' => $this->role, 'name' => $this->name, 'email' => $this->email];
    }

    public function getAuthPassword(): string
    {
        return $this->password;
    }
}
