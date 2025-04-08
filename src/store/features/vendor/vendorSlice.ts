import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Vendor, Category } from "@/types/vendor";

interface VendorState {
  vendors: Vendor[];
  filteredVendors: Vendor[];
  selectedCategory: Category | null;
  featuredVendors: Vendor[];
  selectedVendor: Vendor | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  searchQuery: string;
  loading: boolean;
  error: string | null;
}

const initialState: VendorState = {
  vendors: [],
  filteredVendors: [],
  selectedCategory: null,
  featuredVendors: [],
  selectedVendor: null,
  status: "idle",
  searchQuery: "",
  loading: false,
  error: null,
};

export const fetchVendors = createAsyncThunk(
  "vendor/fetchVendors",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/vendors");
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      return data.data;
    } catch (error) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
    }
  }
);

export const fetchFeaturedVendors = createAsyncThunk(
  "vendor/fetchFeaturedVendors",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/vendors?featured=true");
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      return data.data;
    } catch (error) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
    }
  }
);

export const fetchVendorById = createAsyncThunk(
  "vendor/fetchVendorById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/vendors/${id}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      return data.data;
    } catch (error) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
    }
  }
);

const vendorSlice = createSlice({
  name: "vendor",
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
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendors.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchVendors.fulfilled,
        (state, action: PayloadAction<Vendor[]>) => {
          state.status = "succeeded";
          state.vendors = action.payload;
        }
      )
      .addCase(fetchVendors.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })
      .addCase(
        fetchFeaturedVendors.fulfilled,
        (state, action: PayloadAction<Vendor[]>) => {
          state.featuredVendors = action.payload;
        }
      )
      .addCase(fetchVendorById.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchVendorById.fulfilled,
        (state, action: PayloadAction<Vendor>) => {
          state.status = "succeeded";
          state.selectedVendor = action.payload;
        }
      )
      .addCase(fetchVendorById.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      });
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
