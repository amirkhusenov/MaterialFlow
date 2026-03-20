<?php

namespace Database\Seeders;

use App\Models\Material;
use App\Models\Product;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class RecipeSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $table = Product::where('name', 'Стол')->first();
        $door = Product::where('name', 'Дверь')->first();

        $cement = Material::where('name', 'Цемент')->first();
        $metal = Material::where('name', 'Металл')->first();

        if ($table && $cement) {
            $table->materials()->syncWithoutDetaching([
                $cement->id => [
                    'quantity_per_unit' => 6,
                ],
            ]);
        }

        if ($door && $metal) {
            $door->materials()->syncWithoutDetaching([
                $metal->id => [
                    'quantity_per_unit' => 8,
                ],
            ]);
        }
    }
}
