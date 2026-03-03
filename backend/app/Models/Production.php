<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Production extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'product_id',
        'quantity',
        'created_at'
    ];

    protected $casts = [
        'quantity' => 'float',
        'created_at' => 'datetime'
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function materials(): BelongsToMany
    {
        return $this->belongsToMany(
            Material::class,
            'production_material',
            'production_id',
            'material_id'
        )->withPivot('quantity_used');
    }
}
