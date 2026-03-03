<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductionHistoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,

            'product' => optional($this->product)->name ?? '[удалён]',

            'quantity' => (float) $this->quantity,

            'created_at' => $this->created_at?->toISOString(),

            'materials' => $this->materials->map(function ($material) {
                return [
                    'material' => $material->name,
                    'used_quantity' => (float) $material->pivot->quantity_used,
                    'unit' => $material->unit,
                ];
            })->values(),
        ];
    }
}
