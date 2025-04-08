import { FiBell, FiSearch, FiUser } from "react-icons/fi";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function CustomerHeader() {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search vendors or services..."
              className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
            <FiBell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
          <ThemeToggle />
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white">
              <FiUser className="w-4 h-4" />
            </div>
            <span className="font-medium">Customer</span>
          </div>
        </div>
      </div>
    </header>
  );
}
