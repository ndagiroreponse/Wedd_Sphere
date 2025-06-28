"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Control,
  Controller,
  FieldValues,
  FormProvider,
  useForm,
  UseFormReturn,
} from "react-hook-form";
import { z } from "zod";
import { Role } from "@prisma/client";
import { FormInput } from "@/components/ui/forms/form-input";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  userSchema,
  updateUserSchema,
  createUserSchema,
} from "../../../../validations/user.schema";
import { User } from "@/types/user";
import React, { useEffect, useState } from "react";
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
import { motion } from "framer-motion";
import { Loader2, CheckCircle, XCircle, AlertCircle } from "lucide-react";

type UserFormData = z.infer<typeof userSchema>;
type FormFieldPath =
  | keyof UserFormData
  | "location.address"
  | "location.city"
  | "location.state"
  | "location.zipCode"
  | "location.country";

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
  loading: externalLoading,
  onSubmit,
  user,
}: UserFormModalProps) {
  const { toast } = useToast();
  const [avatarUrl, setAvatarUrl] = useState<string | null | undefined>(
    user?.image || undefined
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");

  const [formSubmitSuccess, setFormSubmitSuccess] = useState(false);
  const [formProgress, setFormProgress] = useState({
    basic: 0,
    additional: 0,
    verification: 0,
  });

  const form = useForm<UserFormData>({
    resolver: zodResolver(user ? updateUserSchema : createUserSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      role: user?.role || Role.CUSTOMER,
      phone: user?.phone || "",
      image: avatarUrl || user?.image || "",
      interests: user?.interests || [],
      emailVerified: user?.emailVerified || undefined,
      phoneVerified: user?.phoneVerified || undefined,
      password: "",
      bio: user?.bio || "",
      location: user?.location || undefined,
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
        bio: user.bio || "",
        location: user?.location || undefined,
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
        bio: "",
        location: {
          address: "",
          city: "",
          state: "",
          zipCode: "",
          country: "",
        },
      });
    }
    setFormSubmitSuccess(false);
  }, [user, form, isOpen]);

  // Function to calculate completion percentage for each tab
  const calculateTabCompletion = React.useCallback(
    (tabName: string): number => {
      const tabFields: Record<string, FormFieldPath[]> = {
        basic: [
          "name",
          "email",
          "phone",
          "password",
          "role",
          "image",
          "interests",
        ],
        additional: [
          "bio",
          "location.address",
          "location.city",
          "location.state",
          "location.zipCode",
          "location.country",
        ],
        verification: ["emailVerified", "phoneVerified"],
      };

      const fields = tabFields[tabName] || [];
      if (fields.length === 0) return 0;

      let filledFields = 0;

      fields.forEach((fieldPath) => {
        const value = getFieldValue(form, fieldPath);

        // For additional info tab, only count bio as required
        if (tabName === "additional") {
          if (fieldPath === "bio") {
            if (value !== undefined && value !== null && value !== "") {
              filledFields++;
            }
          }
          // Skip counting location fields for progress
        } else {
          // For other tabs, count all fields
          if (value !== undefined && value !== null && value !== "") {
            if (Array.isArray(value)) {
              if (value.length > 0) filledFields++;
            } else if (typeof value === "object") {
              if (Object.keys(value).length > 0) filledFields++;
            } else {
              filledFields++;
            }
          }
        }
      });

      // For additional info tab, only consider bio as required
      const totalFields = tabName === "additional" ? 1 : fields.length;
      return Math.round((filledFields / totalFields) * 100);
    },
    [form]
  );

  // Get form values in a way that works with dependency array
  const formValues = React.useMemo(() => form.watch(), [form]);

  // Progress tracker for multi-step form
  useEffect(() => {
    setFormProgress({
      basic: calculateTabCompletion("basic"),
      additional: calculateTabCompletion("additional"),
      verification: calculateTabCompletion("verification"),
    });
  }, [calculateTabCompletion, formValues]);

  // Helper function to get nested field values
  function getFieldValue(form: UseFormReturn<UserFormData>, fieldPath: string) {
    if (fieldPath.includes(".")) {
      const [parent, child] = fieldPath.split(".");
      const parentValue = form.watch(parent as keyof UserFormData);
      return (parentValue as Record<string, unknown>)?.[child];
    }
    return form.watch(fieldPath as keyof UserFormData);
  }

  const handleSubmit = async (data: UserFormData) => {
    setIsSubmitting(true);
    try {
      // Prepare submission data
      const submitData = { ...data };

      // Handle password for updates
      if (user) {
        // If password is empty or just whitespace, remove it from submission
        if (!submitData.password || submitData.password.trim() === "") {
          delete submitData.password;
        }
      }

      await onSubmit(submitData); // Wait for this to complete
      setFormSubmitSuccess(true);

      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (error) {
      console.log("Error submitting form:", error);

      // Better error handling
      if (error instanceof Error) {
        try {
          const errorData = JSON.parse(error.message);
          if (errorData.fieldErrors) {
            Object.entries(errorData.fieldErrors).forEach(
              ([field, message]) => {
                form.setError(field as keyof UserFormData, {
                  type: "server",
                  message: message as string,
                });
              }
            );
          } else {
            toast({
              message: error.message,
              type: "error",
            });
          }
        } catch {
          toast({
            message: error.message,
            type: "error",
          });
        }
      } else {
        toast({
          message: "An error occurred while saving the user",
          type: "error",
        });
      }
    } finally {
      setIsSubmitting(false);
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

  // Uncomment this if you want to track form errors and update form status

  // useEffect(() => {
  //   const isValid = Object.keys(form.formState.errors).length === 0;
  //   console.log("Form errors:", form.formState.errors);
  //   console.log("Form errors:", Object.keys(form.formState.errors).length);

  //   setFormStatus(isValid ? "success" : "error");
  // }, [form.formState.errors]);

  // Animation variants
  const tabContentVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
  };

  const getTabStateStyle = (tabName: string) => {
    if (activeTab === tabName) return "border-primary text-primary";

    // Check if the form fields in this tab are valid
    const hasErrors = Object.keys(form.formState.errors).some((fieldName) => {
      // Define which fields belong to which tab
      const tabFields: Record<string, string[]> = {
        basic: [
          "name",
          "email",
          "phone",
          "password",
          "role",
          "image",
          "interests",
        ],
        additional: ["bio", "location"],
        verification: ["emailVerified", "phoneVerified"],
      };

      return tabFields[tabName]?.includes(fieldName);
    });

    return hasErrors ? "text-red-500" : "text-gray-500";
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={user ? "Edit User" : "Create User"}
      size="3xl"
    >
      {formSubmitSuccess ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-10 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 10 }}
            className="text-green-500 mb-4"
          >
            <CheckCircle size={80} />
          </motion.div>
          <h3 className="text-2xl font-bold mb-2">Success!</h3>
          <p className="text-gray-600 mb-6">
            {user ? "User updated successfully" : "User created successfully"}
          </p>
          <Button
            onClick={onClose}
            className="bg-primary text-white px-8 py-2 rounded-lg"
          >
            Close
          </Button>
        </motion.div>
      ) : (
        <>
          {/* Progress bar */}
          <div className="mb-6">
            <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary"
                initial={{ width: 0 }}
                animate={{
                  width: `${
                    activeTab === "basic"
                      ? formProgress.basic
                      : activeTab === "additional"
                      ? formProgress.additional
                      : formProgress.verification
                  }%`,
                }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>{`Basic Info (${formProgress.basic}%)`}</span>
              <span>{`Additional Details (${formProgress.additional}%)`}</span>
              <span>{`Review (${formProgress.verification}%)`}</span>
            </div>
          </div>

          <Tabs
            defaultValue="basic"
            className="w-full"
            value={activeTab}
            onValueChange={setActiveTab}
          >
            <TabsList className="grid grid-cols-3 mb-6 gap-5">
              <TabsTrigger
                value="basic"
                className={`font-semibold text-lg md:text-xl transition-all duration-200 ${getTabStateStyle(
                  "basic"
                )}`}
              >
                <motion.span
                  initial={{ scale: 1 }}
                  animate={{ scale: activeTab === "basic" ? 1.05 : 1 }}
                  className="flex items-center"
                >
                  <span className="mr-2">1.</span> Basic Info
                </motion.span>
              </TabsTrigger>
              <TabsTrigger
                value="additional"
                className={`font-semibold text-lg md:text-xl transition-all duration-200 ${getTabStateStyle(
                  "additional"
                )}`}
                disabled={!user && activeTab !== "additional"}
              >
                <motion.span
                  initial={{ scale: 1 }}
                  animate={{ scale: activeTab === "additional" ? 1.05 : 1 }}
                  className="flex items-center"
                >
                  <span className="mr-2">2.</span> Additional Info
                </motion.span>
              </TabsTrigger>
              <TabsTrigger
                value="verification"
                className={`font-semibold text-lg md:text-xl transition-all duration-200 ${getTabStateStyle(
                  "verification"
                )}`}
                disabled={!user && activeTab !== "verification"}
              >
                <motion.span
                  initial={{ scale: 1 }}
                  animate={{ scale: activeTab === "verification" ? 1.05 : 1 }}
                  className="flex items-center"
                >
                  <span className="mr-2">3.</span> Verification
                </motion.span>
              </TabsTrigger>
            </TabsList>

            <FormProvider {...form}>
              <form
                onSubmit={form.handleSubmit(handleSubmit)}
                className="space-y-6"
              >
                {Object.keys(form.formState.errors).length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg"
                  >
                    <div className="flex items-center text-red-700">
                      <XCircle className="h-5 w-5 mr-2" />
                      <span className="font-medium">
                        Please fix the following errors:
                      </span>
                    </div>
                    <ul className="mt-2 text-sm text-red-600 list-disc list-inside">
                      {Object.entries(form.formState.errors).map(
                        ([field, error]) => (
                          <li key={field}>
                            {field}: {error?.message || "Invalid value"}
                          </li>
                        )
                      )}
                    </ul>
                  </motion.div>
                )}
                <motion.div
                  variants={tabContentVariants}
                  initial="hidden"
                  animate="visible"
                  key={activeTab}
                >
                  <TabsContent value="basic">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormInput
                        control={
                          form.control as unknown as Control<FieldValues>
                        }
                        name="name"
                        label="Full Name"
                        placeholder="Enter full name"
                        required
                        className="transition-all duration-200 focus-within:scale-[1.01]"
                      />
                      <FormInput
                        control={
                          form.control as unknown as Control<FieldValues>
                        }
                        name="email"
                        label="Email"
                        placeholder="Enter email"
                        type="email"
                        required
                        className="transition-all duration-200 focus-within:scale-[1.01]"
                      />
                      <FormInput
                        control={
                          form.control as unknown as Control<FieldValues>
                        }
                        name="phone"
                        label="Phone Number"
                        placeholder="Enter phone number"
                        className="transition-all duration-200 focus-within:scale-[1.01]"
                      />
                      {!user ? (
                        <FormInput
                          control={
                            form.control as unknown as Control<FieldValues>
                          }
                          name="password"
                          label="Password"
                          placeholder="Enter password"
                          type="password"
                          required
                          className="transition-all duration-200 focus-within:scale-[1.01]"
                        />
                      ) : (
                        <FormField
                          control={form.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>New Password (optional)</FormLabel>
                              <FormControl>
                                <input
                                  {...field}
                                  type="password"
                                  placeholder="Leave blank to keep current password"
                                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                                  onChange={(e) => {
                                    field.onChange(e.target.value);
                                    // Clear password error when field becomes empty
                                    if (!e.target.value.trim()) {
                                      form.clearErrors("password");
                                    }
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                              <p className="text-xs text-gray-500 mt-1">
                                Leave blank to keep the current password
                              </p>
                            </FormItem>
                          )}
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
                              defaultValue={user?.role || field.value}
                              value={user?.role || field.value}
                            >
                              <FormControl>
                                <SelectTrigger className="h-16 transition-all duration-200 hover:border-primary">
                                  <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-white shadow-lg rounded-lg py-1 overflow-hidden">
                                <motion.div
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ staggerChildren: 0.1 }}
                                >
                                  {Object.values(Role).map((role) => (
                                    <SelectItem
                                      key={role}
                                      value={role}
                                      defaultValue={user?.role || role}
                                      className="py-2 px-4 hover:bg-gray-100 transition-colors duration-150"
                                    >
                                      {role}
                                    </SelectItem>
                                  ))}
                                </motion.div>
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
                                avatarUrl={
                                  (user?.image || avatarUrl) ?? undefined
                                }
                                setAvatarUrl={setAvatarUrl}
                                onChange={field.onChange}
                                multiple={false}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="interests"
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Categories of Interest</FormLabel>
                            <FormControl>
                              <MultiSelect
                                options={interestOptions}
                                value={field.value}
                                onValueChange={field.onChange}
                                placeholder="Select categories"
                                className="h-12 transition-all duration-200 hover:border-primary"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex justify-end space-x-4 pt-6 mt-6">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        className="h-12 px-6 hover:bg-gray-100 transition-colors"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        className="h-12 px-6 bg-primary text-primary-foreground hover:bg-primary/80 shadow shadow-black transition-all duration-200"
                        onClick={() => setActiveTab("additional")}
                        disabled={isSubmitting}
                      >
                        Continue
                        <motion.span
                          className="ml-2"
                          animate={{ x: [0, 5, 0] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                          →
                        </motion.span>
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="additional">
                    <div className="space-y-6">
                      {form.watch("role") === Role.VENDOR && (
                        <>
                          <FormInput
                            control={
                              form.control as unknown as Control<FieldValues>
                            }
                            name="bio"
                            label="Business Description"
                            placeholder="Tell us about your business"
                            className="transition-all duration-200 focus-within:scale-[1.01]"
                          />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput
                              control={
                                form.control as unknown as Control<FieldValues>
                              }
                              name="location.address"
                              label="Business Address"
                              placeholder="Street address"
                              className="transition-all duration-200 focus-within:scale-[1.01]"
                            />
                            <FormInput
                              control={
                                form.control as unknown as Control<FieldValues>
                              }
                              name="location.city"
                              label="City"
                              placeholder="City"
                              className="transition-all duration-200 focus-within:scale-[1.01]"
                            />
                            <FormInput
                              control={
                                form.control as unknown as Control<FieldValues>
                              }
                              name="location.state"
                              label="State/Province"
                              placeholder="State or province"
                              className="transition-all duration-200 focus-within:scale-[1.01]"
                            />
                            <FormInput
                              control={
                                form.control as unknown as Control<FieldValues>
                              }
                              name="location.zipCode"
                              label="Postal/Zip Code"
                              placeholder="Postal or zip code"
                              className="transition-all duration-200 focus-within:scale-[1.01]"
                            />
                            <FormInput
                              control={
                                form.control as unknown as Control<FieldValues>
                              }
                              name="location.country"
                              label="Country"
                              placeholder="Country"
                              className="transition-all duration-200 focus-within:scale-[1.01]"
                            />
                          </div>
                        </>
                      )}

                      {form.watch("role") === Role.CUSTOMER && (
                        <>
                          <FormInput
                            control={
                              form.control as unknown as Control<FieldValues>
                            }
                            name="bio"
                            label="About You"
                            placeholder="Tell us about yourself"
                            className="transition-all duration-200 focus-within:scale-[1.01]"
                          />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput
                              control={
                                form.control as unknown as Control<FieldValues>
                              }
                              name="location.address"
                              label="Address"
                              placeholder="Street address"
                              className="transition-all duration-200 focus-within:scale-[1.01]"
                            />
                            <FormInput
                              control={
                                form.control as unknown as Control<FieldValues>
                              }
                              name="location.city"
                              label="City"
                              placeholder="City"
                              className="transition-all duration-200 focus-within:scale-[1.01]"
                            />
                            <FormInput
                              control={
                                form.control as unknown as Control<FieldValues>
                              }
                              name="location.state"
                              label="State/Province"
                              placeholder="State or province"
                              className="transition-all duration-200 focus-within:scale-[1.01]"
                            />
                            <FormInput
                              control={
                                form.control as unknown as Control<FieldValues>
                              }
                              name="location.zipCode"
                              label="Postal/Zip Code"
                              placeholder="Postal or zip code"
                              className="transition-all duration-200 focus-within:scale-[1.01]"
                            />
                            <FormInput
                              control={
                                form.control as unknown as Control<FieldValues>
                              }
                              name="location.country"
                              label="Country"
                              placeholder="Country"
                              className="transition-all duration-200 focus-within:scale-[1.01]"
                            />
                          </div>
                        </>
                      )}
                    </div>
                    <div className="flex justify-between space-x-4 pt-6 mt-6">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setActiveTab("basic")}
                        className="h-12 px-6 hover:bg-gray-100 transition-colors"
                      >
                        <motion.span
                          className="mr-2"
                          animate={{ x: [0, -5, 0] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                          ←
                        </motion.span>
                        Back
                      </Button>
                      <Button
                        type="button"
                        className="h-12 px-6 bg-primary text-primary-foreground hover:bg-primary/80 shadow transition-all duration-200"
                        onClick={() => setActiveTab("verification")}
                      >
                        Continue
                        <motion.span
                          className="ml-2"
                          animate={{ x: [0, 5, 0] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                          →
                        </motion.span>
                      </Button>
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
                        <motion.div
                          className="p-4 bg-yellow-50 rounded-md border border-yellow-200"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <div className="flex items-start">
                            <AlertCircle className="h-6 w-6 text-yellow-500 mr-2 mt-1" />
                            <div>
                              <h3 className="font-medium text-yellow-700">
                                Verification Settings
                              </h3>
                              <p className="text-sm text-yellow-600 mt-2">
                                Verification settings will be available after
                                creating the user. You&apos;ll be able to verify
                                email and phone after user creation.
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* User Summary */}
                      <motion.div
                        className="mt-8 border rounded-lg p-6 bg-gray-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                      >
                        <h3 className="text-lg font-semibold mb-4">
                          User Summary
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-500">Name</p>
                            <p className="font-medium">
                              {form.watch("name") || "Not provided"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Email</p>
                            <p className="font-medium">
                              {form.watch("email") || "Not provided"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Phone</p>
                            <p className="font-medium">
                              {form.watch("phone") || "Not provided"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Role</p>
                            <p className="font-medium">
                              {form.watch("role") || "Not provided"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Interests</p>
                            <p className="font-medium">
                              {form.watch("interests")?.length ?? 0}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                    <div className="flex justify-between space-x-4 pt-6 mt-6">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setActiveTab("additional")}
                        className="h-12 px-6 hover:bg-gray-100 transition-colors"
                      >
                        <motion.span
                          className="mr-2"
                          animate={{ x: [0, -5, 0] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                          ←
                        </motion.span>
                        Back
                      </Button>
                      <div className="flex space-x-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={onClose}
                          className="h-12 px-6"
                          disabled={isSubmitting}
                        >
                          Cancel
                        </Button>
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Button
                            type="submit"
                            className={`h-12 px-6 ${
                              Object.keys(form.formState.errors).length > 0
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-primary hover:bg-primary/90"
                            } text-primary-foreground shadow shadow-black relative overflow-hidden`}
                            disabled={isSubmitting || externalLoading}
                          >
                            {isSubmitting ? (
                              <span className="flex items-center">
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Processing...
                              </span>
                            ) : Object.keys(form.formState.errors).length >
                              0 ? (
                              <span className="flex items-center">
                                <XCircle className="mr-2 h-4 w-4" />
                                Fix Errors & Try Again
                              </span>
                            ) : (
                              <>
                                {user ? "Update User" : "Create User"}
                                <motion.div
                                  className="absolute bottom-0 left-0 h-1 bg-white bg-opacity-30"
                                  initial={{ width: 0 }}
                                  animate={{
                                    width: isSubmitting ? "100%" : "0%",
                                  }}
                                  transition={{ duration: 2 }}
                                />
                              </>
                            )}
                          </Button>
                        </motion.div>
                      </div>
                    </div>
                  </TabsContent>
                </motion.div>
              </form>
            </FormProvider>
          </Tabs>
        </>
      )}
    </Modal>
  );
}
