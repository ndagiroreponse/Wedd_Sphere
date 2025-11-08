import React, { JSX } from "react";
import { motion } from "framer-motion";
import { CTASectionData } from "@/types/about/about.interface";

interface CTASectionProps {
  title: string;
  buttons: CTASectionData["buttons"];
}

/**
 * Call-to-Action section with animated buttons
 * @component
 * @param {CTASectionProps} props - Component props
 * @returns {JSX.Element} CTA section component
 */
export const CTASection: React.FC<CTASectionProps> = ({
  title,
  buttons,
}): JSX.Element => {
  /**
   * Handle button click with error boundary
   */
  const handleButtonClick = (onClick: () => void): void => {
    try {
      onClick();
    } catch (error) {
      console.error("Error handling button click:", error);
    }
  };

  return (
    <section
      className="py-16 lg:py-24 bg-gradient-to-br"
      aria-labelledby="cta-title"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            id="cta-title"
            className="text-3xl md:text-4xl lg:text-5xl font-bold text-black mb-8"
          >
            {title}
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            {buttons.map((button, index) => (
              <motion.button
                key={button.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + index * 0.1 }}
                whileHover={{
                  scale: 1.05,
                  y: -2,
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleButtonClick(button.onClick)}
                className={`flex items-center gap-3 font-semibold py-4 px-8 rounded-full text-lg transition-all duration-300 ${
                  button.variant === "primary"
                    ? "bg-[#EED7C4] hover:bg-[#EED7C4] text-white shadow-lg"
                    : "bg-white hover:bg-gray-100 text-gray-900 border border-gray-300"
                }`}
                aria-label={button.text}
              >
                <span className="text-xl">{button.icon}</span>
                {button.text}
              </motion.button>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
