import React, { JSX, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GallerySectionData } from "@/types/about/about.interface";
import Image from "next/image";
import { PlayPauseIcon } from "@heroicons/react/20/solid";

interface GallerySectionProps {
  media: GallerySectionData["media"];
  video?: GallerySectionData["video"];
}

/**
 * Gallery section with image grid and video player
 * @component
 * @param {GallerySectionProps} props - Component props
 * @returns {JSX.Element} Gallery section component
 */
export const GallerySection: React.FC<GallerySectionProps> = ({
  media,
  video,
}): JSX.Element => {
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);

  /**
   * Handle media item click to open lightbox
   */
  const handleMediaClick = (mediaId: string): void => {
    try {
      setSelectedMedia(mediaId);
    } catch (error) {
      console.error("Error handling media click:", error);
    }
  };

  /**
   * Handle video play/pause
   */
  const handleVideoToggle = (): void => {
    try {
      setIsVideoPlaying(!isVideoPlaying);
    } catch (error) {
      console.error("Error toggling video:", error);
    }
  };

  /**
   * Close lightbox
   */
  const closeLightbox = (): void => {
    setSelectedMedia(null);
    setIsVideoPlaying(false);
  };

  return (
    <section
      className="py-16 lg:py-24 bg-white"
      aria-labelledby="gallery-title"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          id="gallery-title"
          className="text-3xl md:text-4xl lg:text-5xl font-bold text-center text-gray-900 mb-16"
        >
          Gallery
        </motion.h2>

        {/* Video Section */}
        {video && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16 max-w-4xl mx-auto"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-black">
              {!isVideoPlaying ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="relative cursor-pointer"
                  onClick={handleVideoToggle}
                  aria-label="Play introduction video"
                >
                  <Image
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-64 md:h-96 object-cover opacity-70"
                    width={1280}
                    height={720}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm"
                    >
                      <div>
                        <PlayPauseIcon className="w-10 h-10 fill-red-700 border-none" />
                      </div>
                    </motion.button>
                  </div>
                </motion.div>
              ) : (
                <motion.video
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full h-64 md:h-96 object-cover"
                  controls
                  autoPlay
                  onEnded={() => setIsVideoPlaying(false)}
                >
                  <source src={video.url} type="video/mp4" />
                  Your browser does not support the video tag.
                </motion.video>
              )}
            </div>
          </motion.div>
        )}

        {/* Image Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto"
        >
          {media.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              className="relative aspect-square rounded-xl overflow-hidden shadow-lg cursor-pointer group"
              onClick={() => handleMediaClick(item.id)}
            >
              <Image
                src={item.url}
                alt={item.alt}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                width={1000}
                height={1000}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Lightbox */}
        <AnimatePresence>
          {selectedMedia && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-opacity-90 z-50 flex items-center justify-center p-4"
              onClick={closeLightbox}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="relative max-w-4xl max-h-full"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={closeLightbox}
                  className="absolute -top-12 right-0 text-white text-2xl p-2 hover:text-gray-300 transition-colors"
                  aria-label="Close lightbox"
                >
                  ✕
                </button>
                <Image
                  src={media.find((m) => m.id === selectedMedia)?.url || ""}
                  alt={media.find((m) => m.id === selectedMedia)?.alt || ""}
                  className="max-w-full max-h-full object-contain rounded-lg"
                  width={1000}
                  height={1000}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
