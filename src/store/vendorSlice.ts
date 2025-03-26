import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Vendor, Category } from "@/types/vendor";

interface VendorState {
  vendors: Vendor[];
  filteredVendors: Vendor[];
  selectedCategory: Category | null;
  searchQuery: string;
  loading: boolean;
  error: string | null;
}

const initialState: VendorState = {
  vendors: [],
  filteredVendors: [],
  selectedCategory: null,
  searchQuery: "",
  loading: false,
  error: null,
};

const vendorSlice = createSlice({
  name: "vendors",
  initialState,
  reducers: {
    setVendors(state, action: PayloadAction<Vendor[]>) {
      state.vendors = action.payload;
      state.filteredVendors = action.payload;
    },
    filterByCategory(state, action: PayloadAction<Category>) {
      state.selectedCategory = action.payload;
      state.filteredVendors = state.vendors.filter(
        (vendor: Vendor) => vendor.category === action.payload
      );
    },
    searchVendors(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload.toLowerCase();
      state.filteredVendors = state.vendors.filter((vendor) =>
        vendor.businessName.toLowerCase().includes(state.searchQuery)
      );
    },
    resetFilters(state) {
      state.selectedCategory = null;
      state.searchQuery = "";
      state.filteredVendors = state.vendors;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
  },
});

export const {
  setVendors,
  filterByCategory,
  searchVendors,
  resetFilters,
  setLoading,
  setError,
} = vendorSlice.actions;

export default vendorSlice.reducer;
