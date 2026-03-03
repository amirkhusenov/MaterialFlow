<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index()
    {
        return Product::with('materials')
            ->orderBy('name')
            ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required','string','max:255'],
            'materials' => ['required','array'],
            'materials.*.material_id' => ['required','exists:materials,id'],
            'materials.*.quantity_per_unit' => ['required','numeric','min:0.001'],
        ]);

        $product = Product::create([
            'name' => $data['name'],
            'quantity' => 0,
            'min_quantity' => 0,
        ]);

        $sync = [];

        foreach ($data['materials'] as $m) {
            $sync[$m['material_id']] = [
                'quantity_per_unit' => $m['quantity_per_unit']
            ];
        }

        $product->materials()->sync($sync);

        return $product->load('materials');
    }

    public function update(Request $request, Product $product)
    {
        $data = $request->validate([
            'name' => ['required','string','max:255'],
            'materials' => ['required','array'],
            'materials.*.material_id' => ['required','exists:materials,id'],
            'materials.*.quantity_per_unit' => ['required','numeric','min:0.001'],
        ]);

        $product->update([
            'name' => $data['name']
        ]);

        $sync = [];

        foreach ($data['materials'] as $m) {
            $sync[$m['material_id']] = [
                'quantity_per_unit' => $m['quantity_per_unit']
            ];
        }

        $product->materials()->sync($sync);

        return $product->load('materials');
    }

    public function destroy(Product $product)
    {
        $product->materials()->detach();
        $product->delete();

        return response()->noContent();
    }

    public function recipe(Product $product)
    {
        return $product->load('materials');
    }
}
