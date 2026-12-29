<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HandoverRecord extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'bap_number',
        'item_id',
        'claim_id',
        'officer_user_id',
        'officer_name',
        'recipient_name',
        'recipient_nim',
        'recipient_major',
        'recipient_email',
        'check_identity',
        'check_secret_clue',
        'check_condition',
        'student_signature_url',
        'officer_signature_url',
        'handed_over_at',
    ];

    protected $casts = [
        'check_identity' => 'boolean',
        'check_secret_clue' => 'boolean',
        'check_condition' => 'boolean',
        'handed_over_at' => 'datetime',
    ];

    public function item(): BelongsTo
    {
        return $this->belongsTo(FoundItem::class, 'item_id', 'id');
    }
}
