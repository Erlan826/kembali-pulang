<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Claim extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'item_id',
        'claimant_user_id',
        'claimant_name',
        'claimant_nim',
        'claimant_phone',
        'claimant_email',
        'claimant_major',
        'secret_answer',
        'pickup_method',
        'match_score',
        'auditor_notes',
        'pickup_code',
        'status',
    ];

    public function item(): BelongsTo
    {
        return $this->belongsTo(FoundItem::class, 'item_id', 'id');
    }
}
