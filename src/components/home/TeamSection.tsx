"use client";

import { motion } from "framer-motion";
import Image from "next/image";

const teamMembers = [
  {
    id: 1,
    name: "NDAGIRO Reponse",
    position: "Chief Executive Officer (CEO)",
    bio: "Visionary leader driving UbukweHub's mission to transform the wedding industry.",
    image: "/images/team/ndagiro.jpg",
  },
  {
    id: 2,
    name: "ISHIMWE Sage",
    position: "Chief Financial Officer (CFO)",
    bio: "Financial expert steering sustainable growth and strategic investments.",
    image: "/images/team/sage.jpg",
  },
  {
    id: 3,
    name: "SHONGA Celine",
    position: "Director of Business Development",
    bio: "Business development leader expanding partnerships and market opportunities.",
    image: "/images/team/celine.jpg",
  },
  {
    id: 4,
    name: "SHYIRAMBERE Emmanuel",
    position: "Chief Technology Officer (CTO)",
    bio: "Technology expert building innovative solutions for seamless wedding planning.",
    image: "/images/team/emmanuel.jpg",
  },
  {
    id: 5,
    name: "KAYIGAMBA Blaise",
    position: "Chief Operations Officer (COO)",
    bio: "Operations strategist ensuring excellence in service delivery and partnerships.",
    image: "/images/team/blaise.jpg",
  },
];

const TeamSection = () => {
  return (
    <section className="py-16 bg-gradient-to-b from-pink-50 to-white">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Meet Our <span className="text-[#EED7C4]">Leadership Team</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            The dedicated professionals creating unforgettable wedding
            experiences
          </p>
        </motion.div>

        <div className="relative overflow-hidden">
          <div className="flex overflow-x-auto gap-6 pb-4 px-4 snap-x snap-mandatory scrollbar-hide">
            {teamMembers.map((member, index) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="flex-shrink-0 w-full sm:w-[calc(100%-2rem)] md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1rem)] snap-start bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                <div className="relative mx-auto mb-4 w-40 h-40 rounded-full overflow-hidden ring-4 ring-pink-400 ring-offset-2">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#EED7C4] to-pink-400 opacity-10 rounded-full" />
                  <div className="relative w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                    {member.image ? (
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        className="object-fill"
                      />
                    ) : (
                      <span className="text-4xl font-bold text-gray-400">
                        {member.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">
                    {member.name}
                  </h3>
                  <p className="text-[#EED7C4] text-sm font-medium mb-3">
                    {member.position}
                  </p>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {member.bio}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <style jsx global>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}</style>
      </div>
    </section>
  );
};

export default TeamSection;
