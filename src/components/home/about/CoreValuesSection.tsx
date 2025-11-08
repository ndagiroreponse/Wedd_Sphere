import React, { JSX } from "react";
import { motion } from "framer-motion";
import { CoreValue } from "@/types/about/about.interface";

interface CoreValuesSectionProps {
  values: CoreValue[];
}

/**
 * Core Values section with animated value cards and icons
 * @component
 * @param {CoreValuesSectionProps} props - Component props
 * @returns {JSX.Element} Core Values section component
 */
export const CoreValuesSection: React.FC<CoreValuesSectionProps> = ({
  values,
}): JSX.Element => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5,
      },
    },
  };

  return (
    <section
      className="py-16 lg:py-24 bg-gray-50"
      aria-labelledby="core-values-title"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          id="core-values-title"
          className="text-3xl md:text-4xl lg:text-5xl font-bold text-center text-gray-900 mb-16"
        >
          Core Values
        </motion.h2>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto"
        >
          {values.map((value, index) => (
            <motion.div
              key={value.id}
              variants={itemVariants}
              whileHover={{
                scale: 1.05,
                y: -5,
                transition: { duration: 0.2 },
              }}
              className="bg-white p-6 rounded-xl shadow-md border border-gray-100 text-center group hover:shadow-lg transition-shadow duration-300"
            >
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                whileInView={{ scale: 1, rotate: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: index * 0.1,
                  type: "spring",
                  stiffness: 200,
                }}
                className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300"
                aria-hidden="true"
              >
                {value.icon}
              </motion.div>

              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {value.title}
              </h3>

              <p className="text-gray-600 leading-relaxed">
                {value.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
