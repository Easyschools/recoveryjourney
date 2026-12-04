<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GalleryImage extends Model
{
    protected $fillable = ['page', 'path', 'sort_order'];

    protected $appends = ['url'];

    protected $hidden = ['path', 'created_at', 'updated_at'];

    public function getUrlAttribute(): string
    {
        return asset('storage/' . $this->path);
    }
}
