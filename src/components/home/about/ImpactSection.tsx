import React, { JSX } from "react";
import { motion } from "framer-motion";
import { ImpactStat } from "@/types/about/about.interface";

interface ImpactSectionProps {
  stats: ImpactStat[];
}

/**
 * Impact section displaying statistics with counting animations
 * @component
 * @param {ImpactSectionProps} props - Component props
 * @returns {JSX.Element} Impact section component
 */
export const ImpactSection: React.FC<ImpactSectionProps> = ({
  stats,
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
      className="py-16 lg:py-24 bg-gradient-to-r from-amber-200 to-[#EED7C4]"
      aria-labelledby="impact-title"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          id="impact-title"
          className="text-3xl md:text-4xl lg:text-5xl font-bold text-center text-white mb-16"
        >
          Our Impact
        </motion.h2>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto"
        >
          {stats.map((stat) => (
            <motion.div
              key={stat.id}
              variants={itemVariants}
              className="text-center text-white"
            >
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 200 }}
                className="text-4xl mb-4"
                aria-hidden="true"
              >
                {stat.icon}
              </motion.div>

              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  delay: 0.2,
                }}
                className="text-4xl md:text-5xl lg:text-6xl font-bold mb-2"
              >
                {stat.value}
              </motion.div>

              <p className="text-black text-lg md:text-xl opacity-90">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
