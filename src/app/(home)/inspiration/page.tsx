"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  TrendingUp,
  DollarSign,
  Book,
  MapPin,
  Users,
  Share2,
  Download,
} from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";

interface Wedding {
  id: number;
  couple: string;
  theme: string;
  category: string;
  location: string;
  budget: string;
  guests: number;
  images: string[];
  story: string;
  highlights: string[];
  vendors: string[];
}

interface MoodBoard {
  id: number;
  name: string;
  description: string;
  colors: string[];
  category: string;
  images: string[];
  elements: string[];
  style: string;
}

const InspirationPage = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedWedding, setSelectedWedding] = useState<Wedding | null>(null);
  const [selectedMoodBoard, setSelectedMoodBoard] = useState<MoodBoard | null>(
    null
  );
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const categories = [
    { id: "all", name: "All Inspirations", icon: Sparkles },
    { id: "traditional", name: "Traditional Rwandan", icon: Book },
    { id: "modern", name: "Modern Chic", icon: TrendingUp },
    { id: "eco", name: "Eco-Friendly", icon: Heart },
    { id: "budget", name: "Budget-Friendly", icon: DollarSign },
  ];

  const realWeddings = [
    {
      id: 1,
      couple: "Aisha & Jean",
      theme: "Traditional Rwandan Elegance",
      category: "traditional",
      location: "Kigali",
      budget: "15M RWF",
      guests: 250,
      images: [
        "/images/traditional-rwandan-elegance-ceremony.jpeg",
        "/images/traditional-rwandan-elegance-attire.jpeg",
        "/images/traditional-rwandan-elegance-dance.jpeg",
      ],
      story:
        "A beautiful blend of traditional gusaba ceremony with modern elegance. The couple incorporated traditional Umushanana attire with contemporary design elements.",
      highlights: [
        "Traditional Umushanana",
        "Cultural Dance Performance",
        "Local Cuisine",
        "Gusaba Ceremony",
      ],
      vendors: ["Kigali Venue Co.", "Traditional Caterers", "Cultural Dancers"],
    },
    {
      id: 2,
      couple: "Grace & Patrick",
      theme: "Modern Garden Romance",
      category: "modern",
      location: "Rubavu",
      budget: "20M RWF",
      guests: 180,
      images: [
        "/images/modern-garden-romance-couple-lake.jpeg",
        "/images/modern-garden-romance-arch-setup.jpeg",
        "/images/modern-garden-romance-reception-night.jpeg",
      ],
      story:
        "An intimate garden wedding with contemporary design elements overlooking Lake Kivu.",
      highlights: [
        "Floral Arch",
        "String Lights",
        "Minimalist Decor",
        "Lake View",
      ],
      vendors: ["Lakeview Gardens", "Modern Florals", "String Quartet"],
    },
    {
      id: 3,
      couple: "Sarah & David",
      theme: "Sustainable Celebration",
      category: "eco",
      location: "Musanze",
      budget: "8M RWF",
      guests: 120,
      images: [
        "/images/eco-garden-wedding-forest-ceremony.jpeg",
        "/images/eco-garden-wedding-decor-details.jpeg",
        "/images/eco-garden-wedding-couple-portrait.jpeg",
      ],
      story:
        "An eco-conscious wedding celebrating nature and sustainability in the heart of Musanze.",
      highlights: [
        "Digital Invitations",
        "Local Flowers",
        "Zero Waste Catering",
        "Eco Decor",
      ],
      vendors: ["Eco Events Rwanda", "Local Farmers", "Sustainable Design"],
    },
  ];

  const moodBoards = [
    {
      id: 1,
      name: "Traditional Rwandan Elegance",
      description: "Blend traditional elements with modern sophistication",
      colors: ["#B8860B", "#8B0000", "#FFFFFF", "#000000"],
      category: "traditional",
      images: [
        "/images/moodboard-rwanda-umushanana-style.jpeg",
        "/images/moodboard-rwanda-cultural-patterns.jpeg",
        "/images/moodboard-rwanda-table-decor.jpeg",
        "/images/moodboard-rwanda-bride-groom.jpeg",
      ],
      elements: [
        "Umushanana",
        "Traditional Patterns",
        "Gold Accents",
        "Red & Black",
      ],
      style: "Cultural Sophistication",
    },
    {
      id: 2,
      name: "Modern Kigali Chic",
      description: "Contemporary elegance with urban flair",
      colors: ["#FFB6C1", "#C0C0C0", "#FFFFFF", "#2C3E50"],
      category: "modern",
      images: [
        "/images/moodboard-modern-garden-floral-arch.jpeg",
        "/images/moodboard-modern-garden-table-decor.jpeg",
        "/images/moodboard-modern-garden-lake-view.jpeg",
      ],
      elements: [
        "Minimalist Decor",
        "Metallic Accents",
        "Clean Lines",
        "Urban Views",
      ],
      style: "Modern Minimalism",
    },
    {
      id: 3,
      name: "Eco-Friendly Garden",
      description: "Sustainable beauty in natural settings",
      colors: ["#90EE90", "#8B4513", "#F5F5DC", "#228B22"],
      category: "eco",
      images: [
        "/images/moodboard-eco-garden-natural-materials.jpeg",
        "/images/moodboard-eco-garden-flower-arrangements.jpeg",
        "/images/moodboard-eco-garden-zero-waste-decor.jpeg",
      ],
      elements: [
        "Natural Materials",
        "Local Flowers",
        "Eco Decor",
        "Outdoor Setting",
      ],
      style: "Rustic Sustainability",
    },
    {
      id: 4,
      name: "Budget Elegance",
      description: "Beautiful celebrations without breaking the bank",
      colors: ["#DDA0DD", "#FFD700", "#FFFFFF", "#9370DB"],
      category: "budget",
      images: [
        "/images/budget-elegance-diy-setup.jpeg",
        "/images/budget-elegance-bride-groom.jpeg",
        "/images/budget-elegance-night-lights.jpeg",
      ],
      elements: [
        "DIY Decor",
        "Smart Planning",
        "Local Vendors",
        "Creative Solutions",
      ],
      style: "Affordable Luxury",
    },
  ];

  const trends = [
    {
      title: "Digital Invitations",
      description:
        "Save costs and the environment with beautiful digital invites",
      icon: "📱",
      category: "eco",
    },
    {
      title: "Drone Photography",
      description: "Capture stunning aerial views of your celebration",
      icon: "🚁",
      category: "modern",
    },
    {
      title: "Sustainable Weddings",
      description: "Eco-conscious celebrations gaining popularity",
      icon: "🌱",
      category: "eco",
    },
    {
      title: "Micro Weddings",
      description: "Intimate gatherings under 50 guests",
      icon: "👥",
      category: "budget",
    },
  ];

  const filteredWeddings =
    selectedCategory === "all"
      ? realWeddings
      : realWeddings.filter((w) => w.category === selectedCategory);

  const filteredMoodBoards =
    selectedCategory === "all"
      ? moodBoards
      : moodBoards.filter((m) => m.category === selectedCategory);

  const filteredTrends =
    selectedCategory === "all"
      ? trends
      : trends.filter((t) => t.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-purple-50 to-blue-50">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative h-96 bg-gradient-to-r from-[#EED7C4] via-purple-500 to-indigo-500 overflow-hidden"
      >
        <div className="absolute inset-0 bg-black/40" />
        <motion.div
          className="absolute inset-0"
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{ duration: 20, repeat: Infinity, repeatType: "reverse" }}
          style={{
            backgroundImage: "url('/api/placeholder/1920/400')",
            backgroundSize: "cover",
            opacity: 0.3,
          }}
        />

        <div className="relative z-10 h-full flex flex-col justify-center items-center text-center px-4">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              Wedding Inspiration
            </h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-2xl mb-8">
              Discover beautiful ideas, cultural traditions, and real wedding
              stories for your perfect day
            </p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-center justify-center gap-4 text-white/80"
            >
              <Sparkles className="w-5 h-5" />
              <span>
                Real Stories • Cultural Traditions • Budget Ideas • Modern
                Trends
              </span>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* Category Filter */}
      <section className="py-8 bg-white/80 backdrop-blur-sm shadow-lg sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <motion.button
                  key={cat.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-3 px-6 py-3 rounded-full whitespace-nowrap transition-all border-2 ${
                    selectedCategory === cat.id
                      ? "bg-gradient-to-r from-[#EED7C4] to-purple-500 text-white shadow-lg border-transparent"
                      : "bg-white text-gray-700 border-gray-200 hover:border-pink-300"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {cat.name}
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        {/* Real Wedding Stories */}
        <section className="mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-8"
          >
            <h2 className="text-4xl font-bold bg-gradient-to-r from-[#EED7C4] to-purple-600 bg-clip-text text-transparent">
              Real Wedding Stories
            </h2>
            <span className="text-gray-500">
              {filteredWeddings.length} stories
            </span>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredWeddings.map((wedding, index) => (
              <motion.div
                key={wedding.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="bg-white rounded-2xl shadow-xl overflow-hidden cursor-pointer group"
                onClick={() => setSelectedWedding(wedding)}
              >
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src={wedding.images[0]}
                    alt={wedding.couple}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    width={400}
                    height={256}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <h3 className="text-2xl font-bold">{wedding.couple}</h3>
                    <p className="text-sm opacity-90">{wedding.location}</p>
                  </div>
                  <motion.div
                    className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2"
                    whileHover={{ scale: 1.1 }}
                  >
                    <Heart className="w-5 h-5 text-[#EED7C4]" />
                  </motion.div>
                </div>

                <div className="p-6">
                  <h4 className="font-bold text-xl mb-2 text-gray-800">
                    {wedding.theme}
                  </h4>
                  <p className="text-gray-600 mb-4 line-clamp-2">
                    {wedding.story}
                  </p>

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        {wedding.budget}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {wedding.guests} guests
                      </span>
                    </div>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {wedding.location}
                    </span>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    {wedding.highlights.slice(0, 3).map((highlight, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-gradient-to-r from-pink-100 to-purple-100 text-[#EED7C4] rounded-full text-xs font-medium"
                      >
                        {highlight}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Mood Boards */}
        <section className="mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-8"
          >
            <h2 className="text-4xl font-bold bg-gradient-to-r from-[#EED7C4] to-purple-600 bg-clip-text text-transparent">
              Curated Mood Boards
            </h2>
            <span className="text-gray-500">
              {filteredMoodBoards.length} boards
            </span>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            {filteredMoodBoards.map((board, index) => (
              <motion.div
                key={board.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className="bg-white rounded-2xl shadow-xl overflow-hidden cursor-pointer group"
                onClick={() => setSelectedMoodBoard(board)}
              >
                <div className="relative h-48">
                  <div className="flex h-full">
                    {board.images.map((img: string, imgIndex: number) => (
                      <div
                        key={imgIndex}
                        className="flex-1 relative overflow-hidden"
                      >
                        <Image
                          src={img}
                          alt={`${board.name} ${imgIndex + 1}`}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-xl text-gray-800 mb-2">
                        {board.name}
                      </h3>
                      <p className="text-gray-600 text-sm">
                        {board.description}
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-gradient-to-r from-[#EED7C4] to-purple-500 text-white rounded-full text-sm font-medium">
                      {board.style}
                    </span>
                  </div>

                  {/* Color Palette */}
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Color Palette
                    </p>
                    <div className="flex gap-2">
                      {board.colors.map((color: string, i: number) => (
                        <motion.div
                          key={i}
                          whileHover={{ scale: 1.2, y: -2 }}
                          className="w-8 h-8 rounded-lg shadow-md border"
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Design Elements */}
                  <div className="flex gap-2 flex-wrap">
                    {board.elements
                      .slice(0, 3)
                      .map((element: string, i: number) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs"
                        >
                          {element}
                        </span>
                      ))}
                    {board.elements.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-500 rounded-md text-xs">
                        +{board.elements.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Trending Ideas */}
        <section>
          <motion.h2
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-4xl font-bold mb-8 bg-gradient-to-r from-[#EED7C4] to-purple-600 bg-clip-text text-transparent"
          >
            <TrendingUp className="inline w-8 h-8 mr-3" />
            Trending Now
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredTrends.map((trend, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-gradient-to-br from-[#EED7C4] to-purple-500 text-white rounded-2xl p-6 shadow-xl"
              >
                <div className="text-4xl mb-4">{trend.icon}</div>
                <h3 className="font-bold text-xl mb-3">{trend.title}</h3>
                <p className="text-white/90 text-sm leading-relaxed">
                  {trend.description}
                </p>
              </motion.div>
            ))}
          </div>
        </section>
      </div>

      {/* Wedding Detail Modal */}
      <AnimatePresence>
        {selectedWedding && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => {
              setSelectedWedding(null);
              setCurrentImageIndex(0);
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-96">
                <Image
                  src={selectedWedding.images[currentImageIndex]}
                  alt={selectedWedding.couple}
                  fill
                  className="object-cover"
                />
                <button
                  onClick={() =>
                    setCurrentImageIndex(
                      (currentImageIndex - 1 + selectedWedding.images.length) %
                        selectedWedding.images.length
                    )
                  }
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 rounded-full p-3 hover:bg-white transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={() =>
                    setCurrentImageIndex(
                      (currentImageIndex + 1) % selectedWedding.images.length
                    )
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 rounded-full p-3 hover:bg-white transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
                <button
                  onClick={() => {
                    setSelectedWedding(null);
                    setCurrentImageIndex(0);
                  }}
                  className="absolute top-4 right-4 bg-white/90 rounded-full p-2 hover:bg-white transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="p-8">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                      {selectedWedding.couple}
                    </h2>
                    <p className="text-xl text-[#EED7C4] font-semibold">
                      {selectedWedding.theme}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Share2 className="w-4 h-4 mr-2" />
                      Share
                    </Button>
                    <Button variant="outline" size="sm">
                      <Heart className="w-4 h-4 mr-2" />
                      Save
                    </Button>
                  </div>
                </div>

                <p className="text-gray-600 text-lg leading-relaxed mb-8">
                  {selectedWedding.story}
                </p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-sm text-gray-500">Budget</p>
                    <p className="font-bold text-lg text-gray-900">
                      {selectedWedding.budget}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-sm text-gray-500">Guests</p>
                    <p className="font-bold text-lg text-gray-900">
                      {selectedWedding.guests}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-bold text-lg text-gray-900">
                      {selectedWedding.location}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-sm text-gray-500">Category</p>
                    <p className="font-bold text-lg text-gray-900 capitalize">
                      {selectedWedding.category}
                    </p>
                  </div>
                </div>

                <div className="mb-8">
                  <h3 className="font-bold text-xl mb-4 text-gray-900">
                    Wedding Highlights
                  </h3>
                  <div className="flex gap-3 flex-wrap">
                    {selectedWedding.highlights.map(
                      (highlight: string, i: number) => (
                        <span
                          key={i}
                          className="px-4 py-2 bg-gradient-to-r from-pink-100 to-purple-100 text-[#EED7C4] rounded-full font-medium"
                        >
                          {highlight}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {selectedWedding.vendors && (
                  <div>
                    <h3 className="font-bold text-xl mb-4 text-gray-900">
                      Featured Vendors
                    </h3>
                    <div className="flex gap-3 flex-wrap">
                      {selectedWedding.vendors.map(
                        (vendor: string, i: number) => (
                          <span
                            key={i}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full"
                          >
                            {vendor}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mood Board Detail Modal */}
      <AnimatePresence>
        {selectedMoodBoard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedMoodBoard(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-8">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                      {selectedMoodBoard.name}
                    </h2>
                    <p className="text-lg text-gray-600">
                      {selectedMoodBoard.description}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Save Board
                    </Button>
                  </div>
                </div>

                {/* Color Palette */}
                <div className="mb-8">
                  <h3 className="font-bold text-xl mb-4 text-gray-900">
                    Color Palette
                  </h3>
                  <div className="flex gap-4">
                    {selectedMoodBoard.colors.map(
                      (color: string, i: number) => (
                        <motion.div
                          key={i}
                          whileHover={{ scale: 1.1 }}
                          className="text-center"
                        >
                          <div
                            className="w-16 h-16 rounded-lg shadow-lg mb-2 border"
                            style={{ backgroundColor: color }}
                          />
                          <p className="text-sm font-medium text-gray-700">
                            {color}
                          </p>
                        </motion.div>
                      )
                    )}
                  </div>
                </div>

                {/* Design Elements */}
                <div className="mb-8">
                  <h3 className="font-bold text-xl mb-4 text-gray-900">
                    Design Elements
                  </h3>
                  <div className="flex gap-3 flex-wrap">
                    {selectedMoodBoard.elements.map(
                      (element: string, i: number) => (
                        <span
                          key={i}
                          className="px-4 py-2 bg-gradient-to-r from-[#EED7C4] to-purple-500 text-white rounded-full font-medium"
                        >
                          {element}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {/* Style Images */}
                <div>
                  <h3 className="font-bold text-xl mb-4 text-gray-900">
                    Inspiration Images
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {selectedMoodBoard.images.map((img: string, i: number) => (
                      <motion.div
                        key={i}
                        whileHover={{ scale: 1.05 }}
                        className="relative h-48 rounded-xl overflow-hidden"
                      >
                        <Image
                          src={img}
                          alt={`${selectedMoodBoard.name} inspiration ${i + 1}`}
                          fill
                          className="object-cover"
                        />
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InspirationPage;
