"use client";

import React from "react";
import { UseFormRegister, FieldError, Path } from "react-hook-form";

interface Option {
  value: string | number;
  label: string;
}

interface FormSelectProps<T extends Record<string, unknown>> {
  label: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  options: Option[];
  error?: FieldError;
  required?: boolean;
  className?: string;
}

const FormSelect = <T extends Record<string, unknown>>({
  label,
  name,
  register,
  options,
  error,
  required = false,
  className = "",
}: FormSelectProps<T>) => {
  return (
    <div className={`mb-4 ${className}`}>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
      >
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>
      <select
        id={name}
        {...register(name)}
        className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
          error ? "border-red-500" : "border-gray-300"
        }`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-sm text-red-600">{error.message}</p>}
    </div>
  );
};

export default FormSelect;
