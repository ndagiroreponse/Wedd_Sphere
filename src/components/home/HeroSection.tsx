"use client";

import { motion } from "framer-motion";
import { Button } from "../ui/button";
import SearchBar from "../common/SearchBar";
import Link from "next/link";

const HeroSection = () => {
  return (
    <section className="relative h-screen w-full">
      <div className="absolute inset-0 bg-black/50 z-0" />
      <video
        autoPlay
        loop
        muted
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source src="/videos/hero-background.mp4" type="video/mp4" />
      </video>

      <div className="relative z-10 h-full flex flex-col justify-center items-center text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Find Your Perfect Wedding Vendors
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full max-w-2xl"
        >
          <SearchBar placeholder="Search for venues, photographers, etc..." />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-8 flex gap-4"
        >
          <Link href="/vendors">
            <Button className="shadow shadow-black bg-white">
              Browse Vendors
            </Button>
          </Link>
          <Link href="/inspiration">
            <Button
              variant="secondary"
              className="shadow shadow-black bg-[#EED7C4]"
            >
              Get Inspired
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};
export default HeroSection;
