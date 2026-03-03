<?php

namespace App\Services;

use App\Models\Product;
use App\Models\Production;
use Illuminate\Support\Facades\DB;
use Exception;

class ProductionService
{
    public function calculate(int $productId, float $quantity)
    {
        $product = Product::with('materials')->findOrFail($productId);

        if ($product->materials->isEmpty()) {
            throw new Exception('У изделия нет рецепта');
        }

        $result = [];

        foreach ($product->materials as $material) {

            $required = $material->pivot->quantity_per_unit * $quantity;

            $result[] = [
                'material_id' => $material->id,
                'material' => $material->name,
                'required' => $required,
                'available' => $material->quantity,
                'enough' => $material->quantity >= $required
            ];
        }

        return $result;
    }

    public function produce(int $productId, float $quantity): array
    {
        return DB::transaction(function () use ($productId, $quantity) {

            $product = Product::with('materials')
                ->lockForUpdate()
                ->findOrFail($productId);

            if ($product->materials->isEmpty()) {
                throw new Exception('У изделия нет рецепта');
            }

            $materialsUsed = [];
            $notifications = [];

            foreach ($product->materials as $material) {

                $required = $material->pivot->quantity_per_unit * $quantity;

                if ($material->quantity < $required) {
                    throw new Exception("Недостаточно материала: {$material->name}");
                }

                $material->decrement('quantity', $required);
                $material->refresh();

                if ($material->quantity == 0) {

                    $notifications[] = [
                        'type' => 'critical',
                        'message' => "Материал {$material->name} закончился"
                    ];

                } elseif ($material->quantity <= $material->min_quantity) {

                    $notifications[] = [
                        'type' => 'warning',
                        'message' => "Материал {$material->name} достиг минимального уровня"
                    ];
                }

                $materialsUsed[] = [
                    'material_id' => $material->id,
                    'quantity_used' => $required,
                ];
            }

            $product->increment('quantity', $quantity);

            $production = Production::create([
                'product_id' => $product->id,
                'quantity' => $quantity,
                'created_at' => now() // UTC
            ]);

            foreach ($materialsUsed as $item) {

                $production->materials()->attach(
                    $item['material_id'],
                    ['quantity_used' => $item['quantity_used']]
                );
            }

            $notifications[] = [
                'type' => 'success',
                'message' => 'Производство выполнено успешно'
            ];

            return [
                'production' => $production->load(['product', 'materials']),
                'notifications' => $notifications
            ];
        });
    }
}
