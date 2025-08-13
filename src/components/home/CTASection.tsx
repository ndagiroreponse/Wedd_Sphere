"use client";

import { motion } from "framer-motion";

const CTASection = () => {
  return (
    <section className="bg-pink-600 text-white py-16 text-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <h2 className="text-4xl font-bold mb-6">
          Ready to Plan Your Dream Wedding?
        </h2>
        <p className="text-xl mb-10">
          Discover, connect, and create the perfect wedding experience
        </p>
        <button className="bg-white text-pink-600 px-10 py-4 rounded-full text-lg font-semibold hover:bg-gray-100 transition">
          Get Started
        </button>
      </motion.div>
    </section>
  );
};

export default CTASection;
