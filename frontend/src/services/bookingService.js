
import API from "./hotelService";

// Get bookings of the logged-in customer
export const getMyBookings = async () => {
  const token = localStorage.getItem("token");

  const response = await API.get("/bookings/my-bookings", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data.data;
};

// Get all bookings (Admin only)
export const getAllBookings = async () => {
  const token = localStorage.getItem("token");

  const response = await API.get("/bookings/all", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data.data;
};

// Create a new booking
export const createBooking = async (bookingData, idempotencyKey) => {
  const token = localStorage.getItem("token");

  const response = await API.post("/bookings", bookingData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Idempotency-Key": idempotencyKey,
    },
  });

  return response.data;
};

// Cancel a booking
export const cancelBooking = async (bookingId) => {
  const token = localStorage.getItem("token");

  const response = await API.patch(
    `/bookings/${bookingId}/cancel`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Update booking status (Admin only)
export const updateBookingStatus = async (bookingId, status) => {
  const token = localStorage.getItem("token");

  const response = await API.patch(
    `/bookings/${bookingId}/status`,
    { status },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};
