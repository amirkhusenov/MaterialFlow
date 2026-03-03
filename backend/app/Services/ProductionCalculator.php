<?php

namespace App\Services;

use App\Models\Product;
use App\Models\Production;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ProductionCalculator
{
    public function ensureHasRecipe(Product $product): void
    {
        if ($product->materials->isEmpty()) {
            abort(422, 'У изделия нет рецепта');
        }
    }

    public function calculate(Product $product, float $quantity): Collection
    {
        return $product->materials->map(function ($material) use ($quantity) {

            $needed = $material->pivot->quantity_per_unit * $quantity;

            return [
                'material_id' => $material->id,
                'material_name' => $material->name,
                'unit' => $material->unit,
                'quantity_per_unit' => (float) $material->pivot->quantity_per_unit,
                'needed_quantity' => round($needed, 3),
                'available_quantity' => (float) $material->quantity,
                'is_enough' => $material->quantity >= $needed
            ];
        })->values();
    }

    public function getMissingMaterials(Product $product, float $quantity): Collection
    {
        $missing = [];

        foreach ($product->materials as $material) {

            $needed = $material->pivot->quantity_per_unit * $quantity;

            if ($material->quantity < $needed) {

                $missing[] = [
                    'material_id' => $material->id,
                    'material_name' => $material->name,
                    'unit' => $material->unit,
                    'needed_quantity' => round($needed, 3),
                    'available_quantity' => (float) $material->quantity,
                    'shortage_quantity' => round($needed - $material->quantity, 3)
                ];
            }
        }

        return collect($missing);
    }

    public function produce(Product $product, float $quantity): Production
    {
        return DB::transaction(function () use ($product, $quantity) {

            $this->ensureHasRecipe($product);

            $missing = $this->getMissingMaterials($product, $quantity);

            if ($missing->isNotEmpty()) {

                $list = $missing
                    ->map(fn ($m) =>
                        "{$m['material_name']} (не хватает {$m['shortage_quantity']} {$m['unit']})"
                    )
                    ->implode(', ');

                abort(422, "Недостаточно материалов: {$list}");
            }

            foreach ($product->materials as $material) {

                $needed = $material->pivot->quantity_per_unit * $quantity;

                $material->decrement('quantity', $needed);
            }

            return Production::create([
                'product_id' => $product->id,
                'quantity' => $quantity
            ]);
        });
    }
}
