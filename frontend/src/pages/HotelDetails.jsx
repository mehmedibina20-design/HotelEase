
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Star,
  ArrowLeft,
  Users,
  BedDouble,
  Mail,
  Phone,
  CheckCircle,
  Hotel,
  CalendarDays,
  Loader2,
  X,
} from "lucide-react";

import {
  getHotelById,
  getRoomsByHotelId,
} from "../services/hotelService";

import { createBooking } from "../services/bookingService";

// Fotografite sipas tipit te dhomes
const roomImages = {
  deluxe:
    "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85",
  standard:
    "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=85",
  executive:
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85",
  family:
    "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=85",
  default:
    "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=85",
};

function getRoomImage(roomType) {
  const type = String(roomType || "").toLowerCase();

  if (type.includes("deluxe")) return roomImages.deluxe;
  if (type.includes("standard")) return roomImages.standard;
  if (type.includes("executive")) return roomImages.executive;
  if (type.includes("family")) return roomImages.family;

  return roomImages.default;
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function HotelDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Booking states
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [guests, setGuests] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  useEffect(() => {
    const fetchHotelDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const hotelData = await getHotelById(id);
        const roomData = await getRoomsByHotelId(id);

        setHotel(hotelData);
        setRooms(roomData);
      } catch (err) {
        console.error("Hotel details error:", err);

        setError(
          err.response?.status === 404
            ? "Hotel not found."
            : "Unable to load hotel details. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHotelDetails();
  }, [id]);

  const availableRooms = rooms.filter(
    (room) => room.status === "active"
  );

  // Open booking form for selected room
  const handleOpenBooking = (room) => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (!token || !user) {
      navigate("/login");
      return;
    }

    setSelectedRoom(room);
    setGuests(1);
    setCheckInDate("");
    setCheckOutDate("");
    setBookingError("");
    setBookingSuccess("");

    setTimeout(() => {
      document
        .getElementById("booking-form")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  };

  // Create booking
  const handleBookingSubmit = async (event) => {
    event.preventDefault();

    if (!selectedRoom) return;

    setBookingError("");
    setBookingSuccess("");

    if (!checkInDate || !checkOutDate) {
      setBookingError("Please select both check-in and check-out dates.");
      return;
    }

    if (checkInDate < getTodayDate()) {
      setBookingError("Check-in date cannot be in the past.");
      return;
    }

    if (checkOutDate <= checkInDate) {
      setBookingError("Check-out date must be after check-in date.");
      return;
    }

    if (
      Number(guests) < 1 ||
      Number(guests) > Number(selectedRoom.capacity)
    ) {
      setBookingError(
        `This room can accommodate up to ${selectedRoom.capacity} guests.`
      );
      return;
    }

    try {
      setBookingLoading(true);

      const bookingData = {
        roomId: selectedRoom.id,
        checkInDate,
        checkOutDate,
        guests: Number(guests),
      };

      const idempotencyKey =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `booking-${Date.now()}-${Math.random().toString(36).slice(2)}`;

      await createBooking(bookingData, idempotencyKey);

      setBookingSuccess("Your reservation has been created successfully!");

      setSelectedRoom(null);

      setTimeout(() => {
        navigate("/my-bookings");
      }, 1500);
    } catch (err) {
      console.error("Booking error:", err);

      setBookingError(
        err.response?.data?.message ||
          "Unable to complete your reservation. Please try again."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f6f1]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
          <p className="mt-5 text-sm text-slate-500">
            Preparing your hotel experience...
          </p>
        </div>
      </main>
    );
  }

  if (error || !hotel) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-6">
        <div className="text-center">
          <Hotel size={48} className="mx-auto text-amber-600" />

          <h1 className="mt-6 text-3xl font-semibold text-[#172536]">
            {error || "Hotel not found"}
          </h1>

          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#172536] px-7 py-3 text-sm font-semibold text-white transition hover:bg-amber-600"
          >
            <ArrowLeft size={17} />
            Back to Hotels
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f6f1]">

      {/* HEADER */}
      <header className="bg-[#101a25] px-6 py-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link
            to="/"
            className="text-2xl font-semibold tracking-wide text-white"
          >
            Hotel<span className="text-amber-400">Ease.</span>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-white/80 transition hover:text-amber-400"
          >
            <ArrowLeft size={17} />
            Back to Hotels
          </Link>
        </div>
      </header>

      {/* HOTEL HERO */}
      <section className="relative h-[420px] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2000&q=90"
          alt={hotel.name}
          className="h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#101a25]/90 via-[#101a25]/20 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-6 pb-12 lg:px-12">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-amber-400">
            Discover HotelEase
          </p>

          <h1 className="text-4xl font-semibold text-white sm:text-6xl">
            {hotel.name}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-white/80">
            <span className="flex items-center gap-2">
              <MapPin size={17} className="text-amber-400" />
              {hotel.address}, {hotel.city}, {hotel.country}
            </span>

            <span className="flex items-center gap-1">
              <Star size={17} className="fill-amber-400 text-amber-400" />
              {hotel.starRating} Star Hotel
            </span>
          </div>
        </div>
      </section>

      {/* HOTEL INFORMATION */}
      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-700">
              About This Property
            </p>

            <h2 className="mt-4 text-3xl font-light text-[#172536] sm:text-4xl">
              Experience Exceptional
              <span className="font-semibold italic"> Hospitality.</span>
            </h2>

            <p className="mt-6 text-base leading-8 text-slate-600">
              {hotel.description ||
                "Discover a comfortable and memorable stay with HotelEase."}
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <MapPin className="text-amber-600" size={25} />
                <h3 className="mt-4 font-semibold text-[#172536]">
                  Location
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  {hotel.city}, {hotel.country}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <Star className="text-amber-600" size={25} />
                <h3 className="mt-4 font-semibold text-[#172536]">
                  Hotel Rating
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  {hotel.starRating} out of 5 stars
                </p>
              </div>
            </div>
          </div>

          {/* CONTACT CARD */}
          <aside className="h-fit rounded-2xl bg-[#172536] p-8 text-white shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
              Hotel Information
            </p>

            <h3 className="mt-4 text-2xl font-semibold">
              Contact Details
            </h3>

            {hotel.contactEmail && (
              <div className="mt-8 flex items-center gap-4 border-b border-white/10 pb-5">
                <Mail className="text-amber-400" size={21} />
                <div>
                  <p className="text-xs text-white/50">Email</p>
                  <p className="mt-1 text-sm">{hotel.contactEmail}</p>
                </div>
              </div>
            )}

            {hotel.phone && (
              <div className="mt-5 flex items-center gap-4">
                <Phone className="text-amber-400" size={21} />
                <div>
                  <p className="text-xs text-white/50">Phone</p>
                  <p className="mt-1 text-sm">{hotel.phone}</p>
                </div>
              </div>
            )}

            <div className="mt-8 rounded-xl bg-white/5 p-5">
              <p className="text-sm leading-6 text-white/70">
                Discover your next exceptional stay with HotelEase.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* ROOMS SECTION */}
      <section className="bg-white px-6 py-20">
        <div className="mx-auto max-w-7xl lg:px-6">

          <div className="mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-700">
              Accommodation
            </p>

            <h2 className="mt-4 text-4xl font-light text-[#172536]">
              Explore Our
              <span className="font-semibold italic"> Rooms.</span>
            </h2>

            <p className="mt-4 text-sm text-slate-500">
              Choose the perfect room for your next stay.
            </p>
          </div>

          {availableRooms.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-[#f8f6f1] p-12 text-center">
              <BedDouble
                size={42}
                className="mx-auto text-amber-600"
              />

              <h3 className="mt-5 text-xl font-semibold text-[#172536]">
                No Available Rooms
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                There are currently no active rooms listed for this hotel.
              </p>
            </div>
          ) : (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">

              {availableRooms.map((room) => (
                <article
                  key={room.id}
                  className="group overflow-hidden rounded-2xl border border-slate-100 bg-[#f8f6f1] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* ROOM IMAGE */}
                  <div className="relative h-56 overflow-hidden bg-slate-200">
                    <img
                      src={getRoomImage(room.roomType)}
                      alt={room.roomType}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      onError={(event) => {
                        event.currentTarget.src = roomImages.default;
                      }}
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

                    <span className="absolute bottom-4 left-5 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-[#172536]">
                      {room.roomType}
                    </span>
                  </div>

                  {/* ROOM DETAILS */}
                  <div className="p-7">

                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-amber-100 px-4 py-2 text-xs font-semibold text-amber-800">
                        {room.roomType}
                      </span>

                      <span className="text-xs text-slate-400">
                        Room {room.roomNumber}
                      </span>
                    </div>

                    <h3 className="mt-5 text-2xl font-semibold text-[#172536]">
                      {room.roomType}
                    </h3>

                    <div className="mt-5 flex items-center gap-2 text-sm text-slate-500">
                      <Users size={17} className="text-amber-600" />
                      Up to {room.capacity} Guests
                    </div>

                    <div className="mt-7 flex items-end justify-between border-t border-slate-200 pt-6">
                      <div>
                        <p className="text-xs text-slate-400">
                          Price per night
                        </p>

                        <p className="mt-1 text-2xl font-semibold text-[#172536]">
                          €{Number(room.pricePerNight).toFixed(2)}
                        </p>
                      </div>

                      <span className="flex items-center gap-1 text-xs font-medium text-green-700">
                        <CheckCircle size={15} />
                        Active
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenBooking(room)}
                      className="mt-7 w-full rounded-full bg-[#172536] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-amber-600"
                    >
                      Book This Room
                    </button>

                  </div>
                </article>
              ))}

            </div>
          )}

          {/* BOOKING FORM */}
          {selectedRoom && (
            <div
              id="booking-form"
              className="mx-auto mt-16 max-w-3xl scroll-mt-10 rounded-3xl border border-slate-200 bg-[#f8f6f1] p-7 shadow-xl sm:p-10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700">
                    Complete Your Reservation
                  </p>

                  <h2 className="mt-3 text-3xl font-semibold text-[#172536]">
                    Book Your Stay
                  </h2>

                  <p className="mt-3 text-sm text-slate-500">
                    {hotel.name} · {selectedRoom.roomType} · Room{" "}
                    {selectedRoom.roomNumber}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedRoom(null);
                    setBookingError("");
                  }}
                  className="rounded-full bg-white p-3 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                  aria-label="Close booking form"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-7 flex items-center justify-between rounded-xl bg-[#172536] p-5 text-white">
                <div>
                  <p className="text-xs text-white/60">
                    Price per night
                  </p>
                  <p className="mt-1 text-2xl font-semibold">
                    €{Number(selectedRoom.pricePerNight).toFixed(2)}
                  </p>
                </div>

                <BedDouble className="text-amber-400" size={32} />
              </div>

              <form onSubmit={handleBookingSubmit} className="mt-8 space-y-6">

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#172536]">
                      Check-in Date
                    </label>

                    <div className="relative">
                      <CalendarDays
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-600"
                      />

                      <input
                        type="date"
                        value={checkInDate}
                        min={getTodayDate()}
                        onChange={(event) => {
                          setCheckInDate(event.target.value);
                          setBookingError("");

                          if (
                            checkOutDate &&
                            event.target.value >= checkOutDate
                          ) {
                            setCheckOutDate("");
                          }
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-[#172536] outline-none transition focus:border-amber-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#172536]">
                      Check-out Date
                    </label>

                    <div className="relative">
                      <CalendarDays
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-600"
                      />

                      <input
                        type="date"
                        value={checkOutDate}
                        min={checkInDate || getTodayDate()}
                        onChange={(event) => {
                          setCheckOutDate(event.target.value);
                          setBookingError("");
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-[#172536] outline-none transition focus:border-amber-500"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#172536]">
                    Number of Guests
                  </label>

                  <div className="relative">
                    <Users
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-600"
                    />

                    <select
                      value={guests}
                      onChange={(event) =>
                        setGuests(Number(event.target.value))
                      }
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-[#172536] outline-none transition focus:border-amber-500"
                      required
                    >
                      {Array.from(
                        {
                          length: Math.max(
                            1,
                            Number(selectedRoom.capacity) || 1
                          ),
                        },
                        (_, index) => index + 1
                      ).map((number) => (
                        <option key={number} value={number}>
                          {number} {number === 1 ? "Guest" : "Guests"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <p className="mt-2 text-xs text-slate-400">
                    Maximum capacity: {selectedRoom.capacity} guests
                  </p>
                </div>

                {bookingError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {bookingError}
                  </div>
                )}

                {bookingSuccess && (
                  <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                    {bookingSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="flex w-full items-center justify-center gap-3 rounded-full bg-[#172536] px-6 py-4 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {bookingLoading ? (
                    <>
                      <Loader2 size={19} className="animate-spin" />
                      Processing Reservation...
                    </>
                  ) : (
                    "Confirm Reservation"
                  )}
                </button>

                <p className="text-center text-xs leading-6 text-slate-400">
                  Your reservation will be submitted securely through HotelEase.
                </p>

              </form>
            </div>
          )}

        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#101a25] px-6 py-10 text-center">
        <h3 className="text-2xl font-semibold text-white">
          Hotel<span className="text-amber-400">Ease.</span>
        </h3>

        <p className="mt-3 text-sm text-white/50">
          Discover exceptional stays. Create unforgettable memories.
        </p>

        <div className="mt-8 border-t border-white/10 pt-6 text-xs text-white/40">
          © 2026 HotelEase. All rights reserved.
        </div>
      </footer>

    </main>
  );
}

export default HotelDetails;
