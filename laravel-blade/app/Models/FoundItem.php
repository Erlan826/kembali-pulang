<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class FoundItem extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'title',
        'category',
        'category_label',
        'location',
        'storage_location',
        'found_at',
        'finder_user_id',
        'finder_name',
        'finder_role',
        'image_url',
        'public_desc',
        'secret_clue_summary',
        'secret_clue_registered',
        'status',
        'status_label',
        'verification_note',
    ];

    protected $casts = [
        'found_at' => 'datetime',
    ];

    public function claims(): HasMany
    {
        return $this->hasMany(Claim::class, 'item_id', 'id');
    }

    public function approvedClaim(): HasOne
    {
        return $this->hasOne(Claim::class, 'item_id', 'id')->where('status', 'disetujui');
    }

    public function handover(): HasOne
    {
        return $this->hasOne(HandoverRecord::class, 'item_id', 'id');
    }
}
