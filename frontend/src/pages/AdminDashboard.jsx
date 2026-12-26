
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Hotel,
  BedDouble,
  Users,
  LogOut,
  Menu,
  X,
  Search,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  MapPin,
  Mail,
  Phone,
  Star,
  TrendingUp,
  ShieldCheck,
  ArrowUpRight,
  Save,
} from "lucide-react";

import API from "../services/hotelService";
import {
  getAllBookings,
  updateBookingStatus,
} from "../services/bookingService";

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "reservations", label: "Reservations", icon: CalendarDays },
  { id: "hotels", label: "Hotels", icon: Hotel },
  { id: "rooms", label: "Rooms", icon: BedDouble },
];

const emptyHotel = {
  name: "",
  description: "",
  address: "",
  city: "",
  country: "",
  starRating: 5,
  contactEmail: "",
  phone: "",
  isActive: true,
};

const emptyRoom = {
  hotelId: "",
  roomNumber: "",
  roomType: "",
  capacity: 2,
  pricePerNight: "",
  status: "active",
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatPrice = (price) =>
  `€${Number(price || 0).toFixed(2)}`;

function AdminDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [activeTab, setActiveTab] = useState("overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");

  const [hotelForm, setHotelForm] = useState(emptyHotel);
  const [roomForm, setRoomForm] = useState(emptyRoom);

  const [editingHotel, setEditingHotel] = useState(null);
  const [editingRoom, setEditingRoom] = useState(null);

  const [showHotelForm, setShowHotelForm] = useState(false);
  const [showRoomForm, setShowRoomForm] = useState(false);

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [bookingData, hotelResponse, roomResponse] =
        await Promise.all([
          getAllBookings(),
          API.get("/hotels"),
          API.get("/rooms"),
        ]);

      setBookings(bookingData || []);
      setHotels(hotelResponse.data.data || []);
      setRooms(roomResponse.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const showSuccess = (message) => {
    setSuccess(message);
    setError("");

    setTimeout(() => {
      setSuccess("");
    }, 3500);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleBookingStatus = async (bookingId, status) => {
    try {
      await updateBookingStatus(bookingId, status);

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status }
            : booking
        )
      );

      showSuccess("Reservation status updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update reservation status."
      );
    }
  };

  const handleHotelSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingHotel) {
        await API.put(
          `/hotels/${editingHotel}`,
          hotelForm,
          { headers }
        );

        showSuccess("Hotel updated successfully.");
      } else {
        await API.post("/hotels", hotelForm, { headers });

        showSuccess("Hotel added successfully.");
      }

      setHotelForm(emptyHotel);
      setEditingHotel(null);
      setShowHotelForm(false);

      const response = await API.get("/hotels");
      setHotels(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not save hotel."
      );
    }
  };

  const handleEditHotel = (hotel) => {
    setHotelForm({
      name: hotel.name || "",
      description: hotel.description || "",
      address: hotel.address || "",
      city: hotel.city || "",
      country: hotel.country || "",
      starRating: hotel.starRating || 5,
      contactEmail: hotel.contactEmail || "",
      phone: hotel.phone || "",
      isActive: hotel.isActive ?? true,
    });

    setEditingHotel(hotel.id);
    setShowHotelForm(true);
  };

  const handleDeleteHotel = async (hotelId) => {
    if (!window.confirm("Are you sure you want to delete this hotel?")) {
      return;
    }

    try {
      await API.delete(`/hotels/${hotelId}`, { headers });

      setHotels((previous) =>
        previous.filter((hotel) => hotel.id !== hotelId)
      );

      showSuccess("Hotel deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not delete hotel. Check whether it has rooms or reservations."
      );
    }
  };

  const handleRoomSubmit = async (e) => {
    e.preventDefault();

    const data = {
      ...roomForm,
      hotelId: Number(roomForm.hotelId),
      capacity: Number(roomForm.capacity),
      pricePerNight: Number(roomForm.pricePerNight),
    };

    try {
      if (editingRoom) {
        await API.put(
          `/rooms/${editingRoom}`,
          data,
          { headers }
        );

        showSuccess("Room updated successfully.");
      } else {
        await API.post("/rooms", data, { headers });

        showSuccess("Room added successfully.");
      }

      setRoomForm(emptyRoom);
      setEditingRoom(null);
      setShowRoomForm(false);

      const response = await API.get("/rooms");
      setRooms(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not save room."
      );
    }
  };

  const handleEditRoom = (room) => {
    setRoomForm({
      hotelId: String(room.hotelId),
      roomNumber: room.roomNumber || "",
      roomType: room.roomType || "",
      capacity: room.capacity || 2,
      pricePerNight: room.pricePerNight || "",
      status: room.status || "active",
    });

    setEditingRoom(room.id);
    setShowRoomForm(true);
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm("Are you sure you want to delete this room?")) {
      return;
    }

    try {
      await API.delete(`/rooms/${roomId}`, { headers });

      setRooms((previous) =>
        previous.filter((room) => room.id !== roomId)
      );

      showSuccess("Room deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not delete room."
      );
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    const customer = booking.User;

    const room = booking.Room;

    const hotel = room?.Hotel;

    const searchText = [
      booking.id,
      customer?.firstName,
      customer?.lastName,
      customer?.email,
      room?.roomNumber,
      hotel?.name,
    ]
      .join(" ")
      .toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  const filteredHotels = hotels.filter((hotel) =>
    `${hotel.name} ${hotel.city} ${hotel.country}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredRooms = rooms.filter((room) =>
    `${room.roomNumber} ${room.roomType} ${room.Hotel?.name}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "confirmed"
  ).length;

  const totalRevenue = bookings
    .filter(
      (booking) =>
        booking.status === "confirmed" ||
        booking.status === "completed"
    )
    .reduce((total, booking) => {
      const nights = Math.max(
        0,
        (new Date(booking.checkOutDate) -
          new Date(booking.checkInDate)) /
          (1000 * 60 * 60 * 24)
      );

      return (
        total +
        nights * Number(booking.Room?.pricePerNight || 0)
      );
    }, 0);

  const uniqueCustomers = new Set(
    bookings.map((booking) => booking.userId)
  ).size;

  const statusStyle = (status) => {
    const styles = {
      pending: "bg-amber-50 text-amber-700",
      confirmed: "bg-emerald-50 text-emerald-700",
      cancelled: "bg-red-50 text-red-600",
      completed: "bg-blue-50 text-blue-700",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
  };

  const statCards = [
    {
      title: "Total Reservations",
      value: bookings.length,
      icon: CalendarDays,
      detail: `${pendingBookings} awaiting approval`,
    },
    {
      title: "Total Hotels",
      value: hotels.length,
      icon: Hotel,
      detail: "Registered properties",
    },
    {
      title: "Total Rooms",
      value: rooms.length,
      icon: BedDouble,
      detail: "Across all properties",
    },
    {
      title: "Total Customers",
      value: uniqueCustomers,
      icon: Users,
      detail: "With reservations",
    },
  ];

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#b99a63] focus:ring-2 focus:ring-[#b99a63]/10";

  const buttonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-[#17283f] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#243d5b]";

  return (
    <div className="min-h-screen bg-[#f6f5f1] text-[#1b293b]">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-[#142238] text-white transition-transform duration-300 lg:static lg:translate-x-0 ${
            mobileMenu ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-24 items-center justify-between border-b border-white/10 px-7">
            <div>
              <h1 className="text-2xl font-semibold tracking-[0.18em]">
                HOTEL<span className="text-[#c6a66c]">EASE</span>
              </h1>
              <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-gray-400">
                Administration
              </p>
            </div>

            <button
              onClick={() => setMobileMenu(false)}
              className="lg:hidden"
            >
              <X size={22} />
            </button>
          </div>

          <div className="px-5 py-8">
            <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-gray-500">
              Main Menu
            </p>

            <nav className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;

                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSearch("");
                      setMobileMenu(false);
                      setShowHotelForm(false);
                      setShowRoomForm(false);
                    }}
                    className={`flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left text-sm transition ${
                      activeTab === tab.id
                        ? "bg-[#c1a16a] text-[#142238] shadow-lg"
                        : "text-gray-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon size={19} />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto border-t border-white/10 p-5">
            <div className="mb-5 flex items-center gap-3 rounded-xl bg-white/5 p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c1a16a] text-sm font-bold text-[#142238]">
                {user?.firstName?.charAt(0) || "A"}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {user?.firstName || "Administrator"}{" "}
                  {user?.lastName || ""}
                </p>
                <p className="truncate text-xs text-gray-400">
                  Administrator
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-300 transition hover:bg-red-500/10 hover:text-red-300"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">

          {/* Header */}
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white/90 px-5 backdrop-blur-xl md:px-10">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setMobileMenu(true)}
                className="rounded-lg p-2 hover:bg-gray-100 lg:hidden"
              >
                <Menu size={22} />
              </button>

              <div>
                <p className="text-xs text-gray-400">
                  HotelEase / Administration
                </p>
                <h2 className="text-lg font-semibold capitalize">
                  {activeTab}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={loadDashboardData}
                className="rounded-xl border border-gray-200 p-2.5 text-gray-500 transition hover:border-[#c1a16a] hover:text-[#9b7b43]"
                title="Refresh data"
              >
                <RefreshCw size={17} />
              </button>

              <div className="hidden items-center gap-2 rounded-full bg-[#f6f5f1] px-4 py-2 sm:flex">
                <ShieldCheck size={17} className="text-[#a68750]" />
                <span className="text-xs font-medium">
                  Admin Access
                </span>
              </div>
            </div>
          </header>

          <div className="p-5 md:p-10">

            {/* Notifications */}
            {error && (
              <div className="mb-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
                <span>{error}</span>
                <button onClick={() => setError("")}>
                  <X size={17} />
                </button>
              </div>
            )}

            {success && (
              <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-700">
                <CheckCircle size={18} />
                {success}
              </div>
            )}

            {loading ? (
              <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#c1a16a] border-t-transparent" />
                <p className="text-sm text-gray-500">
                  Loading administration data...
                </p>
              </div>
            ) : (
              <>

                {/* OVERVIEW */}
                {activeTab === "overview" && (
                  <div className="space-y-8">
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#a68750]">
                          Management Overview
                        </p>

                        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                          Welcome back, {user?.firstName || "Admin"}.
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                          Here is what is happening across HotelEase.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <CheckCircle size={15} className="text-emerald-600" />
                        System connected
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                      {statCards.map((stat) => {
                        const Icon = stat.icon;

                        return (
                          <div
                            key={stat.title}
                            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f5f1e9] text-[#a68750]">
                                <Icon size={22} />
                              </div>

                              <ArrowUpRight
                                size={18}
                                className="text-gray-300"
                              />
                            </div>

                            <p className="mt-6 text-sm text-gray-500">
                              {stat.title}
                            </p>

                            <h3 className="mt-1 text-3xl font-semibold">
                              {stat.value}
                            </h3>

                            <p className="mt-2 text-xs text-gray-400">
                              {stat.detail}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid gap-5 lg:grid-cols-3">
                      <div className="rounded-2xl bg-[#17283f] p-7 text-white lg:col-span-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs uppercase tracking-[0.2em] text-gray-400">
                              Confirmed & Completed
                            </p>
                            <h3 className="mt-3 text-4xl font-semibold">
                              {formatPrice(totalRevenue)}
                            </h3>
                            <p className="mt-2 text-sm text-gray-400">
                              Estimated reservation value
                            </p>
                          </div>

                          <div className="rounded-2xl bg-white/10 p-4 text-[#d2b477]">
                            <TrendingUp size={28} />
                          </div>
                        </div>

                        <div className="mt-8 flex flex-wrap gap-8 border-t border-white/10 pt-6">
                          <div>
                            <p className="text-2xl font-semibold">
                              {confirmedBookings}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              Confirmed reservations
                            </p>
                          </div>

                          <div>
                            <p className="text-2xl font-semibold">
                              {pendingBookings}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              Pending reservations
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
                        <p className="text-sm font-semibold">
                          Property Summary
                        </p>

                        <div className="mt-6 space-y-5">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                              Hotels
                            </span>
                            <span className="font-semibold">
                              {hotels.length}
                            </span>
                          </div>

                          <div className="h-px bg-gray-100" />

                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                              Rooms
                            </span>
                            <span className="font-semibold">
                              {rooms.length}
                            </span>
                          </div>

                          <div className="h-px bg-gray-100" />

                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                              Customers
                            </span>
                            <span className="font-semibold">
                              {uniqueCustomers}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => setActiveTab("hotels")}
                          className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#f5f1e9] py-3 text-sm font-medium text-[#947443] transition hover:bg-[#eee5d5]"
                        >
                          Manage Properties
                          <ArrowUpRight size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                      <div className="flex items-center justify-between border-b border-gray-100 p-6">
                        <div>
                          <h3 className="font-semibold">
                            Recent Reservations
                          </h3>
                          <p className="mt-1 text-xs text-gray-400">
                            Latest customer bookings
                          </p>
                        </div>

                        <button
                          onClick={() => setActiveTab("reservations")}
                          className="text-xs font-semibold text-[#a68750] hover:underline"
                        >
                          View All
                        </button>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left">
                          <thead className="bg-[#faf9f6] text-[10px] uppercase tracking-wider text-gray-400">
                            <tr>
                              <th className="px-6 py-4">Reservation</th>
                              <th className="px-6 py-4">Customer</th>
                              <th className="px-6 py-4">Check-in</th>
                              <th className="px-6 py-4">Status</th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-gray-100">
                            {bookings.slice(0, 5).map((booking) => (
                              <tr key={booking.id}>
                                <td className="px-6 py-4 text-sm font-semibold">
                                  #{booking.id}
                                </td>

                                <td className="px-6 py-4">
                                  <p className="text-sm font-medium">
                                    {booking.User?.firstName}{" "}
                                    {booking.User?.lastName}
                                  </p>
                                  <p className="text-xs text-gray-400">
                                    {booking.User?.email}
                                  </p>
                                </td>

                                <td className="px-6 py-4 text-sm text-gray-500">
                                  {formatDate(booking.checkInDate)}
                                </td>

                                <td className="px-6 py-4">
                                  <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyle(booking.status)}`}>
                                    {booking.status}
                                  </span>
                                </td>
                              </tr>
                            ))}

                            {bookings.length === 0 && (
                              <tr>
                                <td colSpan="4" className="px-6 py-10 text-center text-sm text-gray-400">
                                  No reservations yet.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* RESERVATIONS */}
                {activeTab === "reservations" && (
                  <div className="space-y-6">
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#a68750]">
                        Booking Management
                      </p>
                      <h1 className="text-3xl font-semibold">
                        Reservations
                      </h1>
                      <p className="mt-2 text-sm text-gray-500">
                        Review customer bookings and manage reservation status.
                      </p>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
                      <Search size={18} className="text-gray-400" />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by customer, hotel or reservation..."
                        className="w-full bg-transparent text-sm outline-none"
                      />
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left">
                          <thead className="bg-[#faf9f6] text-[10px] uppercase tracking-wider text-gray-400">
                            <tr>
                              <th className="px-5 py-4">ID</th>
                              <th className="px-5 py-4">Customer</th>
                              <th className="px-5 py-4">Hotel / Room</th>
                              <th className="px-5 py-4">Dates</th>
                              <th className="px-5 py-4">Guests</th>
                              <th className="px-5 py-4">Status</th>
                              <th className="px-5 py-4">Update Status</th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-gray-100">
                            {filteredBookings.map((booking) => (
                              <tr key={booking.id} className="hover:bg-gray-50/70">
                                <td className="px-5 py-5 text-sm font-semibold">
                                  #{booking.id}
                                </td>

                                <td className="px-5 py-5">
                                  <p className="text-sm font-medium">
                                    {booking.User?.firstName}{" "}
                                    {booking.User?.lastName}
                                  </p>
                                  <p className="mt-1 text-xs text-gray-400">
                                    {booking.User?.email}
                                  </p>
                                </td>

                                <td className="px-5 py-5">
                                  <p className="text-sm font-medium">
                                    {booking.Room?.Hotel?.name || "Hotel"}
                                  </p>
                                  <p className="mt-1 text-xs text-gray-400">
                                    Room {booking.Room?.roomNumber} ·{" "}
                                    {booking.Room?.roomType}
                                  </p>
                                </td>

                                <td className="px-5 py-5 text-xs text-gray-500">
                                  <p>{formatDate(booking.checkInDate)}</p>
                                  <p className="mt-1">
                                    {formatDate(booking.checkOutDate)}
                                  </p>
                                </td>

                                <td className="px-5 py-5 text-sm">
                                  {booking.guests}
                                </td>

                                <td className="px-5 py-5">
                                  <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyle(booking.status)}`}>
                                    {booking.status}
                                  </span>
                                </td>

                                <td className="px-5 py-5">
                                  <select
                                    value={booking.status}
                                    onChange={(e) =>
                                      handleBookingStatus(
                                        booking.id,
                                        e.target.value
                                      )
                                    }
                                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#b99a63]"
                                  >
                                    <option value="pending">Pending</option>
                                    <option value="confirmed">Confirmed</option>
                                    <option value="cancelled">Cancelled</option>
                                    <option value="completed">Completed</option>
                                  </select>
                                </td>
                              </tr>
                            ))}

                            {filteredBookings.length === 0 && (
                              <tr>
                                <td colSpan="7" className="px-6 py-12 text-center text-sm text-gray-400">
                                  No reservations found.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* HOTELS */}
                {activeTab === "hotels" && (
                  <div className="space-y-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#a68750]">
                          Property Management
                        </p>
                        <h1 className="text-3xl font-semibold">
                          Hotels
                        </h1>
                        <p className="mt-2 text-sm text-gray-500">
                          Manage your hotel properties.
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setHotelForm(emptyHotel);
                          setEditingHotel(null);
                          setShowHotelForm(!showHotelForm);
                        }}
                        className={buttonClass}
                      >
                        <Plus size={17} />
                        Add Hotel
                      </button>
                    </div>

                    {showHotelForm && (
                      <form
                        onSubmit={handleHotelSubmit}
                        className="space-y-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold">
                            {editingHotel ? "Edit Hotel" : "Add New Hotel"}
                          </h3>
                          <button
                            type="button"
                            onClick={() => setShowHotelForm(false)}
                          >
                            <X size={19} className="text-gray-400" />
                          </button>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <input
                            required
                            className={inputClass}
                            placeholder="Hotel name"
                            value={hotelForm.name}
                            onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })}
                          />

                          <input
                            required
                            className={inputClass}
                            placeholder="Address"
                            value={hotelForm.address}
                            onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })}
                          />

                          <input
                            required
                            className={inputClass}
                            placeholder="City"
                            value={hotelForm.city}
                            onChange={(e) => setHotelForm({ ...hotelForm, city: e.target.value })}
                          />

                          <input
                            required
                            className={inputClass}
                            placeholder="Country"
                            value={hotelForm.country}
                            onChange={(e) => setHotelForm({ ...hotelForm, country: e.target.value })}
                          />

                          <input
                            required
                            type="email"
                            className={inputClass}
                            placeholder="Contact email"
                            value={hotelForm.contactEmail}
                            onChange={(e) => setHotelForm({ ...hotelForm, contactEmail: e.target.value })}
                          />

                          <input
                            className={inputClass}
                            placeholder="Phone"
                            value={hotelForm.phone}
                            onChange={(e) => setHotelForm({ ...hotelForm, phone: e.target.value })}
                          />

                          <select
                            className={inputClass}
                            value={hotelForm.starRating}
                            onChange={(e) => setHotelForm({ ...hotelForm, starRating: Number(e.target.value) })}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <option key={star} value={star}>
                                {star} Stars
                              </option>
                            ))}
                          </select>

                          <select
                            className={inputClass}
                            value={String(hotelForm.isActive)}
                            onChange={(e) => setHotelForm({ ...hotelForm, isActive: e.target.value === "true" })}
                          >
                            <option value="true">Active</option>
                            <option value="false">Inactive</option>
                          </select>
                        </div>

                        <textarea
                          className={inputClass}
                          rows="3"
                          placeholder="Hotel description"
                          value={hotelForm.description}
                          onChange={(e) => setHotelForm({ ...hotelForm, description: e.target.value })}
                        />

                        <div className="flex gap-3">
                          <button type="submit" className={buttonClass}>
                            <Save size={16} />
                            {editingHotel ? "Save Changes" : "Create Hotel"}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setShowHotelForm(false);
                              setEditingHotel(null);
                            }}
                            className="rounded-xl border border-gray-200 px-5 py-3 text-sm text-gray-500 hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
                      <Search size={18} className="text-gray-400" />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search hotels..."
                        className="w-full bg-transparent text-sm outline-none"
                      />
                    </div>

                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                      {filteredHotels.map((hotel) => (
                        <div
                          key={hotel.id}
                          className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
                        >
                          <div className="flex h-32 items-center justify-center bg-[#17283f]">
                            <Hotel size={42} className="text-[#c1a16a]" />
                          </div>

                          <div className="p-6">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="text-lg font-semibold">
                                  {hotel.name}
                                </h3>
                                <p className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                                  <MapPin size={13} />
                                  {hotel.city}, {hotel.country}
                                </p>
                              </div>

                              <span className={`rounded-full px-3 py-1 text-[10px] font-medium ${hotel.isActive ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                                {hotel.isActive ? "Active" : "Inactive"}
                              </span>
                            </div>

                            <div className="mt-5 flex items-center gap-1 text-[#c1a16a]">
                              {Array.from({ length: Number(hotel.starRating || 0) }).map((_, index) => (
                                <Star key={index} size={14} fill="currentColor" />
                              ))}
                            </div>

                            <div className="mt-5 space-y-2 border-t border-gray-100 pt-4 text-xs text-gray-500">
                              <p className="flex items-center gap-2">
                                <Mail size={14} />
                                {hotel.contactEmail || "No email"}
                              </p>
                              <p className="flex items-center gap-2">
                                <Phone size={14} />
                                {hotel.phone || "No phone"}
                              </p>
                            </div>

                            <div className="mt-6 flex gap-2">
                              <button
                                onClick={() => handleEditHotel(hotel)}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#f5f1e9] py-3 text-xs font-medium text-[#947443] hover:bg-[#eee5d5]"
                              >
                                <Pencil size={14} />
                                Edit
                              </button>

                              <button
                                onClick={() => handleDeleteHotel(hotel.id)}
                                className="flex items-center justify-center rounded-xl bg-red-50 px-4 text-red-600 hover:bg-red-100"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}

                      {filteredHotels.length === 0 && (
                        <div className="col-span-full rounded-2xl bg-white p-12 text-center text-sm text-gray-400">
                          No hotels found.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ROOMS */}
                {activeTab === "rooms" && (
                  <div className="space-y-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#a68750]">
                          Accommodation Management
                        </p>
                        <h1 className="text-3xl font-semibold">
                          Rooms
                        </h1>
                        <p className="mt-2 text-sm text-gray-500">
                          Manage room details, prices and availability.
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setRoomForm(emptyRoom);
                          setEditingRoom(null);
                          setShowRoomForm(!showRoomForm);
                        }}
                        className={buttonClass}
                      >
                        <Plus size={17} />
                        Add Room
                      </button>
                    </div>

                    {showRoomForm && (
                      <form
                        onSubmit={handleRoomSubmit}
                        className="space-y-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold">
                            {editingRoom ? "Edit Room" : "Add New Room"}
                          </h3>

                          <button
                            type="button"
                            onClick={() => setShowRoomForm(false)}
                          >
                            <X size={19} className="text-gray-400" />
                          </button>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <select
                            required
                            className={inputClass}
                            value={roomForm.hotelId}
                            onChange={(e) => setRoomForm({ ...roomForm, hotelId: e.target.value })}
                          >
                            <option value="">Select hotel</option>
                            {hotels.map((hotel) => (
                              <option key={hotel.id} value={hotel.id}>
                                {hotel.name}
                              </option>
                            ))}
                          </select>

                          <input
                            required
                            className={inputClass}
                            placeholder="Room number"
                            value={roomForm.roomNumber}
                            onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
                          />

                          <input
                            required
                            className={inputClass}
                            placeholder="Room type (e.g. Deluxe)"
                            value={roomForm.roomType}
                            onChange={(e) => setRoomForm({ ...roomForm, roomType: e.target.value })}
                          />

                          <input
                            required
                            type="number"
                            min="1"
                            className={inputClass}
                            placeholder="Capacity"
                            value={roomForm.capacity}
                            onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })}
                          />

                          <input
                            required
                            type="number"
                            min="0"
                            step="0.01"
                            className={inputClass}
                            placeholder="Price per night (€)"
                            value={roomForm.pricePerNight}
                            onChange={(e) => setRoomForm({ ...roomForm, pricePerNight: e.target.value })}
                          />

                          <select
                            className={inputClass}
                            value={roomForm.status}
                            onChange={(e) => setRoomForm({ ...roomForm, status: e.target.value })}
                          >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="maintenance">Maintenance</option>
                          </select>
                        </div>

                        <div className="flex gap-3">
                          <button type="submit" className={buttonClass}>
                            <Save size={16} />
                            {editingRoom ? "Save Changes" : "Create Room"}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setShowRoomForm(false);
                              setEditingRoom(null);
                            }}
                            className="rounded-xl border border-gray-200 px-5 py-3 text-sm text-gray-500 hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
                      <Search size={18} className="text-gray-400" />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search rooms..."
                        className="w-full bg-transparent text-sm outline-none"
                      />
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left">
                          <thead className="bg-[#faf9f6] text-[10px] uppercase tracking-wider text-gray-400">
                            <tr>
                              <th className="px-6 py-4">Room</th>
                              <th className="px-6 py-4">Hotel</th>
                              <th className="px-6 py-4">Type</th>
                              <th className="px-6 py-4">Capacity</th>
                              <th className="px-6 py-4">Price / Night</th>
                              <th className="px-6 py-4">Status</th>
                              <th className="px-6 py-4">Actions</th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-gray-100">
                            {filteredRooms.map((room) => (
                              <tr key={room.id} className="hover:bg-gray-50/70">
                                <td className="px-6 py-5 text-sm font-semibold">
                                  #{room.roomNumber}
                                </td>

                                <td className="px-6 py-5 text-sm">
                                  {room.Hotel?.name || `Hotel #${room.hotelId}`}
                                </td>

                                <td className="px-6 py-5 text-sm text-gray-500">
                                  {room.roomType}
                                </td>

                                <td className="px-6 py-5 text-sm text-gray-500">
                                  {room.capacity} guests
                                </td>

                                <td className="px-6 py-5 text-sm font-semibold">
                                  {formatPrice(room.pricePerNight)}
                                </td>

                                <td className="px-6 py-5">
                                  <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${room.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                                    {room.status}
                                  </span>
                                </td>

                                <td className="px-6 py-5">
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => handleEditRoom(room)}
                                      className="rounded-lg bg-[#f5f1e9] p-2 text-[#947443] hover:bg-[#eee5d5]"
                                      title="Edit room"
                                    >
                                      <Pencil size={15} />
                                    </button>

                                    <button
                                      onClick={() => handleDeleteRoom(room.id)}
                                      className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                                      title="Delete room"
                                    >
                                      <Trash2 size={15} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}

                            {filteredRooms.length === 0 && (
                              <tr>
                                <td colSpan="7" className="px-6 py-12 text-center text-sm text-gray-400">
                                  No rooms found.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

              </>
            )}
          </div>

          <footer className="border-t border-gray-200 bg-white px-5 py-6 text-center text-xs text-gray-400 md:px-10">
            © {new Date().getFullYear()} HotelEase. Administration Panel.
          </footer>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
