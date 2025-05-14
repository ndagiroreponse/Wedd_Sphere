"use client";

import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Category } from "@prisma/client";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (query: string, categories: Category[]) => void;
  initialQuery?: string;
  initialCategories?: Category[];
}

export function SearchModal({
  isOpen,
  onClose,
  onSearch,
  initialQuery = "",
  initialCategories = [],
}: SearchModalProps) {
  const categories = Object.values(Category);
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategories, setSelectedCategories] =
    useState<Category[]>(initialCategories);

  const handleCategoryToggle = (category: Category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleSubmit = () => {
    onSearch(query, selectedCategories);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Advanced Search">
      <div className="space-y-6">
        <div>
          <SearchInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vendors, services..."
            className="w-full"
          />
        </div>

        <div>
          <h3 className="font-medium mb-3">Filter by Category</h3>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Badge
                key={category}
                variant={
                  selectedCategories.includes(category) ? "default" : "outline"
                }
                className="cursor-pointer"
                onClick={() => handleCategoryToggle(category)}
              >
                {category.replace("_", " ")}
              </Badge>
            ))}
          </div>
        </div>

        {selectedCategories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedCategories.map((category) => (
              <Badge
                key={category}
                className="flex items-center gap-1"
                onClick={() => handleCategoryToggle(category)}
              >
                {category.replace("_", " ")}
                <X className="h-3 w-3" />
              </Badge>
            ))}
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Search</Button>
        </div>
      </div>
    </Modal>
  );
}
