<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'name',
        'quantity',
        'min_quantity',
    ];

    protected $casts = [
        'quantity' => 'float',
        'min_quantity' => 'float',
    ];

    public function materials(): BelongsToMany
    {
        return $this->belongsToMany(Material::class,'product_materials')
            ->withPivot('quantity_per_unit')
            ->withTimestamps();
    }

    public function productions(): HasMany
    {
        return $this->hasMany(Production::class);
    }
}
