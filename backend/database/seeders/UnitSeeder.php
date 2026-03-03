<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

use App\Models\Unit;

class UnitSeeder extends Seeder
{
    public function run(): void
    {
        Unit::insert([
            ['name' => 'Килограмм', 'short_name' => 'кг'],
            ['name' => 'Штука', 'short_name' => 'шт'],
        ]);
    }
}
