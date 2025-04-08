import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Vendor } from "@/types/vendor";

export const vendorApi = createApi({
  reducerPath: "vendorApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api/" }),
  tagTypes: ["Vendor"],
  endpoints: (builder) => ({
    getVendors: builder.query<Vendor[], void>({
      query: () => "vendors",
      providesTags: ["Vendor"],
    }),
    addVendor: builder.mutation<Vendor, Partial<Vendor>>({
      query: (body) => ({
        url: "vendors",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Vendor"],
    }),
    updateVendor: builder.mutation<
      Vendor,
      Partial<Vendor> & Pick<Vendor, "id">
    >({
      query: ({ id, ...patch }) => ({
        url: `vendors/${id}`,
        method: "PUT",
        body: patch,
      }),
      invalidatesTags: ["Vendor"],
    }),
    deleteVendor: builder.mutation<{ success: boolean; id: string }, string>({
      query: (id) => ({
        url: `vendors/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Vendor"],
    }),
  }),
});

export const {
  useGetVendorsQuery,
  useAddVendorMutation,
  useUpdateVendorMutation,
  useDeleteVendorMutation,
} = vendorApi;
