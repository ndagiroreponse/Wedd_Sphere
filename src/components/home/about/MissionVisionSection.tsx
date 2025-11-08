import React, { JSX } from "react";
import { motion } from "framer-motion";
import { MissionVisionData } from "@/types/about/about.interface";

interface MissionVisionSectionProps {
  mission: MissionVisionData["mission"];
  vision: MissionVisionData["vision"];
}

/**
 * Mission and Vision section with animated cards
 * @component
 * @param {MissionVisionSectionProps} props - Component props
 * @returns {JSX.Element} Mission and Vision section component
 */
export const MissionVisionSection: React.FC<MissionVisionSectionProps> = ({
  mission,
  vision,
}): JSX.Element => {
  const cardVariants = {
    hidden: { opacity: 0, y: 50 },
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
      className="py-16 lg:py-24 bg-white"
      aria-labelledby="mission-vision-title"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          id="mission-vision-title"
          className="text-3xl md:text-4xl lg:text-5xl font-bold text-center text-gray-900 mb-16"
        >
          Mission & Vision
        </motion.h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Mission Card */}
          <motion.div
            variants={cardVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            whileHover={{ scale: 1.02 }}
            className="bg-gradient-to-br from-pink-50 to-purple-50 p-8 rounded-2xl shadow-lg border border-pink-100"
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-16 h-16 bg-[#EED7C4] rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <span className="text-2xl text-white">🎯</span>
              </motion.div>

              <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                {mission.title}
              </h3>

              <p className="text-lg text-gray-700 leading-relaxed">
                {mission.description}
              </p>
            </div>
          </motion.div>

          {/* Vision Card */}
          <motion.div
            variants={cardVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            whileHover={{ scale: 1.02 }}
            className="bg-gradient-to-br from-blue-50 to-cyan-50 p-8 rounded-2xl shadow-lg border border-blue-100"
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <span className="text-2xl text-white">👁️</span>
              </motion.div>

              <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                {vision.title}
              </h3>

              <p className="text-lg text-gray-700 leading-relaxed">
                {vision.description}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
