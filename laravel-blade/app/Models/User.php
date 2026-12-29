<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'sso_id',
        'nim_or_nip',
        'phone',
        'program',
        'faculty',
        'role',
        'status_label',
        'integrity_score',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function isStaff(): bool
    {
        return in_array($this->role, ['koordinator', 'admin'], true);
    }

    public function initials(): string
    {
        $parts = array_values(array_filter(preg_split('/\s+/', trim($this->name)) ?: []));
        if (count($parts) === 0) return 'KP';
        if (count($parts) === 1) return strtoupper(substr($parts[0], 0, 2));
        return strtoupper(substr($parts[0], 0, 1) . substr($parts[1], 0, 1));
    }
}
