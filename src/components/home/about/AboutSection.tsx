import React, { JSX } from "react";
import { motion } from "framer-motion";

interface AboutSectionProps {
  title: string;
  content: string;
  mission: string;
}

/**
 * About section component displaying company information and mission
 * @component
 * @param {AboutSectionProps} props - Component props
 * @returns {JSX.Element} About section component
 */
export const AboutSection: React.FC<AboutSectionProps> = ({
  title,
  content,
  mission,
}): JSX.Element => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
      },
    },
  };

  return (
    <section
      className="py-16 lg:py-24 bg-gray-50"
      aria-labelledby="about-title"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="max-w-4xl mx-auto"
        >
          <motion.h2
            variants={itemVariants}
            id="about-title"
            className="text-3xl md:text-4xl lg:text-5xl font-bold text-center text-gray-900 mb-12"
          >
            {title}
          </motion.h2>

          <motion.div variants={itemVariants} className="space-y-8">
            <p className="text-lg md:text-xl text-gray-700 leading-relaxed text-center">
              {content}
            </p>

            <motion.div
              variants={itemVariants}
              className="bg-white p-8 rounded-2xl shadow-lg border-l-4 border-[#EED7C4]"
            >
              <p className="text-lg md:text-xl text-gray-800 italic font-medium text-center">
                {mission}
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
