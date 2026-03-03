<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProductRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'quantity' => ['sometimes', 'integer', 'min:0'],
            'min_quantity' => ['sometimes', 'integer', 'min:0'],
            'materials' => ['sometimes', 'array', 'min:1'],
            'materials.*.material_id' => ['required_with:materials', 'integer', 'exists:materials,id'],
            'materials.*.quantity_per_unit' => ['required_with:materials', 'numeric', 'min:0.001'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Введите название изделия',
            'name.max' => 'Название не должно превышать 255 символов',
            'materials.min' => 'Добавьте хотя бы один материал в рецепт',
            'materials.*.material_id.required' => 'Выберите материал',
            'materials.*.material_id.exists' => 'Выбранный материал не существует',
            'materials.*.quantity_per_unit.required' => 'Укажите количество материала',
            'materials.*.quantity_per_unit.min' => 'Количество должно быть больше 0',
        ];
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        if (!$this->has('quantity')) {
            $this->merge(['quantity' => 0]);
        }

        if (!$this->has('min_quantity')) {
            $this->merge(['min_quantity' => 0]);
        }
    }
}
