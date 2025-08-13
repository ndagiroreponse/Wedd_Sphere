"use client";

import { motion } from "framer-motion";
import Image from "next/image";

const themes = [
  {
    id: 1,
    title: "Rustic Charm",
    image: "/images/theme-rustic.jpeg",
    category: "Rustic",
  },
  {
    id: 2,
    title: "Modern Elegance",
    image: "/images/theme-modern.jpeg",
    category: "Modern",
  },
  {
    id: 3,
    title: "Beachside Bliss",
    image: "/images/theme-beach.jpeg",
    category: "Beach",
  },
  {
    id: 4,
    title: "Vintage Charm",
    image: "/images/theme-vintage.jpeg",
    category: "Vintage",
  },
];

export default function WeddingInspiration() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Wedding Inspiration
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover beautiful themes and ideas for your special day
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {themes.map((theme, index) => (
            <motion.div
              key={theme.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="group relative overflow-hidden rounded-lg shadow-lg"
            >
              <div className="relative h-64">
                <Image
                  src={theme.image}
                  alt={theme.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6">
                  <span className="inline-block px-3 py-1 text-sm font-medium text-white bg-primary/90 rounded-full mb-2">
                    {theme.category}
                  </span>
                  <h3 className="text-xl font-bold text-white">
                    {theme.title}
                  </h3>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
