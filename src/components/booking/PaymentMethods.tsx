"use client";

import { useFormContext } from "react-hook-form";
import { motion } from "framer-motion";
import Image from "next/image";

export function PaymentMethods() {
  const { register, watch } = useFormContext();
  const paymentMethod = watch("paymentMethod");

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">Select Payment Method</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.label
          whileHover={{ scale: 1.03 }}
          className={`border rounded-lg p-4 cursor-pointer ${
            paymentMethod === "MOMO"
              ? "border-pink-500 bg-pink-50"
              : "border-gray-300"
          }`}
        >
          <input
            type="radio"
            value="MOMO"
            {...register("paymentMethod")}
            className="sr-only"
          />
          <div className="flex items-center space-x-4">
            <Image
              src="/images/momo_mtnb.png"
              alt="MTN MoMo Logo"
              className="w-16 h-16"
              width={64}
              height={64}
            />
            <div>
              <h4 className="font-medium">MoMo Pay</h4>
              <p className="text-sm text-gray-500">
                Pay with your MTN Mobile Money account
              </p>
            </div>
          </div>
        </motion.label>

        <motion.label
          whileHover={{ scale: 1.03 }}
          className={`border rounded-lg p-4 cursor-pointer ${
            paymentMethod === "AIRTEL_MONEY"
              ? "border-pink-500 bg-pink-50"
              : "border-gray-300"
          }`}
        >
          <input
            type="radio"
            value="AIRTEL_MONEY"
            {...register("paymentMethod")}
            className="sr-only"
          />
          <div className="flex items-center space-x-4">
            <Image
              src="/images/momo_airtelb.png"
              alt="Airtel Money Logo"
              className="w-16 h-16"
              width={64}
              height={64}
            />{" "}
            <div>
              <h4 className="font-medium">Airtel Money</h4>
              <p className="text-sm text-gray-500">
                Pay with your Airtel Money account
              </p>
            </div>
          </div>
        </motion.label>
      </div>
    </div>
  );
}
