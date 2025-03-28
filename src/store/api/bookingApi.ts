import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Booking } from "@/types/booking";

export const bookingApi = createApi({
  reducerPath: "bookingApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api/" }),
  endpoints: (builder) => ({
    createBooking: builder.mutation({
      query: (bookingData) => ({
        url: "bookings",
        method: "POST",
        body: bookingData,
      }),
    }),
    getBookings: builder.query<Booking[], void>({
      query: () => "bookings",
    }),
  }),
});

export const { useCreateBookingMutation, useGetBookingsQuery } = bookingApi;
