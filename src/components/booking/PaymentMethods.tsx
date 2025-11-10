"use client";

import { useFormContext } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Phone, CreditCard, Shield, Clock } from "lucide-react";

interface PaymentMethodsProps {
  totalAmount?: number;
  currency?: string;
}

export function PaymentMethods({
  totalAmount = 0,
  currency = "RWF",
}: PaymentMethodsProps) {
  const {
    register,
    watch,
    setValue,
    getValues,
    formState: { errors },
    setError,
    clearErrors,
  } = useFormContext();

  const paymentMethod = watch("paymentMethod");
  const formPhoneNumber = watch("phoneNumber");

  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);

  // Initialize phone number from form state when component mounts
  useEffect(() => {
    const currentFormPhone = getValues("phoneNumber");
    if (currentFormPhone) {
      setPhoneNumber(currentFormPhone);
      setPaymentCompleted(true);
    }
  }, [getValues]);

  // Sync phone number with form when it changes
  useEffect(() => {
    if (formPhoneNumber && formPhoneNumber !== phoneNumber) {
      setPhoneNumber(formPhoneNumber);
    }
  }, [formPhoneNumber, phoneNumber, setValue]);

  // Format phone number for Rwanda standards
  const formatPhoneNumber = (value: string) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, "");

    // Handle different input formats
    if (digits.startsWith("0")) {
      // Local format: 07X XXX XXXX (10 digits total)
      if (digits.length <= 3) return digits;
      if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
      return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(
        6,
        10
      )}`;
    }

    return value;
  };

  const paymentMethods = useMemo(() => [
    {
      id: "MOMO",
      name: "MTN MoMo",
      description: "Pay with your MTN Mobile Money account",
      image: "/images/momo_mtnb.png",
      color: "from-yellow-400 to-yellow-600",
      features: ["Instant Transfer", "Secure Payment", "24/7 Available"],
    },
    {
      id: "AIRTEL_MONEY",
      name: "Airtel Money",
      description: "Pay with your Airtel Money account",
      image: "/images/momo_airtelb.png",
      color: "from-red-500 to-red-700",
      features: ["Quick Payment", "Safe & Secure", "Always Online"],
    },
  ], []);

  const validatePhoneNumber = useCallback(
    (phone: string) => {
      const cleanPhone = phone.replace(/\D/g, "");

      // Get current payment method info
      const currentMethod = paymentMethods.find(
        (method) => method.id === paymentMethod
      );
      if (!currentMethod) return false;

      // Check length first
      if (cleanPhone.startsWith("0")) {
        // Local format should have 10 digits
        if (cleanPhone.length !== 10) return false;
      } else {
        return false;
      }

      // Check for valid prefixes based on selected method
      if (paymentMethod === "MOMO") {
        return cleanPhone.startsWith("078") || cleanPhone.startsWith("079");
      } else if (paymentMethod === "AIRTEL_MONEY") {
        return cleanPhone.startsWith("072") || cleanPhone.startsWith("073");
      }

      return false;
    },
    [paymentMethod, paymentMethods]
  );

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhoneNumber(formatted);
    // Update form immediately to persist data
    setValue("phoneNumber", formatted);

    // Clear phone number errors when user starts typing
    if (errors.phoneNumber) {
      clearErrors("phoneNumber");
    }
  };

  const handlePaymentMethodSelect = (method: string) => {
    setValue("paymentMethod", method);

    // Don't clear phone number when switching methods - preserve it
    // Only open modal if no valid phone number exists
    if (!phoneNumber || !validatePhoneNumber(phoneNumber)) {
      setShowPhoneModal(true);
    }
  };

  // Get placeholder and max length based on selected method
  const getInputProps = () => {
    const currentMethod = paymentMethods.find(
      (method) => method.id === paymentMethod
    );
    if (!currentMethod)
      return { placeholder: "Enter phone number", maxLength: 15 };

    if (paymentMethod === "MOMO") {
      return {
        placeholder: "078/079 XXX XXXX",
        maxLength: 15, // +250 78 123 4567
      };
    } else if (paymentMethod === "AIRTEL_MONEY") {
      return {
        placeholder: "073/072 XXX XXXX",
        maxLength: 15,
      };
    }

    return { placeholder: "Enter phone number", maxLength: 15 };
  };

  const processPayment = async () => {
    if (!validatePhoneNumber(phoneNumber)) {
      setError("phoneNumber", {
        message: `Please enter a valid ${
          paymentMethod === "MOMO" ? "MTN" : "Airtel"
        } number`,
      });
      return;
    }

    setIsProcessing(true);

    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Store phone number in form and mark as completed
    setValue("phoneNumber", phoneNumber);
    setPaymentCompleted(true);
    setIsProcessing(false);
    setShowPhoneModal(false);

    // Clear any existing errors
    clearErrors("phoneNumber");
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h3 className="text-2xl font-bold text-gray-800 mb-2">
          Select Payment Method
        </h3>
        <p className="text-gray-600">
          Choose your preferred mobile money service
        </p>
      </motion.div>

      {/* Display form-level phone number error */}
      {errors.phoneNumber && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-lg p-4"
        >
          <div className="flex items-center space-x-2">
            <X className="w-5 h-5 text-red-500" />
            <p className="text-red-600 text-sm">
              {errors.phoneNumber.message as string}
            </p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {paymentMethods.map((method, index) => (
          <motion.div
            key={method.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ y: -5 }}
            className="relative"
          >
            <input
              type="radio"
              value={method.id}
              {...register("paymentMethod")}
              className="sr-only peer"
              id={method.id}
            />
            <label
              htmlFor={method.id}
              className={`
                block border-2 rounded-xl p-6 cursor-pointer transition-all duration-300 
                peer-checked:border-[#EED7C4] peer-checked:bg-gradient-to-br peer-checked:from-pink-50 peer-checked:to-purple-50
                hover:border-pink-300 hover:shadow-lg transform hover:scale-105
                ${
                  paymentMethod === method.id
                    ? "border-[#EED7C4] bg-gradient-to-br from-pink-50 to-purple-50 shadow-lg"
                    : "border-gray-200 bg-white"
                }
              `}
              onClick={() => handlePaymentMethodSelect(method.id)}
            >
              <div className="flex items-start space-x-4">
                <div className="relative">
                  <Image
                    src={method.image}
                    alt={`${method.name} Logo`}
                    className="w-16 h-16 object-contain"
                    width={64}
                    height={64}
                  />
                  {paymentMethod === method.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
                    >
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-white text-xs"
                      >
                        ✓
                      </motion.div>
                    </motion.div>
                  )}
                </div>

                <div className="flex-1">
                  <h4 className="font-semibold text-lg text-gray-800">
                    {method.name}
                  </h4>
                  <p className="text-sm text-gray-600 mb-3">
                    {method.description}
                  </p>

                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    {method.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center space-x-1">
                        <Shield className="w-3 h-3" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {paymentMethod === method.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.3 }}
                  className="mt-4 pt-4 border-t border-gray-200"
                >
                  <div
                    className={`bg-gradient-to-r ${method.color} text-white px-4 py-2 rounded-lg`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">Selected</span>
                        {/* Show phone number if entered */}
                        {phoneNumber && paymentCompleted && (
                          <span className="text-xs opacity-90">
                            {phoneNumber}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <CreditCard className="w-4 h-4" />
                        {paymentCompleted && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center"
                          >
                            <span className="text-white text-xs">✓</span>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </label>
          </motion.div>
        ))}
      </div>

      {/* Show current phone number if entered */}
      {phoneNumber && paymentMethod && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 border border-green-200 rounded-lg p-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Phone className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-green-800">
                  Payment Number Configured
                </p>
                <p className="text-sm text-green-700">{phoneNumber}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowPhoneModal(true)}
              className="text-green-600 border-green-300 hover:bg-green-50"
            >
              Change
            </Button>
          </div>
        </motion.div>
      )}

      {/* Phone Number Modal */}
      <AnimatePresence>
        {showPhoneModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-800">
                  Complete Payment
                </h3>
                <button
                  onClick={() => setShowPhoneModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Amount Display */}
              <div className="bg-gradient-to-r from-[#EED7C4] to-purple-500 text-white p-4 rounded-xl mb-6">
                <div className="text-center">
                  <p className="text-sm opacity-90">Amount to Pay</p>
                  <p className="text-2xl font-bold">
                    {totalAmount.toLocaleString()} {currency}
                  </p>
                </div>
              </div>

              {/* Selected Payment Method */}
              <div className="flex items-center space-x-3 mb-6 p-3 bg-gray-50 rounded-lg">
                <Image
                  src={
                    paymentMethods.find((m) => m.id === paymentMethod)?.image ||
                    ""
                  }
                  alt="Payment Method"
                  width={40}
                  height={40}
                  className="object-contain"
                />
                <div>
                  <p className="font-medium text-gray-800">
                    {paymentMethods.find((m) => m.id === paymentMethod)?.name}
                  </p>
                  <p className="text-sm text-gray-600">Mobile Money Payment</p>
                </div>
              </div>

              {/* Phone Number Input */}
              <div className="space-y-4">
                <div>
                  <Label
                    htmlFor="phoneNumber"
                    className="text-sm font-medium text-gray-700"
                  >
                    Phone Number
                  </Label>
                  <div className="relative mt-2">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-gray-400" />
                    </div>
                    <Input
                      id="phoneNumber"
                      type="tel"
                      placeholder={getInputProps().placeholder}
                      value={phoneNumber}
                      onChange={handlePhoneChange}
                      maxLength={getInputProps().maxLength}
                      className="pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#EED7C4] focus:ring-[#EED7C4]"
                    />
                  </div>
                  {phoneNumber && !validatePhoneNumber(phoneNumber) && (
                    <p className="mt-1 text-sm text-red-600">
                      Please enter a valid{" "}
                      {paymentMethod === "MOMO" ? "MTN" : "Airtel"} number (
                      {paymentMethod === "MOMO" ? "078/079" : "072/073"} XXX
                      XXXX)
                    </p>
                  )}
                </div>

                {/* Payment Instructions */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-800">
                        Payment Instructions
                      </p>
                      <p className="text-sm text-blue-700 mt-1">
                        You will receive a payment prompt on your phone. Enter
                        your PIN to complete the transaction.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowPhoneModal(false)}
                    className="flex-1 py-3 border-2 border-gray-300 hover:border-gray-400 transition-colors"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={processPayment}
                    disabled={
                      !phoneNumber ||
                      !validatePhoneNumber(phoneNumber) ||
                      isProcessing
                    }
                    className="flex-1 py-3 bg-gradient-to-r from-[#EED7C4] to-purple-500 hover:from-[#EED7C4] hover:to-purple-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Processing...</span>
                      </div>
                    ) : (
                      "Continue"
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
