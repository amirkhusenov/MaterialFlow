<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UnitSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // Deprecated seeder. Units are stored directly as a string in materials.unit.
    }
}
