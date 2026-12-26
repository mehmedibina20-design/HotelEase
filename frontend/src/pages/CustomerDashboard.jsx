
import { useNavigate } from "react-router-dom";
import {
  Hotel,
  CalendarDays,
  UserRound,
  LogOut,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

function CustomerDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#f7f5f0]">

      {/* Navigation */}
      <nav className="bg-[#101d2b] px-8 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <h1 className="text-2xl font-serif tracking-wide">
            Hotel<span className="text-[#c9a96e]">Ease</span>
          </h1>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-gray-300 transition hover:text-[#c9a96e]"
          >
            <LogOut size={17} />
            Sign Out
          </button>

        </div>
      </nav>

      {/* Dashboard Content */}
      <main className="mx-auto max-w-7xl px-6 py-12">

        {/* Welcome */}
        <div className="mb-10">
          <p className="mb-3 text-sm uppercase tracking-[0.25em] text-[#b08d57]">
            Customer Portal
          </p>

          <h2 className="mb-3 text-4xl font-serif text-[#172536]">
            Welcome back, {user?.firstName || "Guest"}.
          </h2>

          <p className="text-gray-500">
            Your next journey starts with a perfect stay.
          </p>
        </div>

        {/* Dashboard Cards */}
        <div className="mb-10 grid gap-6 md:grid-cols-3">

          {/* Account Name */}
          <div className="rounded-xl border border-gray-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#f4eee3] text-[#b08d57]">
              <UserRound size={23} />
            </div>

            <p className="mb-2 text-sm text-gray-500">
              Account Name
            </p>

            <h3 className="text-xl font-medium text-[#172536]">
              {user?.firstName} {user?.lastName}
            </h3>
          </div>

          {/* My Reservations */}
          <button
            onClick={() => navigate("/my-bookings")}
            className="group w-full rounded-xl border border-gray-200 bg-white p-7 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#c9a96e] hover:shadow-md"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#f4eee3] text-[#b08d57] transition group-hover:bg-[#172536] group-hover:text-[#c9a96e]">
              <CalendarDays size={23} />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="mb-2 text-sm text-gray-500">
                  My Reservations
                </p>

                <h3 className="text-xl font-medium text-[#172536]">
                  Booking Management
                </h3>
              </div>

              <ChevronRight
                size={22}
                className="text-[#b08d57] transition group-hover:translate-x-1"
              />
            </div>

            <p className="mt-4 text-sm text-[#b08d57]">
              View and manage your bookings
            </p>
          </button>

          {/* Account Status */}
          <div className="rounded-xl border border-gray-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#f4eee3] text-[#b08d57]">
              <ShieldCheck size={23} />
            </div>

            <p className="mb-2 text-sm text-gray-500">
              Account Status
            </p>

            <h3 className="text-xl font-medium text-[#172536]">
              Active Customer
            </h3>
          </div>

        </div>

        {/* Account Details */}
        <div className="mb-10 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">

          <h3 className="mb-6 text-2xl font-serif text-[#172536]">
            Account Information
          </h3>

          <div className="grid gap-6 md:grid-cols-2">

            <div>
              <p className="mb-1 text-sm text-gray-500">
                First Name
              </p>
              <p className="font-medium text-[#172536]">
                {user?.firstName || "-"}
              </p>
            </div>

            <div>
              <p className="mb-1 text-sm text-gray-500">
                Last Name
              </p>
              <p className="font-medium text-[#172536]">
                {user?.lastName || "-"}
              </p>
            </div>

            <div>
              <p className="mb-1 text-sm text-gray-500">
                Email Address
              </p>
              <p className="font-medium text-[#172536]">
                {user?.email || "-"}
              </p>
            </div>

            <div>
              <p className="mb-1 text-sm text-gray-500">
                Account Role
              </p>
              <p className="font-medium capitalize text-[#172536]">
                {user?.role || "Customer"}
              </p>
            </div>

          </div>
        </div>

        {/* Explore Hotels */}
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl bg-[#172536] p-8 text-white md:flex-row md:items-center md:p-10">

          <div>
            <div className="mb-4 flex items-center gap-3 text-[#c9a96e]">
              <Hotel size={23} />

              <span className="text-sm uppercase tracking-[0.2em]">
                Discover Your Stay
              </span>
            </div>

            <h3 className="mb-3 text-3xl font-serif">
              Find your next destination.
            </h3>

            <p className="max-w-xl text-sm leading-6 text-gray-300">
              Explore our available hotels and discover a place
              designed around your comfort.
            </p>
          </div>

          <button
            onClick={() => navigate("/")}
            className="flex shrink-0 items-center gap-3 bg-[#c9a96e] px-7 py-4 text-sm font-medium text-[#172536] transition hover:bg-[#dfc18c]"
          >
            Explore Hotels
            <ArrowRight size={18} />
          </button>

        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        © 2026 HotelEase. All rights reserved.
      </footer>

    </div>
  );
}

export default CustomerDashboard;
