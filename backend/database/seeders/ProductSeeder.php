<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $rows = [
            [
                'name' => 'Стол',
                'quantity' => 0,
                'min_quantity' => 0,
            ],
            [
                'name' => 'Дверь',
                'quantity' => 0,
                'min_quantity' => 0,
            ],
        ];

        foreach ($rows as $row) {
            Product::updateOrCreate(
                ['name' => $row['name']],
                $row,
            );
        }
    }
}
