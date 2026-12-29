<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LostReport extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'reporter_user_id',
        'title',
        'category',
        'location',
        'location_label',
        'lost_at',
        'public_desc',
        'secret_clue',
        'contact_wa',
        'contact_email',
        'image_url',
        'status',
        'status_label',
        'storage_or_note',
        'handler_note',
        'matched_item_id',
    ];

    protected $casts = [
        'lost_at' => 'datetime',
    ];
}
