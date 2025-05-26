"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { IconType } from "react-icons";
import {
  FiHome,
  FiUsers,
  FiCalendar,
  FiPieChart,
  FiMessageSquare,
  FiHeart,
  FiCheckCircle,
  FiStar,
  FiSettings,
} from "react-icons/fi";
import { Expand, ListCollapseIcon } from "lucide-react";
import { useSession } from "next-auth/react";

// Define link types
interface SidebarLink {
  href: string;
  icon: IconType;
  label: string;
}

// Icon mapping for different roles
const iconMap: Record<string, IconType> = {
  dashboard: FiHome,
  users: FiUsers,
  vendors: FiUsers,
  bookings: FiCalendar,
  reports: FiPieChart,
  services: FiSettings,
  messages: FiMessageSquare,
  reviews: FiStar,
  "find-vendors": FiUsers,
  checklist: FiCheckCircle,
  favorites: FiHeart,
};

// Sidebar component
const Sidebar = ({
  role = "customer",
}: {
  role?: "admin" | "vendor" | "customer";
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const pathname = usePathname();

  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      //TODO: redirect to  or callback URL
      console.log("User is unauthenticated, redirecting to login page");
    } else if (status === "authenticated") {
      switch (session.user?.role) {
        case "ADMIN":
          router.push("/admin/dashboard");
          break;
        case "VENDOR":
          router.push("/vendor/dashboard");
          break;
        default:
          router.push("/dashboard");
      }
    }
  }, [status, session, router]);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  // Define links based on role
  const getLinks = (): SidebarLink[] => {
    const baseLinks = {
      admin: [
        {
          href: "/admin/dashboard",
          icon: iconMap.dashboard,
          label: "Dashboard",
        },
        { href: "/admin/users", icon: iconMap.users, label: "Users" },
        { href: "/admin/vendors", icon: iconMap.vendors, label: "Vendors" },
        { href: "/admin/bookings", icon: iconMap.bookings, label: "Bookings" },
        { href: "/admin/reports", icon: iconMap.reports, label: "Reports" },
      ],
      vendor: [
        {
          href: "/vendor/dashboard",
          icon: iconMap.dashboard,
          label: "Dashboard",
        },
        { href: "/vendor/bookings", icon: iconMap.bookings, label: "Bookings" },
        { href: "/vendor/services", icon: iconMap.services, label: "Services" },
        { href: "/vendor/messages", icon: iconMap.messages, label: "Messages" },
        { href: "/vendor/reviews", icon: iconMap.reviews, label: "Reviews" },
      ],
      customer: [
        { href: "/dashboard", icon: iconMap.dashboard, label: "Dashboard" },
        {
          href: "/dashboard/vendors",
          icon: iconMap["find-vendors"],
          label: "Find Vendors",
        },
        {
          href: "/dashboard/bookings",
          icon: iconMap.bookings,
          label: "My Bookings",
        },
        {
          href: "/dashboard/checklist",
          icon: iconMap.checklist,
          label: "Checklist",
        },
        {
          href: "/dashboard/favorites",
          icon: iconMap.favorites,
          label: "Favorites",
        },
      ],
    };

    return baseLinks[role] || baseLinks.customer;
  };

  const links = getLinks();
  if (!isMounted) {
    return (
      <aside className="h-screen bg-white dark:bg-gray-800 shadow-md w-64">
        <div className="flex flex-col h-full">
          {/* Loading skeleton */}
          <div className="p-4">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          </div>
          <nav className="flex-1 overflow-y-auto p-2 space-y-2">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"
              />
            ))}
          </nav>
        </div>
      </aside>
    );
  }
  return (
    <aside
      className={`h-screen bg-white dark:bg-gray-800 shadow-md transition-all duration-300 ease-in-out ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Toggle button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-4 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          {isCollapsed ? (
            <Expand className="w-6 h-6 mx-auto" />
          ) : (
            <span className="flex items-center justify-between">
              <span className="font-semibold">WeddingVendor</span>
              <ListCollapseIcon className="w-6 h-6" />
            </span>
          )}
        </button>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto">
          <ul className="space-y-1 p-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>
                  <motion.div
                    whileHover={{ scale: isCollapsed ? 1.1 : 1.05 }}
                    className={`flex items-center p-3 rounded-lg transition-colors ${
                      pathname === link.href
                        ? "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    <link.icon
                      className={`flex-shrink-0 ${
                        isCollapsed ? "w-6 h-6 mx-auto" : "w-5 h-5"
                      }`}
                    />
                    <AnimatePresence>
                      {!isCollapsed && (
                        <motion.span
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.2 }}
                          className="ml-3"
                        >
                          {link.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
