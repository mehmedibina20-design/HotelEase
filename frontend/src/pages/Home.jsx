
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  MapPin,
  CalendarDays,
  Users,
  ArrowRight,
  Star,
  ArrowUpRight,
  Hotel as HotelIcon,
  X,
} from "lucide-react";

import Navbar from "../components/Navbar";
import { getHotels } from "../services/hotelService";

function Home() {
  const navigate = useNavigate();

  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search states
  const [destination, setDestination] = useState("");
  const [searchDestination, setSearchDestination] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");
  const [searchError, setSearchError] = useState("");

  // Fetch hotels from API Gateway
  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const data = await getHotels();
        setHotels(data);
      } catch (err) {
        setError("Unable to load hotels. Please try again later.");
        console.error("Hotel fetching error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, []);

  // Filter active hotels by destination
  const activeHotels = hotels.filter((hotel) => hotel.isActive);

  const filteredHotels = activeHotels.filter((hotel) => {
    const search = searchDestination.toLowerCase();

    return (
      (hotel.name || "").toLowerCase().includes(search) ||
      (hotel.city || "").toLowerCase().includes(search) ||
      (hotel.country || "").toLowerCase().includes(search)
    );
  });

  // Handle hotel search
  const handleSearch = () => {
    setSearchError("");

    if (checkIn && checkOut && checkOut <= checkIn) {
      setSearchError("Check-out date must be after check-in date.");
      return;
    }

    setSearchDestination(destination.trim());

    document.getElementById("hotels")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  // Clear search
  const clearSearch = () => {
    setDestination("");
    setSearchDestination("");
    setCheckIn("");
    setCheckOut("");
    setGuests("2");
    setSearchError("");
  };

  return (
    <main className="min-h-screen bg-[#f8f6f1]">

      {/* HERO SECTION */}
      <section className="relative flex min-h-[780px] items-center overflow-hidden">

        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=2200&q=90')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#101a25]/90 via-[#101a25]/60 to-[#101a25]/10" />

        <Navbar />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pt-28 lg:px-12">

          <div className="max-w-3xl">

            <p className="mb-7 text-xs font-semibold uppercase tracking-[0.35em] text-amber-400">
              Discover the Art of Luxury Living
            </p>

            <h1 className="text-5xl font-light leading-tight text-white sm:text-6xl lg:text-7xl">
              Find Your
              <span className="block font-semibold italic text-amber-400">
                Perfect Escape.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
              Experience exceptional stays, breathtaking destinations,
              and unforgettable moments. Your next journey begins with HotelEase.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-5">

              <a
                href="#hotels"
                className="flex items-center gap-3 rounded-full bg-amber-500 px-8 py-4 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                Explore Hotels
                <ArrowRight size={18} />
              </a>

              <a
                href="#about"
                className="text-sm font-medium text-white underline underline-offset-8 transition hover:text-amber-400"
              >
                Discover More
              </a>

            </div>
          </div>
        </div>
      </section>

      {/* SEARCH SECTION */}
      <section className="relative z-20 mx-auto -mt-16 max-w-7xl px-6 lg:px-12">

        <div className="grid gap-5 rounded-2xl bg-white p-7 shadow-2xl shadow-slate-900/10 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_auto] lg:items-end">

          {/* DESTINATION */}
          <div>
            <label className="mb-3 block text-xs font-semibold uppercase tracking-widest text-slate-500">
              Destination
            </label>

            <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
              <MapPin className="text-amber-600" size={20} />

              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch();
                  }
                }}
                placeholder="Where are you going?"
                className="w-full text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* CHECK IN */}
          <div>
            <label className="mb-3 block text-xs font-semibold uppercase tracking-widest text-slate-500">
              Check In
            </label>

            <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
              <CalendarDays className="text-amber-600" size={20} />

              <input
                type="date"
                value={checkIn}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => {
                  setCheckIn(e.target.value);

                  if (checkOut && e.target.value >= checkOut) {
                    setCheckOut("");
                  }
                }}
                className="w-full text-sm text-slate-700 outline-none"
              />
            </div>
          </div>

          {/* CHECK OUT */}
          <div>
            <label className="mb-3 block text-xs font-semibold uppercase tracking-widest text-slate-500">
              Check Out
            </label>

            <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
              <CalendarDays className="text-amber-600" size={20} />

              <input
                type="date"
                value={checkOut}
                min={
                  checkIn
                    ? new Date(
                        new Date(checkIn).getTime() + 86400000
                      ).toISOString().split("T")[0]
                    : new Date().toISOString().split("T")[0]
                }
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full text-sm text-slate-700 outline-none"
              />
            </div>
          </div>

          {/* GUESTS */}
          <div>
            <label className="mb-3 block text-xs font-semibold uppercase tracking-widest text-slate-500">
              Guests
            </label>

            <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
              <Users className="text-amber-600" size={20} />

              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="w-full bg-transparent text-sm text-slate-700 outline-none"
              >
                <option value="1">1 Guest</option>
                <option value="2">2 Guests</option>
                <option value="3">3 Guests</option>
                <option value="4">4 Guests</option>
                <option value="5">5+ Guests</option>
              </select>
            </div>
          </div>

          {/* SEARCH BUTTON */}
          <button
            type="button"
            onClick={handleSearch}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#172536] px-8 py-4 text-sm font-semibold text-white transition hover:bg-amber-600"
          >
            <Search size={18} />
            Search
          </button>

        </div>

        {searchError && (
          <p className="mt-3 text-center text-sm font-medium text-red-600">
            {searchError}
          </p>
        )}

      </section>

      {/* FEATURED HOTELS */}
      <section
        id="hotels"
        className="mx-auto max-w-7xl px-6 py-28 lg:px-12"
      >

        <div className="mb-14 text-center">

          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-amber-700">
            Curated For You
          </p>

          <h2 className="text-4xl font-light text-[#172536] sm:text-5xl">
            Discover Exceptional
            <span className="font-semibold italic"> Stays</span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-500">
            Explore beautiful destinations and find the perfect place
            to make your next journey unforgettable.
          </p>

        </div>

        {/* ACTIVE SEARCH INFORMATION */}
        {searchDestination && !loading && !error && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white p-5 shadow-sm">

            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Search results for
              </p>

              <p className="mt-1 font-semibold text-[#172536]">
                {searchDestination}
              </p>
            </div>

            <button
              type="button"
              onClick={clearSearch}
              className="flex items-center gap-2 text-sm font-medium text-amber-700 transition hover:text-amber-900"
            >
              <X size={16} />
              Clear Search
            </button>

          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="py-16 text-center">

            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />

            <p className="mt-5 text-sm text-slate-500">
              Discovering exceptional hotels...
            </p>

          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

            <p className="font-medium text-red-700">
              {error}
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-full bg-[#172536] px-6 py-3 text-sm text-white transition hover:bg-amber-600"
            >
              Try Again
            </button>

          </div>
        )}

        {/* NO HOTELS */}
        {!loading && !error && activeHotels.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">

            <HotelIcon size={40} className="mx-auto text-amber-600" />

            <h3 className="mt-5 text-xl font-semibold text-[#172536]">
              No Hotels Available
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              New hotels will appear here when they are added to HotelEase.
            </p>

          </div>
        )}

        {/* NO SEARCH RESULTS */}
        {!loading &&
          !error &&
          activeHotels.length > 0 &&
          filteredHotels.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">

              <Search size={40} className="mx-auto text-amber-600" />

              <h3 className="mt-5 text-xl font-semibold text-[#172536]">
                No Hotels Found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                No hotels found for "{searchDestination}".
                Try another destination.
              </p>

              <button
                type="button"
                onClick={clearSearch}
                className="mt-6 rounded-full bg-[#172536] px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
              >
                Show All Hotels
              </button>

            </div>
          )}

        {/* HOTEL CARDS */}
        {!loading && !error && filteredHotels.length > 0 && (

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">

            {filteredHotels.map((hotel) => (

              <article
                key={hotel.id}
                className="group overflow-hidden rounded-2xl bg-white shadow-lg shadow-slate-900/5 transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
              >

                {/* HOTEL IMAGE */}
                <div className="relative h-64 overflow-hidden">

                  <img
                    src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=85"
                    alt="Illustrative luxury hotel image"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />

                  <div className="absolute left-5 top-5 rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-[#172536]">
                    {hotel.starRating}-Star Hotel
                  </div>

                  <div className="absolute bottom-5 right-5 flex items-center gap-1 rounded-full bg-white px-3 py-2 text-sm font-semibold text-[#172536]">
                    <Star
                      size={15}
                      className="fill-amber-400 text-amber-400"
                    />
                    {hotel.starRating}/5
                  </div>

                </div>

                {/* HOTEL INFORMATION */}
                <div className="p-6">

                  <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
                    <MapPin size={16} className="text-amber-600" />

                    {hotel.city}, {hotel.country}
                  </div>

                  <h3 className="text-2xl font-semibold text-[#172536] transition group-hover:text-amber-700">
                    {hotel.name}
                  </h3>

                  <p className="mt-3 min-h-12 text-sm leading-6 text-slate-500">
                    {hotel.description ||
                      "Discover a comfortable stay with HotelEase."}
                  </p>

                  <div className="mt-5 border-t border-slate-100 pt-5">

                    <div className="flex items-center justify-between">

                      <div>
                        <p className="text-xs uppercase tracking-wider text-slate-400">
                          Hotel Rating
                        </p>

                        <p className="mt-1 font-semibold text-[#172536]">
                          {hotel.starRating} out of 5 stars
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate(`/hotels/${hotel.id}`)}
                        className="flex items-center gap-2 rounded-full bg-[#172536] px-5 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
                      >
                        View Details
                        <ArrowUpRight size={16} />
                      </button>

                    </div>

                  </div>

                </div>

              </article>

            ))}

          </div>
        )}

      </section>

      {/* ABOUT SECTION */}
      <section
        id="about"
        className="bg-[#172536] px-6 py-24 text-center"
      >

        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-400">
          The HotelEase Experience
        </p>

        <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-light leading-tight text-white sm:text-5xl">
          Every Journey Deserves
          <span className="font-semibold italic text-amber-400">
            {" "}Something Exceptional.
          </span>
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/60">
          Discover remarkable hotels, enjoy seamless reservations,
          and experience a better way to travel with HotelEase.
        </p>

        <a
          href="#hotels"
          className="mt-9 inline-flex items-center gap-3 rounded-full bg-amber-500 px-8 py-4 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
        >
          Explore Our Hotels
          <ArrowRight size={18} />
        </a>

      </section>

      {/* FOOTER */}
      <footer
        id="contact"
        className="bg-[#101a25] px-6 py-10 text-center"
      >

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

export default Home;
