"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Control,
  Controller,
  FieldValues,
  FormProvider,
  useForm,
} from "react-hook-form";
import { z } from "zod";
import { Role } from "@prisma/client";
import { FormInput } from "@/components/ui/forms/form-input";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { userSchema } from "../../../../validations/user.schema";
import { User } from "@/types/user";
import React, { useEffect } from "react";
import { useToast } from "@/components/toast-provider";
import { MultiSelect } from "../multi-select";
import { DatePicker } from "../date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../select";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ImageUploader } from "../image-uploader";

type UserFormData = z.infer<typeof userSchema>;

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  loading?: boolean;
  onSubmit: (userData: UserFormData) => Promise<void>;
  user?: User | null;
}

export function UserFormModal({
  isOpen,
  onClose,
  loading,
  onSubmit,
  user,
}: UserFormModalProps) {
  const { toast } = useToast();

  const form = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      role: user?.role || Role.CUSTOMER,
      phone: user?.phone || "",
      image: user?.image || "",
      interests: user?.interests || [],
      emailVerified: user?.emailVerified || undefined,
      phoneVerified: user?.phoneVerified || undefined,
      password: "",
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name || "",
        email: user.email || "",
        role: user.role || Role.CUSTOMER,
        phone: user.phone || "",
        image: user.image || "",
        interests: user.interests || [],
        emailVerified: user.emailVerified || undefined,
        phoneVerified: user.phoneVerified || undefined,
        password: "",
      });
    } else {
      form.reset({
        name: "",
        email: "",
        role: Role.CUSTOMER,
        phone: "",
        image: "",
        interests: [],
        password: "",
      });
    }
  }, [user, form]);

  const handleSubmit = async (data: UserFormData) => {
    try {
      await onSubmit(data);

      toast({
        message: user
          ? "User updated successfully"
          : "User created successfully",
        type: "success",
      });
      onClose();
    } catch (error) {
      if (error instanceof Error) {
        toast({
          message: error.message,
          type: "error",
        });
      }
    }
  };

  const interestOptions = [
    { value: "VENUE", label: "Venue" },
    { value: "CATERING", label: "Catering" },
    { value: "PHOTOGRAPHY", label: "Photography" },
    { value: "FLOWERS", label: "Flowers" },
    { value: "MUSIC", label: "Music" },
    { value: "PLANNER", label: "Planner" },
    { value: "VIDEOGRAPHER", label: "Videographer" },
    { value: "BAKERY", label: "Bakery" },
    { value: "OFFICIANT", label: "Officiant" },
    { value: "TRANSPORTATION", label: "Transportation" },
    { value: "RENTALS", label: "Rentals" },
    { value: "STATIONERY", label: "Stationery" },
    { value: "HAIR_MAKEUP", label: "Hair & Makeup" },
    { value: "ATTIRE", label: "Attire" },
    { value: "JEWELRY", label: "Jewelry" },
    { value: "FAVORS", label: "Favors" },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={user ? "Edit User" : "Create User"}
      size="3xl"
    >
      <Tabs
        defaultValue="basic"
        className="w-full justify-between items-center"
      >
        <TabsList className="grid grid-cols-3 mb-6 gap-5">
          <TabsTrigger
            value="basic"
            className="font-semibold text-2xl shadow-black shadow "
          >
            Basic Info
          </TabsTrigger>
          <TabsTrigger
            value="preferences"
            className="font-semibold text-2xl shadow-black shadow"
          >
            Preferences
          </TabsTrigger>
          <TabsTrigger
            value="verification"
            className="font-semibold text-2xl shadow-black shadow"
          >
            Verification
          </TabsTrigger>
        </TabsList>

        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            {" "}
            <TabsContent value="basic">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  control={form.control as unknown as Control<FieldValues>}
                  name="name"
                  label="Full Name"
                  placeholder="Enter full name"
                  required
                />
                <FormInput
                  control={form.control as unknown as Control<FieldValues>}
                  name="email"
                  label="Email"
                  placeholder="Enter email"
                  type="email"
                  required
                />
                <FormInput
                  control={form.control as unknown as Control<FieldValues>}
                  name="phone"
                  label="Phone Number"
                  placeholder="Enter phone number"
                />
                {!user && (
                  <FormInput
                    control={form.control as unknown as Control<FieldValues>}
                    name="password"
                    label="Password"
                    placeholder="Enter password"
                    type="password"
                    required
                  />
                )}
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-lg">
                        Role
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="h-16">
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-white shadow shadow-black">
                          {Object.values(Role).map((role) => (
                            <SelectItem key={role} value={role}>
                              {role}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Profile Image</FormLabel>
                      <FormControl>
                        <ImageUploader
                          value={field.value}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </TabsContent>
            <TabsContent value="preferences">
              <div className="space-y-6">
                <FormField
                  control={form.control}
                  name="interests"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categories of Interest</FormLabel>
                      <FormControl>
                        <MultiSelect
                          options={interestOptions}
                          value={field.value}
                          onChange={field.onChange}
                          onValueChange={field.onChange}
                          placeholder="Select categories"
                          className="h-12"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {form.watch("role") === Role.VENDOR && (
                  <div className="p-4 bg-blue-50 rounded-md">
                    <h3 className="font-medium text-blue-700 mb-2">
                      Vendor Information
                    </h3>
                    <p className="text-sm text-blue-600">
                      After creating this user as a vendor, you&apos;ll be able
                      to add additional vendor-specific details like business
                      name, services, and availability.
                    </p>
                  </div>
                )}

                {form.watch("role") === Role.CUSTOMER && (
                  <div className="p-4 bg-green-50 rounded-md">
                    <h3 className="font-medium text-green-700 mb-2">
                      Customer Information
                    </h3>
                    <p className="text-sm text-green-600">
                      After creating this user as a customer, you&apos;ll be
                      able to add additional customer-specific details like
                      wedding date, budget, and preferences.
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>
            <TabsContent value="verification">
              <div className="space-y-6">
                {user && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <FormLabel>Email Verification Date</FormLabel>
                      <Controller
                        control={
                          form.control as unknown as Control<FieldValues>
                        }
                        name="emailVerified"
                        render={() => <DatePicker />}
                      />
                    </div>

                    <div>
                      <FormLabel>Phone Verification Date</FormLabel>
                      <Controller
                        control={
                          form.control as unknown as Control<FieldValues>
                        }
                        name="phoneVerified"
                        render={() => <DatePicker />}
                      />
                    </div>
                  </div>
                )}

                {!user && (
                  <div className="p-4 bg-yellow-50 rounded-md">
                    <h3 className="font-medium text-yellow-700">
                      Verification Settings
                    </h3>
                    <p className="text-sm text-yellow-600 mt-2">
                      Verification settings will be available after creating the
                      user.
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-12 px-6"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={form.formState.isSubmitting || loading}
                disabled={form.formState.isSubmitting || loading}
                className="h-12 px-6"
              >
                {user ? "Update User" : "Create User"}
              </Button>
            </div>
          </form>
        </FormProvider>
      </Tabs>
    </Modal>
  );
}
