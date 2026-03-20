<?php

namespace Database\Seeders;

use App\Models\Material;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class MaterialSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $rows = [
            [
                'name' => 'Металл',
                'unit' => 'кг',
                'quantity' => 100,
                'min_quantity' => 20,
            ],
            [
                'name' => 'Дерево',
                'unit' => 'кг',
                'quantity' => 200,
                'min_quantity' => 30,
            ],
            [
                'name' => 'Цемент',
                'unit' => 'кг',
                'quantity' => 150,
                'min_quantity' => 25,
            ],
        ];

        foreach ($rows as $row) {
            Material::updateOrCreate(
                ['name' => $row['name']],
                $row,
            );
        }
    }
}
