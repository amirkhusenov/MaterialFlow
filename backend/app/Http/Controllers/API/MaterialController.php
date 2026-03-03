<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Material;
use Illuminate\Http\Request;

class MaterialController extends Controller
{
    public function index()
    {
        return Material::orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required','string','max:255'],
            'unit' => ['required','string','max:50'],
            'quantity' => ['required','numeric','min:0'],
            'min_quantity' => ['required','numeric','min:0'],
        ]);

        return Material::create($data);
    }

    public function update(Request $request, Material $material)
    {
        $data = $request->validate([
            'name' => ['required','string','max:255'],
            'unit' => ['required','string','max:50'],
            'quantity' => ['required','numeric','min:0'],
            'min_quantity' => ['required','numeric','min:0'],
        ]);

        $material->update($data);

        return $material;
    }

    public function destroy(Material $material)
    {
        $material->delete();

        return response()->noContent();
    }
}
