import React, { JSX } from "react";
import { motion } from "framer-motion";

interface ErrorStateProps {
  error: Error | null;
  onRetry: () => void;
}

/**
 * Error state component for displaying error messages and retry option
 * @component
 * @param {ErrorStateProps} props - Component props
 * @returns {JSX.Element} Error state component
 */
export const ErrorState: React.FC<ErrorStateProps> = ({
  error,
  onRetry,
}): JSX.Element => {
  /**
   * Handle retry button click
   */
  const handleRetry = (): void => {
    try {
      onRetry();
    } catch (err) {
      console.error("Error during retry:", err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex items-center justify-center bg-gray-50 px-4"
      role="alert"
      aria-live="polite"
    >
      <div className="text-center max-w-md">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="text-6xl mb-6"
          aria-hidden="true"
        >
          😔
        </motion.div>

        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Something went wrong
        </h2>

        <p className="text-gray-600 mb-6">
          {error?.message ||
            "We encountered an issue while loading the content. Please try again."}
        </p>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleRetry}
          className="bg-[#EED7C4] hover:bg-[#EED7C4] text-white font-semibold py-3 px-6 rounded-full transition-colors duration-300"
          aria-label="Retry loading content"
        >
          Try Again
        </motion.button>

        <p className="text-sm text-gray-500 mt-4">
          If the problem persists, please contact support.
        </p>
      </div>
    </motion.div>
  );
};
