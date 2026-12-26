
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Users,
  BedDouble,
  MapPin,
  XCircle,
  RefreshCw,
  Hotel,
} from "lucide-react";

import {
  getMyBookings,
  cancelBooking,
} from "../services/bookingService";

function MyBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [message, setMessage] = useState("");

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your reservations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this reservation?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setMessage("");

      await cancelBooking(bookingId);

      setMessage("Reservation cancelled successfully.");
      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to cancel this reservation."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-amber-100 text-amber-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      case "completed":
        return "bg-gray-100 text-gray-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const calculateNights = (checkIn, checkOut) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);

    return Math.max(
      0,
      Math.round((end - start) / (1000 * 60 * 60 * 24))
    );
  };

  return (
    <div className="min-h-screen bg-[#f7f5f0]">

      {/* Navbar */}
      <nav className="bg-[#101d2b] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <h1 className="text-2xl font-serif">
            Hotel<span className="text-[#c9a96e]">Ease</span>
          </h1>

          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-sm text-gray-300 transition hover:text-[#c9a96e]"
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>

        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-12">

        {/* Header */}
        <div className="mb-10">
          <p className="mb-3 text-sm uppercase tracking-[0.25em] text-[#b08d57]">
            Customer Portal
          </p>

          <h2 className="mb-3 text-4xl font-serif text-[#172536]">
            My Reservations
          </h2>

          <p className="text-gray-500">
            Manage and keep track of all your hotel reservations.
          </p>
        </div>

        {/* Messages */}
        {message && (
          <div className="mb-6 rounded-lg bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center py-24">
            <RefreshCw className="mb-4 animate-spin text-[#b08d57]" size={30} />
            <p className="text-gray-500">Loading your reservations...</p>
          </div>
        ) : bookings.length === 0 ? (

          /* Empty State */
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-20 text-center shadow-sm">

            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#f4eee3] text-[#b08d57]">
              <Hotel size={35} />
            </div>

            <h3 className="mb-3 text-2xl font-serif text-[#172536]">
              No reservations yet
            </h3>

            <p className="mx-auto mb-7 max-w-md text-sm leading-6 text-gray-500">
              You haven't made any reservations yet.
              Discover our hotels and find your perfect stay.
            </p>

            <button
              onClick={() => navigate("/")}
              className="bg-[#172536] px-7 py-3 text-sm text-white transition hover:bg-[#263c53]"
            >
              Explore Hotels
            </button>

          </div>

        ) : (

          /* Booking Cards */
          <div className="space-y-6">

            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {bookings.length} reservation(s) found
              </p>

              <button
                onClick={loadBookings}
                className="flex items-center gap-2 text-sm text-[#a17c45] hover:text-[#172536]"
              >
                <RefreshCw size={15} />
                Refresh
              </button>
            </div>

            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >

                <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-6 sm:flex-row sm:items-center">

                  <div>
                    <p className="mb-2 text-xs uppercase tracking-widest text-gray-400">
                      Reservation #{booking.id}
                    </p>

                    <h3 className="text-2xl font-serif text-[#172536]">
                      {booking.Room?.roomType || "Hotel Room"}
                    </h3>

                    <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <BedDouble size={16} />
                      Room {booking.Room?.roomNumber || booking.roomId}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wide ${getStatusStyle(
                      booking.status
                    )}`}
                  >
                    {booking.status}
                  </span>

                </div>

                <div className="grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-4">

                  <div>
                    <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-wide text-gray-400">
                      <CalendarDays size={15} />
                      Check-in
                    </p>

                    <p className="font-medium text-[#172536]">
                      {formatDate(booking.checkInDate)}
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-wide text-gray-400">
                      <CalendarDays size={15} />
                      Check-out
                    </p>

                    <p className="font-medium text-[#172536]">
                      {formatDate(booking.checkOutDate)}
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-wide text-gray-400">
                      <Users size={15} />
                      Guests
                    </p>

                    <p className="font-medium text-[#172536]">
                      {booking.guests} guest(s)
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-wide text-gray-400">
                      <MapPin size={15} />
                      Duration
                    </p>

                    <p className="font-medium text-[#172536]">
                      {calculateNights(
                        booking.checkInDate,
                        booking.checkOutDate
                      )}{" "}
                      night(s)
                    </p>
                  </div>

                </div>

                <div className="flex flex-col justify-between gap-4 border-t border-gray-100 bg-[#fcfbf8] p-6 sm:flex-row sm:items-center">

                  <div>
                    <p className="text-xs text-gray-400">
                      Price per night
                    </p>

                    <p className="text-xl font-semibold text-[#172536]">
                      €{booking.Room?.pricePerNight ?? "-"}
                    </p>
                  </div>

                  {booking.status !== "cancelled" &&
                    booking.status !== "completed" && (
                      <button
                        onClick={() => handleCancel(booking.id)}
                        disabled={cancellingId === booking.id}
                        className="flex items-center justify-center gap-2 border border-red-200 px-5 py-3 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle size={17} />

                        {cancellingId === booking.id
                          ? "Cancelling..."
                          : "Cancel Reservation"}
                      </button>
                    )}

                </div>

              </div>
            ))}

          </div>
        )}

      </main>

      <footer className="border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        © 2026 HotelEase. All rights reserved.
      </footer>

    </div>
  );
}

export default MyBookings;
