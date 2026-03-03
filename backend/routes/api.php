<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\MaterialController;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\ProductionController;

/*
|--------------------------------------------------------------------------
| Materials
|--------------------------------------------------------------------------
*/

Route::apiResource('materials', MaterialController::class);

/*
|--------------------------------------------------------------------------
| Products
|--------------------------------------------------------------------------
*/

Route::apiResource('products', ProductController::class);

Route::get(
    'products/{product}/recipe',
    [ProductController::class, 'recipe']
);

Route::put(
    'products/{product}/recipe',
    [ProductController::class, 'updateRecipe']
);

/*
|--------------------------------------------------------------------------
| Production
|--------------------------------------------------------------------------
*/

/**
 * Расчет материалов
 */
Route::post(
    'production/calculate',
    [ProductionController::class, 'calculate']
);

/**
 * Производство
 */
Route::post(
    'productions',
    [ProductionController::class, 'store']
);

/**
 * История производства
 */
Route::get(
    'productions/history',
    [ProductionController::class, 'history']
);

/**
 * Список производств
 */
Route::get(
    'productions',
    [ProductionController::class, 'index']
);
