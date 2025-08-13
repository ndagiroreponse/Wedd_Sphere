"use client";

import * as React from "react";
import {
  FormProvider,
  UseFormReturn,
  SubmitHandler,
  FieldValues,
} from "react-hook-form";

interface FormProps<T extends FieldValues> {
  children: React.ReactNode;
  form: UseFormReturn<T>;
  onSubmit: SubmitHandler<T>;
  className?: string;
}

export function Form<T extends FieldValues>({
  children,
  form,
  onSubmit,
  className,
}: FormProps<T>) {
  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={className}>
        {children}
      </form>
    </FormProvider>
  );
}
