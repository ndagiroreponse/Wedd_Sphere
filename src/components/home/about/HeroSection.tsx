import React, { JSX } from "react";
import { motion } from "framer-motion";
import { HeroSectionData } from "@/types/about/about.interface";
import Image from "next/image";

interface HeroSectionProps {
  title: string;
  subtitle: string;
  description: string;
  ctaButton: HeroSectionData["ctaButton"];
  backgroundImage: string;
}

/**
 * Hero section component with background image and call-to-action
 * @component
 * @param {HeroSectionProps} props - Component props
 * @returns {JSX.Element} Hero section component
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  title,
  subtitle,
  description,
  ctaButton,
  backgroundImage,
}): JSX.Element => {
  /**
   * Handle CTA button click with error boundary
   */
  const handleCTAClick = (): void => {
    try {
      ctaButton.onClick();
    } catch (error) {
      console.error("Error handling CTA click:", error);
    }
  };

  return (
    <section
      className="relative h-screen flex items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: `url(${backgroundImage})` }}
      aria-label="Hero section"
    >
      {/* Background overlay */}
      <Image
        src={backgroundImage}
        className="absolute inset-0 w-full h-full"
        alt="About Us Background"
        width={400}
        height={400}
      />

      <div className="relative z-10 text-center text-black px-4 max-w-4xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4"
        >
          {title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-xl md:text-2xl lg:text-3xl mb-6 font-light"
        >
          {subtitle}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-lg md:text-xl mb-8 max-w-2xl mx-auto"
        >
          {description}
        </motion.p>

        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleCTAClick}
          className="bg-[#EED7C4] hover:bg-amber-400 text-white font-semibold py-4 px-8 rounded-full text-lg shadow-lg transition-colors duration-300"
          aria-label="Start planning your wedding"
        >
          {ctaButton.text}
        </motion.button>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
      >
        <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-1 h-3 bg-white rounded-full mt-2"
          />
        </div>
      </motion.div>
    </section>
  );
};
