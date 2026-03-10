<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Product;
use App\Models\Production;
use App\Services\ProductionService;
use App\Http\Resources\ProductionHistoryResource;

class ProductionController extends Controller
{
    public function __construct(
        private ProductionService $productionService
    ) {}

    /**
     * Расчет материалов
     */
    public function calculate(Request $request)
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'quantity' => ['required', 'numeric', 'min:0.001'],
        ]);

        $product = Product::with('materials')->findOrFail($data['product_id']);

        $materials = [];

        foreach ($product->materials as $material) {

            $perUnit = (float) ($material->pivot->quantity_per_unit ?? 0);
            $needed = $perUnit * $data['quantity'];

            $materials[] = [
                'material_id' => $material->id,
                'material_name' => $material->name,
                'unit' => $material->unit,
                'needed_quantity' => round($needed, 3),
                'available_quantity' => (float) $material->quantity,
                'is_enough' => $material->quantity >= $needed,
            ];
        }

        $canProduce = collect($materials)->every(fn ($m) => $m['is_enough']);

        return response()->json([
            'data' => [
                'materials' => $materials,
                'can_produce' => $canProduce
            ]
        ]);
    }

    /**
     * Производство
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'quantity' => ['required', 'numeric', 'min:0.001'],
        ]);

        $result = $this->productionService->produce(
            $data['product_id'],
            $data['quantity']
        );

        return response()->json([
            'data' => $result
        ]);
    }

    /**
     * История производства
     */
    public function history()
    {
        $productions = Production::with(['product', 'materials'])
            ->latest('created_at')
            ->get();

        return ProductionHistoryResource::collection($productions);
    }

    /**
     * Список производственных операций с пагинацией
     */
    public function index(Request $request)
    {
        $perPage = max(1, min((int) $request->query('per_page', 20), 100));

        $productions = Production::with(['product', 'materials'])
            ->latest('created_at')
            ->paginate($perPage);

        return ProductionHistoryResource::collection($productions);
    }
}
