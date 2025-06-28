"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { categories } from "@/lib/data/categories";
import { Input } from "../ui/input";

export default function AdvancedSearch() {
  const router = useRouter();
  const [searchParams, setSearchParams] = useState({
    query: "",
    category: "",
    minPrice: "",
    maxPrice: "",
    location: "",
  });

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchParams.query) params.append("query", searchParams.query);
    if (searchParams.category) params.append("category", searchParams.category);
    if (searchParams.minPrice) params.append("minPrice", searchParams.minPrice);
    if (searchParams.maxPrice) params.append("maxPrice", searchParams.maxPrice);
    if (searchParams.location) params.append("location", searchParams.location);

    router.push(`/vendors?${params.toString()}`);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Search</label>
          <Input
            type="text"
            className="w-full p-2 border rounded"
            value={searchParams.query}
            onChange={(e) =>
              setSearchParams({ ...searchParams, query: e.target.value })
            }
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select
            className="w-full p-2 border rounded"
            value={searchParams.category}
            onChange={(e) =>
              setSearchParams({ ...searchParams, category: e.target.value })
            }
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Min Price</label>
          <Input
            type="number"
            className="w-full p-2 border rounded"
            value={searchParams.minPrice}
            onChange={(e) =>
              setSearchParams({ ...searchParams, minPrice: e.target.value })
            }
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Max Price</label>
          <Input
            type="number"
            className="w-full p-2 border rounded"
            value={searchParams.maxPrice}
            onChange={(e) =>
              setSearchParams({ ...searchParams, maxPrice: e.target.value })
            }
          />
        </div>
      </div>

      <button
        onClick={handleSearch}
        className="mt-4 bg-indigo-600 text-white py-2 px-4 rounded hover:bg-indigo-700"
      >
        Search
      </button>
    </div>
  );
}
