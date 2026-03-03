<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Material extends Model
{
    protected $fillable = [
        'name',
        'unit',
        'quantity',
        'min_quantity'
    ];

    protected $casts = [
        'quantity' => 'float',
        'min_quantity' => 'float'
    ];

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class,'product_materials')
            ->withPivot('quantity_per_unit');
    }

    public function isLow(): bool
    {
        return $this->quantity <= $this->min_quantity;
    }
}
