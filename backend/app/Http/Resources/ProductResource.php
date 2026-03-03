<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'quantity' => (float) $this->quantity,
            'min_quantity' => (float) $this->min_quantity,

            'materials' => $this->whenLoaded('materials', function () {
                return $this->materials->map(function ($material) {
                    return [
                        'id' => $material->id,
                        'name' => $material->name,
                        'unit' => $material->unit,
                        'quantity_per_unit' => $material->pivot->quantity_per_unit ?? null
                    ];
                });
            }),
        ];
    }
}
