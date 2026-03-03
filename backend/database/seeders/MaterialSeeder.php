<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

use App\Models\Material;

class MaterialSeeder extends Seeder
{
    public function run(): void
    {
        $kg = Unit::where('short_name', 'кг')->first();

        Material::insert([
            [
                'name' => 'Металл',
                'unit_id' => $kg->id,
                'quantity' => 100,
            ],
            [
                'name' => 'Дерево',
                'unit_id' => $kg->id,
                'quantity' => 200,
            ],
            [
                'name' => 'Цемент',
                'unit_id' => $kg->id,
                'quantity' => 150,
            ],
        ]);
    }
}
