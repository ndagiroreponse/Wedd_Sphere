"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form } from "@/components/ui/forms/form";
import { FormInput } from "@/components/ui/forms/form-input";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { useChecklist } from "@/hooks/useChecklist";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  dueDate: z.date().optional(),
  notes: z.string().optional(),
});

export function AddChecklistItemForm() {
  const { addItem } = useChecklist();
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      dueDate: undefined,
      notes: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    addItem({
      title: values.title,
      dueDate: values.dueDate,
      notes: values.notes,
      isCompleted: false,
    });
    form.reset();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormInput
          {...form.register("title")}
          name="title"
          label="Task Title"
          placeholder="Enter task title"
        />

        <FormInput
          {...form.register("notes")}
          name="notes"
          label="Notes (Optional)"
          placeholder="Add any notes"
        />

        <div>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {form.watch("dueDate") ? (
                  format(form.watch("dueDate")!, "PPP")
                ) : (
                  <span>Pick a due date (Optional)</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={form.watch("dueDate")}
                onSelect={(date) => form.setValue("dueDate", date || undefined)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <Button type="submit" className="w-full">
          Add Task
        </Button>
      </form>
    </Form>
  );
}
