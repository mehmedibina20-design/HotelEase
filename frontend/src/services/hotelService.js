
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
});


// Get all hotels
export const getHotels = async () => {
  const response = await API.get("/hotels");
  return response.data.data;
};

// Get one hotel by ID
export const getHotelById = async (id) => {
  const response = await API.get(`/hotels/${id}`);
  return response.data.data;
};

// Get rooms belonging to a specific hotel
export const getRoomsByHotelId = async (hotelId) => {
  const response = await API.get("/rooms");

  return response.data.data.filter(
    (room) => Number(room.hotelId) === Number(hotelId)
  );
};

export default API;
