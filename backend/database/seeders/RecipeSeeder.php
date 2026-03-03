<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

use App\Models\Product;
use App\Models\Material;

class RecipeSeeder extends Seeder
{
    public function run(): void
    {
        $table = Product::where('name', 'Стол')->first();
        $door  = Product::where('name', 'Дверь')->first();

        $cement = Material::where('name', 'Цемент')->first();
        $metal  = Material::where('name', 'Металл')->first();

        $table->materials()->attach($cement->id, [
            'quantity_per_unit' => 6,
        ]);

        $door->materials()->attach($metal->id, [
            'quantity_per_unit' => 8,
        ]);
    }
}

