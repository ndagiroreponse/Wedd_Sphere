"use client";

import { Controller, Control, FieldValues } from "react-hook-form";
import { Input, InputProps } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FormInputProps extends InputProps {
  control: Control<FieldValues>;
  name: string;
  label?: string;
  optional?: boolean;
}

export function FormInput({
  control,
  name,
  label,

  optional = false,
  ...props
}: FormInputProps) {
  return (
    <div className="space-y-2">
      {label && (
        <Label htmlFor={name} className="font-semibold text-lg">
          {label}
          {optional && (
            <span className="text-sm text-gray-500 ml-1">(optional)</span>
          )}
        </Label>
      )}
      <Controller
        control={control}
        name={name}
        render={({ field, fieldState }) => (
          <div>
            <Input
              id={name}
              {...field}
              {...props}
              value={field.value || ""}
              className={`${props.className || ""} ${
                fieldState.error
                  ? "border-red-500 h-16 w-full text-red-700"
                  : "h-16 w-full text-green-700"
              }`}
            />
            {fieldState.error && (
              <p className="mt-1 text-sm text-red-600">
                {fieldState.error.message}
              </p>
            )}
          </div>
        )}
      />
    </div>
  );
}
