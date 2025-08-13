"use client";

import React from "react";
import { UseFormRegister, FieldError, Path } from "react-hook-form";
import { Input } from "../input";

interface FormInputProps<T extends Record<string, unknown>> {
  label: string;
  name: Path<T>;
  type?: string;
  register: UseFormRegister<T>;
  error?: FieldError;
  placeholder?: string;
  required?: boolean;
  className?: string;
  as?: "input" | "textarea";
  rows?: number;
}

const DashboardFormInput = <T extends Record<string, unknown>>({
  label,
  name,
  type = "text",
  register,
  error,
  placeholder = "",
  required = false,
  className = "",
  as = "input",
  rows = 3,
}: FormInputProps<T>) => {
  const commonProps = {
    id: name,
    ...register(name),
    placeholder,
    className: `block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
      error ? "border-red-500" : "border-gray-300"
    } ${className}`,
  };

  return (
    <div className={`mb-4 ${className}`}>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
      >
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>
      {as === "textarea" ? (
        <textarea rows={rows} {...commonProps} />
      ) : (
        <Input type={type} {...commonProps} />
      )}
      {error && <p className="mt-1 text-sm text-red-600">{error.message}</p>}
    </div>
  );
};

export default DashboardFormInput;
