<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MaterialRequest extends FormRequest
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
        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'unit' => ['required', 'string', 'max:50'],
            'quantity' => ['required', 'numeric', 'min:0'],
            'min_quantity' => ['required', 'numeric', 'min:0'],
        ];

        if ($this->isMethod('PUT') || $this->isMethod('PATCH')) {
        }

        return $rules;
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Введите название материала',
            'name.max' => 'Название не должно превышать 255 символов',
            'unit.required' => 'Введите единицу измерения',
            'unit.max' => 'Единица измерения не должна превышать 50 символов',
            'quantity.required' => 'Введите количество',
            'quantity.numeric' => 'Количество должно быть числом',
            'quantity.min' => 'Количество не может быть отрицательным',
            'min_quantity.required' => 'Введите минимальное количество',
            'min_quantity.numeric' => 'Минимальное количество должно быть числом',
            'min_quantity.min' => 'Минимальное количество не может быть отрицательным',
        ];
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        if ($this->has('quantity')) {
            $this->merge([
                'quantity' => (float) str_replace(',', '.', $this->quantity)
            ]);
        }

        if ($this->has('min_quantity')) {
            $this->merge([
                'min_quantity' => (float) str_replace(',', '.', $this->min_quantity)
            ]);
        }
    }
}
